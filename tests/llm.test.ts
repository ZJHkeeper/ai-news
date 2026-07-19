import { describe, expect, it } from "vitest";
import { enrichedNewsSchema } from "@/lib/llm";

describe("LLM structured output", () => {
  it("accepts a valid enrichment", () => {
    const value = enrichedNewsSchema.parse({ titleZh: "新模型正式发布", summaryZh: "该模型提升了推理与工具调用能力。", category: "MODEL", tags: ["推理"], importance: 88 });
    expect(value.importance).toBe(88);
  });
  it("rejects unsafe categories and out-of-range scores", () => {
    expect(() => enrichedNewsSchema.parse({ titleZh: "测试标题", summaryZh: "这是一个足够长的有效摘要内容。", category: "OTHER", tags: [], importance: 120 })).toThrow();
  });
});
