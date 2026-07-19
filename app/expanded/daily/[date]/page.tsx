import { notFound } from "next/navigation";
import { CategoryFilter } from "@/components/category-filter";
import { EmptyState } from "@/components/empty-state";
import { ExpandedNewsCard } from "@/components/expanded-news-card";
import { RegionFilter } from "@/components/region-filter";
import { CalendarIcon } from "@/components/icons";
import { queryExpandedNews } from "@/lib/expanded-queries";
import type { RegionValue } from "@/lib/expanded-types";

export const dynamic = "force-dynamic";
export default async function ExpandedDaily({ params, searchParams }: { params: Promise<{date:string}>; searchParams: Promise<{category?:string;region?:string}> }) {
  const { date } = await params; const query = await searchParams; if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) notFound();
  const region = ["CHINA","GLOBAL"].includes(query.region || "") ? query.region as RegionValue : undefined;
  const items = await queryExpandedNews({ date, category: query.category, region, limit: 100 });
  const label = new Intl.DateTimeFormat("zh-CN",{timeZone:"UTC",year:"numeric",month:"long",day:"numeric",weekday:"long"}).format(new Date(`${date}T00:00:00Z`));
  return <main className="shell page"><header className="page-heading"><span className="kicker"><CalendarIcon/> 每日归档</span><h1>{label}</h1><p>中国与全球 AI 产业动态，共 {items.length} 条聚合资讯。</p></header><div className="archive-filters"><RegionFilter active={region} date={date} category={query.category}/><CategoryFilter active={query.category} basePath={`/daily/${date}`}/></div><div className="news-list archive-list">{items.length ? items.map((item,index)=><ExpandedNewsCard key={item.id} item={item} rank={index+1}/>) : <EmptyState/>}</div><style>{`.archive-filters{display:flex;justify-content:space-between;gap:20px;align-items:center}@media(max-width:700px){.archive-filters{align-items:flex-start;flex-direction:column}}`}</style></main>;
}
