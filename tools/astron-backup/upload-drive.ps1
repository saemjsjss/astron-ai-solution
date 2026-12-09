# ASTRON backup -> Google Drive: uploads one finished backup folder to the Drive folder
# set up by connect-drive.ps1, then keeps only the newest -DriveKeep backups there.
#
#   powershell -ExecutionPolicy Bypass -File upload-drive.ps1            (newest local backup)
#   powershell -ExecutionPolicy Bypass -File upload-drive.ps1 -Backup <folder>
#
# The upload goes to <name>.partial and is renamed when complete, so a cut-off upload is
# never mistaken for a good backup. backup.ps1 calls this after every backup when Drive
# is connected. It holds no data or keys; the Drive key lives in the private folder.

param(
  [string]$Backup = '',
  [string]$Dest = 'C:\ALL AI\ASTRON\private\backups',
  [int]$DriveKeep = 7,
  [string]$Rclone = 'C:\ALL AI\ASTRON\tools\rclone\rclone.exe',
  [string]$Config = 'C:\ALL AI\ASTRON\private\rclone.conf',
  [string]$Remote = 'astron-drive'
)

$ErrorActionPreference = 'Continue'
$Log = Join-Path $Dest 'backup-log.txt'
function Write-Log([string]$m) {
  $line = '{0}  {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $m
  Write-Host $line
  Add-Content -Path $Log -Value $line -Encoding UTF8
}
function Invoke-Rclone {
  $out = & $Rclone --config $Config @args 2>&1 | ForEach-Object { "$_" }
  if ($LASTEXITCODE -ne 0) { throw ('rclone {0} failed: {1}' -f ($args[0]), (($out | Select-Object -Last 3) -join ' ')) }
  return $out
}

try {
  if (-not (Test-Path $Rclone)) { throw "rclone not found at $Rclone" }
  if (-not (Test-Path $Config)) { throw 'Google Drive is not connected yet. Run "Connect Google Drive.cmd" first.' }

  if (-not $Backup) {
    $Backup = Get-ChildItem -Path $Dest -Directory -Filter 'astron-*' | Where-Object { $_.Name -notlike '*.partial' } |
              Sort-Object Name -Descending | Select-Object -First 1 -ExpandProperty FullName
  }
  if (-not $Backup -or -not (Test-Path (Join-Path $Backup 'db.dump'))) { throw "No finished backup to upload ($Backup)" }
  $name = Split-Path $Backup -Leaf

  $have = Invoke-Rclone lsf "${Remote}:" --dirs-only
  if ($have -contains "$name/") { Write-Log "Drive already has $name"; exit 0 }

  Write-Log "Uploading $name to Google Drive"
  $t = Get-Date
  Invoke-Rclone copy $Backup "${Remote}:$name.partial" --transfers 2 --retries 5 --low-level-retries 20 | Out-Null
  Invoke-Rclone moveto "${Remote}:$name.partial" "${Remote}:$name" | Out-Null
  # Check that every file arrived with the same size and checksum.
  Invoke-Rclone check $Backup "${Remote}:$name" --one-way | Out-Null
  Write-Log ("Uploaded $name to Google Drive and checked it ({0:N0} s)" -f ((Get-Date) - $t).TotalSeconds)

  # Keep only the newest $DriveKeep backups on Drive, and clear uploads that were cut off.
  $dirs = Invoke-Rclone lsf "${Remote}:" --dirs-only | ForEach-Object { $_.TrimEnd('/') } | Where-Object { $_ -like 'astron-*' }
  $done = $dirs | Where-Object { $_ -notlike '*.partial' } | Sort-Object -Descending
  $drop = @($done | Select-Object -Skip $DriveKeep) + @($dirs | Where-Object { $_ -like '*.partial' })
  foreach ($d in $drop) { Invoke-Rclone purge "${Remote}:$d" | Out-Null; Write-Log "Removed $d from Google Drive" }
  exit 0
}
catch {
  Write-Log "DRIVE UPLOAD FAILED: $($_.Exception.Message)"
  exit 1
}
