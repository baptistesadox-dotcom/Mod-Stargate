# Scripts de l'audit complet du 22/12/2026

Tous lisent le mod sans le modifier. Les résultats vont dans `AUDIT_DATA`, sinon dans `%TEMP%\audit_complet_mod`.

- `AUDIT_JEU=1` : lire la copie installée dans le jeu au lieu du dépôt.
- `lib.cjs` : accès aux 4 couches (mod, Stargate Races 2, M.E.M, jeu de base).

## Ordre

1. `strings.cjs` puis `chemins.cjs` : textes du programme du jeu et champs connus.
2. `a0_base` à `a5_joueurs` : fichiers, règles du jeu, armes, capacités, joueurs.
3. `a6_mesh` (obligatoire avant tout `a7*`), puis `a6b_mesh`, `a7b_points`, `a7c_effets`, `a7e_boites`.
4. `a8_textures`, `a10_effets`, `a11_textes`, `a11b_chiffres`.
5. `sons.py` (dans Blender, 4 morceaux), `a9_sons`, `a9b_usage`, `voix_origine.py` (dans Blender, compare aux originaux du disque D).
6. `a12_parties` et `a12b` à `a12i` : lecture des journaux de partie (IA).
7. `b1` à `b29` : contrôles ciblés (objets, rangs, victoires, cartes, noms, manifestes, contenu perdu).
8. `z_export` : tableaux du rapport. `c1_vues` et `c2_planche` : image du rapport.

À relancer après une correction : `a3_regles`, `a7b_points`, `a7e_boites`, `b24_niveaux_objets`, `b27_manifestes`.
