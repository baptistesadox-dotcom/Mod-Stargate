# Travail programmé · SGR2 Lore & Balance Overhaul (nuit du 16 au 17/12/2026 et journée du 17/12)

Ce fichier pilote les tâches programmées. Chaque passage repart de zéro, sans souvenir des passages précédents. Lis ce fichier en entier avant d'agir.

## 0. À lire d'abord

- `C:\Users\bapti\.claude\projects\C--Users-bapti-Downloads\memory\project_sgr2_lore_overhaul.md` : historique, pièges techniques et règles.
- `C:\Users\bapti\Downloads\SGR2_Ameliorations\Plan_de_travail_2026-12-16.md` : plan et décisions de l'utilisateur.
- Le bilan du dernier paquet préparé (`Downloads\SGR2_<version>\Bilan_<version>.md`) et les paquets cités dans la file.
- Les deux paquets les plus récents servent de modèles pour les scripts de construction : `SGR2_Outils\Paquets\build_8916.js` (petit paquet de fiches) et `build_8918.js` (modèle, textures, apparence).

## 1. Règles absolues (fixées par l'utilisateur)

1. **Ne jamais lancer Sins II.**
2. **Ne jamais écrire dans le mod installé** (`%LOCALAPPDATA%\sins2\mods\SGR2_Lore_Overhaul`) ni dans `%LOCALAPPDATA%\sins2\settings`. Tout se fait dans la copie de travail `C:\Users\bapti\Downloads\SGR2_Atelier\SGR2_Lore_Overhaul`, qui contient l'installé plus les paquets préparés, dans l'ordre. C'est l'utilisateur qui installe les paquets.
3. **Ne rien télécharger** : ni image, ni modèle, ni mod, ni outil. La lecture de pages web est permise pour chercher une information ; noter les liens, ne rien récupérer.
4. **Ne contacter personne et ne rien publier.** Les images de Stargate Fusion (MGM) et les modèles d'autres équipes restent dans le mod local.
5. **Pas d'assemblage de morceaux de modèles différents (kitbash)** : l'utilisateur le refuse.
6. Les documents sont en français.
7. **Une étape à la fois.** Si une étape est trop longue, la laisser « en cours » avec des notes précises pour le passage suivant.
8. **Contrôles avant de déclarer une étape faite :**
   - le vérificateur (`node C:\Users\bapti\Downloads\SGR2_Outils\Verifier_SGR2.js "C:\Users\bapti\Downloads\SGR2_Atelier\SGR2_Lore_Overhaul"`) ne montre aucune erreur ni aucun avertissement (état de la 8.9.19 : 0 et 0) ;
   - un essai d'installation et de restauration sur une fausse copie est conforme (voir § 3) ;
   - le paquet est appliqué à l'atelier avec `SGR2_Outils\Paquets\Appliquer_atelier.ps1 -Paquet <dossier>`.

## 2. Verrou

- Au début d'un passage, si `C:\Users\bapti\Downloads\SGR2_Ameliorations\Travail_programme\verrou.txt` existe et date de moins de 100 minutes, s'arrêter tout de suite : un autre passage travaille.
- Sinon, écrire dans ce fichier la date et l'heure, et le nom de l'étape prise.
- À la fin du passage, supprimer le verrou.

## 3. Méthode de paquet

