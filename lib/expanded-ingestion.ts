import { randomUUID } from "node:crypto";
import { db } from "./db";
import { robustEnrichNews as enrichNews } from "./robust-enrich";
import { canonicalizeUrl, createFingerprint, normalizeTitle, retentionCutoff, safeCategory, titleSimilarity, toShanghaiDay } from "./news-utils";
import { fetchExpandedSource, relevanceScore } from "./source-adapters";
import type { ExpandedEntry, ExpandedSource, RegionValue, TierValue } from "./expanded-types";

type Mode = "incremental" | "backfill";
type Job = { source: ExpandedSource; entry: ExpandedEntry; relevance: number };
const tierRank: Record<TierValue, number> = { OFFICIAL: 5, REGULATOR: 5, MAJOR_MEDIA: 4, VERTICAL_MEDIA: 3, COMMUNITY: 1 };
let active: Promise<ExpandedResult> | null = null;

export type ExpandedResult = { runId: string; status: string; found: number; published: number; filtered: number; merged: number; skipped: number; errors: string[] };

function clusterKey(title: string) {
  const stop = new Set(["发布","推出","宣布","全新","正式","introduces","launches","new","the","a","an"]);
  return normalizeTitle(title).split(" ").filter((word) => word.length > 1 && !stop.has(word)).sort().slice(0, 12).join("|");
}

async function pool<T>(items: T[], concurrency: number, worker: (item: T) => Promise<void>) {
  let index = 0;
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (index < items.length) { const item = items[index++]; await worker(item); }
  }));
}

async function sources(): Promise<ExpandedSource[]> {
  return db.$queryRawUnsafe<ExpandedSource[]>(`SELECT "id","name","url","siteUrl","type"::text,"region"::text,"tier"::text,"adapterConfig","enabled","pollingMinutes","lastFetched" FROM "Source" WHERE "enabled"=true ORDER BY "region","tier","name"`);
}

async function addLink(newsItemId: string, source: ExpandedSource, entry: ExpandedEntry, canonicalUrl: string, isPrimary: boolean) {
  await db.$executeRawUnsafe(`INSERT INTO "NewsSourceLink" ("id","newsItemId","sourceId","title","url","canonicalUrl","publishedAt","excerpt","isPrimary","createdAt") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,NOW()) ON CONFLICT ("canonicalUrl") DO NOTHING`, randomUUID(), newsItemId, source.id, entry.title, entry.url, canonicalUrl, entry.publishedAt, entry.excerpt, isPrimary);
}

async function findCluster(entry: ExpandedEntry, key: string, since: Date) {
  const exact = await db.$queryRawUnsafe<Array<{ newsItemId: string }>>(`SELECT "newsItemId" FROM "NewsSourceLink" WHERE "canonicalUrl"=$1 LIMIT 1`, canonicalizeUrl(entry.url));
  if (exact[0]) return { id: exact[0].newsItemId, duplicate: true };
  const candidates = await db.$queryRawUnsafe<Array<{ id: string; originalTitle: string; rawExcerpt: string | null; region: RegionValue; tier: TierValue }>>(`SELECT n."id",n."originalTitle",n."rawExcerpt",n."region"::text,s."tier"::text FROM "NewsItem" n JOIN "Source" s ON s."id"=n."sourceId" WHERE n."publishedAt">=$1 AND (n."clusterKey"=$2 OR n."status"='PUBLISHED') ORDER BY n."publishedAt" DESC LIMIT 120`, since, key);
  const match = candidates.find((item) => item.originalTitle === entry.title || titleSimilarity(item.originalTitle, entry.title) >= .72);
  return match ? { ...match, duplicate: false } : null;
}

