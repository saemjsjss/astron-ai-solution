# Registers the Windows task "ASTRON daily backup": runs backup.ps1 every day at 14:00.
# If the PC was off or asleep at 14:00, it runs as soon as it can after that.
# Runs as the signed-in user, only while signed in (no password stored).
#
#   powershell -ExecutionPolicy Bypass -File install-schedule.ps1
#   Remove:  Unregister-ScheduledTask -TaskName 'ASTRON daily backup' -Confirm:$false

param([string]$At = '14:00')

$script = Join-Path $PSScriptRoot 'backup.ps1'
$action = New-ScheduledTaskAction -Execute 'powershell.exe' `
  -Argument "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$script`""
$trigger = New-ScheduledTaskTrigger -Daily -At $At
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries `
  -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Hours 1)
$principal = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType Interactive -RunLevel Limited
Register-ScheduledTask -TaskName 'ASTRON daily backup' -Action $action -Trigger $trigger `
  -Settings $settings -Principal $principal -Description 'Backs up the ASTRON database and files to C:\ALL AI\ASTRON\private\backups (keeps 14).' -Force |
  Select-Object TaskName, State
