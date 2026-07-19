import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, createAdminSession, tokenMatches } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const contentType = request.headers.get("content-type") || "";
  let token = "";
  if (contentType.includes("application/json")) token = String((await request.json()).token || "");
  else token = String((await request.formData()).get("token") || "");
  if (!tokenMatches(token)) return NextResponse.json({ error: "口令无效" }, { status: 401 });

  const response = NextResponse.redirect(new URL("/admin", request.url), 303);
  response.cookies.set(ADMIN_COOKIE, await createAdminSession(), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 12,
  });
  return response;
}
