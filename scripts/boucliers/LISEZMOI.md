# Boucliers ajustés aux coques (23/12/2026)

À lancer après `audit_complet`, puis installer avec `retours_2212/installer.cjs --write`.

- `build.cjs [--write]` : crée `sgr_bouclier_<coque>` (modèle et effet) pour chaque unité de `liste.json`. Couleur et animation d'origine gardées (`origine.json`). Marge : 10 %.
- `mesure.cjs` : compare chaque bouclier à sa coque. `--controle` : vérifie seulement `liste.json`. `AUDIT_JEU=1` : lit la copie du jeu.

Nouveau vaisseau, ou nouvelle coque : lancer `mesure.cjs`. S'il ressort en tête de liste, l'ajouter à `liste.json` et relancer `build.cjs`.
