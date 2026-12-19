# Tâche B pour Codex : des descriptions de rôle pour les unités

## Contexte, à lire d'abord

Tu as travaillé sur ce projet jusqu'à la version 8.9.3. Depuis, Claude a pris le relais. Voici l'essentiel pour reprendre.

**Le projet.** « SGR2 Lore & Balance Overhaul » est un sous-mod de Sins of a Solar Empire II (jeu en version 2.20.0). Il se charge par-dessus Stargate Races 2 (SGR2 0.471a) et M.E.M (0.225a). L'ordre de chargement est Overhaul, puis SGR2, puis M.E.M. Un fichier du mod qui porte le même nom qu'un fichier de SGR2 ou du jeu de base le remplace. Le mod traduit aussi SGR2 en français : tous les textes français sont dans le fichier du mod.

**Les chemins :**

| Quoi | Chemin |
|---|---|
| Mod installé | `C:\Users\bapti\AppData\Local\sins2\mods\SGR2_Lore_Overhaul` |
| SGR2 | `C:\Users\bapti\AppData\Local\sins2\mods\modio\5762\mods\4286987` |
| Jeu de base | `C:\Program Files (x86)\Steam\steamapps\common\Sins2` |
| Textes français du mod | `<mod>\localized_text\fr.localized_text` |
| Textes anglais du mod | `<mod>\localized_text\en.localized_text` |
| Documents | `C:\Users\bapti\Downloads\SGR2_Ameliorations` |

**Depuis la 8.9.3**, Claude a notamment :
- ajouté la Croisade ori (PNJ) et l'Alliance lucienne (qui remplace les pirates) ;
- ajouté des artefacts Stargate et une IA par faction ;
- remplacé les modèles du Ha'tak, des BC-304 et du Prométhée ;
- donné une nouvelle peau aux 22 vaisseaux tau'ri ;
- mis des images de la série sur 151 recherches.

L'état actuel est décrit dans `SGR2_Ameliorations\Audit_et_evolutions_2026-12-16.md`, et la suite du projet dans `SGR2_Ameliorations\Plan_de_travail_2026-12-16.md`.

## Règles

1. Ne lance jamais Sins II. L'utilisateur teste lui-même.
2. Lecture seule sur le mod, SGR2 et le jeu de base. **Ne modifie pas `fr.localized_text`** : Claude intégrera tes textes lui-même.
3. Écris uniquement dans `C:\Users\bapti\Downloads\SGR2_Codex\B_Descriptions\`.
4. Ne fais pas de paquet d'installation et ne change aucun numéro de version.
5. Textes originaux, écrits par toi. Ne recopie rien d'un wiki ou d'un site.
6. Outils disponibles : Node.js 24 et PowerShell 7. Python n'est pas installé.
7. Typographie, comme dans le reste du fichier de textes :
   - apostrophe droite `'` ;
   - espace normale avant `:` `;` `!` `?`, pas d'espace insécable : on ne sait pas si la police du jeu l'affiche ;
   - guillemets « » si besoin.
8. Fichiers TSV en UTF-8.
9. Si tu manques d'utilisation en route, livre les factions terminées et dis où tu t'es arrêté.
10. À la fin, écris un rapport court, `Rapport_Codex_B.md`, dans le dossier de sortie : ce qui est fait, ce qui ne l'est pas, ce qui est à vérifier.

## Le besoin

Les descriptions actuelles des unités sont inégales :
- certaines racontent le lore (« Un grand vaisseau militaire polyvalent qui forme l'épine dorsale de la flotte Goa'uld… ») ;
- d'autres sont des fiches techniques (« Percée · La surcharge plasma et le cœur asgard renforcent son offensive. 2 escadrilles • 88 places. ») ;
- d'autres encore sont très courtes (« Croiseur de réparation nanite et soutien de flotte. »).

L'utilisateur veut que chaque description dise **à quoi sert l'unité en partie**. C'est son exemple : « vaisseau lourdement armé, capable de tenir une position seul ».

