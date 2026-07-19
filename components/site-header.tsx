import Link from "next/link";
import { SparkIcon } from "./icons";

export function SiteHeader() {
  return <header className="site-header">
    <div className="shell header-inner">
      <Link href="/" className="brand" aria-label="AI 资讯雷达首页">
        <span className="brand-mark"><SparkIcon /></span>
        <span>AI 资讯雷达</span>
      </Link>
      <nav className="main-nav" aria-label="主导航">
        <Link href="/">每日资讯</Link>
        <Link href="/timeline">AI 大事记</Link>
        <Link href="/admin" className="admin-link">管理</Link>
      </nav>
    </div>
  </header>;
}
