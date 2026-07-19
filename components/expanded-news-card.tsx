import { CATEGORY_COLORS, CATEGORY_LABELS } from "@/lib/constants";
import type { ExpandedNews } from "@/lib/expanded-types";
import { ExternalIcon, SparkIcon } from "./icons";

export function ExpandedNewsCard({ item, rank }: { item: ExpandedNews; rank: number }) {
  const category = item.category as keyof typeof CATEGORY_LABELS;
  const time = new Intl.DateTimeFormat("zh-CN", { timeZone: "Asia/Shanghai", hour: "2-digit", minute: "2-digit", hour12: false }).format(item.publishedAt);
  return <article className={`news-card ${item.featured ? "featured" : ""}`}>
    <div className="news-card-top"><div className="news-meta"><span className="rank">{String(rank).padStart(2,"0")}</span><span className={`category-tag ${CATEGORY_COLORS[category]}`}>{CATEGORY_LABELS[category]}</span><span className={`region-badge ${item.region.toLowerCase()}`}>{item.region === "CHINA" ? "中国" : item.region === "MIXED" ? "中外" : "全球"}</span><span className="source-name">{item.sourceName}</span><span>·</span><time>{time}</time></div>{item.milestoneCandidate && <span className="candidate"><SparkIcon/> 大事记候选</span>}</div>
    <h2><a href={item.originalUrl} target="_blank" rel="noopener noreferrer">{item.titleZh}</a></h2><p>{item.summaryZh}</p>
    <div className="news-footer"><div className="tags">{item.tags.slice(0,4).map((tag)=><span key={tag}>#{tag}</span>)}</div><div className="source-actions">{item.sourceCount > 1 && <details><summary>另有 {item.sourceCount-1} 个来源</summary><div>{item.sources.map((source)=><a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">{source.name}</a>)}</div></details>}<a className="source-link" href={item.originalUrl} target="_blank" rel="noopener noreferrer">查看原文 <ExternalIcon/></a></div></div>
  </article>;
}
