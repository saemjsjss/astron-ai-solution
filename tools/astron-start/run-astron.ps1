# Starts ASTRON with no window and keeps it running: Docker Desktop, the local database, then the app on
# port 5180. If the app stops, it starts again after 10 seconds. Run by the "ASTRON dashboard" task at sign-in,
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
