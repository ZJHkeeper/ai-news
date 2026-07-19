import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { safeCategory } from "@/lib/news-utils";
import { CategoryFilter } from "@/components/category-filter";
import { EmptyState } from "@/components/empty-state";
import { NewsCard } from "@/components/news-card";
import { CalendarIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function DailyPage({ params, searchParams }: { params: Promise<{ date: string }>; searchParams: Promise<{ category?: string }> }) {
  const { date } = await params; const query = await searchParams;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) notFound();
  const category = query.category ? safeCategory(query.category) : undefined;
  const day = new Date(`${date}T00:00:00.000Z`);
  const items = await db.newsItem.findMany({ where: { day, status: "PUBLISHED", ...(category ? { category } : {}) }, include: { source: true }, orderBy: [{ featured: "desc" }, { importance: "desc" }, { publishedAt: "desc" }] });
  const label = new Intl.DateTimeFormat("zh-CN", { timeZone: "UTC", year: "numeric", month: "long", day: "numeric", weekday: "long" }).format(day);
  return <main className="shell page">
    <header className="page-heading"><span className="kicker"><CalendarIcon/> 每日归档</span><h1>{label}</h1><p>这一天值得关注的 AI 进展，共 {items.length} 条。</p></header>
    <CategoryFilter active={category} basePath={`/daily/${date}`}/>
    <div className="news-list archive-list">{items.length ? items.map((item, index) => <NewsCard item={item} rank={index + 1} key={item.id}/>) : <EmptyState/>}</div>
  </main>;
}
