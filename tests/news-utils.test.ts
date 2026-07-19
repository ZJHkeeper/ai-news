import { describe, expect, it } from "vitest";
import { canonicalizeUrl, createFingerprint, normalizeTitle, retentionCutoff, safeCategory, titleSimilarity, toShanghaiDay } from "@/lib/news-utils";

describe("news utilities", () => {
  it("removes tracking data and normalizes canonical URLs", () => {
    expect(canonicalizeUrl("HTTPS://Example.COM/post/?utm_source=x&b=2&a=1#title")).toBe("https://example.com/post?a=1&b=2");
  });
  it("creates stable fingerprints", () => {
    expect(createFingerprint("  New AI Model! ", "https://example.com/a?utm_source=x")).toBe(createFingerprint("new ai model", "https://example.com/a"));
  });
  it("finds similar cross-source titles", () => {
    expect(titleSimilarity("OpenAI releases a new reasoning model", "OpenAI releases new reasoning model")).toBeGreaterThan(.8);
    expect(titleSimilarity("GPU funding expands", "New multimodal benchmark")).toBeLessThan(.2);
  });
  it("calculates a deterministic retention cutoff", () => {
    expect(retentionCutoff(new Date("2026-07-19T12:00:00Z"), 30).toISOString()).toBe("2026-06-19T00:00:00.000Z");
  });
  it("maps timestamps to the Shanghai calendar day", () => {
    expect(toShanghaiDay(new Date("2026-07-18T17:00:00Z")).toISOString()).toBe("2026-07-19T00:00:00.000Z");
  });
  it("falls back to product for unknown model categories", () => {
    expect(safeCategory("INVALID")).toBe("PRODUCT");
    expect(normalizeTitle("ＡＩ：News")).toBe("ai news");
  });
});
