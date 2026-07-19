import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();
const catalog = [
  ["新浪 AI 滚动","https://feed.mix.sina.com.cn/api/roll/get?pageid=153&lid=2509&num=50&page=1","https://news.sina.com.cn/airoll/index.shtml","JSON_API","CHINA","MAJOR_MEDIA",{kind:"sina"}],
  ["国家网信办","https://www.cac.gov.cn/yaowen/wxyw/A093602index_1.htm","https://www.cac.gov.cn","HTML_LIST","CHINA","REGULATOR",null],
  ["工业和信息化部","https://www.miit.gov.cn/RRSdy/","https://www.miit.gov.cn","HTML_LIST","CHINA","REGULATOR",null],
  ["机器之心","https://www.jiqizhixin.com/articles","https://www.jiqizhixin.com","HTML_LIST","CHINA","VERTICAL_MEDIA",null],
  ["量子位","https://www.qbitai.com/feed","https://www.qbitai.com","RSS","CHINA","VERTICAL_MEDIA",null],
  ["36氪 AI","https://36kr.com/information/AI/","https://36kr.com","HTML_LIST","CHINA","MAJOR_MEDIA",null],
  ["DeepSeek Releases","https://github.com/deepseek-ai/DeepSeek-R1/releases.atom","https://github.com/deepseek-ai","GITHUB_RELEASES","CHINA","OFFICIAL",null],
  ["通义千问 Releases","https://github.com/QwenLM/Qwen3/releases.atom","https://github.com/QwenLM","GITHUB_RELEASES","CHINA","OFFICIAL",null],
  ["智谱 GLM Releases","https://github.com/THUDM/GLM-4/releases.atom","https://github.com/THUDM","GITHUB_RELEASES","CHINA","OFFICIAL",null],
  ["Kimi Releases","https://github.com/MoonshotAI/Kimi-K2/releases.atom","https://github.com/MoonshotAI","GITHUB_RELEASES","CHINA","OFFICIAL",null],
  ["MiniMax Releases","https://github.com/MiniMax-AI/MiniMax-M1/releases.atom","https://github.com/MiniMax-AI","GITHUB_RELEASES","CHINA","OFFICIAL",null],
  ["腾讯混元 Releases","https://github.com/Tencent-Hunyuan/Hunyuan3D-2.1/releases.atom","https://github.com/Tencent-Hunyuan","GITHUB_RELEASES","CHINA","OFFICIAL",null],
  ["字节 Seed Releases","https://github.com/ByteDance-Seed/Seed-OSS/releases.atom","https://github.com/ByteDance-Seed","GITHUB_RELEASES","CHINA","OFFICIAL",null],
  ["科大讯飞资讯","https://www.xfyun.cn/news","https://www.xfyun.cn","HTML_LIST","CHINA","OFFICIAL",null],
  ["NVIDIA AI Blog","https://blogs.nvidia.com/feed/","https://blogs.nvidia.com","RSS","GLOBAL","OFFICIAL",null],
  ["TechCrunch AI","https://techcrunch.com/category/artificial-intelligence/feed/","https://techcrunch.com/category/artificial-intelligence/","RSS","GLOBAL","MAJOR_MEDIA",null],
  ["The Verge","https://www.theverge.com/rss/index.xml","https://www.theverge.com","RSS","GLOBAL","MAJOR_MEDIA",null]
] as const;

async function main() {
  for (const [name,url,siteUrl,type,region,tier,config] of catalog) {
    await db.$executeRawUnsafe(`INSERT INTO "Source" ("id","name","url","siteUrl","type","region","tier","adapterConfig","enabled","pollingMinutes","createdAt","updatedAt") VALUES ($1,$2,$3,$4,$5::"SourceType",$6::"Region",$7::"SourceTier",$8::jsonb,true,360,NOW(),NOW()) ON CONFLICT ("name") DO UPDATE SET "url"=EXCLUDED."url","siteUrl"=EXCLUDED."siteUrl","type"=EXCLUDED."type","region"=EXCLUDED."region","tier"=EXCLUDED."tier","adapterConfig"=EXCLUDED."adapterConfig","updatedAt"=NOW()`, randomUUID(), name, url, siteUrl, type, region, tier, JSON.stringify(config));
  }
  console.log(`Upserted ${catalog.length} expanded sources.`);
}
main().finally(() => db.$disconnect());
