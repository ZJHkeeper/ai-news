export type RegionValue = "CHINA" | "GLOBAL" | "MIXED";
export type TierValue = "OFFICIAL" | "REGULATOR" | "MAJOR_MEDIA" | "VERTICAL_MEDIA" | "COMMUNITY";
export type AdapterValue = "RSS" | "ATOM" | "JSON_API" | "HTML_LIST" | "SITEMAP" | "GITHUB_RELEASES";

export type ExpandedSource = {
  id: string; name: string; url: string; siteUrl: string; type: AdapterValue;
  region: RegionValue; tier: TierValue; adapterConfig: Record<string, unknown> | null;
  enabled: boolean; pollingMinutes: number; lastFetched: Date | null;
};

export type ExpandedEntry = { title: string; url: string; publishedAt: Date; excerpt: string };

export type ExpandedNews = {
  id: string; titleZh: string; summaryZh: string; originalUrl: string; publishedAt: Date;
  day: Date; category: string; tags: string[]; importance: number; milestoneCandidate: boolean;
  featured: boolean; region: RegionValue; relevance: number; sourceName: string; sourceCount: number;
  sources: Array<{ name: string; url: string; tier: TierValue }>;
};
