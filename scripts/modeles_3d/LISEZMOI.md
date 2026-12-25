# Vaisseaux refaits d'après plans

Chaque vaisseau est décrit par un script (`<nom>/forme.py`), en pixels des plans : X = longueur (nez à gauche), Y = largeur, Z = hauteur. Rien n'est écrit dans le mod avant la dernière étape.

| Étape | Commande (Blender 5.2, `-b` = sans fenêtre) | Résultat |
|---|---|---|
| 1. Forme | `blender -b -P essai.py -- ares <dossier> dessus,cote,p4` | rendus en argile, à comparer aux plans |
| 2. Habillage | `blender -b -P habiller.py -- ares <dossier cuit> 4096` | `.blend` et 4 textures, environ 70 s |
| 3. Images | `blender -b <cuit>/ares.blend -P rendre.py -- <dossier> p4,z1,z2` | rendus finis ; pour un autre vaisseau, ajouter son nom à la fin (cadrages dans `forme.VUES`) |
| 4. Export | `blender -b <cuit>/ares.blend -P exporter.py -- <reglages.json>` | `.mesh`, `.dds`, matière, dans un dossier à part |
| 5. Pose | `node poser.cjs ares <dossier exporté> <mod cible>` | points d'attache, armes, zone de sélection, apparence |
| 6. Vignettes | `blender -b <cuit>/ares.blend -P vignettes.py -- <dossier>` puis `vignettes.ps1 <dossier> <textures du mod> <sortie> <unité>` | 18 images : icône, sélection, grande image, silhouettes |
| 7. Installation | `node ../retours_2212/installer.cjs --write`, jeu fermé | copie dans le jeu, avec sauvegarde |

`<nom>/jeu.json` contient l'échelle, le centre, les points d'attache et les armes ; remplacer `@cuit` et `@dossier` par de vrais chemins avant l'étape 4.

## Vaisseaux refaits d'après les planches (23/12/2026)

| Dossier | Unité du mod | Planche |
|---|---|---|
| `phenix` | Phénix | Phoenix |
| `tempete` | Tempête | Tempest |
| `fenrir` | Éclaireur Fenrir | Fenrir |
| `abydos` | Vaisseau colonial Hestia | Abydos |
| `maintenance` | Constructeur Athena | Maintenance Ship |
| `endeavour` | Hermès | Endeavour |
| `valiant` | Zéphyr | Valiant |
| `australis` | Titan Héphaïstos | Australis |
| `dauntless` | Cerberus | Dauntless |
| `helios` | Poséidon | Helios |
| `morphee` | Morphée | aucune : silhouette d'origine gardée |
| `sol` | Super-cuirassé SOL | aucune : silhouette d'origine gardée ; émetteurs Asgard aux positions choisies dans l'Encyclopédie |
| `heracles` | Héraclès | aucune : silhouette d'origine, style de l'Excalibur |
| `achille` | Achille | images « BC-305 Achilles » de Balint More-Saghi (usage privé) |
| `concordia` | Concordia | aucune : silhouette d'origine gardée |
| `nyx` | Nyx | aucune : silhouette d'origine gardée |
| `midas`, `demeter` | Midas et Déméter (25/12) | aucune : silhouette d'origine, style acier ; coque commune dans `cargo.py` |
| `hera` | Héra (25/12) | aucune : silhouette d'origine (bloc et quatre bras), style acier |

Ordre : `reglages.cjs` (écrit les `jeu.json`), habillage, export, `poser.cjs`, `accorder.cjs <racine> --write <vaisseaux>`, puis `scripts/boucliers/build.cjs --write`.

## Structures orbitales tau'ri (24/12/2026)

Dossiers `st_*`. Pièces : `station.py` (première version, trop « jouet »), puis `acier.py` (style validé : acier fin, arêtes vives, couleurs ternes) et `armement.py` (tourelles, ailes solaires).

- **Échelle :** une fenêtre fait environ une unité de jeu, comme sur les vaisseaux. `JEU['k']` donne l'échelle.
- **Étapes :** `voir.py` (aperçu en argile), `habiller.py`, `scene.py` (rendu), `jeu_st.py` (réglages), `exporter.py`, `vignettes.py` puis `vig_st.cjs` (icônes), `poser_st.cjs <nom> <export> <mod>`, `boucliers/build.cjs --write`.
- **Points d'attache :** `jeu.json` garde ceux d'origine (`origine`) ; ceux des armes s'appellent `weapon.10.front` et suivants, car `audit_complet` déplace `weapon.0.front` sur Hadès.
- **AG3 :** maillage d'origine (`st_ag3/origine.obj`), seule la texture change. **Midway :** même silhouette.
- **Non utilisés :** `st_mine`, `st_missile`, `st_plasma`, `st_railgun` ; ces structures ne sont plus constructibles depuis le 22/12.
- **Conversion des textures :** `texconv` échoue parfois sur la puce Intel ; `exporter.py` passe par la carte NVIDIA et réessaie.

