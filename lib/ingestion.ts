import { db } from "./db";
import { fetchFeed } from "./feeds";
import { canonicalizeUrl, createFingerprint, retentionCutoff, titleSimilarity, toShanghaiDay } from "./news-utils";
import { enrichNews } from "./llm";

export type IngestionResult = {
  runId: string;
  status: "SUCCEEDED" | "PARTIAL" | "FAILED";
  found: number;
  published: number;
  skipped: number;
  errors: string[];
};

let activeRun: Promise<IngestionResult> | null = null;

export function runIngestion(trigger: "cron" | "manual") {
  if (activeRun) return activeRun;
  activeRun = execute(trigger).finally(() => { activeRun = null; });
  return activeRun;
}

async function execute(trigger: string): Promise<IngestionResult> {
  const sources = await db.source.findMany({ where: { enabled: true }, orderBy: { name: "asc" } });
  const run = await db.ingestionRun.create({ data: { trigger, sourcesTotal: sources.length } });
  const since = new Date(Date.now() - 48 * 60 * 60 * 1000);
  let found = 0, published = 0, skipped = 0, sourcesFailed = 0;
  const errors: string[] = [];

  for (const source of sources) {
    try {
      const entries = await fetchFeed(source.url, since);
      found += entries.length;
      for (const entry of entries) {
        try {
          const canonicalUrl = canonicalizeUrl(entry.url);
          const fingerprint = createFingerprint(entry.title, entry.url);
          const exact = await db.newsItem.findFirst({ where: { OR: [{ canonicalUrl }, { fingerprint }] }, select: { id: true } });
          if (exact) { skipped += 1; continue; }

          const recent = await db.newsItem.findMany({
            where: { publishedAt: { gte: since } }, select: { originalTitle: true }, take: 100,
          });
          if (recent.some((item) => titleSimilarity(item.originalTitle, entry.title) >= 0.82)) { skipped += 1; continue; }

          const enriched = await enrichNews({ title: entry.title, excerpt: entry.excerpt, source: source.name });
          await db.newsItem.create({ data: {
            sourceId: source.id,
            originalTitle: entry.title,
            titleZh: enriched.titleZh,
            summaryZh: enriched.summaryZh,
            originalUrl: entry.url,
            canonicalUrl,
            fingerprint,
            publishedAt: entry.publishedAt,
            day: toShanghaiDay(entry.publishedAt),
            category: enriched.category,
            tags: enriched.tags,
            importance: enriched.importance,
            milestoneCandidate: enriched.importance >= 85,
            rawExcerpt: entry.excerpt,
          } });
          published += 1;
        } catch (error) {
          skipped += 1;
          errors.push(`${source.name} / ${entry.title}: ${error instanceof Error ? error.message : "处理失败"}`);
        }
      }
      await db.source.update({ where: { id: source.id }, data: { lastFetched: new Date(), lastError: null } });
    } catch (error) {
      sourcesFailed += 1;
      const message = error instanceof Error ? error.message : "抓取失败";
      errors.push(`${source.name}: ${message}`);
      await db.source.update({ where: { id: source.id }, data: { lastFetched: new Date(), lastError: message.slice(0, 500) } });
    }
  }

  await db.newsItem.deleteMany({ where: { publishedAt: { lt: retentionCutoff() } } });
  const status = sources.length > 0 && sourcesFailed === sources.length ? "FAILED" : errors.length ? "PARTIAL" : "SUCCEEDED";
  await db.ingestionRun.update({ where: { id: run.id }, data: {
    status, sourcesFailed, itemsFound: found, itemsPublished: published, itemsSkipped: skipped,
    errorSummary: errors.length ? errors.slice(0, 30).join("\n") : null, completedAt: new Date(),
  } });
  return { runId: run.id, status, found, published, skipped, errors };
}
