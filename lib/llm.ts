import { z } from "zod";
import { safeCategory } from "./news-utils";

export const enrichedNewsSchema = z.object({
  titleZh: z.string().min(2).max(120),
  summaryZh: z.string().min(10).max(500),
  category: z.enum(["MODEL", "PRODUCT", "RESEARCH", "OPEN_SOURCE", "COMPUTE", "FUNDING", "POLICY"]),
  tags: z.array(z.string().min(1).max(20)).max(6),
  importance: z.number().int().min(0).max(100),
});

export type EnrichedNews = z.infer<typeof enrichedNewsSchema>;

type Input = { title: string; excerpt: string; source: string };

function promptFor(input: Input) {
  return `你是严谨的 AI 新闻编辑。将以下信息整理为中文，不得补充原文没有的事实。\n来源：${input.source}\n标题：${input.title}\n内容：${input.excerpt}\n\n仅返回 JSON：{"titleZh":"...","summaryZh":"...","category":"MODEL|PRODUCT|RESEARCH|OPEN_SOURCE|COMPUTE|FUNDING|POLICY","tags":["..."],"importance":0-100}`;
}

function parseJson(raw: string): EnrichedNews {
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("模型未返回 JSON");
  return enrichedNewsSchema.parse(JSON.parse(match[0]));
}

async function request(url: string, init: RequestInit): Promise<Response> {
  const timeout = Number(process.env.LLM_TIMEOUT_MS || 60000);
  return fetch(url, { ...init, signal: AbortSignal.timeout(timeout) });
}

export async function enrichNews(input: Input): Promise<EnrichedNews> {
  const provider = process.env.LLM_PROVIDER || "ollama";
  const prompt = promptFor(input);
  let raw: string;

  if (provider === "ollama") {
    const base = (process.env.OLLAMA_BASE_URL || "http://localhost:11434").replace(/\/$/, "");
    const response = await request(`${base}/api/generate`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ model: process.env.OLLAMA_MODEL || "qwen2.5:7b", prompt, stream: false, format: "json" }),
    });
    if (!response.ok) throw new Error(`Ollama 请求失败：${response.status}`);
    raw = String((await response.json() as { response?: string }).response || "");
  } else {
    const base = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
    const response = await request(`${base}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${process.env.OPENAI_API_KEY || ""}` },
      body: JSON.stringify({ model: process.env.OPENAI_MODEL, temperature: 0.1, response_format: { type: "json_object" }, messages: [{ role: "user", content: prompt }] }),
    });
    if (!response.ok) throw new Error(`兼容接口请求失败：${response.status}`);
    raw = String((await response.json() as { choices?: Array<{ message?: { content?: string } }> }).choices?.[0]?.message?.content || "");
  }

  const parsed = parseJson(raw);
  return { ...parsed, category: safeCategory(parsed.category) };
}
