import { CategoryFilter } from "@/components/category-filter";
import { DateRail } from "@/components/date-rail";
import { EmptyState } from "@/components/empty-state";
import { ExpandedNewsCard } from "@/components/expanded-news-card";
import { RegionFilter } from "@/components/region-filter";
import { CalendarIcon, SparkIcon } from "@/components/icons";
import { queryExpandedNews } from "@/lib/expanded-queries";
import type { RegionValue } from "@/lib/expanded-types";

export const dynamic = "force-dynamic";
export default async function ExpandedHome({ searchParams }: { searchParams: Promise<{date?:string;category?:string;region?:string}> }) {
  const params = await searchParams; const date = /^\d{4}-\d{2}-\d{2}$/.test(params.date || "") ? params.date! : new Date().toISOString().slice(0,10);
  const region = ["CHINA","GLOBAL"].includes(params.region || "") ? params.region as RegionValue : undefined;
  const items = await queryExpandedNews({ date, category: params.category, region, limit: 60 });
  const chinaCount = items.filter((item)=>item.region !== "GLOBAL").length;
  return <main><section className="expanded-hero"><div className="shell"><span className="eyebrow"><SparkIcon/> CHINA & GLOBAL AI</span><h1>全球前沿，<em>中国现场</em></h1><p>汇集官方发布、产业媒体与政策动态，合并重复报道，只留下真正与 AI 相关的变化。</p><div className="expanded-stats"><span><strong>{items.length}</strong> 今日资讯</span><span><strong>{chinaCount}</strong> 中国动态</span><span><strong>{items.reduce((sum,item)=>sum+item.sourceCount,0)}</strong> 原始信源</span></div></div></section>
    <section className="daily-section expanded-feed"><div className="shell"><div className="section-heading"><div><span className="kicker"><CalendarIcon/> 近 30 天</span><h2>AI 每日时间线</h2></div><RegionFilter active={region} date={date} category={params.category}/></div><DateRail active={date} category={params.category}/><div className="feed-toolbar"><div><strong>{date === new Date().toISOString().slice(0,10) ? "今日简报" : date}</strong><span>{items.length} 条聚合资讯</span></div><CategoryFilter active={params.category} date={date}/></div><div className="news-list">{items.length ? items.map((item,index)=><ExpandedNewsCard key={item.id} item={item} rank={index+1}/>) : <EmptyState title="当前筛选暂无资讯" text="可切换地区或等待下一轮抓取。"/>}</div></div></section>
    <style>{`.expanded-hero{padding:78px 0 68px;background:radial-gradient(circle at 78% 20%,rgba(114,87,232,.18),transparent 28%),#191625;color:#fff}.expanded-hero h1{font-family:"Noto Serif SC","Songti SC",serif;font-size:56px;letter-spacing:-.055em;margin:21px 0 14px}.expanded-hero h1 em{font-style:normal;color:#a991ff}.expanded-hero p{max-width:670px;color:#aaa4b6;line-height:1.8}.expanded-stats{display:flex;gap:32px;margin-top:30px;color:#9992a7;font-size:11px}.expanded-stats strong{color:#fff;font-size:19px;margin-right:5px}.region-filter{display:flex;gap:5px;padding:4px;background:#efedf2;border-radius:99px}.region-filter a{padding:7px 14px;border-radius:99px;font-size:11px;color:#716b78}.region-filter a.active{color:#fff;background:#25212f}.region-badge{padding:3px 7px;border-radius:99px;font-size:9px;font-weight:800}.region-badge.china{background:#fde9e6;color:#b8493c}.region-badge.global{background:#e8effe;color:#3d66ac}.region-badge.mixed{background:#efe8ff;color:#6945c5}.source-actions{display:flex;align-items:center;gap:18px}.source-actions details{position:relative;font-size:10px;color:#674acb}.source-actions summary{cursor:pointer}.source-actions details div{position:absolute;right:0;bottom:24px;min-width:190px;padding:10px;background:#fff;border:1px solid #e5e1e8;border-radius:9px;box-shadow:0 12px 35px rgba(25,20,38,.12);z-index:3}.source-actions details a{display:block;padding:5px;color:#615b68}@media(max-width:580px){.expanded-hero h1{font-size:39px}.expanded-stats{gap:14px;flex-wrap:wrap}.section-heading{align-items:flex-start;gap:20px}.source-actions{gap:8px}}`}</style>
  </main>;
}
