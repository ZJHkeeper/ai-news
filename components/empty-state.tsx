import { SparkIcon } from "./icons";

export function EmptyState({ title = "今天还没有新资讯", text = "自动更新将在每天 08:00 运行，也可以稍后回来看看。" }) {
  return <div className="empty-state"><span><SparkIcon /></span><h2>{title}</h2><p>{text}</p></div>;
}
