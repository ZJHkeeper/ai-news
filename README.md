# AI 资讯雷达

一个中文 AI 资讯聚合站：每天从全球一手来源提取、去重并用本地 Ollama 整理，公开展示最近 30 天资讯，同时永久维护从 2025 年开始的 AI 大事记。

## 功能

- 每日资讯首页、日期归档、分类筛选与原文链接
- 2025 年至今的独立 AI 大事记时间线
- RSS/Atom 抓取、URL 与标题相似度去重、结构化中文摘要
- Ollama 默认适配器及 OpenAI-compatible 备用适配器
- 私密管理控制台：手动更新、重新整理、置顶、下架、来源开关、大事记确认及任务日志
- Bearer Secret 保护的定时任务接口和 30 天自动清理

## 本地启动

需要 Node.js 20+、Docker 和 Ollama。

```bash
cp .env.example .env
docker compose up -d postgres
pnpm install
pnpm db:generate
pnpm db:migrate
pnpm db:seed
ollama pull qwen2.5:7b
pnpm dev
```

访问 `http://localhost:3000`。管理后台位于 `/admin`，口令使用 `.env` 中的 `ADMIN_TOKEN`。

如果不使用 Ollama，将 `LLM_PROVIDER` 改为 `openai-compatible`，并设置 `OPENAI_BASE_URL`、`OPENAI_API_KEY` 和 `OPENAI_MODEL`。

## 每日定时任务

接口同时支持 GET 和 POST，请在北京时间每天 08:00 调用：

```bash
curl -X POST -H "Authorization: Bearer $CRON_SECRET" https://your-domain.example/api/cron/daily
```

Linux Cron 对应 UTC 时间为每天 00:00：

```cron
0 0 * * * curl -fsS -X POST -H "Authorization: Bearer YOUR_SECRET" https://your-domain.example/api/cron/daily
```

部署到其他时区或使用夏令时时，请由调度平台明确指定 `Asia/Shanghai`。

## 数据与接口

- `GET /api/news?date=YYYY-MM-DD&category=MODEL&cursor=...`
- `GET /api/milestones?year=2025&category=MODEL`
- `POST /api/cron/daily`，请求头必须携带 `Authorization: Bearer <CRON_SECRET>`
- `/api/admin/*` 需要先通过 `/admin` 建立 12 小时 HttpOnly 会话

默认来源和首批重大事件由 `prisma/seed.ts` 写入。抓取任务对单个来源失败采用容错策略，完整错误会记录在 `IngestionRun` 和 `Source.lastError` 中。

## 验证

```bash
pnpm test
pnpm build
```

生产环境至少应使用 32 字节以上的随机 `ADMIN_TOKEN`、`SESSION_SECRET` 与 `CRON_SECRET`，并通过 HTTPS 提供服务。
