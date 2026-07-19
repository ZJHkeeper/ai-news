import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { runExpandedIngestion } from "@/lib/expanded-ingestion";

export async function POST(request: NextRequest) {
  const cronToken = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const authorized = (cronToken && cronToken === process.env.CRON_SECRET) || await isAdmin();
  if (!authorized) return NextResponse.json({ error: "未授权" }, { status: 401 });
  const mode = request.nextUrl.searchParams.get("mode") === "backfill" ? "backfill" : "incremental";
  try { return NextResponse.json(await runExpandedIngestion(mode, cronToken ? "cron" : "manual")); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "任务失败" }, { status: 500 }); }
}
