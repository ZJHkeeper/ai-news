import { db } from "./db";
import type { ExpandedNews, ExpandedSource, RegionValue, TierValue } from "./expanded-types";

type Row = Omit<ExpandedNews, "sources">;

export async function queryExpandedNews(options: { date?: string; category?: string; region?: RegionValue; sourceKind?: string; limit?: number } = {}): Promise<ExpandedNews[]> {
  const params: unknown[] = []; const where = [`n."status"='PUBLISHED'`, `n."publishedAt">=NOW()-INTERVAL '30 days'`];
  function add(value: unknown) { params.push(value); return `$${params.length}`; }
  if (options.date && /^\d{4}-\d{2}-\d{2}$/.test(options.date)) where.push(`n."day"=${add(options.date)}::date`);
  if (options.category) where.push(`n."category"::text=${add(options.category)}`);
  if (options.region) where.push(`n."region"::text=${add(options.region)}`);
  if (options.sourceKind) where.push(`EXISTS (SELECT 1 FROM "NewsSourceLink" lk JOIN "Source" sx ON sx."id"=lk."sourceId" WHERE lk."newsItemId"=n."id" AND sx."type"::text=${add(options.sourceKind)})`);
  const take = Math.min(options.limit || 60, 100);
  const rows = await db.$queryRawUnsafe<Row[]>(`SELECT n."id",n."titleZh",n."summaryZh",n."originalUrl",n."publishedAt",n."day",n."category"::text,n."tags",n."importance",n."milestoneCandidate",n."featured",n."region"::text,n."relevance",s."name" AS "sourceName",(SELECT COUNT(*)::int FROM "NewsSourceLink" l WHERE l."newsItemId"=n."id") AS "sourceCount" FROM "NewsItem" n JOIN "Source" s ON s."id"=n."sourceId" WHERE ${where.join(" AND ")} ORDER BY n."featured" DESC,n."importance" DESC,n."publishedAt" DESC LIMIT ${take}`, ...params);
  const hydrated = await Promise.all(rows.map(async (row) => ({ ...row, sources: await db.$queryRawUnsafe<Array<{ name: string; url: string; tier: TierValue }>>(`SELECT s."name",l."url",s."tier"::text FROM "NewsSourceLink" l JOIN "Source" s ON s."id"=l."sourceId" WHERE l."newsItemId"=$1 ORDER BY l."isPrimary" DESC,CASE s."tier" WHEN 'OFFICIAL' THEN 1 WHEN 'REGULATOR' THEN 1 WHEN 'MAJOR_MEDIA' THEN 2 WHEN 'VERTICAL_MEDIA' THEN 3 ELSE 4 END`, row.id) }))) as ExpandedNews[];
  if (options.region) return hydrated;
  const china = hydrated.filter((item) => item.region === "CHINA" || item.region === "MIXED");
  const global = hydrated.filter((item) => item.region === "GLOBAL");
  const mixed: ExpandedNews[] = [];
  while (china.length || global.length) { if (china.length) mixed.push(china.shift()!); if (global.length) mixed.push(global.shift()!); }
  return mixed.slice(0, take);
}

export async function queryExpandedSources(): Promise<Array<ExpandedSource & { health: string; lastItemCount: number; lastError: string | null }>> {
  return db.$queryRawUnsafe(`SELECT "id","name","url","siteUrl","type"::text,"region"::text,"tier"::text,"adapterConfig","enabled","pollingMinutes","lastFetched","health"::text,"lastItemCount","lastError" FROM "Source" ORDER BY "region","tier","name"`);
}
