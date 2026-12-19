# Tâche A pour Codex : l'outil de suivi des modifications du mod

## Contexte, à lire d'abord

Tu as travaillé sur ce projet jusqu'à la version 8.9.3. Depuis, Claude a pris le relais. Voici l'essentiel pour reprendre.

**Le projet.** « SGR2 Lore & Balance Overhaul » est un sous-mod de Sins of a Solar Empire II (jeu en version 2.20.0). Il se charge par-dessus Stargate Races 2 (SGR2 0.471a) et M.E.M (0.225a). L'ordre de chargement est Overhaul, puis SGR2, puis M.E.M. Un fichier du mod qui porte le même nom qu'un fichier de SGR2 ou du jeu de base le remplace.

**Les chemins :**

| Quoi | Chemin |
|---|---|
| Mod installé | `C:\Users\bapti\AppData\Local\sins2\mods\SGR2_Lore_Overhaul` |
| SGR2 | `C:\Users\bapti\AppData\Local\sins2\mods\modio\5762\mods\4286987` |
| M.E.M | `C:\Users\bapti\AppData\Local\sins2\mods\modio\5762\mods\4527333` |
| Jeu de base | `C:\Program Files (x86)\Steam\steamapps\common\Sins2` |
| Paquets de versions | `C:\Users\bapti\Downloads\SGR2_<version>` |
| Documents | `C:\Users\bapti\Downloads\SGR2_Ameliorations` |

**Ce qui a changé depuis la 8.9.3.** Toutes ces versions sont installées, sauf la 8.9.10 :

| Version | Contenu |
|---|---|
| 8.9.4 | Deux corrections de données invalides |
| 8.9.5 | Images de recherche tau'ri générées par programme (annulées en 8.9.12) |
| 8.9.6 | PNJ Croisade ori |
| 8.9.7 | Artefacts Stargate, IA par faction |
| Pilote 3D ori | Nouveau modèle du laboratoire civil ori (ne change pas le numéro de version) |
| 8.9.8 | Alliance lucienne (remplace les pirates) ; nouveaux modèles du Ha'tak, des BC-304 et du Prométhée ; laboratoire ori corrigé |
| 8.9.9 | Faces inversées corrigées sur 25 modèles |
| 8.9.10 | Abandonnée, jamais installée |
| 8.9.11 | Nouvelle peau des 22 vaisseaux tau'ri |
| 8.9.12 | Retour des recherches tau'ri à leurs images d'origine |
| 8.9.13 | Images de la série (site Stargate Fusion) sur 46 recherches tau'ri |
| 8.9.14 | Images de la série sur 105 recherches des autres factions |

Le bilan de chaque version est dans son dossier (`Bilan_<version>.md`). L'état actuel du mod est décrit dans `SGR2_Ameliorations\Audit_et_evolutions_2026-12-16.md`, et la suite du projet dans `SGR2_Ameliorations\Plan_de_travail_2026-12-16.md`.

## Règles

1. Ne lance jamais Sins II. L'utilisateur teste lui-même.
2. Lecture seule sur le mod, SGR2, M.E.M, le jeu de base et les dossiers de paquets. Claude peut travailler sur le mod pendant que tu le lis : c'est normal.
3. Écris uniquement dans les dossiers de sortie indiqués plus bas.
4. Ne fais pas de paquet d'installation et ne change aucun numéro de version.
5. Ne télécharge rien. La page ne doit appeler aucun service en ligne (pas de CDN, pas de police web).
6. Outils disponibles : Node.js 24 et PowerShell 7. Python n'est pas installé. N'installe aucune dépendance npm : modules intégrés de Node seulement.
7. Textes de l'interface en français, avec accents. Fichiers en UTF-8.
8. Si tu manques d'utilisation en route, livre ce qui marche déjà et dis où tu t'es arrêté.
9. À la fin, écris un rapport court, `Rapport_Codex_A.md`, dans `C:\Users\bapti\Downloads\SGR2_Codex\A_Outil_de_suivi\` : ce qui est fait, ce qui ne l'est pas, ce qui est à vérifier.

## Le besoin

L'utilisateur s'y perd : 26 versions, des milliers de fichiers. Il veut **une page HTML locale** qui montre tout ce que le mod change ou ajoute, avec deux vues :
- **par élément du jeu** ;
- **par faction**.

Claude ajoutera ensuite un onglet **Équilibrage** : prévois-en la place (voir plus bas).

## Ce qu'il faut produire

**Le générateur.** `C:\Users\bapti\Downloads\SGR2_Outils\Suivi\generer_suivi.js` :
- il se lance sans argument : `node generer_suivi.js` ;
- il peut être découpé en plusieurs modules dans le même dossier ;
- il met en cache les empreintes des fichiers déjà lus, pour que la deuxième exécution soit rapide ;
- Claude le relancera après chaque nouveau paquet.

**La page.** Dans `C:\Users\bapti\Downloads\SGR2_Suivi\` :
- `Suivi_SGR2.html`, qui s'ouvre d'un double-clic, hors ligne ;
- les données dans un fichier `donnees.js` à côté, chargé par une balise `<script>` (pas de `fetch`, qui est bloqué en `file://`).

