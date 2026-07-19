import { NextRequest, NextResponse } from "next/server";
import { runIngestion } from "@/lib/ingestion";

async function handler(request: NextRequest) {
  const supplied = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || request.nextUrl.searchParams.get("secret");
  if (!process.env.CRON_SECRET || supplied !== process.env.CRON_SECRET) return NextResponse.json({ error: "未授权" }, { status: 401 });
  try { return NextResponse.json(await runIngestion("cron")); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "任务失败" }, { status: 500 }); }
}

export const GET = handler;
export const POST = handler;
