# Retours de jeu du 22/12/2026

Ordre complet : `ship_abilities` → `tauri_rework` → `retours_2212` → `research_trees` → `research_effects` → installation.

- `build.cjs [--write]` : toutes les données (plantage des Nakai, tirs multiples, structures, Lagrange, faveurs des Ori, recherches asuranes, textes).
- `check.cjs [--jeu]` : contrôles, dont les tourelles sans modèle déclaré (cause des plantages).
- `installer.cjs [--write]` : copie dans le jeu ce qui diffère, avec sauvegarde.
- `coques_asuranes.cjs` et `teinte_asurane.py` : coques asuranes en pleine définition. Version retenue : `TEINTE=B`.
- `vignettes.ps1`, `adria.ps1`, `coller.ps1`, `vue.py`, `jobs.cjs` : rendus et planches.

Planches montrées et validées : `docs/conception/Retours_2212/`.
