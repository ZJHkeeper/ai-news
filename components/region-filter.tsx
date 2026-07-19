import Link from "next/link";

export function RegionFilter({ active, date, category }: { active?: string; date?: string; category?: string }) {
  const items = [["","全部地区"],["CHINA","中国"],["GLOBAL","全球"]];
  return <div className="region-filter">{items.map(([value,label]) => {
    const query = new URLSearchParams(); if (date) query.set("date",date); if (category) query.set("category",category); if (value) query.set("region",value);
    return <Link key={value} href={`/?${query}`} className={(active || "") === value ? "active" : ""}>{label}</Link>;
  })}</div>;
}
