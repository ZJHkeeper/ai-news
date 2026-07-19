import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

const updateSchema = z.object({
  titleZh: z.string().min(2).max(120).optional(),
  summaryZh: z.string().min(10).max(1000).optional(),
  status: z.enum(["PUBLISHED", "HIDDEN", "DRAFT"]).optional(),
  featured: z.boolean().optional(),
});

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "未授权" }, { status: 401 });
  const parsed = updateSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const { id } = await context.params;
  const item = await db.newsItem.update({ where: { id }, data: parsed.data });
  revalidatePath("/"); revalidatePath("/admin");
  return NextResponse.json({ item });
}
