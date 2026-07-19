import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "AI 资讯雷达", template: "%s · AI 资讯雷达" },
  description: "每天更新的全球 AI 资讯与重大变革时间线。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body><SiteHeader />{children}<footer className="site-footer"><div className="shell"><span>AI 资讯雷达</span><p>追踪技术浪潮，保留重要坐标。</p><span>每日 08:00 更新</span></div></footer></body></html>;
}
