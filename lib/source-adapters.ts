import { fetchFeed } from "./feeds";
import type { ExpandedEntry, ExpandedSource } from "./expanded-types";

const USER_AGENT = "AI-News-Radar/2.0 (+personal research aggregator)";

function clean(value = "") {
  return value.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim().slice(0, 3000);
}

async function request(url: string, attempts = 2): Promise<Response> {
  let last: unknown;
  for (let index = 0; index < attempts; index += 1) {
    try {
      const response = await fetch(url, { headers: { "user-agent": USER_AGENT, accept: "application/json,text/html,application/xml;q=0.9,*/*;q=0.8" }, signal: AbortSignal.timeout(20000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response;
    } catch (error) {
      last = error;
      if (index + 1 < attempts) await new Promise((resolve) => setTimeout(resolve, 500 * (index + 1)));
    }
  }
  throw last;
}

function dateFrom(value: unknown): Date | null {
  if (typeof value === "number" || (typeof value === "string" && /^\d{10,13}$/.test(value))) {
    const number = Number(value); const date = new Date(number < 1e12 ? number * 1000 : number);
    return Number.isNaN(date.valueOf()) ? null : date;
  }
  if (typeof value !== "string") return null;
  const date = new Date(value.replace(/年|月/g, "-").replace(/日/g, ""));
  return Number.isNaN(date.valueOf()) ? null : date;
}

async function fetchJson(source: ExpandedSource, since: Date): Promise<ExpandedEntry[]> {
  const json = await (await request(source.url)).json() as any;
  const config = source.adapterConfig || {};
  let items: any[] = [];
  if (config.kind === "sina") items = json?.result?.data || json?.result?.list || [];
  else items = json?.items || json?.data?.items || json?.data || json?.results || [];
  return items.slice(0, 50).flatMap((item) => {
    const title = clean(String(item.title || item.name || ""));
    const url = String(item.url || item.link || item.docurl || "");
    const publishedAt = dateFrom(item.ctime || item.pubDate || item.publishedAt || item.date || item.time);
    if (!title || !url || !publishedAt || publishedAt < since) return [];
    return [{ title, url, publishedAt, excerpt: clean(String(item.intro || item.summary || item.description || item.title || "")) }];
  });
}

async function fetchHtml(source: ExpandedSource, since: Date): Promise<ExpandedEntry[]> {
  const html = await (await request(source.url)).text();
  const entries: ExpandedEntry[] = [];
  const anchor = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;
  while ((match = anchor.exec(html)) && entries.length < 50) {
    const title = clean(match[2]);
    if (title.length < 8) continue;
    let url: string;
    try { url = new URL(match[1], source.siteUrl).toString(); } catch { continue; }
    const context = html.slice(Math.max(0, match.index - 180), Math.min(html.length, anchor.lastIndex + 220));
    const dateMatch = context.match(/20\d{2}[-/.年]\d{1,2}[-/.月]\d{1,2}(?:日)?(?:\s+\d{1,2}:\d{2})?/);
    const publishedAt = dateMatch ? dateFrom(dateMatch[0]) : null;
    if (!publishedAt || publishedAt < since) continue;
    entries.push({ title, url, publishedAt, excerpt: title });
  }
  return [...new Map(entries.map((item) => [item.url, item])).values()];
}

async function fetchSitemap(source: ExpandedSource, since: Date): Promise<ExpandedEntry[]> {
  const xml = await (await request(source.url)).text();
  return [...xml.matchAll(/<url>[\s\S]*?<loc>([\s\S]*?)<\/loc>[\s\S]*?<lastmod>([\s\S]*?)<\/lastmod>[\s\S]*?<\/url>/gi)].slice(0, 50).flatMap((match) => {
    const publishedAt = dateFrom(clean(match[2]));
    if (!publishedAt || publishedAt < since) return [];
    const url = clean(match[1]);
    const title = decodeURIComponent(new URL(url).pathname.split("/").filter(Boolean).pop() || url).replace(/[-_]/g, " ");
    return [{ title, url, publishedAt, excerpt: title }];
  });
}

export async function fetchExpandedSource(source: ExpandedSource, since: Date): Promise<ExpandedEntry[]> {
  if (source.type === "JSON_API") return fetchJson(source, since);
  if (source.type === "HTML_LIST") return fetchHtml(source, since);
  if (source.type === "SITEMAP") return fetchSitemap(source, since);
  return fetchFeed(source.url, since);
}

const AI_TERMS = ["人工智能","大模型","模型","智能体","生成式","算力","芯片","机器人","深度学习","机器学习","推理","多模态","ai "," ai","llm","agent","model","gpu","nvidia","openai","deepseek","qwen","通义","文心","豆包","kimi","智谱","minimax","混元","盘古","星火"];
const NOISE_TERMS = ["彩票","星座","减肥","房价","穿搭","电视剧","综艺","游戏攻略"];

export function relevanceScore(entry: Pick<ExpandedEntry, "title" | "excerpt">, source: Pick<ExpandedSource, "tier">): number {
  const text = ` ${entry.title} ${entry.excerpt} `.toLowerCase();
  if (NOISE_TERMS.some((term) => text.includes(term))) return 0;
  const hits = AI_TERMS.filter((term) => text.includes(term)).length;
  return Math.min(100, hits * 24 + (source.tier === "OFFICIAL" || source.tier === "REGULATOR" ? 18 : 0));
}
