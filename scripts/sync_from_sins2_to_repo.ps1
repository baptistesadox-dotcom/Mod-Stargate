# Rapatrie les modifications depuis %LOCALAPPDATA%\sins2\mods\SGR2_Lore_Overhaul vers le depot Git
$ErrorActionPreference = "Stop"

$RepoRoot = Split-Path -Parent $PSScriptRoot
$SourceMod = Join-Path $env:LOCALAPPDATA "sins2\mods\SGR2_Lore_Overhaul"
$TargetMod = Join-Path $RepoRoot "mod\SGR2_Lore_Overhaul"

if (-not (Test-Path $SourceMod)) {
    Write-Error "Mod installe introuvable : $SourceMod"
    exit 1
}

New-Item -ItemType Directory -Force -Path $TargetMod | Out-Null

Write-Host "=== Synchronisation Sins II -> Depot Git ===" -ForegroundColor Cyan
Write-Host "Source : $SourceMod"
Write-Host "Cible  : $TargetMod"

robocopy $SourceMod $TargetMod /MIR /XD .git /NFL /NDL /NJH /NJS /NP /R:2 /W:2
if ($LASTEXITCODE -gt 7) {
    Write-Error "Erreur robocopy (code $LASTEXITCODE)."
    exit $LASTEXITCODE
}

Write-Host "`nSynchronisation terminee ! Lance maintenant 'git status' pour verifier tes changements." -ForegroundColor Green
exit 0