## Base Hadès (25/12/2026)

- `st_hades` : citadelle verticale, choisie par l'utilisateur parmi quatre propositions, avec des canons environ deux fois plus petits que sur l'ébauche.
- Agrandie 2,5 fois le 25/12 au soir (`k` = 0,775, choix de l'utilisateur : « un AG3 est presque aussi gros »). `FIN` garde les fenêtres, plaques et chasseurs garés à l'échelle des vaisseaux. En changeant la taille d'une base, déplacer aussi à la main `unit_factory.base_build_point` (sinon les vaisseaux sortent dans la coque) et `min_camera_distance`.
- `st_hades_a` (famille du Dédale), `st_hades_b` (anneau à neuf chevrons), `st_hades_d` (étoile) : propositions non retenues, gardées comme base pour d'autres structures. Elles n'ont pas de réglages de jeu.
- Pièces des grandes bases (étages, fuselages, entrées de hangar) : `bastion.py`.

## Changer la taille d'un modèle déjà en jeu

`node agrandir.cjs <mod> <unité> <facteur> <rayon actuel> [--write]`, puis `boucliers/build.cjs --write`. Garde les sommets et les textures, refait la table de survol, suit les armes, les points d'attache et la caméra. Utilisé le 25/12 pour la Forge Orbitale Réplicateur (x 2).

## Refaire l'icône d'un modèle déjà en jeu

`node photo.cjs <mod> <dossier> <modèle>...`, puis `blender -b -P photo.py -- <dossier> <sortie> <modèle>[:angle]...`, puis `vignettes.ps1 <sortie>/<modèle> <textures> <sortie> <unité> -nu -portrait -fond <unité au fond correct>`. Utilisé le 25/12 pour les 19 vaisseaux dont les textures ont été réparées.

## À savoir

- **Tourelles dans une boucle :** `tourelle_pd` et `tourelle_lourde` remettent le repère à zéro. Les poser après la boucle, avec leur position générale.
- **Midas :** pas de bouclier en jeu, donc `sans_bouclier` dans ses réglages.

- **Relief (normales) :** le jeu attend la convention DirectX (vert vers le bas). `exporter.py` inverse le vert de Blender. Vérifié sur 17 textures d'origine sur 18. `relief.cjs [--write] <texture>` remet dans le bon sens une texture inversée. Fait le 23/12/2026 pour `sgr_bc304_nrm` et `ori_mothership_nrm` ; restent `sgr_hatak_mk3_nrm` et `sgr_eaw_tauri_misc_normal_nrm` (à demander).
- **Repère :** le jeu compte Z dans l'autre sens que Blender. L'outil d'export attend (x, y, -z). Un texte sur la coque sert de contrôle : il doit se lire à l'endroit.
- **Pièces communes** (trappes, lanceurs, tourelles, dômes, tuyères) : `commun.py`. `A.sens = -1` : pièce unique dessinée en vue de dessus, où Y descend dans l'image.
- **Panneaux :** arêtes vives, arrondi peint dans le relief. Sans arête vive, la lumière glisse et le panneau paraît gonflé.
- **Bouclier :** après la pose, relancer `scripts/boucliers/build.cjs --write` ; il suit la nouvelle coque.
- **Export d'un gros vaisseau** (100 000 triangles) : plus d'une minute, à lancer en arrière-plan.
- **Projection des plans** (`projection.py`, `forme.PLANS`) : chaque point de la texture lit le plan de la vue qui le regarde en face. Donne le dessin des panneaux, le relief et les lumières. Ce qui est caché ou de biais garde les panneaux calculés.
- **Noms sur la coque :** effacer ceux de la planche (`effacer`), puis écrire celui du mod avec `nom()`. La moitié droite est un reflet : un texte lu sur le plan y serait à l'envers.
- **`accorder.cjs` est obligatoire :** sans lui, `audit_complet` remet les anciennes flammes et les anciens canons de l'Hermès.
- **Matière :** `meshbuilder` la nomme `<modèle>_<nom glTF>`, donc `<modèle>_0`.
- **Faces cachées** retirées automatiquement ; moitié symétrique dépliée une seule fois, donc texture deux fois plus fine.
- **Essais :** toujours dans une copie (`tools/encyclopedie/essais/bac.mjs`), jamais dans le vrai mod.

## Crédits

`ares` : d'après les plans « Stargate Ares » de RJB Mallacore (2020), artstation.com/rjb-mallacore. Usage privé ; demander son accord avant toute publication.

Les autres vaisseaux du tableau : d'après les planches de RJB Mallacore (2018 à 2022), album ArtStation « Stargate ». Endeavour dessiné par Aaron Percival, Australis par Kim-Andre Grosland, Helios sur commande. Mêmes conditions.

`excalibur` : d'après la planche « USAF Excalibur » de RJB Mallacore (2020). Mêmes conditions.
