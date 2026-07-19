import Link from "next/link";
export default function NotFound() { return <main className="shell page"><div className="empty-state"><h1>页面走丢了</h1><p>这里暂时没有你要找的内容。</p><Link className="button primary" href="/">回到首页</Link></div></main>; }
