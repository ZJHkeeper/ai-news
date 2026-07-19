import Parser from "rss-parser";

export type FeedEntry = {
  title: string;
  url: string;
  publishedAt: Date;
  excerpt: string;
};

const parser = new Parser({ timeout: 20000, headers: { "User-Agent": "AI-News-Radar/1.0 (+local news aggregator)" } });

function text(value = "") {
  return value.replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim().slice(0, 3000);
}

export async function fetchFeed(url: string, since: Date): Promise<FeedEntry[]> {
  const feed = await parser.parseURL(url);
  return feed.items.flatMap((item) => {
    const link = item.link || item.guid;
    const dateValue = item.isoDate || item.pubDate;
    if (!item.title || !link || !dateValue) return [];
    const publishedAt = new Date(dateValue);
    if (Number.isNaN(publishedAt.valueOf()) || publishedAt < since) return [];
    return [{
      title: text(item.title), url: link, publishedAt,
      excerpt: text(item.contentSnippet || item.content || item.summary || item.title),
    }];
  });
}
