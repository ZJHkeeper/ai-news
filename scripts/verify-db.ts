import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();
const [sources, milestones, news] = await Promise.all([
  db.source.count(), db.milestone.count(), db.newsItem.count(),
]);
console.log(JSON.stringify({ sources, milestones, news }));
await db.$disconnect();
