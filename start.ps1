# ComicStudio - Lanceur PowerShell

$scriptPath = $PSScriptRoot
if (-not $scriptPath) { $scriptPath = Get-Location }

Write-Host "====================================" -ForegroundColor Cyan
Write-Host "      ComicStudio - Mode Edition" -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""

# Arrêter les processus Node existants
Write-Host "Arret des processus Node existants..." -ForegroundColor Yellow
Get-Process node -ErrorAction SilentlyContinue | ForEach-Object {
    Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
}
Start-Sleep -Seconds 3

# Vérifier que les ports sont libres
Write-Host "Verification des ports..." -ForegroundColor Yellow
$port3001 = Get-NetTCPConnection -LocalPort 3001 -ErrorAction SilentlyContinue
$port5173 = Get-NetTCPConnection -LocalPort 5173 -ErrorAction SilentlyContinue

if ($port3001) {
    Write-Host "Port 3001 occupe, liberation..." -ForegroundColor Yellow
    $port3001 | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
}
if ($port5173) {
    Write-Host "Port 5173 occupe, liberation..." -ForegroundColor Yellow
    $port5173 | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
}
Start-Sleep -Seconds 2

Write-Host "[Server] - http://127.0.0.1:3001" -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$scriptPath'; npm run dev -w apps/server"

Start-Sleep -Seconds 4

Write-Host "[Studio] - http://127.0.0.1:5173" -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$scriptPath'; npm run dev -w apps/studio"

Write-Host ""
Write-Host "Les terminaux sont ouverts." -ForegroundColor Yellow
Write-Host "Fermez-les pour arreter les services." -ForegroundColor Yellow
