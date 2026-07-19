import { NextRequest, NextResponse } from "next/server";
import { queryExpandedNews } from "@/lib/expanded-queries";
import type { RegionValue } from "@/lib/expanded-types";

export async function GET(request: NextRequest) {
  const search = request.nextUrl.searchParams;
  const region = ["CHINA","GLOBAL"].includes(search.get("region") || "") ? search.get("region") as RegionValue : undefined;
  const items = await queryExpandedNews({ date: search.get("date") || undefined, category: search.get("category") || undefined, region, sourceKind: search.get("sourceKind") || undefined, limit: Number(search.get("limit") || 50) });
  return NextResponse.json({ items, nextCursor: null });
}
