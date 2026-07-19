import { Category, PrismaClient } from "@prisma/client";
import { createFingerprint, toShanghaiDay } from "../lib/news-utils";

const db = new PrismaClient();

const demoItems = [
  { title: "演示：新一代推理模型进入统一智能系统", summary: "这是一条用于测试首页卡片与大事记候选交互的演示资讯，展示模型能力、工具调用和事实准确性等摘要字段。", category: Category.MODEL, tags: ["推理模型", "智能系统"], importance: 92, url: "https://openai.com/index/gpt-5-new-era-of-work/" },
  { title: "演示：通用 AI 助手向实时多模态演进", summary: "这是一条产品类演示资讯，用于检查中文摘要、分类筛选、标签与原文跳转的完整展示效果。", category: Category.PRODUCT, tags: ["AI助手", "多模态"], importance: 84, url: "https://blog.google/innovation-and-ai/models-and-research/google-deepmind/gemini-universal-ai-assistant/" },
  { title: "演示：开放推理模型推动本地部署生态", summary: "这是一条开源类演示资讯，用于验证跨来源内容卡片、重要性排序以及响应式页面布局。", category: Category.OPEN_SOURCE, tags: ["开源", "本地部署"], importance: 88, url: "https://github.com/deepseek-ai/DeepSeek-R1" },
  { title: "演示：智能编程代理成为开发者新入口", summary: "这是一条开发工具演示资讯，展示 AI 编程代理在终端工作流、代码理解和任务执行方面的产品趋势。", category: Category.PRODUCT, tags: ["编程代理", "开发工具"], importance: 80, url: "https://www.anthropic.com/news/claude-3-7-sonnet" },
  { title: "演示：前沿模型安全评估持续完善", summary: "这是一条研究类演示资讯，用于检查研究分类、摘要行高、来源信息及移动端卡片排版。", category: Category.RESEARCH, tags: ["模型安全", "评估"], importance: 76, url: "https://www.anthropic.com/news/claude-4" },
];

async function main() {
  const source = await db.source.upsert({
    where: { name: "本地演示数据" },
    update: { enabled: false },
    create: { name: "本地演示数据", url: "https://example.invalid/demo.xml", siteUrl: "https://example.invalid", enabled: false },
  });
  const publishedAt = new Date();
  for (const [index, item] of demoItems.entries()) {
    const canonicalUrl = `https://example.invalid/ai-news-demo-${index + 1}`;
    await db.newsItem.upsert({
      where: { canonicalUrl },
      update: { publishedAt, day: toShanghaiDay(publishedAt), status: "PUBLISHED" },
      create: {
        sourceId: source.id, originalTitle: item.title, titleZh: item.title, summaryZh: item.summary,
        originalUrl: item.url, canonicalUrl, fingerprint: createFingerprint(item.title, canonicalUrl),
        publishedAt, day: toShanghaiDay(publishedAt), category: item.category, tags: item.tags,
        importance: item.importance, milestoneCandidate: item.importance >= 85, featured: index === 0,
        rawExcerpt: "本地 UI 演示数据",
      },
    });
  }
  console.log(`Seeded ${demoItems.length} demo news items.`);
}

main().finally(() => db.$disconnect());
