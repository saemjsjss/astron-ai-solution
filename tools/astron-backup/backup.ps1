# ASTRON backup: copies the local database and all uploaded files out of Docker.
#
#   powershell -ExecutionPolicy Bypass -File backup.ps1
#
# Each backup is a folder  astron-YYYY-MM-DD_HHmm  inside -Dest holding:
#   db.dump     every row of the public, auth and storage schemas (pg_dump custom format)
#   files.tgz   the storage volume (student documents, receipts, photos)
#   info.txt    when it was taken, row counts and the migrations it was taken on
# Only the newest -Keep backups are kept. The folder is written as *.partial and renamed
# at the end, so a half-finished backup is never mistaken for a good one.
# With Google Drive connected (connect-drive.ps1) each backup is also uploaded there.
# This script holds no data itself; the backups go to the private folder, never the repo.

param(
  [string]$Dest = 'C:\ALL AI\ASTRON\private\backups',
  [int]$Keep = 14,
  [string]$Tag = '',
  [switch]$NoUpload
)

$ErrorActionPreference = 'Continue'
$DbC = 'supabase_db_astron-ai-solution'
$StC = 'supabase_storage_astron-ai-solution'

New-Item -ItemType Directory -Force -Path $Dest | Out-Null
$Log = Join-Path $Dest 'backup-log.txt'
function Write-Log([string]$m) {
  $line = '{0}  {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $m
  Write-Host $line
  Add-Content -Path $Log -Value $line -Encoding UTF8
}
function Invoke-Docker {
  $out = & docker @args 2>&1 | ForEach-Object { "$_" }
  if ($LASTEXITCODE -ne 0) { throw ('docker {0} failed: {1}' -f ($args -join ' '), ($out -join ' ')) }
  return $out
}

$stamp = Get-Date -Format 'yyyy-MM-dd_HHmm'
$name = 'astron-' + $stamp
if ($Tag) { $name = $name + '-' + $Tag }
$final = Join-Path $Dest $name
$work = $final + '.partial'

try {
  Write-Log "Backup $name starting"
  & docker info *> $null
  if ($LASTEXITCODE -ne 0) { throw 'Docker is not running, so ASTRON is not running. Nothing to back up.' }
  foreach ($c in $DbC, $StC) {
    $state = Invoke-Docker inspect -f '{{.State.Running}}' $c
    if ("$state".Trim() -ne 'true') { throw "$c is not running. Start ASTRON first." }
  }
  if (Test-Path $work) { Remove-Item -Recurse -Force $work }
  New-Item -ItemType Directory -Force -Path $work | Out-Null

  # 1. Database: data of every table in public, auth and storage (not the schema; the
  #    migrations in the repo rebuild that). Migration bookkeeping tables are skipped.
  Invoke-Docker exec $DbC pg_dump -U supabase_admin -d postgres -Fc --data-only -n public -n auth -n storage --exclude-table=auth.schema_migrations --exclude-table=storage.migrations -f /tmp/astron-db.dump | Out-Null
  Invoke-Docker exec $DbC pg_restore -l /tmp/astron-db.dump | Out-Null   # proves the dump is readable
  Invoke-Docker cp "${DbC}:/tmp/astron-db.dump" (Join-Path $work 'db.dump') | Out-Null
  Invoke-Docker exec $DbC rm -f /tmp/astron-db.dump | Out-Null

  # 2. Files: the whole storage volume.
  Invoke-Docker exec $StC tar -czf /tmp/astron-files.tgz -C /mnt . | Out-Null
  Invoke-Docker exec $StC gzip -t /tmp/astron-files.tgz | Out-Null
  Invoke-Docker cp "${StC}:/tmp/astron-files.tgz" (Join-Path $work 'files.tgz') | Out-Null
  Invoke-Docker exec $StC rm -f /tmp/astron-files.tgz | Out-Null

  # 3. A short description, used by restore.ps1 to show what a backup holds.
  $counts = Invoke-Docker exec $DbC psql -U supabase_admin -d postgres -tA -F ' ' -c "select 'students', count(*) from public.students union all select 'documents', count(*) from public.documents union all select 'payments', count(*) from public.payments union all select 'staff', count(*) from public.staff union all select 'logins', count(*) from auth.users union all select 'stored_files', count(*) from storage.objects"
  $migs = Invoke-Docker exec $DbC psql -U supabase_admin -d postgres -tA -c 'select max(version) from supabase_migrations.schema_migrations'
  $fileCount = Invoke-Docker exec $StC sh -c 'find /mnt -type f | wc -l'
  $info = @("taken $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') on $env:COMPUTERNAME",
            "latest_migration $("$migs".Trim())",
            "files_on_disk $("$fileCount".Trim())") + $counts
  Set-Content -Path (Join-Path $work 'info.txt') -Value $info -Encoding UTF8

  Rename-Item -Path $work -NewName $name
  $mb = [math]::Round(((Get-ChildItem $final | Measure-Object Length -Sum).Sum / 1MB), 1)
  Write-Log "Backup $name done ($mb MB): $(($counts) -join ', ')"

  # 4. Keep only the newest $Keep finished backups.
  $old = Get-ChildItem -Path $Dest -Directory -Filter 'astron-*' |
         Where-Object { $_.Name -notlike '*.partial' } |
         Sort-Object Name -Descending | Select-Object -Skip $Keep
  foreach ($o in $old) { Remove-Item -Recurse -Force $o.FullName; Write-Log "Removed old backup $($o.Name)" }

  # 5. Send a copy to Google Drive when it is connected (connect-drive.ps1). A failed upload is
  #    logged but does not undo the local backup; the next run uploads its own newer copy.
  if (-not $NoUpload -and (Test-Path 'C:\ALL AI\ASTRON\private\rclone.conf')) {
    & powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'upload-drive.ps1') -Backup $final -Dest $Dest
  }
  exit 0
}
catch {
  Write-Log "BACKUP FAILED: $($_.Exception.Message)"
  exit 1
}
