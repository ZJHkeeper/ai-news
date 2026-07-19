import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, createAdminSession } from "@/lib/auth";
import { db } from "@/lib/db";

function hashToken(token: string) {
  return createHmac("sha256", process.env.SESSION_SECRET || "local-ai-news")
    .update(token)
    .digest("hex");
}

function isLocalRequest(request: NextRequest) {
  const host = request.headers.get("host")?.split(":")[0].toLowerCase();
  const origin = request.headers.get("origin");
  return (host === "127.0.0.1" || host === "localhost") &&
    (!origin || origin.startsWith("http://127.0.0.1:") || origin.startsWith("http://localhost:"));
}

async function withSession(payload: Record<string, unknown>) {
  const response = NextResponse.json(payload);
  response.cookies.set(ADMIN_COOKIE, await createAdminSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return response;
}

export async function POST(request: NextRequest) {
  if (!isLocalRequest(request)) return NextResponse.json({ error: "自动生成仅限本机使用" }, { status: 403 });
  const body = await request.json() as { action?: string; token?: string };

  if (body.action === "generate") {
    const token = `ain_${randomBytes(18).toString("base64url")}`;
    await db.$executeRaw`INSERT INTO "PersonalAdminToken" ("id", "tokenHash", "updatedAt") VALUES (1, ${hashToken(token)}, NOW()) ON CONFLICT ("id") DO UPDATE SET "tokenHash" = EXCLUDED."tokenHash", "updatedAt" = NOW()`;
    return withSession({ token, message: "新口令已生成并生效，请立即复制保存。" });
  }

  const token = String(body.token || "");
  const rows = await db.$queryRaw<Array<{ tokenHash: string }>>`SELECT "tokenHash" FROM "PersonalAdminToken" WHERE "id" = 1`;
  const expected = rows[0]?.tokenHash;
  const actual = hashToken(token);
  const matches = Boolean(expected) && Buffer.byteLength(expected) === Buffer.byteLength(actual) && timingSafeEqual(Buffer.from(expected), Buffer.from(actual));
  if (!matches) return NextResponse.json({ error: "个人管理口令无效" }, { status: 401 });
  return withSession({ ok: true });
}
