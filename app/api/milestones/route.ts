import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { safeCategory } from "@/lib/news-utils";

export async function GET(request: NextRequest) {
  const year = Number(request.nextUrl.searchParams.get("year"));
  const category = request.nextUrl.searchParams.get("category");
  const items = await db.milestone.findMany({
    where: {
      confirmed: true,
      ...(Number.isInteger(year) && year >= 2025 ? {
        eventDate: { gte: new Date(`${year}-01-01T00:00:00.000Z`), lt: new Date(`${year + 1}-01-01T00:00:00.000Z`) },
      } : {}),
      ...(category ? { category: safeCategory(category) } : {}),
    },
    orderBy: { eventDate: "desc" },
  });
  return NextResponse.json({ items });
}
