import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { enrichNews } from "@/lib/llm";
import { createFingerprint, safeCategory, toShanghaiDay } from "@/lib/news-utils";

type LinkRow = { id:string; newsItemId:string; sourceId:string; title:string; url:string; canonicalUrl:string; publishedAt:Date; excerpt:string|null; isPrimary:boolean; sourceName:string; region:string };

export async function POST(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({error:"未授权"},{status:401});
  const { linkId } = await request.json() as {linkId?:string}; if (!linkId) return NextResponse.json({error:"缺少来源"},{status:400});
  const rows = await db.$queryRawUnsafe<LinkRow[]>(`SELECT l.*,s."name" AS "sourceName",s."region"::text FROM "NewsSourceLink" l JOIN "Source" s ON s."id"=l."sourceId" WHERE l."id"=$1`,linkId);
  const link=rows[0]; if(!link) return NextResponse.json({error:"来源不存在"},{status:404});
  if(link.isPrimary) return NextResponse.json({error:"主来源不能直接拆分，请选择补充来源"},{status:400});
  const enriched=await enrichNews({title:link.title,excerpt:link.excerpt||link.title,source:link.sourceName});
  const item=await db.newsItem.create({data:{sourceId:link.sourceId,originalTitle:link.title,titleZh:enriched.titleZh,summaryZh:enriched.summaryZh,originalUrl:link.url,canonicalUrl:link.canonicalUrl,fingerprint:createFingerprint(link.title,link.url),publishedAt:link.publishedAt,day:toShanghaiDay(link.publishedAt),category:safeCategory(enriched.category),tags:enriched.tags,importance:enriched.importance,milestoneCandidate:enriched.importance>=85,rawExcerpt:link.excerpt}});
  await db.$executeRawUnsafe(`UPDATE "NewsItem" SET "region"=$1::"Region","relevance"=100 WHERE "id"=$2`,link.region,item.id);
  await db.$executeRawUnsafe(`UPDATE "NewsSourceLink" SET "newsItemId"=$1,"isPrimary"=true WHERE "id"=$2`,item.id,linkId);
  return NextResponse.json({ok:true,newsItemId:item.id});
}
