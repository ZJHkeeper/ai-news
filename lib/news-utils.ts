import { createHash } from "node:crypto";
import { CATEGORY_VALUES, RETENTION_DAYS } from "./constants";
import type { Category } from "@prisma/client";

const TRACKING_PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"];

export function canonicalizeUrl(input: string): string {
  const url = new URL(input);
  url.hash = "";
  TRACKING_PARAMS.forEach((key) => url.searchParams.delete(key));
  url.hostname = url.hostname.toLowerCase();
  url.pathname = url.pathname.replace(/\/+$/, "") || "/";
  url.searchParams.sort();
  return url.toString();
}

export function normalizeTitle(title: string): string {
  return title.toLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export function createFingerprint(title: string, url: string): string {
  return createHash("sha256").update(`${normalizeTitle(title)}|${canonicalizeUrl(url)}`).digest("hex");
}

export function titleSimilarity(a: string, b: string): number {
  const left = new Set(normalizeTitle(a).split(" ").filter(Boolean));
  const right = new Set(normalizeTitle(b).split(" ").filter(Boolean));
  if (!left.size || !right.size) return 0;
  const intersection = [...left].filter((token) => right.has(token)).length;
  const union = new Set([...left, ...right]).size;
  return intersection / union;
}

export function retentionCutoff(now = new Date(), days = RETENTION_DAYS): Date {
  const cutoff = new Date(now);
  cutoff.setUTCDate(cutoff.getUTCDate() - days);
  cutoff.setUTCHours(0, 0, 0, 0);
  return cutoff;
}

export function toShanghaiDay(date: Date): Date {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(date);
  return new Date(`${parts}T00:00:00.000Z`);
}

export function safeCategory(input: string): Category {
  return CATEGORY_VALUES.includes(input as Category) ? (input as Category) : "PRODUCT";
}
