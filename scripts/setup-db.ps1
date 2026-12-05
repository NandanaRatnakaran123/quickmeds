# Asks for the PostgreSQL password, saves it to .env, then creates and seeds the database.
$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)

$secure = Read-Host "PostgreSQL password for user 'postgres'" -AsSecureString
$password = (New-Object System.Net.NetworkCredential("", $secure)).Password
# Characters such as @ # / : must be encoded inside a connection URL.
$url = "postgresql://postgres:$([uri]::EscapeDataString($password))@localhost:5432/quickmeds?schema=public"

if (-not (Test-Path .env)) { Copy-Item .env.example .env }
$lines = @(Get-Content .env | Where-Object { $_ -notmatch '^\s*DATABASE_URL\s*=' })
$lines = @("DATABASE_URL=`"$url`"") + $lines

if ($lines -match '^\s*SESSION_SECRET\s*=\s*(""|)\s*$') {
    $secret = node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
    $lines = @($lines | Where-Object { $_ -notmatch '^\s*SESSION_SECRET\s*=' }) + "SESSION_SECRET=`"$secret`""
}
[System.IO.File]::WriteAllLines((Join-Path (Get-Location) ".env"), [string[]]$lines)

# A DATABASE_URL already set in this terminal would override .env.
$env:DATABASE_URL = $null

npm.cmd run db:deploy
if ($LASTEXITCODE -ne 0) { Write-Host "Database setup failed. Check the password and run this again." -ForegroundColor Red; exit 1 }
npm.cmd run db:seed
if ($LASTEXITCODE -ne 0) { Write-Host "Seeding failed. See the message above." -ForegroundColor Red; exit 1 }

Write-Host "Database ready. Restart the app with: npm run dev" -ForegroundColor Green
