import Link from "next/link";
import { db } from "@/lib/db";
import { CATEGORY_COLORS, CATEGORY_LABELS } from "@/lib/constants";
import { safeCategory } from "@/lib/news-utils";
import { CategoryFilter } from "@/components/category-filter";
import { EmptyState } from "@/components/empty-state";
import { ExternalIcon, SparkIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function TimelinePage({ searchParams }: { searchParams: Promise<{ year?: string; category?: string }> }) {
  const params = await searchParams;
  const currentYear = new Date().getFullYear();
  const year = Math.min(Math.max(Number(params.year) || currentYear, 2025), currentYear);
  const category = params.category ? safeCategory(params.category) : undefined;
  const items = await db.milestone.findMany({ where: {
    confirmed: true, eventDate: { gte: new Date(`${year}-01-01T00:00:00.000Z`), lt: new Date(`${year + 1}-01-01T00:00:00.000Z`) }, ...(category ? { category } : {}),
  }, orderBy: { eventDate: "desc" } });
  const years = Array.from({ length: currentYear - 2024 }, (_, index) => currentYear - index);
  return <main>
    <section className="timeline-hero">
      <div className="shell"><span className="eyebrow"><SparkIcon/> THE MOMENTS THAT MATTER</span><h1>AI 大事记</h1><p>记录那些让技术路线、产品形态与产业格局<br/>从此不同的关键时刻。</p><div className="hero-year">{year}</div></div>
    </section>
    <section className="shell timeline-content">
      <div className="timeline-toolbar"><div className="year-tabs">{years.map((item) => <Link key={item} className={item === year ? "active" : ""} href={`/timeline?year=${item}${category ? `&category=${category}` : ""}`}>{item}</Link>)}</div><CategoryFilter active={category} basePath="/timeline" year={year}/></div>
      {items.length ? <div className="milestone-list">{items.map((item, index) => {
        const date = new Intl.DateTimeFormat("zh-CN", { timeZone: "UTC", month: "2-digit", day: "2-digit" }).format(item.eventDate).replace("/", ".");
        return <article className="milestone" key={item.id}>
          <div className="milestone-date"><strong>{date}</strong><span>{item.eventDate.getUTCFullYear()}</span></div>
          <div className="milestone-node"><span>{index + 1}</span></div>
          <div className="milestone-card"><span className={`category-tag ${CATEGORY_COLORS[item.category]}`}>{CATEGORY_LABELS[item.category]}</span><h2>{item.title}</h2><p>{item.description}</p><a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">查看官方来源 <ExternalIcon/></a></div>
        </article>;
      })}</div> : <EmptyState title="这一筛选下还没有大事记" text="切换年份或分类，查看其他重要时刻。"/>}
    </section>
  </main>;
}
