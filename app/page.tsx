import Link from "next/link";
import type { Category } from "@prisma/client";
import { db } from "@/lib/db";
import { CATEGORY_LABELS } from "@/lib/constants";
import { retentionCutoff, safeCategory, toShanghaiDay } from "@/lib/news-utils";
import { CategoryFilter } from "@/components/category-filter";
import { DateRail } from "@/components/date-rail";
import { EmptyState } from "@/components/empty-state";
import { NewsCard } from "@/components/news-card";
import { ArrowIcon, CalendarIcon, SparkIcon, TimelineIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

function validDate(value?: string) { return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : new Date().toISOString().slice(0, 10); }

export default async function Home({ searchParams }: { searchParams: Promise<{ date?: string; category?: string }> }) {
  const params = await searchParams;
  const date = validDate(params.date)!;
  const category = params.category ? safeCategory(params.category) : undefined;
  const day = new Date(`${date}T00:00:00.000Z`);
  const [items, total30, candidates, categories] = await Promise.all([
    db.newsItem.findMany({ where: { day, status: "PUBLISHED", ...(category ? { category } : {}) }, include: { source: true }, orderBy: [{ featured: "desc" }, { importance: "desc" }, { publishedAt: "desc" }] }),
    db.newsItem.count({ where: { status: "PUBLISHED", publishedAt: { gte: retentionCutoff() } } }),
    db.newsItem.count({ where: { status: "PUBLISHED", milestoneCandidate: true, publishedAt: { gte: retentionCutoff() } } }),
    db.newsItem.groupBy({ by: ["category"], where: { status: "PUBLISHED", publishedAt: { gte: retentionCutoff() } }, _count: true }),
  ]);
  const displayDate = new Intl.DateTimeFormat("zh-CN", { timeZone: "UTC", year: "numeric", month: "long", day: "numeric", weekday: "long" }).format(day);
  const isToday = toShanghaiDay(new Date()).getTime() === day.getTime();
  const dominant = categories.sort((a, b) => b._count - a._count)[0]?.category as Category | undefined;

  return <main>
    <section className="hero shell">
      <div className="eyebrow"><span className="live-dot"/> AI DAILY BRIEF</div>
      <div className="hero-grid">
        <div>
          <h1>看见 AI 的<br/><em>今天与未来</em></h1>
          <p className="hero-copy">从全球一手信源中提炼真正重要的变化。<br/>每日中文整理，持续更新。</p>
        </div>
        <aside className="signal-panel">
          <div className="signal-head"><SparkIcon/><span>30 天信号概览</span></div>
          <div className="stats"><div><strong>{total30}</strong><span>条资讯</span></div><div><strong>{candidates}</strong><span>重要信号</span></div><div><strong>{dominant ? CATEGORY_LABELS[dominant] : "—"}</strong><span>热门领域</span></div></div>
          <Link href="/timeline">浏览 AI 大事记 <ArrowIcon/></Link>
        </aside>
      </div>
      <div className="orb orb-one"/><div className="orb orb-two"/>
    </section>

    <section className="daily-section">
      <div className="shell">
        <div className="section-heading">
          <div><span className="kicker"><CalendarIcon/> 近 30 天</span><h2>每日时间线</h2></div>
          <p>每一天，都是变化发生的现场</p>
        </div>
        <DateRail active={date} category={category}/>
        <div className="feed-toolbar">
          <div><strong>{isToday ? "今日简报" : displayDate}</strong><span>{items.length} 条精选资讯</span></div>
          <CategoryFilter active={category} date={date}/>
        </div>
        <div className="news-list">
          {items.length ? items.map((item, index) => <NewsCard item={item} rank={index + 1} key={item.id}/>) : <EmptyState title={category ? `暂无${CATEGORY_LABELS[category]}资讯` : undefined}/>} 
        </div>
      </div>
    </section>

    <section className="timeline-cta shell">
      <div className="cta-icon"><TimelineIcon/></div><div><span>从 2025 开始记录</span><h2>那些真正改变 AI 的时刻</h2><p>不是每条新闻都会成为历史。我们持续筛选、核验并保留技术演进的重要坐标。</p></div><Link className="button light" href="/timeline">查看完整大事记 <ArrowIcon/></Link>
    </section>
  </main>;
}
