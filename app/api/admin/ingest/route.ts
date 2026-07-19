import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { runIngestion } from "@/lib/ingestion";

export async function POST() {
  if (!(await isAdmin())) return NextResponse.json({ error: "未授权" }, { status: 401 });
  try { return NextResponse.json(await runIngestion("manual")); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "更新失败" }, { status: 500 }); }
}