## Ce qu'il faut faire

**Périmètre :**
- tous les vaisseaux, escadrilles et structures que les **huit factions jouables** peuvent construire : Tau'ri, Goa'uld, Ba'al, Asgard, Anciens, Wraith, Ori, Asurans ;
- pour les trouver, lis les fichiers joueurs `entities\sgr_<faction>.player` du mod (ou de SGR2 s'il n'est pas dans le mod) : champs `buildable_units`, `faction_buildable_units`, `structures` et `buildable_strikecraft` ;
- hors périmètre : les unités des PNJ, les recherches et les vaisseaux héros, qui n'existent pas encore.

**Méthode, pour chaque unité :**
1. Lis ses chiffres dans `entities\<id>.unit`, en prenant le fichier du mod en priorité, sinon celui de SGR2, sinon celui du jeu de base :
   - résistance : `health.levels[0]` (`max_hull_points`, `max_armor_points`, `max_shield_points`, `armor_strength`) ;
   - coût : `build.price` et `build.supply_cost` ;
   - vitesse : `max_linear_speed` ;
   - armes : `weapons.weapons[].weapon`, puis dans chaque fichier `.weapon` les champs `damage`, `cooldown_duration` et la portée ;
   - capacités : `abilities` ;
   - hangars et escadrilles.
2. Compare-la à la **médiane de sa catégorie** (corvette, frégate, croiseur, capital, titan, structure), toutes factions confondues : résistance, dégâts par seconde, portée, vitesse et coût.
3. Déduis-en son rôle : ligne de front, harcèlement, soutien, siège, défense antichasseurs, porte-chasseurs, colonisation, économie…
4. Écris la description.

**Forme de la description :**
- Commence par une **étiquette de rôle courte**, puis ` · `, puis une ou deux phrases. Par exemple : `Ligne de front · Vaisseau lourdement armé, capable de tenir une position seul. Lent, il craint les bombardiers.`
- Dis ce que l'unité fait bien, sa faiblesse principale et comment l'utiliser.
- **200 caractères au plus**, étiquette comprise.
- **Pas de chiffres** de points de vie, de dégâts ou de coût : l'équilibrage va les changer. Seule exception : le nombre d'escadrilles d'un hangar, que tu gardes s'il figure déjà dans le texte actuel (« 2 escadrilles »).
- Une version anglaise de même sens, avec la même étiquette traduite.

## Livraison

Un fichier par faction, dans `C:\Users\bapti\Downloads\SGR2_Codex\B_Descriptions\`, nommé `descriptions_<faction>.tsv`. Colonnes :

| Colonne | Contenu |
|---|---|
| `cle` | La clé du texte, par exemple `tauri_capital_achilles_description` |
| `unite` | L'identifiant de l'unité |
| `nom_fr` | Son nom français actuel (`<id>_name`) |
| `categorie` | corvette, frégate, croiseur, capital, titan, structure, escadrille… |
| `actuel_fr` | La description française actuelle |
| `propose_fr` | Ta proposition en français |
| `propose_en` | Ta proposition en anglais |
| `justification` | Les écarts à la médiane qui justifient le rôle, par exemple `PV x1,8 ; DPS x0,9 ; portée longue ; lent` |

**Ordre de travail :**
1. Commence par les **Tau'ri** et arrête-toi : l'utilisateur valide le style sur ce premier fichier.
2. Puis les sept autres factions, une par une.

Si une même unité appartient à deux factions (les Goa'uld et Ba'al en partagent beaucoup), ne l'écris qu'une fois, dans la première faction où elle apparaît, et signale-le dans la colonne `justification`.

**Le rapport** dit :
- combien d'unités sont traitées par faction ;
- lesquelles ont posé problème (chiffres absents, armes introuvables…) ;
- les rôles qui te semblent incohérents avec le lore. Par exemple, un vaisseau présenté comme un transport mais aussi armé qu'un croiseur. Claude s'en servira pour l'équilibrage.
