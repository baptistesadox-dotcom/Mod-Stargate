# Tâche C pour Codex : idées de nouvelles recherches, tirées de l'encyclopédie Stargate Fusion

## Contexte, à lire d'abord

Tu as travaillé sur ce projet jusqu'à la version 8.9.3. Depuis, Claude a pris le relais. Voici l'essentiel pour reprendre.

**Le projet.** « SGR2 Lore & Balance Overhaul » est un sous-mod de Sins of a Solar Empire II (jeu en version 2.20.0). Il se charge par-dessus Stargate Races 2 (SGR2 0.471a) et M.E.M (0.225a). L'ordre de chargement est Overhaul, puis SGR2, puis M.E.M. Un fichier du mod qui porte le même nom qu'un fichier de SGR2 ou du jeu de base le remplace.

**Les chemins :**

| Quoi | Chemin |
|---|---|
| Mod installé | `C:\Users\bapti\AppData\Local\sins2\mods\SGR2_Lore_Overhaul` |
| SGR2 | `C:\Users\bapti\AppData\Local\sins2\mods\modio\5762\mods\4286987` |
| Jeu de base | `C:\Program Files (x86)\Steam\steamapps\common\Sins2` |
| Listes des recherches existantes | `C:\Users\bapti\Downloads\SGR2_Outils\Images_recherches\factions\*.tsv` (factions de SGR2 et Ori, Asurans) |
| Documents | `C:\Users\bapti\Downloads\SGR2_Ameliorations` |

