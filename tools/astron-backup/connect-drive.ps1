# Connects ASTRON's backups to a Google Drive folder. Run once; a Google sign-in page opens.
#
#   powershell -ExecutionPolicy Bypass -File connect-drive.ps1 -FolderId <id from the Drive link>
#
# Optional: -ClientId and -ClientSecret from your own Google Cloud OAuth client
# (Desktop app), used when Google rate-limits rclone's shared sign-in.
# The Drive key is saved in the private folder, never in the repo.

param(
  [Parameter(Mandatory = $true)][string]$FolderId,   # from the folder's Drive link: .../folders/<FolderId>
  [string]$ClientId = '',
  [string]$ClientSecret = '',
  [string]$Rclone = 'C:\ALL AI\ASTRON\tools\rclone\rclone.exe',
  [string]$Config = 'C:\ALL AI\ASTRON\private\rclone.conf',
  [string]$Remote = 'astron-drive'
)

$ErrorActionPreference = 'Continue'
if (Test-Path $Config) { Remove-Item $Config }
$opts = @('scope=drive', "root_folder_id=$FolderId")
if ($ClientId) { $opts += @("client_id=$ClientId", "client_secret=$ClientSecret") }

Write-Host 'A Google sign-in page will open. Sign in with the account that has the ASTRON backup folder, then click Allow.'
& $Rclone --config $Config config create $Remote drive @opts
if ($LASTEXITCODE -ne 0) {
  Write-Host ''
  Write-Host 'Google did not allow the connection. If it said "rate_limit_exceeded", try again in a few hours.' -ForegroundColor Red
  if (Test-Path $Config) { Remove-Item $Config }
  exit 1
}

# Prove the folder is reachable by writing and removing a small test file.
$probe = Join-Path $env:TEMP 'astron-drive-test.txt'
Set-Content $probe 'ASTRON connection test' -Encoding ASCII
& $Rclone --config $Config copyto $probe "${Remote}:astron-connection-test.txt"
$ok = $LASTEXITCODE -eq 0
& $Rclone --config $Config deletefile "${Remote}:astron-connection-test.txt" 2>$null
Remove-Item $probe
if (-not $ok) { Write-Host 'Signed in, but could not write to the folder. Check that this account can edit it.' -ForegroundColor Red; exit 1 }

Write-Host 'Connected. Uploading the newest backup now...' -ForegroundColor Green
& powershell -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'upload-drive.ps1')
exit $LASTEXITCODE
