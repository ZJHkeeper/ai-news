"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CATEGORY_LABELS } from "@/lib/constants";
import { RefreshIcon, ShieldIcon, SparkIcon } from "./icons";

type SourceData = { id: string; name: string; url: string; enabled: boolean; lastFetched: string | null; lastError: string | null };
type NewsData = { id: string; titleZh: string; summaryZh: string; status: "PUBLISHED"|"HIDDEN"|"DRAFT"; featured: boolean; milestoneCandidate: boolean; category: keyof typeof CATEGORY_LABELS; source: { name: string }; publishedAt: string };
type RunData = { id: string; status: string; trigger: string; itemsFound: number; itemsPublished: number; sourcesFailed: number; startedAt: string };

export function AdminDashboard({ sources, news, runs }: { sources: SourceData[]; news: NewsData[]; runs: RunData[] }) {
  const router = useRouter(); const [pending, startTransition] = useTransition(); const [message, setMessage] = useState("");
  async function action(url: string, method = "POST", body?: unknown) {
    setMessage("");
    const response = await fetch(url, { method, headers: body ? { "content-type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
    const data = await response.json();
    if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "操作失败");
    return data;
  }
  function run(fn: () => Promise<unknown>, success: string) {
    startTransition(async () => { try { await fn(); setMessage(success); router.refresh(); } catch (error) { setMessage(error instanceof Error ? error.message : "操作失败"); } });
  }
  return <div className="admin-layout">
    <aside className="admin-sidebar"><div><span className="admin-badge"><ShieldIcon/> 私密控制台</span><h1>内容管理</h1><p>聚合、校正并保留真正重要的 AI 信号。</p></div><form action="/api/admin/logout" method="post"><button className="text-button">退出管理</button></form></aside>
    <div className="admin-main">
      <section className="admin-topbar"><div><span>系统状态</span><strong><i/> 正常运行</strong></div><button className="button primary" disabled={pending} onClick={() => run(() => action("/api/admin/ingest"), "更新完成")}>{pending ? "处理中…" : <><RefreshIcon/> 立即更新</>}</button></section>
      {message && <div className="admin-message">{message}</div>}
      <section className="admin-section"><div className="admin-section-head"><div><span>待处理信号</span><h2>最新资讯</h2></div><small>可置顶、下架、重新整理或确认大事记</small></div>
        <div className="admin-news-list">{news.length ? news.map((item) => <article key={item.id} className="admin-news"><div><span className="category-tag blue">{CATEGORY_LABELS[item.category]}</span><small>{item.source.name}</small><h3>{item.titleZh}</h3><p>{item.summaryZh}</p></div><div className="admin-actions">
          <button disabled={pending} onClick={() => run(() => action(`/api/admin/news/${item.id}`, "PATCH", { featured: !item.featured }), item.featured ? "已取消置顶" : "已置顶")}>{item.featured ? "取消置顶" : "置顶"}</button>
          <button disabled={pending} onClick={() => run(() => action(`/api/admin/news/${item.id}/reprocess`), "已重新整理")}>重新整理</button>
          {item.milestoneCandidate && <button className="accent" disabled={pending} onClick={() => run(() => action("/api/admin/milestones", "POST", { newsItemId: item.id }), "已加入大事记")}><SparkIcon/> 确认为大事记</button>}
          <button disabled={pending} onClick={() => run(() => action(`/api/admin/news/${item.id}`, "PATCH", { status: item.status === "HIDDEN" ? "PUBLISHED" : "HIDDEN" }), item.status === "HIDDEN" ? "已发布" : "已下架")}>{item.status === "HIDDEN" ? "恢复发布" : "下架"}</button>
        </div></article>) : <p className="muted-box">暂无资讯，点击“立即更新”开始聚合。</p>}</div>
      </section>
      <section className="admin-grid">
        <div className="admin-section"><div className="admin-section-head"><div><span>抓取配置</span><h2>信息来源</h2></div></div><div className="source-list">{sources.map((source) => <div className="source-row" key={source.id}><div><strong>{source.name}</strong><span>{source.lastError ? `异常：${source.lastError}` : source.lastFetched ? `最近更新 ${new Date(source.lastFetched).toLocaleString("zh-CN")}` : "等待首次更新"}</span></div><button className={source.enabled ? "toggle on" : "toggle"} aria-label={`${source.enabled ? "停用" : "启用"}${source.name}`} disabled={pending} onClick={() => run(() => action(`/api/admin/sources/${source.id}`, "PATCH", { enabled: !source.enabled }), "来源配置已更新")}><i/></button></div>)}</div></div>
        <div className="admin-section"><div className="admin-section-head"><div><span>最近执行</span><h2>任务日志</h2></div></div><div className="run-list">{runs.map((run) => <div key={run.id}><span className={`run-status ${run.status.toLowerCase()}`}>{run.status}</span><div><strong>{run.trigger === "cron" ? "定时任务" : "手动更新"}</strong><small>{new Date(run.startedAt).toLocaleString("zh-CN")} · 发现 {run.itemsFound} / 发布 {run.itemsPublished}{run.sourcesFailed ? ` / ${run.sourcesFailed} 个来源失败` : ""}</small></div></div>)}</div></div>
      </section>
    </div>
  </div>;
}
