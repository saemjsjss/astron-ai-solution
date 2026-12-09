# ASTRON restore: puts a backup made by backup.ps1 back into the local database and files.
#
#   powershell -ExecutionPolicy Bypass -File restore.ps1            (newest backup)
#   powershell -ExecutionPolicy Bypass -File restore.ps1 -Backup "C:\ALL AI\ASTRON\private\backups\astron-2026-12-09_2256"
#
# What it does:
#   1. Shows what the backup holds and asks you to type YES.
#   2. Takes a fresh "before-restore" backup of what is there now, so a restore can be undone.
#   3. In one transaction: empties every table in public, auth and storage, then loads the
#      backup's rows. If anything fails, nothing changes.
#   4. Replaces the stored files with the backup's files.
# The schema is not restored: ASTRON's migrations build it (supabase start / db reset).
# If the whole database was lost, run "Start ASTRON" first, then this script.
#
# -Database and -FilesTarget exist for testing a restore into a spare copy.

param(
  [string]$Backup = '',
  [string]$Dest = 'C:\ALL AI\ASTRON\private\backups',
  [string]$Database = 'postgres',
  [string]$FilesTarget = '/mnt',
  [switch]$SkipFiles,
  [switch]$NoSafetyBackup,
  [switch]$Yes
)

$ErrorActionPreference = 'Continue'
$DbC = 'supabase_db_astron-ai-solution'
$StC = 'supabase_storage_astron-ai-solution'
function Invoke-Docker {
  $out = & docker @args 2>&1 | ForEach-Object { "$_" }
  if ($LASTEXITCODE -ne 0) { throw ('docker {0} failed: {1}' -f ($args -join ' '), ($out -join ' ')) }
  return $out
}

try {
  if (-not $Backup) {
    $pick = Get-ChildItem -Path $Dest -Directory -Filter 'astron-*' |
            Where-Object { $_.Name -notlike '*.partial' -and (Test-Path (Join-Path $_.FullName 'db.dump')) } |
            Sort-Object Name -Descending | Select-Object -First 1
    if (-not $pick) { throw "No backups found in $Dest" }
    $Backup = $pick.FullName
  }
  $dump = Join-Path $Backup 'db.dump'
  $files = Join-Path $Backup 'files.tgz'
  if (-not (Test-Path $dump)) { throw "$dump not found" }
  if (-not $SkipFiles -and -not (Test-Path $files)) { throw "$files not found" }

  Write-Host ''
  Write-Host "Backup: $Backup"
  if (Test-Path (Join-Path $Backup 'info.txt')) { Get-Content (Join-Path $Backup 'info.txt') | ForEach-Object { Write-Host "   $_" } }
  $now = Invoke-Docker exec $DbC psql -U supabase_admin -d postgres -tA -c 'select max(version) from supabase_migrations.schema_migrations'
  Write-Host "Database now at migration $("$now".Trim())"
  Write-Host "Restoring into database '$Database'$(if ($SkipFiles) { ' (files skipped)' } else { " and files at $FilesTarget" })."
  Write-Host 'Everything there now will be replaced by the backup.'
  if (-not $Yes) {
    $answer = Read-Host 'Type YES to restore'
    if ($answer -cne 'YES') { Write-Host 'Nothing changed.'; exit 1 }
  }

  if (-not $NoSafetyBackup -and $Database -eq 'postgres' -and $FilesTarget -eq '/mnt') {
    Write-Host 'Taking a before-restore backup of the current state...'
    & (Join-Path $PSScriptRoot 'backup.ps1') -Dest $Dest -Tag 'before-restore' -Keep 1000 -NoUpload
    if ($LASTEXITCODE -ne 0) { throw 'The before-restore backup failed, so nothing was restored.' }
  }

  # Database: empty all data tables and load the backup, in one transaction.
  $pre = @'
\set ON_ERROR_STOP on
BEGIN;
SET session_replication_role = replica;
DO $$
DECLARE t text;
BEGIN
  SELECT string_agg(format('%I.%I', schemaname, tablename), ', ') INTO t
  FROM pg_tables
  WHERE schemaname IN ('public', 'auth', 'storage')
    AND (schemaname, tablename) NOT IN (('auth', 'schema_migrations'), ('storage', 'migrations'));
  EXECUTE 'TRUNCATE ' || t || ' CASCADE';
END $$;
'@
  $post = "SET session_replication_role = origin;`nCOMMIT;`n"
  $tmp = Join-Path $env:TEMP ('astron-restore-' + [guid]::NewGuid().ToString('N'))
  New-Item -ItemType Directory -Path $tmp | Out-Null
  [IO.File]::WriteAllText((Join-Path $tmp 'pre.sql'), $pre.Replace("`r`n", "`n"))
  [IO.File]::WriteAllText((Join-Path $tmp 'post.sql'), $post)
  Invoke-Docker cp (Join-Path $tmp 'pre.sql') "${DbC}:/tmp/astron-restore-pre.sql" | Out-Null
  Invoke-Docker cp (Join-Path $tmp 'post.sql') "${DbC}:/tmp/astron-restore-post.sql" | Out-Null
  Invoke-Docker cp $dump "${DbC}:/tmp/astron-restore.dump" | Out-Null
  Remove-Item -Recurse -Force $tmp
  Write-Host 'Restoring the database...'
  Invoke-Docker exec $DbC bash -c "set -eo pipefail; { cat /tmp/astron-restore-pre.sql; pg_restore -f - /tmp/astron-restore.dump; cat /tmp/astron-restore-post.sql; } | psql -U supabase_admin -d $Database -q -v ON_ERROR_STOP=1 > /dev/null" | Out-Null
  Invoke-Docker exec $DbC rm -f /tmp/astron-restore-pre.sql /tmp/astron-restore-post.sql /tmp/astron-restore.dump | Out-Null

  # Files: unpack next to the target, then swap, so a failed unpack leaves the old files.
  if (-not $SkipFiles) {
    Write-Host 'Restoring the files...'
    Invoke-Docker cp $files "${StC}:/tmp/astron-restore-files.tgz" | Out-Null
    Invoke-Docker exec $StC sh -c "set -e; rm -rf $FilesTarget.restoring; mkdir -p $FilesTarget.restoring; tar -xzf /tmp/astron-restore-files.tgz -C $FilesTarget.restoring; mkdir -p $FilesTarget; find $FilesTarget -mindepth 1 -maxdepth 1 -exec rm -rf {} +; mv $FilesTarget.restoring/* $FilesTarget/; rmdir $FilesTarget.restoring; rm -f /tmp/astron-restore-files.tgz" | Out-Null
  }

  $counts = Invoke-Docker exec $DbC psql -U supabase_admin -d $Database -tA -F ' ' -c "select 'students', count(*) from public.students union all select 'documents', count(*) from public.documents union all select 'payments', count(*) from public.payments union all select 'staff', count(*) from public.staff union all select 'logins', count(*) from auth.users union all select 'stored_files', count(*) from storage.objects"
  Write-Host "Restored. Now in '$Database': $($counts -join ', ')"
  exit 0
}
catch {
  Write-Host "RESTORE FAILED: $($_.Exception.Message)"
  exit 1
}
