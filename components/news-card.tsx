import type { NewsItem, Source } from "@prisma/client";
import { CATEGORY_COLORS, CATEGORY_LABELS } from "@/lib/constants";
import { ExternalIcon, SparkIcon } from "./icons";

type Item = NewsItem & { source: Pick<Source, "name" | "siteUrl"> };

export function NewsCard({ item, rank }: { item: Item; rank?: number }) {
  const time = new Intl.DateTimeFormat("zh-CN", { timeZone: "Asia/Shanghai", hour: "2-digit", minute: "2-digit", hour12: false }).format(item.publishedAt);
  return <article className={`news-card ${item.featured ? "featured" : ""}`}>
    <div className="news-card-top">
      <div className="news-meta">
        {rank && <span className="rank">{String(rank).padStart(2, "0")}</span>}
        <span className={`category-tag ${CATEGORY_COLORS[item.category]}`}>{CATEGORY_LABELS[item.category]}</span>
        <span className="source-name">{item.source.name}</span>
        <span className="meta-dot">·</span><time>{time}</time>
      </div>
      {item.milestoneCandidate && <span className="candidate"><SparkIcon /> 大事记候选</span>}
    </div>
    <h2><a href={item.originalUrl} target="_blank" rel="noopener noreferrer">{item.titleZh}</a></h2>
    <p>{item.summaryZh}</p>
    <div className="news-footer">
      <div className="tags">{item.tags.slice(0, 4).map((tag) => <span key={tag}>#{tag}</span>)}</div>
      <a className="source-link" href={item.originalUrl} target="_blank" rel="noopener noreferrer">查看原文 <ExternalIcon /></a>
    </div>
  </article>;
}
