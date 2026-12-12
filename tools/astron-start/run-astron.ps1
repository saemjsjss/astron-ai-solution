# Starts ASTRON with no window and keeps it running: Docker Desktop, the local database, then the app on
# port 5180 (also reachable from the internet through Tailscale Funnel, when that is set up). If the app stops, it starts again after 10 seconds. Run by the "ASTRON dashboard" task at sign-in,
# and every 5 minutes after that in case this script itself was stopped (Windows skips it while it is running).
# Log: C:\ALL AI\ASTRON\private\astron-log.txt (console signals it ignored: astron-signals.txt)
$ErrorActionPreference = 'Continue'
$repo = Split-Path (Split-Path $PSScriptRoot)
$log = 'C:\ALL AI\ASTRON\private\astron-log.txt'
function Write-Log($t) { Add-Content -Path $log -Value ("{0:yyyy-MM-dd HH:mm:ss}  {1}" -f (Get-Date), $t) -Encoding utf8 }
Set-Location $repo
# Ignore Ctrl+C (this script and everything it starts). A stray Ctrl+C once stopped the app and left npm's
# "Terminate batch job (Y/N)?" waiting forever, so nothing restarted it.
# Ctrl+Break also arrived after a PC restart (exit 0xC000013A), so a handler takes every console signal,
# writes which one came to the log, and keeps the script running. The app (node) may still stop on one;
# the loop below starts it again.
Add-Type -TypeDefinition @'
using System; using System.IO; using System.Runtime.InteropServices;
public static class AstronSignals {
  delegate bool Handler(uint type);
  [DllImport("kernel32.dll")] static extern bool SetConsoleCtrlHandler(Handler h, bool add);
  [DllImport("kernel32.dll", EntryPoint = "SetConsoleCtrlHandler")] static extern bool IgnoreCtrlC(IntPtr h, bool add);
  static Handler keep; static string log;
  public static void Install(string logFile) {
    log = logFile; IgnoreCtrlC(IntPtr.Zero, true);
    keep = On; SetConsoleCtrlHandler(keep, true);
  }
  static bool On(uint type) {
    string[] names = { "Ctrl+C", "Ctrl+Break", "window close", "", "", "sign-out", "shutdown" };
    try { File.AppendAllText(log, DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss") + "  Got console signal: " + (type < names.Length ? names[type] : type.ToString()) + " (ignored)\r\n"); } catch { }
    return type == 0 || type == 1;   // ignore Ctrl+C and Ctrl+Break; Windows ends us anyway on close/sign-out/shutdown
  }
}
'@
# Its own file: while the app runs, the app's output holds the main log open.
[AstronSignals]::Install((Join-Path (Split-Path $log) 'astron-signals.txt'))
Write-Log 'Starting ASTRON'

# 1. Docker Desktop (the database runs inside it)
docker info *> $null
if ($LASTEXITCODE -ne 0) {
  Start-Process 'C:\Program Files\Docker\Docker\Docker Desktop.exe'
  $until = (Get-Date).AddMinutes(10)
  do { Start-Sleep 5; docker info *> $null } while ($LASTEXITCODE -ne 0 -and (Get-Date) -lt $until)
  if ($LASTEXITCODE -ne 0) { Write-Log 'Docker did not start within 10 minutes; stopping'; exit 1 }
}

# 2. The addresses. Office: this PC on the office network (the router can change it). Public: the https address
#    Tailscale Funnel gives this PC, which students can open from home; it goes in their links and reminders.
$ip = (Get-NetIPConfiguration | Where-Object { $_.IPv4DefaultGateway } | Select-Object -First 1).IPv4Address.IPAddress
$office = "http://${ip}:5180"
$envFile = Join-Path $repo 'supabase\.env'
$old = @(Get-Content $envFile -ErrorAction SilentlyContinue)
$public = $null
$ts = 'C:\Program Files\Tailscale\tailscale.exe'
if (Test-Path $ts) {
  $until = (Get-Date).AddMinutes(2)   # Tailscale may still be starting after a restart
  do {
    try {
      $fs = & $ts funnel status --json 2>$null | ConvertFrom-Json
      $on = @($fs.AllowFunnel.PSObject.Properties | Where-Object { $_.Value } | ForEach-Object { $_.Name })
      if ($on.Count) { $public = 'https://' + ($on[0] -replace ':443$', '') }
      if ($fs) { break }
    } catch { }
    Start-Sleep 5
  } while ((Get-Date) -lt $until)
  if (-not $fs) {   # could not ask Tailscale: keep the address from last time
    $last = $old | Where-Object { $_ -match '^ASTRON_SITE_URL=https://' } | Select-Object -First 1
    if ($last) { $public = $last -replace '^ASTRON_SITE_URL=', '' }
  }
}
$site = if ($public) { $public } else { $office }
$want = @("ASTRON_SITE_URL=$site", "ASTRON_OFFICE_URL=$office")
$changed = @($want | Where-Object { $old -notcontains $_ }).Count -gt 0
[IO.File]::WriteAllLines($envFile, [string[]](@($old | Where-Object { $_ -notmatch '^ASTRON_(SITE|OFFICE)_URL=' }) + $want))   # UTF-8, no BOM
# The app puts the same address in student links and reminders
$dashEnv = Join-Path $repo 'dashboard\.env.local'
$dl = @(Get-Content $dashEnv -ErrorAction SilentlyContinue)
if (-not ($dl -contains "VITE_PUBLIC_URL=$site") -or ($dl -match '^VITE_OFFICE_URL=')) {
  [IO.File]::WriteAllLines($dashEnv, [string[]](@($dl | Where-Object { $_ -notmatch '^VITE_(OFFICE|PUBLIC)_URL=' }) + "VITE_PUBLIC_URL=$site"))
}
Write-Log "Office address $office; public address $(if ($public) { $public } else { '(none: Tailscale Funnel is not on)' })"

# 3. The database. Restart it only when an address changed (it reads them at start).
if ($changed) { cmd /c "npm --prefix tools exec -- supabase stop >nul 2>&1" }
cmd /c "npm --prefix tools exec -- supabase start >> `"$log`" 2>&1"
if ($LASTEXITCODE -ne 0) { Write-Log 'Database did not start'; exit 1 }

# 4. The app. Keep it running.
while ($true) {
  $busy = Get-NetTCPConnection -LocalPort 5180 -State Listen -ErrorAction SilentlyContinue
  if ($busy) { Start-Sleep 30; continue }   # already running (e.g. started by hand)
  # Build the app, then serve the built files ("vite preview"): it can be opened from the internet, and the
  # built app shows only the finished pages, never the source files. Picks up any update to the code.
  # node directly, not npm: npm is a batch file, and a batch file can stop to ask a question.
  Write-Log 'Building the app'
  cmd /c "cd /d dashboard && node node_modules\vite\bin\vite.js build --logLevel warn >> `"$log`" 2>&1"
  if ($LASTEXITCODE -ne 0) { Write-Log 'Build failed; serving the last build' }
  Write-Log 'App starting on port 5180'
  if (Test-Path (Join-Path $repo 'dashboard\dist\index.html')) {
    cmd /c "cd /d dashboard && node node_modules\vite\bin\vite.js preview --port 5180 >> `"$log`" 2>&1"
  } else {
    cmd /c "cd /d dashboard && node node_modules\vite\bin\vite.js --port 5180 >> `"$log`" 2>&1"
  }
  Write-Log "App stopped (code $LASTEXITCODE); starting again in 10 seconds"
  Start-Sleep 10
}
