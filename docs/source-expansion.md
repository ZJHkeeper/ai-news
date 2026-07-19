# 扩展来源与调度

扩展版通过中间件保持原有公开 URL，并增加 RSS、JSON API、HTML 列表、Sitemap 和 GitHub Releases 适配器。

## 调度

- `vercel.json` 在 UTC 00:00、06:00、12:00、18:00 调用增量接口，对应北京时间 08:00、14:00、20:00、02:00。
- Windows 本地环境可每 6 小时运行 `powershell -File scripts/run-scheduled-update.ps1`。
- 首次回填使用 `POST /api/v2/ingest?mode=backfill`，常规任务使用 `/api/cron/daily`。

## 来源规则

- 只保存标题、必要摘要、发布时间和原文链接。
- 官方与监管来源优先于媒体；同一事件的补充报道保存在 `NewsSourceLink`。
- 结构异常、超时或禁止访问的来源会在后台标记为降级/失败，不会阻塞其他来源。
- 管理后台支持单源测试、启停和查看最近发现数量。