## 1. La vue « par élément du jeu »

Un **élément** est une chose que le joueur voit en jeu : un vaisseau, une structure, une escadrille, une recherche, un objet ou une amélioration, un artefact, un PNJ, un joueur ou une faction. Il regroupe tous les fichiers qui le composent :

| Élément | Fichiers qui le composent |
|---|---|
| Unité | `entities\<id>.unit`, `<id>.unit_skin`, puis le modèle (`skin_stages[0].unit_mesh.mesh` dans l'apparence), `meshes\<mesh>.mesh`, `mesh_materials\<mesh>_<n>.mesh_material`, les textures citées par ces matériaux, ses armes (`.weapon`) et capacités (`.ability`, `.buff`, `.action_data_source`) |
| Recherche | `entities\<id>.research_subject` et ses images |
| Objet | `entities\<id>.unit_item` et ses images |
| Tous | Les textes `<id>_name` et `<id>_description` dans `localized_text\fr.localized_text` et `en.localized_text`, et les images citées (`tooltip_picture`, `hud_icon`, `tooltip_icon`…) |

Pour chaque élément, la page montre :
- le **nom en français** (pris dans `fr.localized_text`) et l'identifiant ;
- la **faction** et le **type** ;
- l'**origine** :
  - « ajout du mod » si le fichier principal n'existe ni dans SGR2 ni dans le jeu de base ;
  - « remplace SGR2 » ou « remplace le jeu de base » s'il existe dans l'un ou l'autre au même chemin relatif ;
- la **liste des fichiers** du mod qui le composent, avec pour chacun son origine ;
- l'**historique** : dans quelles versions chacun de ces fichiers a été ajouté, modifié ou supprimé ;
- l'**état de test** de la dernière version qui l'a touché : testé en jeu ou non (voir plus bas) ;
- l'**image de bulle** (PNG du mod, de SGR2 ou du jeu de base), affichée par un chemin `file:///` absolu. Les textures `.dds` ne s'affichent pas dans un navigateur : ne montre que les PNG.

La page doit aussi permettre :
- une **recherche** plein texte (nom français, identifiant, nom de fichier) ;
- des **filtres** : faction, type, origine, version, testé ou non ;
- un tri par nom ou par date de dernière modification.

Les fichiers du mod qui ne rentrent dans aucun élément (uniformes, effets, sons, interface…) vont dans un élément « Divers » par dossier. **Chaque fichier du mod actuel doit apparaître au moins une fois** dans la page.

## 2. La vue « par faction »

Une fiche par faction jouable (Tau'ri, Goa'uld, Ba'al, Asgard, Anciens, Wraith, Ori, Asurans), plus une pour les PNJ (`sgr_npc_*.player` et `pirate_npc.player`, l'Alliance lucienne).

- **Rattacher une unité à une faction :** utilise les fichiers joueurs `entities\sgr_<faction>.player` (`buildable_units`, `faction_buildable_units`, `structures`, `buildable_strikecraft`, `research.research_subjects`), pas seulement le préfixe du nom. Ba'al (`sgr_goauld_baal.player`) partage beaucoup d'unités avec les Goa'uld : une unité peut appartenir à deux factions.
- **Chaque fiche montre :**
  - les comptes : unités, structures, recherches ;
  - les modèles : propres au mod, repris de SGR2, repris du jeu de base (préfixes `advent_`, `trader_`, `vasari_`) ou empruntés à une autre faction ;
  - les recherches avec une image de la série (images `sgr_sgf_*`) ;
  - les ressources de départ (`default_starting_assets`) ;
  - les dernières versions qui ont touché la faction.

## 3. L'historique des versions

Les dossiers de paquets n'ont pas tous le même format. Tu en connais la plupart puisque tu les as faits :

| Versions | Format |
|---|---|
| 8.1.4, 8.2, 8.5 à 8.9, 8.9.1 à 8.9.3 | `Candidat\` est une copie complète du mod, directement ou dans `Candidat\SGR2_Lore_Overhaul\`. Une `Sauvegarde_<précédente>\` contient parfois la version d'avant. |
| 8.1.5, 8.1.6 | `Correctif\` et `Sauvegarde_<précédente>\` |
| 8.9.4 | `Fichiers_8.9.4\` (fichiers changés) et `Originaux_8.9.3\` |
| 8.9.5 à 8.9.14, et `SGR2_Pilote_3D_ori` | `manifeste.json` : `{de, vers, fichiers: [{fichier, action: remplacer, ajouter ou supprimer, avant, apres}]}` avec des empreintes SHA-256, plus `Fichiers_<version>\` et `Originaux_<précédente>\` |

- Reconstitue l'historique fichier par fichier en comparant les empreintes d'une version à la suivante.
- Avant la 8.1.4 (travail de Gemini), il n'y a pas d'historique : marque ces fichiers « origine : avant 8.1.4 ».
- **La 8.9.10 a été abandonnée** : montre-la comme telle, et ne compte pas ses fichiers dans l'état actuel.
- Le mod installé fait foi pour l'état actuel. Si l'historique et le mod installé ne concordent pas pour un fichier, signale-le dans la page et dans ton rapport.
- Lis les ordres d'installation dans les fichiers `Installation.txt` quand ils existent.
- Les dossiers de paquets pèsent 31 Go en tout. Ne lis que ce qui sert, et garde les empreintes en cache, par exemple dans `SGR2_Outils\Suivi\cache\`.

## 4. L'état des tests

Crée un fichier `C:\Users\bapti\Downloads\SGR2_Suivi\statuts_tests.json`, que l'utilisateur ou Claude modifient à la main :

```json
{
  "testees_en_jeu": ["8.1.4", "…", "8.9.7"],
  "non_testees": ["8.9.8", "8.9.9", "8.9.11", "8.9.12", "8.9.13", "8.9.14", "pilote_3D_ori"],
  "abandonnees": ["8.9.10"],
  "remarques": {}
}
```

- Au 16/12/2026, la dernière partie de l'utilisateur a eu lieu sur la 8.9.7.
- Pour les versions anciennes, mets ce que les bilans permettent d'affirmer.
- Le générateur relit ce fichier à chaque exécution et ne l'écrase jamais.

## 5. La place de l'onglet Équilibrage

Ajoute un onglet « Équilibrage » qui :
- lit un fichier facultatif `C:\Users\bapti\Downloads\SGR2_Suivi\equilibrage.js` (`window.EQUILIBRAGE = {colonnes: [...], lignes: [...]}`) ;
- l'affiche en tableau triable et filtrable ;
- montre « Données d'équilibrage à venir » si le fichier est absent.

Claude produira ce fichier plus tard. N'essaie pas de calculer l'équilibrage toi-même.

## Comment l'utilisateur vérifiera

- La page s'ouvre d'un double-clic, sans connexion, en moins de cinq secondes.
- Taper « Ha'tak » trouve le Ha'tak goa'uld, avec son nouveau modèle de la 8.9.8 dans l'historique.
- La fiche Tau'ri montre la peau de la 8.9.11 et les images de la série de la 8.9.13.
- Chaque fichier du mod actuel apparaît dans au moins un élément.
- Une deuxième exécution du générateur prend moins d'une minute.

## Livraison

- Le code dans `C:\Users\bapti\Downloads\SGR2_Outils\Suivi\`.
- La page générée dans `C:\Users\bapti\Downloads\SGR2_Suivi\`.
- Un `LISEZMOI.md` dans `SGR2_Outils\Suivi\` : comment relancer, comment est construit chaque élément, limites connues.
- Le rapport `Rapport_Codex_A.md` dans `C:\Users\bapti\Downloads\SGR2_Codex\A_Outil_de_suivi\`.
