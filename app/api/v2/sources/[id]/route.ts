import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { fetchExpandedSource } from "@/lib/source-adapters";
import type { ExpandedSource } from "@/lib/expanded-types";

export async function PATCH(request: NextRequest, context: { params: Promise<{id:string}> }) {
  if (!(await isAdmin())) return NextResponse.json({error:"未授权"},{status:401});
  const { id } = await context.params; const body = await request.json() as {enabled?:boolean};
  if (typeof body.enabled !== "boolean") return NextResponse.json({error:"参数无效"},{status:400});
  await db.$executeRawUnsafe(`UPDATE "Source" SET "enabled"=$1,"updatedAt"=NOW() WHERE "id"=$2`,body.enabled,id);
  return NextResponse.json({ok:true});
}

export async function POST(_: NextRequest, context: { params: Promise<{id:string}> }) {
  if (!(await isAdmin())) return NextResponse.json({error:"未授权"},{status:401});
  const { id } = await context.params;
  const rows = await db.$queryRawUnsafe<ExpandedSource[]>(`SELECT "id","name","url","siteUrl","type"::text,"region"::text,"tier"::text,"adapterConfig","enabled","pollingMinutes","lastFetched" FROM "Source" WHERE "id"=$1`,id);
  if (!rows[0]) return NextResponse.json({error:"来源不存在"},{status:404});
  try { const items = await fetchExpandedSource(rows[0],new Date(Date.now()-7*86400000)); await db.$executeRawUnsafe(`UPDATE "Source" SET "health"='HEALTHY',"lastItemCount"=$1,"lastError"=NULL,"updatedAt"=NOW() WHERE "id"=$2`,items.length,id); return NextResponse.json({ok:true,count:items.length,sample:items.slice(0,3)}); }
  catch(error){ const message=error instanceof Error?error.message:"测试失败"; await db.$executeRawUnsafe(`UPDATE "Source" SET "health"='FAILED',"lastError"=$1,"updatedAt"=NOW() WHERE "id"=$2`,message,id); return NextResponse.json({error:message},{status:502}); }
}
