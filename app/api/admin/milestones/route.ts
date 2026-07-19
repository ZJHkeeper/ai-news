import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { safeCategory } from "@/lib/news-utils";

const schema = z.object({
  newsItemId: z.string().min(1),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export async function POST(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "未授权" }, { status: 401 });
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "参数无效" }, { status: 400 });
  const news = await db.newsItem.findUniqueOrThrow({ where: { id: parsed.data.newsItemId } });
  const milestone = await db.milestone.upsert({
    where: { newsItemId: news.id },
    update: { confirmed: true },
    create: {
      newsItemId: news.id,
      eventDate: parsed.data.eventDate ? new Date(`${parsed.data.eventDate}T00:00:00.000Z`) : news.day,
      title: news.titleZh, description: news.summaryZh, category: safeCategory(news.category), sourceUrl: news.originalUrl, confirmed: true,
    },
  });
  revalidatePath("/timeline"); revalidatePath("/admin");
  return NextResponse.json({ milestone });
}
