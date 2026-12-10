# Starts ASTRON with no window and keeps it running: Docker Desktop, the local database, then the app on
# port 5180. If the app stops, it starts again after 10 seconds. Run by the "ASTRON dashboard" task at sign-in,
# and every 5 minutes after that in case this script itself was stopped (Windows skips it while it is running).
# Log: C:\ALL AI\ASTRON\private\astron-log.txt
$ErrorActionPreference = 'Continue'
$repo = Split-Path (Split-Path $PSScriptRoot)
$log = 'C:\ALL AI\ASTRON\private\astron-log.txt'
function Write-Log($t) { Add-Content -Path $log -Value ("{0:yyyy-MM-dd HH:mm:ss}  {1}" -f (Get-Date), $t) -Encoding utf8 }
Set-Location $repo
# Ignore Ctrl+C (this script and everything it starts). A stray Ctrl+C once stopped the app and left npm's
# "Terminate batch job (Y/N)?" waiting forever, so nothing restarted it.
Add-Type -Namespace Astron -Name Console -MemberDefinition '[DllImport("kernel32.dll")] public static extern bool SetConsoleCtrlHandler(IntPtr h, bool add);'
[Astron.Console]::SetConsoleCtrlHandler([IntPtr]::Zero, $true) | Out-Null
Write-Log 'Starting ASTRON'

# 1. Docker Desktop (the database runs inside it)
docker info *> $null
if ($LASTEXITCODE -ne 0) {
  Start-Process 'C:\Program Files\Docker\Docker\Docker Desktop.exe'
  $until = (Get-Date).AddMinutes(10)
  do { Start-Sleep 5; docker info *> $null } while ($LASTEXITCODE -ne 0 -and (Get-Date) -lt $until)
  if ($LASTEXITCODE -ne 0) { Write-Log 'Docker did not start within 10 minutes; stopping'; exit 1 }
}

# 2. This PC's office address (the router can change it), for students' one-time links
$ip = (Get-NetIPConfiguration | Where-Object { $_.IPv4DefaultGateway } | Select-Object -First 1).IPv4Address.IPAddress
$envFile = Join-Path $repo 'supabase\.env'
$lines = @(Get-Content $envFile -ErrorAction SilentlyContinue | Where-Object { $_ -notmatch '^ASTRON_SITE_URL=' })
$changed = -not (Get-Content $envFile -ErrorAction SilentlyContinue | Where-Object { $_ -eq "ASTRON_SITE_URL=http://${ip}:5180" })
[IO.File]::WriteAllLines($envFile, [string[]]($lines + "ASTRON_SITE_URL=http://${ip}:5180"))   # UTF-8, no BOM
# The dashboard puts the same address in student reminders (only when it changed, so the app is not reloaded for nothing)
$dashEnv = Join-Path $repo 'dashboard\.env.local'
$dl = @(Get-Content $dashEnv -ErrorAction SilentlyContinue)
if (-not ($dl -contains "VITE_OFFICE_URL=http://${ip}:5180")) {
  [IO.File]::WriteAllLines($dashEnv, [string[]](@($dl | Where-Object { $_ -notmatch '^VITE_OFFICE_URL=' }) + "VITE_OFFICE_URL=http://${ip}:5180"))
}
Write-Log "Office address http://${ip}:5180"

# 3. The database. Restart it only when the office address changed (it reads the address at start).
if ($changed) { cmd /c "npm --prefix tools exec -- supabase stop >nul 2>&1" }
cmd /c "npm --prefix tools exec -- supabase start >> `"$log`" 2>&1"
if ($LASTEXITCODE -ne 0) { Write-Log 'Database did not start'; exit 1 }

# 4. The app. Keep it running.
while ($true) {
  $busy = Get-NetTCPConnection -LocalPort 5180 -State Listen -ErrorAction SilentlyContinue
  if ($busy) { Start-Sleep 30; continue }   # already running (e.g. started by hand)
  Write-Log 'App starting on port 5180'
  # node directly, not "npm run dev": npm is a batch file, and a batch file can stop to ask a question
  cmd /c "cd /d dashboard && node node_modules\vite\bin\vite.js --port 5180 >> `"$log`" 2>&1"
  Write-Log "App stopped (code $LASTEXITCODE); starting again in 10 seconds"
  Start-Sleep 10
}
