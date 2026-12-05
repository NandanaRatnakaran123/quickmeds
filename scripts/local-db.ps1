# Private development database in .localdb/, separate from any installed PostgreSQL data.
# Usage: local-db.ps1 start | stop | ensure. The first start creates it and points .env at it.
# "ensure" runs before "npm run dev" and does nothing unless .env uses this database.
param([ValidateSet("start", "stop", "ensure")][string]$Action = "start")
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root
$data = Join-Path $root ".localdb\data"
$log = Join-Path $root ".localdb\server.log"
$port = 5433

if ($Action -eq "ensure") {
    $usesLocal = (Test-Path .env) -and (Select-String -Path .env -Pattern "^\s*DATABASE_URL\s*=.*:$port/" -Quiet)
    if (-not $usesLocal) { return }
}

$bin = Get-ChildItem "C:\Program Files\PostgreSQL\*\bin\pg_ctl.exe" -ErrorAction SilentlyContinue |
    Sort-Object { [int]$_.Directory.Parent.Name } -Descending | Select-Object -First 1 -ExpandProperty DirectoryName
if (-not $bin) { throw "PostgreSQL binaries not found under C:\Program Files\PostgreSQL." }
$pgctl = Join-Path $bin "pg_ctl.exe"

function Test-LocalDb {
    if (-not (Test-Path (Join-Path $data "PG_VERSION"))) { return $false }
    & $pgctl -D $data status | Out-Null
    return $LASTEXITCODE -eq 0
}

if ($Action -eq "stop") {
    if (Test-LocalDb) { & $pgctl -D $data stop } else { Write-Host "Local database is not running." }
    return
}

if (-not (Test-Path (Join-Path $data "PG_VERSION"))) {
    New-Item -ItemType Directory -Force (Split-Path $data -Parent) | Out-Null
    $password = node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
    $pwfile = Join-Path $root ".localdb\pwfile"
    [System.IO.File]::WriteAllText($pwfile, $password)
    try {
        & (Join-Path $bin "initdb.exe") -D $data -U postgres -A scram-sha-256 --pwfile=$pwfile -E UTF8 | Out-Null
        if ($LASTEXITCODE -ne 0) { throw "initdb failed." }
    } finally {
        Remove-Item -LiteralPath $pwfile -Force
    }
    if (-not (Test-Path .env)) { Copy-Item .env.example .env }
    $url = "postgresql://postgres:$password@127.0.0.1:$port/quickmeds?schema=public"
    $lines = @("DATABASE_URL=`"$url`"") + @(Get-Content .env | Where-Object { $_ -notmatch '^\s*DATABASE_URL\s*=' })
    [System.IO.File]::WriteAllLines((Join-Path $root ".env"), [string[]]$lines)
}

if (Test-LocalDb) {
    Write-Host "Local database is already running on port $port."
} else {
    $arguments = "-D `"$data`" -l `"$log`" -o `"-p $port -c listen_addresses=127.0.0.1`" -w start"
    $process = Start-Process -FilePath $pgctl -ArgumentList $arguments -WindowStyle Hidden -PassThru
    $process.WaitForExit()
    if (-not (Test-LocalDb)) { throw "The database did not start. See $log" }
    Write-Host "Local database started on port $port."
}
