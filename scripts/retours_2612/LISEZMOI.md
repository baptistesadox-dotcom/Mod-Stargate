# Retours et correctifs du 26/12/2026

`node scripts/retours_2612/build.cjs [--write]`, à lancer après `retours_2512`.

1. **Base Hadès** : la construction de vaisseaux demande désormais le module « Chantier Orbital Avancé Hadès » (`unit_factory.required_mutation` sur la base, `unit_mutations` sur le module).
2. **Conversion BC-304 Korolev** : une pièce visible s'ajoute à la coque dès l'achat du module (`child_meshes` + `required_unit_item`). Sources : `scripts/modeles_3d/korolev`. L'effet du module est dans `scripts/ajouts_2312/tauri.cjs`, partie 02.
3. **Titans d'Anubis et de Ba'al (5e capacité masquée)** : « Brouillage local des Portes » (`sgr94_anubis_jam`) et « Doublure de Ba'al » (`sgr90_baal_double`) deviennent des modules exclusifs de Titan (`ship_component`, `level_source: "unit_item"`), accessibles dans la barre d'équipements, afin que les 4 capacités principales restent visibles sans en perdre aucune.
4. **Branches de recherche sans `picture`** : ajout des images `picture` manquantes sur les 7 branches de recherche de `sgr_tauri.player`, `sgr_ori.player` et `sgr_asurans.player` (supprime 21 avertissements au chargement dev).

Refaire la pièce Korolev : `habiller.py -- korolev <cuit> 2048`, puis `exporter.py` avec `korolev/reglages.json` (remplacer `@cuit` et `@dossier`), puis ce script. Contrôle visuel : `photo.cjs` sur `tauri_bc304_daedalus` et `sgr98_bc304_korolev`, puis `korolev/rendu.py`.
