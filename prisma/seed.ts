import { PrismaClient, Category, SourceType } from "@prisma/client";

const db = new PrismaClient();

const sources = [
  { name: "OpenAI News", url: "https://openai.com/news/rss.xml", siteUrl: "https://openai.com/news/", type: SourceType.RSS },
  { name: "Google AI", url: "https://blog.google/technology/ai/rss/", siteUrl: "https://blog.google/technology/ai/", type: SourceType.RSS },
  { name: "Google DeepMind", url: "https://deepmind.google/blog/rss.xml", siteUrl: "https://deepmind.google/blog/", type: SourceType.RSS },
  { name: "Hugging Face", url: "https://huggingface.co/blog/feed.xml", siteUrl: "https://huggingface.co/blog", type: SourceType.ATOM },
  { name: "arXiv cs.AI", url: "https://export.arxiv.org/rss/cs.AI", siteUrl: "https://arxiv.org/list/cs.AI/recent", type: SourceType.RSS },
];

const milestones = [
  {
    eventDate: new Date("2025-01-20T00:00:00.000Z"), title: "DeepSeek-R1 开源发布",
    description: "DeepSeek 发布并开源 R1、R1-Zero 及多款蒸馏模型，推动高性能推理模型的开放研究与本地部署。",
    category: Category.OPEN_SOURCE, sourceUrl: "https://github.com/deepseek-ai/DeepSeek-R1",
  },
  {
    eventDate: new Date("2025-02-24T00:00:00.000Z"), title: "Claude 3.7 Sonnet 与 Claude Code 发布",
    description: "Anthropic 发布混合推理模型 Claude 3.7 Sonnet，并推出面向终端的智能编程工具 Claude Code。",
    category: Category.PRODUCT, sourceUrl: "https://www.anthropic.com/news/claude-3-7-sonnet",
  },
  {
    eventDate: new Date("2025-04-16T00:00:00.000Z"), title: "OpenAI o3 与 o4-mini 发布",
    description: "OpenAI 发布具备图像思考和工具调用能力的新一代推理模型 o3 与 o4-mini。",
    category: Category.MODEL, sourceUrl: "https://openai.com/index/introducing-o3-and-o4-mini/",
  },
  {
    eventDate: new Date("2025-05-20T00:00:00.000Z"), title: "Google 展示通用 AI 助手愿景",
    description: "Google 在 I/O 2025 展示 Gemini 向通用 AI 助手演进的产品与研究路线，包括实时、多模态和代理能力。",
    category: Category.PRODUCT, sourceUrl: "https://blog.google/innovation-and-ai/models-and-research/google-deepmind/gemini-universal-ai-assistant/",
  },
  {
    eventDate: new Date("2025-05-22T00:00:00.000Z"), title: "Anthropic 发布 Claude 4",
    description: "Anthropic 发布 Claude Opus 4 与 Sonnet 4，重点提升编程、复杂推理和 AI 代理能力。",
    category: Category.MODEL, sourceUrl: "https://www.anthropic.com/news/claude-4",
  },
  {
    eventDate: new Date("2025-08-07T00:00:00.000Z"), title: "OpenAI 发布 GPT-5",
    description: "OpenAI 发布 GPT-5，将快速回答与深度推理能力统一到一个系统，并提升编码、工具使用和事实准确性。",
    category: Category.MODEL, sourceUrl: "https://openai.com/index/gpt-5-new-era-of-work/",
  },
];

async function main() {
  for (const source of sources) {
    await db.source.upsert({ where: { name: source.name }, update: source, create: source });
  }
  for (const milestone of milestones) {
    const existing = await db.milestone.findFirst({ where: { title: milestone.title, eventDate: milestone.eventDate } });
    if (!existing) await db.milestone.create({ data: milestone });
  }
}

main().finally(() => db.$disconnect());