- **Numérotation :** une version par paquet, à la suite de la dernière préparée (voir § 5). La 8.9.37 est la dernière : elle est préparée et appliquée à l'atelier, mais pas installée (ni les 8.9.18 à 8.9.36).
- **Dossier :** `C:\Users\bapti\Downloads\SGR2_<v>\`, avec :
  - `manifeste.json` : `{de, vers, fichiers:[{fichier, action: remplacer|ajouter|supprimer, avant, apres}]}`, empreintes SHA-256 en majuscules ;
  - `Fichiers_<v>\` et `Originaux_<précédente>\` ;
  - `Installer_<v>.ps1` et `Restaurer_<précédente>.ps1`, copiés du paquet précédent en remplaçant les numéros ;
  - `Bilan_<v>.md` et `Rapport_verification.md`.
- **Script de construction :** `SGR2_Outils\Paquets\build_<v sans points>.js`, avec `MOD = 'C:/Users/bapti/Downloads/SGR2_Atelier/SGR2_Lore_Overhaul'`. Il lit l'état « avant » dans l'atelier et n'écrit jamais dans le mod installé.
- **Vérificateur sur le paquet :** `node Verifier_SGR2.js --paquet <dossier>` lit le mod installé. Pour l'atelier, lancer plutôt le vérificateur sur l'atelier après application.
- **Fausse copie :**
  - copier dans un dossier temporaire les fichiers « remplacer » et « supprimer » depuis l'atelier ;
  - lancer l'installateur sans son contrôle « jeu ouvert », avec `-ModPath` et `-EnabledMods` sur ce dossier, puis le relancer ;
  - lancer la restauration ;
  - comparer les empreintes à chaque étape. Le modèle est dans l'historique des paquets 8.9.15 à 8.9.18.
- **Aperçus :** pour tout changement visuel, produire une planche PNG dans `SGR2_Ameliorations\` (outils : `Modeles_importes\apercu_faces.py`, `mesh_vers_gltf.cjs`, `Modeles_ori\render.py`).
- **Pièges connus :** voir la mémoire, notamment :
  - une tourelle par repère ;
  - effets d'arme déclarés dans l'apparence ;
  - `fixWinding` après `meshbuilder` ;
  - texconv et le sRGB des PNG ;
  - le champ `data` des `.sound`.
- **Fin d'étape :**
  - mettre à jour la file (§ 5) et ajouter une entrée au § 6 ;
  - mettre à jour `Rapport_pour_l_utilisateur.md` (§ 7) ;
  - ajouter une ligne courte dans la mémoire du projet ;
  - relancer `node C:\Users\bapti\Downloads\SGR2_Outils\Suivi\generer_suivi.js`, l'outil de suivi de Codex.

## 4. Ordre d'installation pour l'utilisateur

Les paquets s'installent dans l'ordre de leur numéro, chacun par-dessus le précédent. L'installateur refuse si un fichier n'est pas dans l'état attendu, et rien n'est modifié dans ce cas. Si l'utilisateur refuse un paquet, les suivants qui touchent les mêmes fichiers devront être reconstruits.

## 5. File d'attente

Statuts possibles : `à faire`, `en cours` (avec notes), `fait` (avec version), `bloqué` (avec raison et ce qu'il faut à l'utilisateur).

| # | Étape | Statut |
|---|---|---|
| 1 | Ménage (8.9.19) | fait (8.9.19) |
| 2 | Tableau d'équilibrage et grille cible | fait (proposition à valider : `SGR2_Ameliorations\Grille_cible_equilibrage.md`) |
| 3 | Équilibrage, paquet 1 : ressources de départ, frégates et corvettes | fait (8.9.20, proposition ; paquets 2 à 5 après test en partie) |
| 4 | Ori : les 9 structures restantes au style du laboratoire | fait (8.9.21) |
| 5 | Asurans : pilote de peau sur 2 vaisseaux | fait (8.9.22, style à valider avant extension) |
| 6 | Extracteurs procéduraux (Goa'uld et Ba'al, Asgard, Anciens) | fait (8.9.23) |
| 7 | Superporte : trouver le mod Stargate Empire at War | bloqué : accord de téléchargement à demander (`SGR2_Ameliorations\Superporte_Empire_at_War.md`) |
| 8 | Recherches Tau'ri (idées de Codex) | fait (8.9.24 : 25 recherches) |
| 9 | Recherches Ori | fait (8.9.25 : 26 recherches) |
| 10 | Recherches Asurans | fait (8.9.25 : 26 recherches) |
| 11 | Vaisseaux héros | pilote fait (8.9.26 : Dédale et Apollo uniques, BC-304 générique) ; autres factions après validation |
| 12 | PNJ : Nation jaffa libre, Aschen hostiles, apparitions | fait (8.9.27) |
| 13 | Descriptions des unités | Tau'ri faits par Codex (`SGR2_Codex\B_Descriptions`) ; les autres factions attendent la validation du style par l'utilisateur |
| 14 | Rapport de fin de journée | fait (`Rapport_pour_l_utilisateur.md`) |

### Détail des étapes

**1. Ménage (8.9.19).** Voir l'étape 1 du plan.
- **Textures orphelines :** les retirer, soit 186 textures et environ 153 Mo selon le vérificateur, dont les 88 anciennes `tauri_*` remplacées en 8.9.11. Avant chaque suppression, vérifier qu'aucun fichier du mod, de SGR2, de M.E.M ou du jeu ne cite la texture, sans tenir compte de la casse.
- **Textes :** retirer les clés `foo` et `bar` de `fr` et `en`.
- **Dossiers vides :** les retirer. Attention : le manifeste ne gère que des fichiers, il faut donc les noter dans le bilan.
- **PNJ Tok'ra :** retirer `sgr_npc_tokra.player`, les récompenses `sgr_npc_tokra_*`, `tokra_covert_base` (`.unit` et `.unit_skin`), `sgr_item_tokra_crystal_*`, leurs entrées dans les manifestes d'entités et dans `special_operation_unit.uniforms`, et leurs textes, sans casser le JSON.
  - **Garder** `tauri_research_tokra_intel` et `tauri_item_tokra_sensor_pod`.
  - Vérifier aussi `sgr87_aux_goauld_cruiser_horkesh`, utilisée seulement par les Tok'ra. La retirer si plus rien ne la cite.
- **Images manquantes :** créer les variantes 150 % et 200 % absentes par agrandissement (avertissements « Image » du vérificateur), et redimensionner les icônes de mauvaise taille.
- **Objectif :** 0 erreur et 0 avertissement d'image au vérificateur.

**2. Tableau d'équilibrage et grille cible.** Rien dans le mod.
- **Tableau :** écrire `C:\Users\bapti\Downloads\SGR2_Suivi\equilibrage.js` au format `window.EQUILIBRAGE = {colonnes, lignes}` (voir `SGR2_Outils\Suivi\LISEZMOI.md`). Une ligne par unité constructible des 8 factions jouables, en lisant l'atelier. Colonnes :
  - faction, unité, nom français, catégorie ;
  - coûts en crédits, métal et cristal, ravitaillement, temps de construction ;
  - coque, armure, boucliers, valeur d'armure ;
  - dégâts par seconde estimés (somme des armes : dégâts ÷ délai), portée maximale, vitesse ;
  - points de vie par coût et dégâts par seconde par coût (coût = crédits + 2 × métal + 3 × cristal, formule à indiquer dans le document).
- **Grille cible :** écrire `SGR2_Ameliorations\Grille_cible_equilibrage.md`. Pour chaque catégorie, une fourchette cible de vie par coût et de dégâts par seconde par coût, plus le moment fort de chaque faction (tableau proposé dans le plan, à reprendre). Lister les unités hors fourchette et les corrections proposées.
- La grille est **à valider par l'utilisateur** : la marquer comme proposition.
- Relancer le générateur de suivi.

**3. Équilibrage, paquet 1.** À préparer comme proposition, selon la grille de l'étape 2. Si la grille n'est pas faite, faire l'étape 2 d'abord.
- **Ressources de départ :** 4 500 crédits, 950 de métal et 850 de cristal pour toutes les factions jouables. Décision de l'utilisateur ; champ `default_starting_assets` des `.player`.
- **Frégates et corvettes :** les ramener dans leur fourchette, en touchant le moins de valeurs possible.
- Le bilan rappelle que l'utilisateur teste en partie avant le paquet 2.

**4. Ori, 9 structures.** Reprendre le pipeline du pilote (`SGR2_Outils\Modeles_ori\`, LISEZMOI) pour les 9 structures ori encore sur des modèles du jeu de base, listées dans la mémoire et l'audit :
- `extractor_crystal` et `extractor_metal` ;
- `factory_capital`, `factory_exotic`, `factory_frigate`, `factory_titan` ;
- `jump_inhibitor`, `lab_military`, `repair_platform` et `trade_port` (10 structures pour 9 modèles).

Le style est celui du laboratoire civil approuvé (marbre céleste, feu d'origine). Recopier les repères des anciens modèles, puis lancer `fixWinding`. Faire une planche d'aperçu, puis le paquet.

**5. Asurans, pilote de peau.** Métal sombre et lueurs rouges, sur 2 vaisseaux asurans qui empruntent un modèle ancien. Adapter `Modeles_importes\habillage.cjs` et `.py` (palette asurane). Planche d'aperçu `SGR2_Ameliorations\Pilote_peau_asurans.png`. Préparer le paquet, mais noter dans le rapport qu'il attend l'accord de l'utilisateur sur le style avant extension aux autres vaisseaux.

**6. Extracteurs procéduraux.** Nouveaux modèles simples, sans assemblage de modèles existants :
- une pyramide pour les Goa'uld, partagée avec Ba'al ;
- un modèle pour les Asgard ;
- un modèle pour les Anciens.

Méthode du pilote ori : glTF procédural, puis `meshbuilder`, puis `fixWinding`, en recopiant les repères des anciens extracteurs. Planche d'aperçu, puis paquet.

**7. Superporte.** Chercher sur le web le mod « Stargate Empire at War » (ModDB ou autre) et une page qui présente sa superporte. Noter les liens, la licence ou les conditions de l'équipe, et le format des modèles. **Ne rien télécharger.** Écrire `SGR2_Ameliorations\Superporte_Empire_at_War.md`. Le statut final est « bloqué : accord de téléchargement à demander ».

**8, 9 et 10. Recherches Tau'ri, Ori, Asurans.** Source : `C:\Users\bapti\Downloads\SGR2_Codex\C_Recherches\idees_<faction>.tsv` et `Rapport_Codex_C.md`.
- Pour chaque idée, créer le `.research_subject` en copiant le modèle existant indiqué, avec :
  - l'effet ;
  - le champ et le palier ;
  - une `field_coord` libre (au plus 13 par case) ;
  - les prérequis.
- Ajouter l'idée à la liste `research.research_subjects` du `.player` de la faction, et ses textes en français et en anglais.
- **Images :** reprendre des images déjà présentes, de la faction ou du jeu de base. Aucune image téléchargée.
- Ne garder que les effets possibles en données (modificateurs existants) ; noter les idées écartées et pourquoi.
- **Contrôles :** vérificateur à 0 nouvelle erreur ; aucun cycle de prérequis.

**11. Vaisseaux héros.** Décisions du plan : les unités nommées existantes deviennent uniques, et une version générique de la classe reste constructible. Le déblocage se fait par une recherche, puis la construction au chantier des vaisseaux capitaux ; un héros perdu peut être reconstruit. S'appuyer sur `idees_heros.tsv`. Vérifier dans le jeu de base et SGR2 comment une limite à 1 par joueur s'exprime (titans, `build.max_count` ou équivalent). Si c'est impossible en données, le marquer « bloqué » avec l'explication.

**12. PNJ.**
- **Nation jaffa libre :** nouveau PNJ de réputation sur le modèle des Tollan (`sgr_npc_tollan`), avec les modèles goa'uld tels quels.
- **Aschen :** PNJ hostile (déclaré ennemi).
- **Apparitions :** chances d'apparition des PNJ augmentées, mais toujours aléatoires.

Voir les décisions du plan et la façon dont la Croisade ori (8.9.6) a été branchée : `galaxy_generator.uniforms`, `player.uniforms`, manifestes.

**13. Descriptions des unités.** Suivre `SGR2_Ameliorations\Codex\Brief_B_Descriptions_unites.md`, rédigées par Claude puisque Codex n'a pas fini.
- Commencer par les Tau'ri, dans `C:\Users\bapti\Downloads\SGR2_Codex\B_Descriptions\descriptions_tauri.tsv`.
- **Ne pas les intégrer au mod** : l'utilisateur valide d'abord le style, et l'intégration viendra après l'équilibrage, selon le plan.
- Faire ensuite les autres factions si le temps le permet.

**14. Rapport de fin de journée.** Compléter `Rapport_pour_l_utilisateur.md` :
- paquets préparés dans l'ordre d'installation, avec ce que chacun fait ;
- ce qui attend sa validation ;
- ce qui est bloqué et pourquoi ;
- liste de tests en jeu.

## 6. Journal des passages

| Date et heure | Étape | Résultat |
|---|---|---|
| 16/12 20:30 | Préparation (session principale) | Atelier créé (mod installé 8.9.17 + 8.9.18 appliquée), journal et tâches programmées. |
| 16/12 20:49 et 17/12 07:06 | Tâche programmée | Les deux passages se sont arrêtés à leur première commande (autorisation demandée). Tâche supprimée ; la file est reprise dans la session principale. |
| 17/12 07:19 | 1 · Ménage (session principale) | 8.9.19 prête et appliquée à l'atelier : PNJ Tok'ra retiré (13 fichiers, 11 entrées de manifeste, 22 textes), 208 textures orphelines (159,5 Mo), 48 images ajoutées, 2 refaites. « foo » et « bar » gardés (noms des appareils du jeu de base). Fausse copie conforme (280/280), vérificateur 0 erreur, 0 avertissement. |
| 17/12 07:24 | 2 · Tableau et grille (session principale) | `SGR2_Suivi\equilibrage.js` (292 lignes, onglet Équilibrage) et `Grille_cible_equilibrage.md` : indice de combat racine(PV × dégâts/s) ÷ coût, médianes figées sur la 8.9.19 (`Equilibrage_reference.json`). Outils : `SGR2_Outils\Suivi\equilibrage_calcul.js` et `equilibrage_grille.js`. |
| 17/12 07:26 | 3 · Équilibrage paquet 1 (session principale) | 8.9.20 prête et appliquée à l'atelier : départ 4 500 · 950 · 850 pour 6 factions, prix de 14 corvettes et frégates. Atum, Dirou, Puddle Jumper laissés à la décision de l'utilisateur. Fausse copie conforme (21/21), vérificateur 0/0. |
| 17/12 07:33 | 4 · Structures ori (session principale) | 8.9.21 prête et appliquée à l'atelier : 9 modèles sgr_ori_* (structures_ori.cjs), 27 matières, 10 apparences redirigées ; repères recopiés ; planche `SGR2_Ameliorations\Structures_ori_apercu.png`. Fausse copie conforme (47/47), vérificateur 0/0. |
| 17/12 07:41 | 5 · Pilote asuran (session principale) | 8.9.22 prête et appliquée à l'atelier : Aurora et frégate légère asuranes en métal sombre et lueurs rouges, modèles sgr_asu_* (habillage_asurans.cjs ; habillage.py accepte une palette). Planche `Pilote_peau_asurans.png`. Fausse copie conforme (15/15), vérificateur 0/0. |
| 17/12 07:43 | 7 · Superporte (session principale) | Mod SGMG « Pegasus Chronicles » trouvé (ModDB, Steam 1145741406) ; superporte présente (carte GC, mode Vague ori) ; aucune licence affichée. Bloqué : accord de téléchargement. |
| 17/12 07:47 | 6 · Extracteurs (session principale) | 8.9.23 prête et appliquée à l'atelier : pyramide goa'uld, soucoupe asgard, flèche ancienne (extracteurs.cjs, textures générées par textures_proc.cjs) ; planche `Extracteurs_apercu.png`. Fausse copie conforme (38/38), vérificateur 0/0. |
| 17/12 07:53 | 8 à 10 · Recherches (session principale) | 8.9.24 (Tau'ri, 25) et 8.9.25 (Ori et Asurans, 26 chacun) prêtes et appliquées à l'atelier ; idées « économie » et « lore » de Codex traduites en modificateurs (SGR2_Outils\Recherches : générateur + tables) ; capacités et déblocages écartés (nouvelles aptitudes ou unités). Fausses copies conformes (30/30, 58/58), vérificateur 0/0. |
| 17/12 07:56 | 11 · Héros, pilote (session principale) | 8.9.26 prête et appliquée à l'atelier : étiquettes sgr_hero_* déclarées dans unit_tag.uniforms, unit_limits 1, recherches héroïques ; BC-304 générique. Fausse copie conforme (14/14), vérificateur 0/0. |
| 17/12 08:00 | 12 · PNJ et 14 · rapport (session principale) | 8.9.27 prête et appliquée à l'atelier : Nation jaffa libre, Aschen ennemis, overwrite_npc_fillings (11 PNJ). Fausse copie conforme (13/13), vérificateur 0/0. Rapport final écrit. |
| 17/12 13:17 | Équilibrage complet, à la demande de l'utilisateur (« fais la suite, en commençant par l'équilibrage complet ») | 8.9.28 croiseurs (24 unités), 8.9.29 capitaux (22), 8.9.30 titans (9, +25 % de prix et +30 % de temps de construction), 8.9.31 structures (7). Script générique build_equilibrage.js ; fourchettes des titans abaissées de 25 % dans la grille. Fausses copies conformes, vérificateur 0/0. |
| 17/12 13:26 | Suite du plan (session principale) | 8.9.32 héros des autres factions (Ra, Sokar, O'Neill, Daniel Jackson, ruche de Todd, Aurora d'Oberoth) ; 8.9.33 onze recherches passives (idées « capacité » de Codex exprimables en modificateurs) ; 8.9.34 images d'interface des 12 nouveaux modèles. Portraits et écrans (V6) : 31 images candidates repérées sur Stargate Fusion, en attente d'accord de téléchargement (`SGR2_Ameliorations\Portraits_et_ecrans.md`). Fausses copies conformes, vérificateur 0/0. |
| 17/12 13:35 | Atlantis, à la demande de l'utilisateur | 8.9.35 : prix d'origine +25 % au lieu de la baisse de la 8.9.30, vie ×2, arme de drones propre (dégâts 58 -> 107) ; indice 0,92. Fausse copie conforme (4/4), vérificateur 0/0. |
| 17/12 13:44 | Portraits (session principale) | Première application de la 8.9.36 à l'atelier coupée net (arrêt du PC probable) : 432 fichiers de l'atelier remplis de zéros. |
| 17/12 15:07 | Portraits, reprise | Paquets 8.9.18 à 8.9.36 vérifiés octet par octet (intacts) ; atelier remis en 8.9.35 depuis les originaux de la 8.9.36 et contrôlé (689 fichiers des paquets conformes, 6 355 identiques au mod installé) ; 8.9.36 réappliquée : 31 portraits Stargate Fusion (overwrite_races), 8 écrans de chargement. Fausse copie conforme (460/460), vérificateur 0/0. |
| 17/12 15:10 | « Pareil qu'Atlantis » pour les autres unités, à la demande de l'utilisateur | 8.9.37 : 34 unités dont le prix avait baissé retrouvent leur prix d'origine ; vie et dégâts ×1/k (k = baisse de prix), sur 90 copies d'armes propres ; indices inchangés (écart max 0,01). Fausse copie conforme (126/126), vérificateur 0/0. |
| 17/12 15:13 | Installation (à la demande de l'utilisateur) | 8.9.18 à 8.9.37 installées dans le mod réel, dans l'ordre ; mod identique à l'atelier (7 363 fichiers, 0 écart) ; ordre des mods inchangé. |
| 17/12 15:35 | Test de l'utilisateur : erreurs de chargement | Étiquettes sgr_hero_* rejetées (le jeu plafonne à 30 étiquettes d'unités). 8.9.38 prête : mem_hero3 et mem_hero4 (M.E.M, inutilisées) à la place. Fausse copie conforme, vérificateur 0/0. Installée à 15:39 après fermeture du jeu. |
| 17/12 15:50 | Remarque de l'utilisateur : ruche de Todd | 8.9.39 prête : copie du Vaisseau-Ruche (et non du Vaisseau Horde), vie +15 %, sans colonisation. Fausse copie conforme, vérificateur 0/0. Installée à 15:48. |

## 7. Rapport pour l'utilisateur

Voir `Rapport_pour_l_utilisateur.md`, dans ce dossier.
