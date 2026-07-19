$projectRoot = Split-Path -Parent $PSScriptRoot
$envFile = Join-Path $projectRoot ".env"
$secretLine = Get-Content -LiteralPath $envFile | Where-Object { $_ -match '^CRON_SECRET=' } | Select-Object -First 1
if (-not $secretLine) { throw "CRON_SECRET is missing from .env" }
$secret = ($secretLine -replace '^CRON_SECRET=', '').Trim('"')
$headers = @{ Authorization = "Bearer $secret" }
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:3000/api/cron/daily" -Headers $headers -TimeoutSec 600
