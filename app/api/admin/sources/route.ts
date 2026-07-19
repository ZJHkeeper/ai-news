import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

const schema = z.object({ name: z.string().min(2).max(80), url: z.string().url(), siteUrl: z.string().url(), type: z.enum(["RSS", "ATOM"]).default("RSS") });

export async function POST(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "未授权" }, { status: 401 });
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "来源信息无效" }, { status: 400 });
  const source = await db.source.create({ data: parsed.data });
  revalidatePath("/admin");
  return NextResponse.json({ source }, { status: 201 });
}
