import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { enrichNews } from "@/lib/llm";

export async function POST(_: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "未授权" }, { status: 401 });
  const { id } = await context.params;
  const item = await db.newsItem.findUniqueOrThrow({ where: { id }, include: { source: true } });
  const enriched = await enrichNews({ title: item.originalTitle, excerpt: item.rawExcerpt || item.originalTitle, source: item.source.name });
  const updated = await db.newsItem.update({ where: { id }, data: { ...enriched, milestoneCandidate: enriched.importance >= 85 } });
  revalidatePath("/"); revalidatePath("/admin");
  return NextResponse.json({ item: updated });
}
