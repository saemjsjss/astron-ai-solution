# Registers the Windows task "ASTRON dashboard": starts ASTRON (run-astron.ps1) when this user signs in,
# with no window, and starts it again if it stops. No password stored.
#
#   powershell -ExecutionPolicy Bypass -File install-autostart.ps1
#   Start now:  Start-ScheduledTask -TaskName 'ASTRON dashboard'
#   Remove:     Unregister-ScheduledTask -TaskName 'ASTRON dashboard' -Confirm:$false

$script = Join-Path $PSScriptRoot 'run-astron.ps1'
$action = New-ScheduledTaskAction -Execute 'powershell.exe' `
  -Argument "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$script`""
$trigger = New-ScheduledTaskTrigger -AtLogOn -User "$env:USERDOMAIN\$env:USERNAME"
$trigger.Delay = 'PT30S'
# Also every 5 minutes: if the script was stopped, this brings it back. While it runs, Windows ignores these.
$watch = New-ScheduledTaskTrigger -Once -At (Get-Date).Date -RepetitionInterval (New-TimeSpan -Minutes 5)
$trigger = @($trigger, $watch)
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries `
  -ExecutionTimeLimit ([TimeSpan]::Zero) -RestartCount 5 -RestartInterval (New-TimeSpan -Minutes 1) -MultipleInstances IgnoreNew
$principal = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType Interactive -RunLevel Limited
Register-ScheduledTask -TaskName 'ASTRON dashboard' -Action $action -Trigger $trigger `
  -Settings $settings -Principal $principal -Description 'Starts the ASTRON dashboard (http://<this PC>:5180) at sign-in and keeps it running.' -Force |
  Select-Object TaskName, State