**Depuis la 8.9.3**, Claude a notamment :
- ajouté la Croisade ori (PNJ) et l'Alliance lucienne ;
- ajouté des artefacts Stargate et une IA par faction ;
- remplacé les modèles du Ha'tak, des BC-304 et du Prométhée ;
- donné une nouvelle peau aux 22 vaisseaux tau'ri ;
- mis des captures de la série, prises sur `https://www.stargate-fusion.com`, sur 151 recherches. Les listes sont dans `SGR2_Outils\Images_recherches\choix_stargate_fusion.tsv` (Tau'ri) et `choix_factions.tsv` (autres factions).

L'état actuel est décrit dans `SGR2_Ameliorations\Audit_et_evolutions_2026-12-16.md`, et la suite du projet dans `SGR2_Ameliorations\Plan_de_travail_2026-12-16.md`.

## Règles

1. Ne lance jamais Sins II. L'utilisateur teste lui-même.
2. Lecture seule sur le mod, SGR2 et le jeu de base. Ne crée aucun fichier de jeu : on veut une **liste d'idées**, pas des recherches prêtes.
3. Écris uniquement dans `C:\Users\bapti\Downloads\SGR2_Codex\C_Recherches\`.
4. Ne fais pas de paquet d'installation et ne change aucun numéro de version.
5. **Site Stargate Fusion :**
   - lis les pages, mais ne télécharge aucune image : note seulement leur adresse ;
   - laisse au moins trois secondes entre deux pages ;
   - ne recopie pas les textes du site : écris tes propres phrases ;
   - les noms propres (technologies, vaisseaux, lieux) peuvent être repris tels quels.
6. **Si tu n'as pas accès au web**, dis-le tout de suite et arrête-toi. N'invente pas de fiches de mémoire.
7. Outils disponibles : Node.js 24 et PowerShell 7. Python n'est pas installé.
8. Textes en français, apostrophe droite `'`. Fichiers TSV en UTF-8.
9. Si tu manques d'utilisation en route, livre les factions terminées et dis où tu t'es arrêté.
10. À la fin, écris un rapport court, `Rapport_Codex_C.md`, dans le dossier de sortie : ce qui est fait, ce qui ne l'est pas, ce qui est à vérifier.

## Le besoin

Les trois factions propres au mod ont moins de recherches que celles de SGR2 (120 à 183) :

| Faction | Recherches aujourd'hui | Cible |
|---|---|---|
| Tau'ri | 118 | ~160 |
| Ori | 112 | ~160 |
| Asurans | 111 | ~160 |

L'utilisateur veut **environ 45 recherches de plus pour chacune**, de quatre types :
- **technologies du lore**, avec un effet propre : rétro-ingénierie tau'ri, Livre des Origines ori, code de base asuran… ;
- **capacités de vaisseaux**, actives ou passives, débloquées par la recherche ;
- **économie et planètes** : revenus, population, amélioration des planètes ;
- **déblocage d'unités** : nouvelles structures, et les recherches qui débloqueront les vaisseaux héros.

Il veut que les idées viennent de **l'encyclopédie de Stargate Fusion**.

**Les vaisseaux héros prévus.** Ils sont uniques et débloqués par une recherche :
- Tau'ri : Dédale, Apollo, Odyssée, Hammond ;
- Goa'uld : vaisseaux d'Apophis, de Ra et de Sokar, titan d'Anubis ;
- Ba'al : titan de Ba'al ;
- Asgard : O'Neill, Daniel Jackson ;
- Wraith : ruche de Todd ;
- Ori : vaisseau d'Adria ;
- Anciens : Orion ;
- Asurans : croiseur d'Oberoth.

Propose **une recherche de déblocage pour chacun**, y compris pour les cinq factions de SGR2. C'est la seule exception au périmètre Tau'ri, Ori et Asurans.

## Où chercher sur le site

Les listes par catégorie : `https://www.stargate-fusion.com/fiches/encyclopedie/<catégorie>/LISTE.html`.

Catégories utiles :

| Catégorie | Pourquoi |
|---|---|
| `15-technologies` | Le cœur de la tâche |
| `2-armes` | Armes et capacités de vaisseaux |
| `10-materiaux` | Naquadah, naquadria, trinium, neutronium… |
| `16-vaisseaux`, `18-vehicules` | Déblocages et héros |
| `11-organisations`, `5-cultures` | Programmes tau'ri, doctrine ori, société asurane |
| `9-lieux-notables`, `13-planetes` | Bonus de planètes |
| `4-concepts-generaux` | Ascension, sous-espace, etc. |

L'image principale d'une fiche est à `/uploads/records/<id>/<empreinte>-detail.jpg` (1280 × 720). Les autres images de la fiche sont à `/uploads/files/block/...`.

## Contraintes de jeu

- **Pas de script.** Le moteur ne charge aucun script Lua venant d'un mod. Toute recherche doit passer par les données : modificateurs d'unités, de planètes ou d'empire, déblocage de capacités, d'unités, de structures ou d'objets de planète.
- **Un modèle pour chaque effet.** Pour chaque idée, trouve une recherche **existante** (jeu de base, SGR2 ou mod) qui fait quelque chose de proche, et note son identifiant. Claude s'en servira de modèle.
- **Pas de doublon** avec les recherches qui existent déjà :
  - pour les Tau'ri, la liste complète est dans `entities\sgr_tauri.player` du mod, champ `research.research_subjects` ;
  - pour les Ori et les Asurans, dans les fichiers `factions\*.tsv` cités plus haut.
- **Place dans l'écran de recherche.** Chaque recherche a un domaine (`field`) et un palier (`tier`, de 0 à 4).
  - Les Anciens montent jusqu'à 13 recherches dans un même domaine et palier.
  - Les Tau'ri n'en ont pas plus de 6 aujourd'hui.
  - Répartis tes idées pour ne jamais dépasser 13 par domaine et par palier, en comptant l'existant.
- **Effets mesurés.** Les ordres de grandeur doivent rester proches de ceux des recherches existantes du même palier. Note la recherche de comparaison.

## Livraison

Un fichier par faction dans `C:\Users\bapti\Downloads\SGR2_Codex\C_Recherches\` :
- `idees_tauri.tsv`, `idees_ori.tsv` et `idees_asurans.tsv` ;
- `idees_heros.tsv`, pour les recherches de déblocage des héros des huit factions.

Colonnes :

| Colonne | Contenu |
|---|---|
| `id_propose` | Par exemple `tauri_research_reverse_engineering` |
| `nom_fr` | Le nom affiché en français |
| `type` | `lore`, `capacite`, `economie` ou `deblocage` |
| `field` | Le domaine, parmi ceux qu'utilise déjà la faction |
| `tier` | Le palier, de 0 à 4 |
| `prerequis` | Les identifiants des recherches nécessaires avant celle-ci |
| `effet_jeu` | L'effet en termes de jeu, chiffré. Par exemple `+15 % de dégâts des armes à énergie des croiseurs` |
| `modele_existant` | L'identifiant d'une recherche existante qui fait quelque chose de proche |
| `fiche_source` | L'adresse de la fiche Stargate Fusion qui a inspiré l'idée |
| `image_candidate` | L'adresse de l'image qui illustrerait la recherche |
| `note_lore` | Une phrase écrite par toi : pourquoi cette recherche a du sens dans la série |
| `difficulte` | `simple` (un modèle existant suffit), `moyenne` (nouvelle capacité ou nouveau buff) ou `lourde` (nouvelle unité ou structure) |

**Ordre de travail :**
1. Les Tau'ri.
2. Les héros.
3. Les Ori.
4. Les Asurans.

**Le rapport** dit :
- combien d'idées par faction et par type ;
- les idées les plus fortes selon toi (cinq par faction) ;
- celles dont tu doutes qu'elles soient faisables sans script.
