# Installe / synchronise mod\SGR2_Lore_Overhaul depuis ce depot vers Sins of a Solar Empire II
$ErrorActionPreference = "Stop"

$RepoRoot = Split-Path -Parent $PSScriptRoot
$SourceMod = Join-Path $RepoRoot "mod\SGR2_Lore_Overhaul"
$SinsModsDir = Join-Path $env:LOCALAPPDATA "sins2\mods"
$TargetMod = Join-Path $SinsModsDir "SGR2_Lore_Overhaul"

if (-not (Test-Path $SourceMod)) {
    Write-Error "Dossier source introuvable : $SourceMod"
    exit 1
}

New-Item -ItemType Directory -Force -Path $TargetMod | Out-Null

Write-Host "=== Installation de SGR2_Lore_Overhaul ===" -ForegroundColor Cyan
Write-Host "Source : $SourceMod"
Write-Host "Cible  : $TargetMod"

# Robocopy /MIR synchronise proprement tous les fichiers (code de sortie 0-7 = succes)
robocopy $SourceMod $TargetMod /MIR /NFL /NDL /NJH /NJS /NP /R:2 /W:2
if ($LASTEXITCODE -gt 7) {
    Write-Error "Erreur robocopy (code $LASTEXITCODE)."
    exit $LASTEXITCODE
}

Write-Host "`nMod installe avec succes !" -ForegroundColor Green

# Verification des dependances mod.io
$DepSGR2 = Join-Path $SinsModsDir "modio\5762\mods\4286987"
$DepMEM  = Join-Path $SinsModsDir "modio\5762\mods\4527333"

Write-Host "`n=== Verification des dependances ===" -ForegroundColor Cyan
if (Test-Path $DepSGR2) {
    Write-Host "[OK] Stargate Races 2 (4286987) detecte." -ForegroundColor Green
} else {
    Write-Host "[MANQUANT] Stargate Races 2 (mod.io ID 4286987) introuvable -> installe-le via le menu Mods du jeu." -ForegroundColor Yellow
}
if (Test-Path $DepMEM) {
    Write-Host "[OK] M.E.M Framework (4527333) detecte." -ForegroundColor Green
} else {
    Write-Host "[MANQUANT] M.E.M Framework (mod.io ID 4527333) introuvable -> installe-le via le menu Mods du jeu." -ForegroundColor Yellow
}

Write-Host "`nOrdre de chargement dans Sins II : 1. SGR2_Lore_Overhaul > 2. Stargate Races 2 > 3. M.E.M Framework" -ForegroundColor Cyan
exit 0
