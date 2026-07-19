import Link from "next/link";
import type { Category } from "@prisma/client";
import { CATEGORY_LABELS, CATEGORY_VALUES } from "@/lib/constants";

export function CategoryFilter({ active, basePath = "/", date, year }: { active?: string; basePath?: string; date?: string; year?: number }) {
  const hrefFor = (category?: Category) => {
    const query = new URLSearchParams();
    if (category) query.set("category", category);
    if (date) query.set("date", date);
    if (year) query.set("year", String(year));
    return `${basePath}${query.size ? `?${query}` : ""}`;
  };
  return <div className="filter-row" aria-label="资讯分类">
    <Link className={!active ? "filter-chip active" : "filter-chip"} href={hrefFor()}>全部</Link>
    {CATEGORY_VALUES.map((category) => <Link key={category} className={active === category ? "filter-chip active" : "filter-chip"} href={hrefFor(category)}>{CATEGORY_LABELS[category]}</Link>)}
  </div>;
}
