import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { AdminDashboard } from "@/components/admin-dashboard";
import { ShieldIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdmin())) return <main className="login-page"><div className="login-card"><span className="login-icon"><ShieldIcon/></span><span className="eyebrow">PRIVATE CONSOLE</span><h1>管理控制台</h1><p>请输入环境变量中配置的私密管理口令。</p><form action="/api/admin/login" method="post"><label htmlFor="token">管理口令</label><input id="token" name="token" type="password" autoComplete="current-password" required placeholder="••••••••••••"/><button className="button primary" type="submit">安全进入</button></form><small>会话将在 12 小时后自动失效，口令不会保存在浏览器地址中。</small></div></main>;
  const [sources, news, runs] = await Promise.all([
    db.source.findMany({ orderBy: { name: "asc" } }),
    db.newsItem.findMany({ include: { source: { select: { name: true } } }, orderBy: { publishedAt: "desc" }, take: 20 }),
    db.ingestionRun.findMany({ orderBy: { startedAt: "desc" }, take: 8 }),
  ]);
  return <main className="admin-page"><AdminDashboard sources={sources.map((s) => ({ ...s, lastFetched: s.lastFetched?.toISOString() || null }))} news={news.map((n) => ({ ...n, publishedAt: n.publishedAt.toISOString() }))} runs={runs.map((r) => ({ ...r, startedAt: r.startedAt.toISOString() }))}/></main>;
}
