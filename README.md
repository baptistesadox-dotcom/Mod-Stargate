# Mod Stargate — `SGR2 Lore & Balance Overhaul` (Sins of a Solar Empire II)

Dépôt complet de sauvegarde, développement et reprise du mod **Stargate Races 2: Lore & Balance Overhaul** (version post-`8.9.39` + équilibrage Option B + correctifs contre-audit du 19/12/2026).

---

## Installation rapide sur un nouveau PC

### 1. Prérequis
1. Installer **Sins of a Solar Empire II** via Steam.
2. Lancer le jeu une fois et installer/activer via **mod.io** les deux mods de base (dépendances) :
   - **Stargate Races 2** (ID mod.io : `4286987`)
   - **M.E.M Framework** (ID mod.io : `4527333`)
3. Installer **Git** et **Node.js** (v20+ recommandé, pour exécuter le simulateur et les scripts de validation).

### 2. Cloner ce dépôt
```powershell
git clone https://github.com/baptistesadox-dotcom/Mod-Stargate.git
cd Mod-Stargate
```

### 3. Installer le mod dans Sins II (1 commande)
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install_mod_to_sins2.ps1
```
Ce script copie `mod/SGR2_Lore_Overhaul` directement dans `%LOCALAPPDATA%\sins2\mods\SGR2_Lore_Overhaul` et vérifie que les dépendances `4286987` et `4527333` sont bien présentes.

### 4. Ordre de chargement dans Sins II (du plus prioritaire au moins prioritaire)
1. **SGR2 Lore & Balance Overhaul** (`SGR2_Lore_Overhaul`)
2. **Stargate Races 2** (`4286987`)
3. **M.E.M Framework** (`4527333`)
4. Jeu de base (*Sins of a Solar Empire II*)

### 5. Reprendre avec une IA sur le nouveau PC
Ouvre ce dossier `Mod-Stargate` dans Antigravity, Claude Code ou Codex, puis demande-lui de lire **[BRIEFING_IA_NOUVEAU_PC.md](BRIEFING_IA_NOUVEAU_PC.md)**. Ce document contient tout le contexte technique, l'état exact du mod, la carte des fichiers, les règles moteur Sins II, le backlog et l'index des conversations.

---

## Synchroniser tes futures modifications vers GitHub

Si tu modifies le mod directement dans `%LOCALAPPDATA%\sins2\mods\SGR2_Lore_Overhaul`, rapatrie tes modifications vers ce dépôt avant de commit :
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\sync_from_sins2_to_repo.ps1
git status
git add -A
git commit -m "Description des changements"
git push
```

## Lancer le simulateur d'équilibrage (5 440 simulations en ~20 s)
```powershell
node .\scripts\simulator\run_tournament.mjs
```
(Si Sins II est installé ailleurs que dans `C:\Program Files (x86)\Steam\steamapps\common\Sins2`, définis `$env:SINS2_DIR = "D:\SteamLibrary\steamapps\common\Sins2"` avant de lancer la commande.)

---

## Contenu du dépôt
- `BRIEFING_IA_NOUVEAU_PC.md` — Dossier complet de passation pour l'IA.
- `mod/SGR2_Lore_Overhaul/` — Le mod complet prêt à jouer (`8 012` fichiers).
- `conversations/` — Transcriptions Markdown propres et indexées des 6 grandes conversations IA (Antigravity/Gemini, Claude Code, Codex).
- `docs/` — Tous les audits (Gemini, ChatGPT, Claude), docs de conception, livrables Codex, outil de suivi HTML et 75 bilans de versions (`8.1.4` → `8.9.39`).
- `scripts/` — Scripts d'installation/sync PowerShell, simulateur multi-cœurs, scripts de patch et validateurs.
