import type { Category } from "@prisma/client";

export const CATEGORY_LABELS: Record<Category, string> = {
  MODEL: "模型",
  PRODUCT: "产品",
  RESEARCH: "研究",
  OPEN_SOURCE: "开源",
  COMPUTE: "算力",
  FUNDING: "投融资",
  POLICY: "监管",
};

export const CATEGORY_COLORS: Record<Category, string> = {
  MODEL: "violet",
  PRODUCT: "blue",
  RESEARCH: "cyan",
  OPEN_SOURCE: "green",
  COMPUTE: "orange",
  FUNDING: "pink",
  POLICY: "slate",
};

export const CATEGORY_VALUES = Object.keys(CATEGORY_LABELS) as Category[];
export const RETENTION_DAYS = 30;
