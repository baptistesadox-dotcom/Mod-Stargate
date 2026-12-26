# Boucliers sphères et ovales (26/12/2026)

À lancer après `audit_complet` (et avant `heruur/build.cjs` pour le dôme d'Héru'ur), puis installer avec `retours_2212/installer.cjs --write`.

- `build.cjs [--write]` : crée un bouclier sphère ou ovale lisse `sgr_bouclier_<coque>` (modèle compilé par `meshbuilder.exe` avec table de survol exacte + effet) pour chaque unité de `liste.json` (toutes les factions, hors dôme d'Atlantis déjà en coupole). Inclut les pièces attachées (`child_meshes` et leurs états d'animation). Couleur et animation d'origine gardées (`origine.json`). Marge : 8 %.
- `mesure.cjs` : compare chaque bouclier à sa coque. `--controle` : vérifie `liste.json` (aucun dépassement, forme sphère/ovale lisse, proportions maîtrisées). `AUDIT_JEU=1` : lit la copie du jeu.

Nouveau vaisseau, ou nouvelle coque : l'ajouter à `liste.json` et relancer `build.cjs --write`.
