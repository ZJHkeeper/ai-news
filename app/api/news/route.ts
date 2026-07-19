import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { safeCategory, retentionCutoff } from "@/lib/news-utils";

export async function GET(request: NextRequest) {
  const search = request.nextUrl.searchParams;
  const date = search.get("date");
  const category = search.get("category");
  const cursor = search.get("cursor");
  const limit = Math.min(Math.max(Number(search.get("limit") || 20), 1), 50);
  const day = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T00:00:00.000Z`) : undefined;

  const items = await db.newsItem.findMany({
    where: {
      status: "PUBLISHED",
      publishedAt: { gte: retentionCutoff() },
      ...(day ? { day } : {}),
      ...(category ? { category: safeCategory(category) } : {}),
    },
    include: { source: { select: { name: true, siteUrl: true } } },
    orderBy: [{ featured: "desc" }, { publishedAt: "desc" }],
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  });
  const hasMore = items.length > limit;
  const page = hasMore ? items.slice(0, limit) : items;
  return NextResponse.json({ items: page, nextCursor: hasMore ? page.at(-1)?.id : null });
}