async function processJob(job: Job, since: Date) {
  const { source, entry, relevance } = job;
  const canonicalUrl = canonicalizeUrl(entry.url); const key = clusterKey(entry.title);
  const cluster = await findCluster(entry, key, since);
  if (cluster?.duplicate) return "skipped" as const;
  if (cluster && "region" in cluster) {
    const mixed: RegionValue = cluster.region === source.region ? source.region : "MIXED";
    const promote = tierRank[source.tier] > tierRank[cluster.tier];
    await addLink(cluster.id, source, entry, canonicalUrl, promote);
    if (promote) {
      await db.$executeRawUnsafe(`UPDATE "NewsSourceLink" SET "isPrimary"=("sourceId"=$1) WHERE "newsItemId"=$2`, source.id, cluster.id);
      await db.newsItem.update({ where: { id: cluster.id }, data: { sourceId: source.id, originalTitle: entry.title, originalUrl: entry.url, canonicalUrl, fingerprint: createFingerprint(entry.title, entry.url), rawExcerpt: entry.excerpt } });
    }
    if (entry.excerpt.length > (cluster.rawExcerpt?.length || 0) * 1.3) {
      try {
        const enriched = await enrichNews({ title: entry.title, excerpt: entry.excerpt, source: source.name });
        await db.newsItem.update({ where: { id: cluster.id }, data: { titleZh: enriched.titleZh, summaryZh: enriched.summaryZh, category: safeCategory(enriched.category), tags: enriched.tags, importance: Math.max(enriched.importance, 50), milestoneCandidate: enriched.importance >= 85 } });
      } catch { /* Existing summary remains available. */ }
    }
    await db.$executeRawUnsafe(`UPDATE "NewsItem" SET "region"=$1::"Region","supplementedAt"=NOW(),"relevance"=GREATEST("relevance",$2) WHERE "id"=$3`, mixed, relevance, cluster.id);
    return "merged" as const;
  }

  const enriched = await enrichNews({ title: entry.title, excerpt: entry.excerpt, source: source.name });
  const item = await db.newsItem.create({ data: {
    sourceId: source.id, originalTitle: entry.title, titleZh: enriched.titleZh, summaryZh: enriched.summaryZh,
    originalUrl: entry.url, canonicalUrl, fingerprint: createFingerprint(entry.title, entry.url), publishedAt: entry.publishedAt,
    day: toShanghaiDay(entry.publishedAt), category: safeCategory(enriched.category), tags: enriched.tags,
    importance: enriched.importance, milestoneCandidate: enriched.importance >= 85, rawExcerpt: entry.excerpt,
  } });
  await db.$executeRawUnsafe(`UPDATE "NewsItem" SET "region"=$1::"Region","relevance"=$2,"clusterKey"=$3 WHERE "id"=$4`, source.region, relevance, key, item.id);
  await addLink(item.id, source, entry, canonicalUrl, true);
  return "published" as const;
}

async function execute(mode: Mode, trigger: string): Promise<ExpandedResult> {
  const allSources = await sources();
  const run = await db.ingestionRun.create({ data: { trigger: `${trigger}:${mode}`, sourcesTotal: allSources.length } });
  const hours = mode === "backfill" ? 24 * 7 : 36; const since = new Date(Date.now() - hours * 3600000);
  const jobs: Job[] = []; const errors: string[] = [];
  let found = 0, filtered = 0, failed = 0, published = 0, merged = 0, skipped = 0;

  await pool(allSources, 4, async (source) => {
    try {
      const entries = (await fetchExpandedSource(source, since)).slice(0, mode === "backfill" ? 50 : 25);
      found += entries.length;
      for (const entry of entries) {
        const relevance = relevanceScore(entry, source);
        if (relevance < 35) filtered += 1; else jobs.push({ source, entry, relevance });
      }
      await db.$executeRawUnsafe(`UPDATE "Source" SET "lastFetched"=NOW(),"lastError"=NULL,"health"='HEALTHY',"lastItemCount"=$1,"updatedAt"=NOW() WHERE "id"=$2`, entries.length, source.id);
    } catch (error) {
      failed += 1; const message = error instanceof Error ? error.message : "抓取失败"; errors.push(`${source.name}: ${message}`);
      await db.$executeRawUnsafe(`UPDATE "Source" SET "lastFetched"=NOW(),"lastError"=$1,"health"=CASE WHEN "health"='FAILED' THEN 'FAILED'::"SourceHealth" ELSE 'DEGRADED'::"SourceHealth" END,"updatedAt"=NOW() WHERE "id"=$2`, message.slice(0, 500), source.id);
    }
  });

  await pool(jobs, 2, async (job) => {
    try { const result = await processJob(job, since); if (result === "published") published += 1; else if (result === "merged") merged += 1; else skipped += 1; }
    catch (error) { skipped += 1; errors.push(`${job.source.name} / ${job.entry.title}: ${error instanceof Error ? error.message : "处理失败"}`); }
  });

  await db.newsItem.deleteMany({ where: { publishedAt: { lt: retentionCutoff() } } });
  const status = failed === allSources.length ? "FAILED" : errors.length ? "PARTIAL" : "SUCCEEDED";
  await db.$executeRawUnsafe(`UPDATE "IngestionRun" SET "status"=$1::"RunStatus","sourcesFailed"=$2,"itemsFound"=$3,"itemsPublished"=$4,"itemsSkipped"=$5,"itemsFiltered"=$6,"itemsMerged"=$7,"errorSummary"=$8,"completedAt"=NOW() WHERE "id"=$9`, status, failed, found, published, skipped, filtered, merged, errors.slice(0, 40).join("\n") || null, run.id);
  return { runId: run.id, status, found, published, filtered, merged, skipped, errors };
}

export function runExpandedIngestion(mode: Mode = "incremental", trigger = "manual") {
  if (active) return active;
  active = execute(mode, trigger).finally(() => { active = null; });
  return active;
}
