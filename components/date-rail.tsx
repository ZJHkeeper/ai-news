import Link from "next/link";

function dayString(date: Date) { return date.toISOString().slice(0, 10); }

export function DateRail({ active, category }: { active: string; category?: string }) {
  const dates = Array.from({ length: 30 }, (_, index) => {
    const date = new Date();
    date.setUTCHours(0, 0, 0, 0); date.setUTCDate(date.getUTCDate() - index);
    return date;
  });
  return <div className="date-rail-wrap">
    <div className="date-rail">
      {dates.map((date, index) => {
        const value = dayString(date);
        const query = new URLSearchParams({ date: value }); if (category) query.set("category", category);
        return <Link key={value} href={`/?${query}`} className={active === value ? "date-pill active" : "date-pill"}>
          <span>{index === 0 ? "今天" : new Intl.DateTimeFormat("zh-CN", { weekday: "short" }).format(date)}</span>
          <strong>{date.getUTCDate()}</strong>
          <small>{date.getUTCMonth() + 1}月</small>
        </Link>;
      })}
    </div>
  </div>;
}
