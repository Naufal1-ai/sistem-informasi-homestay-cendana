# Script penjadwalan lokal (Windows Task Scheduler) setiap 5 menit untuk FR-19
$envPath = Join-Path $PSScriptRoot "..\.env"
$cronSecret = ""
$appUrl = "http://localhost:3005"

if (Test-Path $envPath) {
  Get-Content $envPath | ForEach-Object {
    if ($_ -match '^CRON_SECRET="?([^"]+)"?$') { $cronSecret = $Matches[1] }
    if ($_ -match '^NEXT_PUBLIC_APP_URL="?([^"]+)"?$') { $appUrl = $Matches[1].TrimEnd('/') }
  }
}

$headers = @{}
if ($cronSecret) { $headers["x-cron-secret"] = $cronSecret }

$res = Invoke-RestMethod -Uri "$appUrl/api/cron/auto-cancel" -Method Post -Headers $headers
$res | ConvertTo-Json -Compress
