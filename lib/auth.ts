import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "ai_news_admin";

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value) throw new Error("缺少 SESSION_SECRET");
  return new TextEncoder().encode(value);
}

export async function createAdminSession(): Promise<string> {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(secret());
}

export async function isAdmin(): Promise<boolean> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  try {
    const verified = await jwtVerify(token, secret());
    return verified.payload.role === "admin";
  } catch {
    return false;
  }
}

export function tokenMatches(value: string): boolean {
  const expected = process.env.ADMIN_TOKEN || "";
  if (!value || !expected || value.length !== expected.length) return false;
  let mismatch = 0;
  for (let i = 0; i < value.length; i += 1) mismatch |= value.charCodeAt(i) ^ expected.charCodeAt(i);
  return mismatch === 0;
}
