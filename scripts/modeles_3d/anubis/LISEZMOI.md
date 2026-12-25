# Titan d'Anubis en deux formes (24/12/2026)

Sans l'Œil de Ra : vaisseau d'origine (Stargate Races), redécoupé en pièces. Avec l'Œil : déploiement comme dans « Full Circle » (saison 6).

- **Pièces :** `pieces.py` découpe le titan et ajoute noyau, cylindre, puits grillagé, pointes, colonnes ; `ETATS` règle les poses (`h` montée du cylindre, `d` descente de l'anneau, `b` inclinaison des bras).
- **Étapes** (variable `W` = dossier de travail) : `lire.cjs` (maillage d'origine vers `W/anubis/titan.bin`), textures d'origine en PNG dans `W/tex`, `texture.py`, `film.py` (aperçu, mêmes calculs que le jeu), `export.py`, conversion en DDS, `controle.cjs`, `poser_anubis.cjs <export> <mod>` (rejouable).
- **Déclenchement :** l'Œil de Ra lance seul un pouvoir marqueur ; `on_ability_cast` reste vrai 3 s (couronne), puis `idle` (étoile).
- **Moteur :** interpolation linéaire, donc pas plus de 75° environ par mouvement ; une seule matière par pièce ; une arme ne suit pas une pièce mobile (56 tourelles ramenées sur le disque).
- **Étanchéité :** une face vue de dos est transparente en jeu, et l'original n'a pas de surface là où une pièce en cachait une autre. Après toute découpe : `assembler.cjs <mod> <idle|on_ability_cast|sans> <sortie>`, puis Blender avec `etanche2.py -- <sortie>` (25/12 : 8 rayons sur 40 503 traversent la coque, 166 avant).
