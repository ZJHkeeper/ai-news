import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname; const url = request.nextUrl.clone();
  if (path === "/") url.pathname = "/expanded";
  else if (path.startsWith("/daily/")) url.pathname = `/expanded${path}`;
  else if (path === "/api/news") url.pathname = "/api/v2/news";
  else if (path === "/api/cron/daily") url.pathname = "/api/v2/ingest";
  else if (path === "/admin" && request.cookies.has("ai_news_admin")) url.pathname = "/expanded-admin";
  else return NextResponse.next();
  return NextResponse.rewrite(url);
}

export const config = { matcher: ["/", "/daily/:path*", "/api/news", "/api/cron/daily", "/admin"] };
