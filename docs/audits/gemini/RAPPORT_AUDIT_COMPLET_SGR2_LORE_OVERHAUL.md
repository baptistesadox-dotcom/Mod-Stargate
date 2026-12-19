# Audit Complet et Indépendant — *Stargate Races 2: Lore & Balance Overhaul* (v8.9.39)

**Date de l'audit** : 18 décembre 2026  
**Cible** : `SGR2_Lore_Overhaul` (`8.9.39`) sur *Sins of a Solar Empire II* (`2.20.0.0`)  
**Pile auditée (priorité décroissante)** :
1. `C:\Users\bapti\AppData\Local\sins2\mods\SGR2_Lore_Overhaul` (*Lore & Balance Overhaul* `8.9.39` — 7 363 fichiers, 1 507,13 Mo)
2. `C:\Users\bapti\AppData\Local\sins2\mods\modio\5762\mods\4286987` (*Stargate Races 2* `0.471a` — 7 453 fichiers, 5 768,31 Mo)
3. `C:\Users\bapti\AppData\Local\sins2\mods\modio\5762\mods\4527333` (*M.E.M Framework* `0.225a` — 60 fichiers, 0,28 Mo)
4. `C:\Program Files (x86)\Steam\steamapps\common\Sins2` (*Sins of a Solar Empire II* `2.20.0.0` — 39 929 fichiers, 26 630,93 Mo)

**Méthodologie** : Audit 100 % indépendant, strictement en lecture seule, conduit en deux phases : analyse statique et quantitative complète du système de fichiers virtuel à 4 couches avant toute lecture des journaux du jeu (`C:\Users\bapti\AppData\Local\sins2\logs`), puis recoupement avec la télémétrie d'exécution réelle.  
**Annexes associées** :
- [`ANNEXE_A_INVENTAIRE_ANOMALIES.md`](./ANNEXE_A_INVENTAIRE_ANOMALIES.md) — Fiches détaillées des 26 anomalies et points d'attention (`ANO-01` à `ANO-26`).
- [`ANNEXE_B_TABLEAUX_EQUILIBRAGE_FACTIONS.md`](./ANNEXE_B_TABLEAUX_EQUILIBRAGE_FACTIONS.md) — Tableaux chiffrés complets (macro-économie, Titans, Bases stellaires, Chasseurs, Outliers, NPCs, IA).
- [`scripts/`](./scripts/) — Suite complète des scripts Node.js d'audit reproductibles et leurs sorties JSON brutes.

---

## 1. Synthèse générale et évaluation de la qualité du projet

### 1.1 Vue d'ensemble

Malgré sa dénomination modeste de « sous-mod », **`SGR2_Lore_Overhaul` est en réalité une extension majeure et un pont de compatibilité complet vers Sins II 2.20.0**. Là où le mod parent *Stargate Races 2* (`0.471a`, conçu pour Sins II `1.5`) ne livrait réellement qu'un socle partiel centré sur Anciens, Asgard, Goa'uld et Wraith, le sous-mod ajoute **6 956 fichiers inédits** (sur 7 363 au total) et ne surcharge que **377 fichiers** de SGR2, **6** de M.E.M et **45** du jeu de base. Il porte l'écosystème à **7 peuples / 8 factions jouables**, **9 factions mineures Stargate** (8 NPC à réputation + l'Alliance lucienne sur le slot pirate), **3 cartes dédiées**, **190 nouveaux modèles 3D**, **4 434 textures**, **445 fichiers audio** et une **localisation française intégrale** couvrant aussi l'ensemble de SGR2 (4 772 clés FR dans le sous-mod, parité parfaite de 16 440 clés EN/FR fusionnées).

### 1.2 Évaluation globale par domaine

| Domaine | Note / 10 | Verdict synthétique |
| :--- | :---: | :--- |
| **Architecture & organisation** | **8,5 / 10** | Surcouche non destructive exemplaire (manifests additifs, uniforms partiels), mais dette résiduelle (32 entités orphelines, 6 meshes inutilisés, 4 portraits Asurans non branchés). |
| **Qualité technique & conformité moteur 2.20** | **8,0 / 10** | 0 erreur JSON dans le sous-mod, 0 erreur de manifest, 0 binding VFX/son/mesh_point cassé ; quelques défauts de schéma confirmés (`send_raid_action`, `min_unit_level`, `color_group` manquant, logos absents, `target_game_version` lu `0.0.0`). |
| **Stabilité & fiabilité** | **8,5 / 10** | Aucun crash attribuable au mod dans les logs récents sur parties 8 joueurs de 2h+ ; avertissements mineurs (`sgr_npc_ori_crusade` sans enchères, `pool(unit)` saturé en très fin de partie). |
| **Performances & optimisation** | **7,5 / 10** | Pipeline DDS remarquable (100 % BC7/BC5/BC3, 0 mipmap manquant, 0 NPOT) ; point de vigilance sur 6 modèles 3D très lourds (8,5–10 Mo chacun, dont 4 copies du BC-304). |
| **Intelligence artificielle** | **5,5 / 10** | Très gros travail d'intégration de l'IA Ares 2.20 (`player_ai.uniforms` + doctrines par faction), **mais** blocages prolongés confirmés en partie réelle (199 événements `AI STALL`, dont 60 min de blocage Ori) liés au décalage entre les coûts en supply/exotiques Stargate et la logique du scheduler. |
| **Équilibrage inter-factions** | **5,5 / 10** | Gros écarts structurels non compensés : Titans (19k à 75k EHP ; vitesse 1250 sur Hephestus/Thor/BC-305), Bases stellaires (104 à 1 435 DPS), Chasseurs (F-302 à 2,2×–4,3× le DPS concurrent), redondance interne Tau'ri (`Hephestus` écrase `BC-305`), Ba'al sous-différencié face à Anubis. |
| **Gameplay, identité & profondeur** | **8,0 / 10** | Très forte asymétrie thématique (supply planétaire Wraith, 3 Ères Tau'ri, absence de chasseurs Asgard, nanites Asurans, Croisade Ori, 9 NPCs Stargate, 2 artefacts emblématiques). |
| **Fidélité à l'univers Stargate** | **8,5 / 10** | Connaissance solide des trois séries (SG-1, Atlantis, Universe) ; quelques entorses notables (fusion Asurans/Réplicateurs, Tollan en croiseur Asgard, vitesse des Titans Tau'ri, termes "Advent" résiduel en EN). |
| **Audio, UI & localisation** | **7,0 / 10** | Parité EN/FR exceptionnelle (100 %) et glossaire VF exemplaire (`E2PZ`, `Ruche`, `Naquadah`), mais 4/8 factions sans voix dédiées, 201 `.sound` sans `sound_group`, portraits NPC bruts, descriptions de lobby désynchronisées. |
| **Maintenabilité & potentiel** | **8,0 / 10** | Base très saine et extensible ; souffre surtout de l'accumulation de variantes historiques (`sgr85_*`, `sgr86_*`, `sgr87_*`, `sgr89_*`) et d'une forte dépendance à SGR2 `0.471a` (qui contient lui-même des bugs). |

**Note globale indépendante : 7,5 / 10** — Un projet d'une ambition et d'une discipline technique rares dans la scène modding Sins II, déjà remarquablement propre sur sa plomberie bas niveau, mais qui a désormais besoin d'une passe rigoureuse de **rééquilibrage mathématique**, de **déblocage de l'IA en milieu/fin de partie**, de **nettoyage de quelques schémas invalides** et d'**harmonisation visuelle/sonore entre les factions historiques SGR2 et les factions ajoutées**.

---

## 2. Audit technique complet

### 2.1 Architecture, couches et intégrité des manifests

Le mod s'appuie proprement sur le mécanisme de chargement additif de Sins II :
- **Inventaire** : 7 363 fichiers (1 507,13 Mo), répartis en `textures` (4 434 fichiers, 1 316,6 Mo), `entities` (1 763), `sounds` (445), `mesh_materials` (299), `meshes` (191, 167 Mo), `effects` (165), `player_portraits` (35), `brushes` (8), `uniforms` (7), `death_sequences` (4), `scenarios` (3), `localized_text` (2), `player_icons` (2), `player_ai_personalities` (1), `player_colors` (1), `gui` (1).
- **Syntaxe JSON** : Les **2 517 fichiers JSON** de `SGR2_Lore_Overhaul` sont tous syntaxiquement valides, sans BOM UTF-8 (`0` erreur). Les 3 fichiers `.scenario` sont des archives ZIP valides au format Sins II (`galaxy_chart.json`, `galaxy_chart_fillings.json`, `scenario_info.json`, `picture.png`).
- **Intégrité des manifests (`entities/*.entity_manifest`)** : **0 anomalie dans `main`** — aucune entité nouvelle oubliée d'un manifest, aucun ID pointant vers un fichier inexistant, aucun doublon intra-manifest ni redéclaration d'ID des couches inférieures. Les 3 fichiers `.loadout` présents dans `main` (`asgard_capital_beliskner`, `asgard_capital_heimdall`, `asgard_capital_oneill`) sont bien des surcharges de fichiers déjà manifestés par SGR2.
- **Santé des dépendances (SGR2 & M.E.M)** :
  - **Anomalie confirmée dans SGR2** : `4286987\entities\sgr_npc_asuran_base_code_command.ability` contient une **erreur de syntaxe JSON** (ligne 36, colonne 42 : virgule manquante dans un tableau) et n'est pas manifesté. SGR2 contient en outre **14 fichiers d'entités non enregistrés** dans ses manifests (dont `asgard_.action_data_source`, reliquat visiblement inachevé).

### 2.2 Conformité au moteur Sins of a Solar Empire II (2.20.0)

L'analyse croisée de l'intégralité des clés JSON (racine et imbriquées) des 5 152 fichiers actifs de la pile Stargate face aux 4 689 entités du jeu de base `2.20.0.0` révèle un haut niveau de conformité globale, mais isole **7 anomalies de schéma ou de métadonnées confirmées** :

1. **`sgr_npc_asuran_base_code_command.npc_reward` — Type et bloc invalides (`ANO-01`, Haute)** : Le fichier déclare `"type": "send_raid_action"` et un bloc racine `"raid": { ... }`. Or aucun des 83 `.npc_reward` du jeu de base 2.20.0 ne connaît `send_raid_action` ni `raid` : les raids NPC (ex. `send_pirate_raid.npc_reward`) utilisent `"type": "spawn_units"` avec un bloc `"spawn_units"` (`"player_ai_usage": "raid_enemy_planet"`, `"spawn_units_ownership_type": "npc_player"`). Cette récompense de réputation niveau 2 des NPC Asurans est structurellement invalide.
2. **`wraith_cruiser_battlecruiser.unit` et `wraith_cruiser_destroyer.unit` — Clé inventée `min_unit_level` (`ANO-02`, Moyenne)** : Ces deux unités définissent 3 paliers dans `items.levels` avec `"min_unit_level": 2` et `"min_unit_level": 4`. Dans Sins II 2.20.0, `min_unit_level` n'existe nulle part (0 occurrence dans tout le jeu de base) ; `items.levels` n'accepte que `max_ship_component_count` et `prerequisites` (recherches). L'intention (débloquer des emplacements d'objets au niveau d'expérience 2 et 4) est silencieusement ignorée ou applique d'emblée le dernier palier sans prérequis.
3. **`sgr_npc_free_jaffa.player` et `sgr_npc_travelers.player` — `color_group` inexistant (`ANO-03`, Moyenne)** : Les deux fichiers pointent vers `"color_group": "sgr_npc_tollan"`, alors qu'aucun `sgr_npc_tollan.player_color_group` n'existe dans aucune des 4 couches (ironiquement, `sgr_npc_tollan.player` utilise lui-même `"sgr_npc_aschen"`).
4. **5 nouveaux NPC (`free_jaffa`, `nakai`, `tollan`, `travelers`, `ursini`) — Mauvais type d'identifiant pour `portrait` et `icon` (`ANO-04`, Moyenne)** : Dans `npc.visuals[0]`, le jeu de base et SGR2 attendent un ID de `.player_portrait` et de `.player_icon` (ex. `pirate_0`, `sgr_npc_aschen_0`, `sgr_npc_ori_crusade`). Ces 5 NPC passent directement des noms de textures d'unités (`*_tooltip_picture`, `*_hud_icon`).
5. **`.mod_meta_data` — Logos absents du dossier local et `target_game_version` lu `0.0.0` (`ANO-05` & `ANO-06`, Faible)** : `.mod_meta_data` déclare `"small_logo": "SGR2LogoSmall.png"` et `"large_logo": "SGR2LogoLarge.png"`, absents de la racine de `SGR2_Lore_Overhaul` (présents uniquement dans SGR2). Par ailleurs, les journaux montrent que le moteur lit `target game version=0.0.0` et émet 9 fois `Warning: mod target game version 0.0.0 < current game version 2.20.0` (les 3 mods sont affectés ; vérifier le format attendu par le chargeur 2.20 pour `target_game_version`).
6. **`asurans_drone*.weapon` (5 fichiers) — Clé morte `bypass_shields_chance` à la racine (`ANO-07`, Faible)** : Ces 5 armes possèdent déjà correctement `"bypass_shields_chance": 0.6` dans `firing.torpedo_firing_definition`, mais dupliquent la clé à la racine du fichier où le moteur l'ignore.
7. **`sgr_goauld.player` et `sgr_goauld_baal.player` — Oubli de `diplomatic_tag` (`ANO-08`, Faible/Moyenne)** : Les 6 autres factions jouables définissent un `diplomatic_tag` valide issu de `base/uniforms/diplomatic_tag.uniforms` (`ancient`, `friendly`, `xenophobe`, `zealot`, `diplomatic`, `imperialist`), alors que les deux doctrines Goa'uld l'omettent totalement (de même, `sgr_goauld_baal` est l'unique faction jouable dépourvue de bloc `ai.force_design`).

### 2.3 Validation complète des chaînes de références (VFX, Sons, Mesh, Arbres, Items)

Notre validateur moteur exact (tenant compte de la table d'indirection `effect_alias_bindings` des `.unit_skin`, des stems `.sound`/`.ogg` et des chaînes binaires `.mesh`) confirme une **propreté exceptionnelle sur les pipelines cœur** :
- **Effets d'armes (`effect_alias_bindings`)** : **0 alias non lié**, **0 cible `.particle_effect` / `.beam_effect` / `.sound` cassée** sur les 328 unités Stargate actives.
- **Points d'ancrage armes (`mesh_point`)** : **0 `mesh_point` manquant** dans les binaires `.mesh`.
- **Matériaux 3D & textures** : **0 texture manquante** dans les 299 `.mesh_material`, **0 texture manquante** dans les 35 `.player_portrait` et 2 `.player_icon`.
- **Accessibilité gameplay (DAG de recherche & prérequis)** : **0 cycle**, **0 inversion de palier**, **0 chevauchement de coordonnées `(domain, field, field_coord)`**, **0 unité / objet / capacité rendu inconstructible par un prérequis d'une autre faction**, **0 `action_value_id` cassé**, **0 indice invalide** dans les 23 `.loadout` actifs.

### 2.4 Fichiers orphelins, dette technique et performances

- **Actifs orphelins confirmés dans `main` (`ANO-09`)** :
  - **32 entités enregistrées mais jamais référencées** : dont un vaisseau Goa'uld entier jamais branché (`goauld_cruiser_horkesh.unit`, `.unit_skin`, `.mesh`, 18 textures PNG + `goauld_research_v7_osiris_horkesh.research_subject`), 2 unités auxiliaires Réplicateurs (`sgr87_aux_asurans_replicator_battleship`, `sgr87_aux_asurans_replicator_swarm`), 9 armes orphelines (`asgard_oneill_mk2_plasma_beam`, `asurans_core_*`, `asurans_spider_disruptor`), et 18 paires `action_data_source`/`buff` de signaux non utilisés (`sgr86_containment`, `sgr86_convoy`, `sgr87_open_front`, `sgr87_rebuild`, `sgr87_signal_*`).
  - **6 modèles 3D orphelins** (3,15 Mo) : `ancients_orion_sgi.mesh`, `goauld_cruiser_horkesh.mesh`, `replicator_battlecruiser.mesh`, `replicator_cruiser.mesh`, `replicator_spider.mesh`, `tauri_f312_bomber.mesh`.
  - **4 portraits joueurs orphelins (`ANO-10`)** : `Asurans0.player_portrait` à `Asurans3.player_portrait` ne sont pas référencés dans `player_race.uniforms` ni `faction_picker_pages.manifest` (qui affiche une vignette d'unité `asurans_titan_epheus_tooltip_picture` à la place d'un vrai portrait de race).
- **Textures & GPU (point très fort)** : Sur 647 textures `.dds` (896,88 Mo), **100 % sont compressées en format GPU matériel** (`492 BC7_UNORM`, `139 BC5S`, `13 BC3_UNORM`, `3 BC5_SNORM`), **0** sans mipmap (`≥ 256px`), **0** non-puissance-de-2, et seulement 2 textures dépassent 2048 px (`sgr_hatak_mk3_clr/nrm.dds` en 4096×2048). Les doublons binaires exacts ne pèsent que 4,36 Mo (12 copies redondantes). Les 3 787 PNG (419,75 Mo) incluent 10 portraits de sélection 1168×1458 pesant 2,1 à 3,4 Mo chacun (compressibles sans perte visuelle notable).
- **Modèles 3D & performances en combat (`ANO-11`)** : La taille moyenne des 191 meshes (895 Ko) est inférieure à celle du jeu de base (1 323 Ko), **mais** 7 modèles dépassent 4,9 Mo : `sgr_asu_aurora.mesh` (9,96 Mo), `tauri_x303_prometheus.mesh` (9,69 Mo), les **4 copies distinctes du BC-304** (`tauri_bc305_titan`, `odyssey`, `apollo`, `daedalus` à ~8,55 Mo chacune, soit **34,25 Mo** pour une même géométrie de 60 000 triangles mise à l'échelle), `ancients_orion_aurora_x2.mesh` (6,91 Mo) et `ori_adria_titan.mesh` (4,95 Mo). En bataille tardive avec de multiples BC-304/Auroras et essaims de drones/chasseurs, la charge géométrique et le nombre d'entités sollicitent fortement le moteur (confirmé dans les logs par `[memory_pool] WARNING: pool(unit) has run out of allocated memory` et des pointes `seconds_since_last_render_frame > 1`).

### 2.5 Recoupement avec les journaux du jeu (`C:\Users\bapti\AppData\Local\sins2\logs`)

L'inspection des 5 journaux les plus récents (dont une partie complète de 2h15 à 8 joueurs réunissant les 8 factions Stargate dans `sins2_log_333_[2026-12-17][16-04-38]_29488.txt`, 112 214 lignes) confirme :
- **Aucun crash moteur, aucune erreur de chargement d'entité, de mesh, de texture, d'effet ou de son** imputable à `SGR2_Lore_Overhaul`. (Note : 3 logs antérieurs se terminent sans `Teardown resource factories`, pouvant indiquer un arrêt forcé ou un crash silencieux hors gestionnaire, à vérifier en jeu.)
- **4 avertissements moteur confirmés en exécution réelle** :
  1. `(13x) [npc_state] WARNING: npc <player(sgr_npc_ori_crusade)> has no auctions that passed filter so will be ignored.` (`ANO-12`)
  2. `(199x) [player_ai_stall_monitor] AI STALL` sur plusieurs factions IA — analysé en détail en section 3.4 (`ANO-13`).
  3. `[player_race_uniform_data] WARNING: Missing stock player portrait id '...' for race '...'` lors du changement de race dans le lobby (fallback moteur fonctionnel mais bruyant).
  4. `[galaxy_generator_planet_bonuses] WARNING: no planet bonuses available to add to <unit(barren_planet / ice_asteroid_planet / crystalline_planet / swamp_planet)>` et `[memory_pool] WARNING: pool(unit) has run out of allocated memory`.

---

## 3. Audit du gameplay et de l'équilibrage

### 3.1 Macro-économie et rythme de partie

Par rapport au jeu de base Sins II (`1000 Crédits / 400 Métal / 250 Cristal` pour TEC/Advent), les **8 factions Stargate démarrent toutes avec `4500 / 950 / 850`** (soit 4,5× plus de crédits et 3,4× plus de cristal).
- **Effet gameplay (appréciation design)** : Ce choix accélère fortement l'ouverture (colonisation, construction des premiers laboratoires et premier vaisseau amiral quasi immédiats) et gomme la lenteur des 5 premières minutes, ce qui convient à la mise en scène de grands vaisseaux Stargate. En contrepartie, il **réduit la tension économique initiale** et diminue l'intérêt stratégique des choix d'ouverture serrés (ex. compromis entre économie et rush militaire).
- **Économie asymétrique** :
  - Les **Goa'uld / Ba'al** bénéficient d'une extraction d'astéroïdes supérieure (`0.5 / 0.5` contre `0.3 / 0.3` pour les 6 autres factions) et du plus haut plafond de supply (`2 200`), mais souffrent en fin de partie d'un excédent massif de métal/cristal face aux crédits (confirmé en télémétrie : Apophis termine à `60 615 métal / 49 681 cristal` pour seulement `1 467 crédits`).
  - Les **Asgard** et les **Wraith** n'ont pas de bloc `trade` commercial classique (`trade = undefined`), renforçant leur identité mais rendant leur courbe de crédits très dépendante des taxes/bâtiments planétaires et des récompenses NPC.
  - Les **Wraith** utilisent un plafond de supply dynamique (`100` de base + bonus par planète colonisée via `wraith_colonize_on_planet.buff` + 5 techs `+20 %` + usines de clonage E2PZ). En partie 8 joueurs standard, cela fonctionne bien (1 342 de supply à 56 min), mais sur **petites cartes** (ex. `sgr87_routes_2`, 20 planètes) un joueur Wraith contenu à 3–4 planètes risque un étranglement sévère de supply, tandis que sur une carte géante il peut dépasser sans limite les factions à plafond fixe.

### 3.2 Arbres de recherche et profondeur de contenu

L'analyse révèle une **asymétrie de densité marquée** entre les factions issues de SGR2 enrichies et les factions reconstruites ou spécifiques :

| Faction | Techs totales | Militaire / Civil | Unités constructibles | Structures | Items Vaisseau / Planète | Plafond Supply |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Anciens** | 183 | 106 / 77 | 21 | 18 | 50 / 23 | 120 → 1 800 |
| **Asgard** | 177 | 95 / 82 | 20 | 16 | 42 / 22 | 140 → 1 750 |
| **Goa'uld (Anubis)** | 165 | 81 / 84 | 15 | 14 | 49 / 30 | 150 → 2 200 |
| **Goa'uld (Ba'al)** | 162 | 78 / 84 | 13 | 14 | 49 / 30 | 150 → 2 200 |
| **Tau'ri** | 149 | 84 / 65 | 26 | 24 | 27 / 13 | 130 → 1 900 |
| **Asurans** | 142 | 74 / 68 | 23 | 19 | 25 / 13 | 140 → 2 000 |
| **Ori** | 141 | 71 / 70 | 14 | 17 | 24 / 13 | 110 → 1 650 |
| **Wraith** | 122 | 77 / 45 | 17 | 12 | 42 / 4 | 100 + planètes |

Points critiques relevés :
- Les **Wraith** n'ont que **4 composants planétaires** (contre 13 à 30 ailleurs) et 45 techs civiles : la gestion d'empire y est nettement plus pauvre que chez les autres factions.
- Les 3 factions modernes (**Tau'ri, Asurans, Ori**) ont environ **deux fois moins d'objets de vaisseau** (24–27) que les 4 historiques (42–50), mais leurs objets sont plus spécialisés et mieux ciblés.

### 3.3 Déséquilibres de combat quantifiés (Anomalies d'équilibrage majeures)

Les calculs de DPS brut (hors multiplicateur visuel `effects.burst_pattern`, en tenant compte du `burst_pattern` racine), de pénétration moyenne, d'EHP à pénétration 400 et 500, et d'efficacité par supply/coût mettent en évidence **5 déséquilibres structurels majeurs** :

1. **Écart extrême entre Titans (`ANO-14`, Haute)** :
   - **Survivabilité** : `ancients_titan_atlantis` (75 140 EHP dont 62 500 bouclier) et `tauri_titan_hephestus` (72 500 EHP, armure 280, regen bouclier 30,5/s) ont **3× à 3,9× plus d'EHP** que `wraith_titan_superhive` (19 100 EHP à 300 supply !), `goauld_titan_anubis` (21 691 EHP) et `goauld_titan_baal` (24 200 EHP).
   - **Puissance de feu brute** : À l'inverse, `goauld_titan_anubis` (1 187 DPS), `wraith_titan_superhive` (1 120 DPS), `goauld_titan_baal` (1 065 DPS) et `asgard_titan_thor` (804–1 236 DPS) infligent **3× à 3,9× plus de DPS** que `asurans_titan_epheus` (324 DPS), `ori_adria_titan` (343 DPS), `ancients_titan_atlantis` (350 DPS, mais 70 % de contournement de bouclier à 920 de pénétration) et `tauri_bc305_titan` (305 DPS).
   - **Vitesse aberrante de 3 Titans (`ANO-15`, Haute)** : `tauri_titan_hephestus`, `tauri_bc305_titan` et `asgard_titan_thor` se déplacent à **1 250 u/s** — plus vite que les corvettes (1 000 u/s) et **2,2× plus vite** que les autres Titans (500–650 u/s). Un Titan de 72 500 EHP qui kite des croiseurs et des frégates brise la lecture tactique de Sins II.
   - **Dominance interne chez les Tau'ri (`ANO-16`, Haute)** : Les Tau'ri peuvent choisir entre deux Titans partageant la limite globale `titan: 1` et le même coût en supply (`245`), mais `tauri_titan_hephestus` surclasse totalement `tauri_bc305_titan` (72 500 vs 33 100 EHP, 413 vs 305 DPS, armure 280 vs 194, regen 30,5 vs 20,3), rendant le *George Hammond* quasiment obsolète en jeu compétitif.

2. **Écart de 1 à 14 sur le DPS des Bases stellaires (`ANO-17`, Haute)** :
   - Les 4 bases historiques SGR2 infligent **800 à 1 435 DPS** (`asgard_starbase` 1 435 DPS / 41 980 EHP ; `ancients_starbase` 1 049 DPS ; `wraith_starbase` 948 DPS ; `goauld_starbase` 800 DPS).
   - Les 3 bases du sous-mod infligent **3× à 14× moins** : `ori_starbase` 316 DPS (mais 1 022 de pénétration), `asurans_starbase_gaia` **184 DPS**, et `tauri_starbase_hades` **104 DPS** ! Même avec leurs modules d'amélioration (qui n'ajoutent aucune nouvelle tourelle, `weaps=0`), Hadès et Gaïa restent très loin derrière une base Asgard ou Ancienne en capacité de verrouillage de puits gravitationnel.

3. **Chasseurs et bombardiers déséquilibrés (`ANO-18`, Haute)** :
   - Par escadrille complète : `tauri_f302_bomber` atteint **169,1 DPS** et `tauri_f302` **77,1 DPS** — soit **2,2× à 2,4×** les chasseurs Goa'uld (`35,0`), Ori (`36,3`), Wraith (`32,0`) et Asurans (`32,0`), et **4,3×** les `ancients_puddlejumper` / `ancients_shuttle` (`18,0 DPS` car `squadron_size = 1`, avec un temps de reconstruction punitif de **75 s** contre 12 s pour les Araignées Asurans et 30–40 s ailleurs).
   - `ori_bomber` cumule **102,4 DPS**, **540 de pénétration** et **1 410 EHP par escadrille** (6 appareils), formant un duo chasseur/bombardier particulièrement redoutable.

4. **Conditions de victoire factionnelle asymétriques (`ANO-19`, Moyenne/Haute)** :
   - Toutes les factions ont un compte à rebours de **1 200 s (20 min)** ou **1 800 s (30 min, Asgard)** pour leur victoire factionnelle, **sauf `sgr_goauld` et `sgr_goauld_baal`** qui ont **`victory_countdown_in_seconds: 5`** (5 secondes !). Bien que cela repose sur la construction de 5 objectifs sur/via le Titan (inspiré d'un modèle Vanilla), un compte à rebours de 5 s interdit toute riposte finale dès que le 5e objectif est complété.

5. **Outliers d'efficacité individuels** :
   - **Wraith** : `wraith_frigate_scourge` (`6,38 DPS/supply`, `54,3 DPS/1k coût` vs médianes `2,56` et `18,0`) et `wraith_cruiser_destroyer` (`6,20 DPS/supply` vs `2,65`) sont nettement au-dessus de la courbe ; l'absence de boucliers Wraith n'est que partiellement compensée par leur très haut DPS et régénération de coque.
   - **Asurans** : `asurans_cruiser_tantillus` (`660,8 EHP/supply` vs médiane croiseur `271,2` — un mur de 16 519 EHP pour seulement 25 supply).
   - **Anciens** : `ancients_corvette_covert_puddlejumper` (seulement 435 EHP pour 6 supply, ultra fragile dès qu'il est détecté) et `ancients_destiny` (coût économique très faible par rapport à ses 678 DPS avec burst).

### 3.4 Audit de l'Intelligence Artificielle (Ares 2.20)

Le mod montre une maîtrise avancée de la nouvelle architecture IA de Sins II 2.20 (`uniforms/player_ai.uniforms` modifié sur 49 paramètres + personnalité dédiée `sgr87_coordination.player_ai_personality` + `force_design`, `fleet_mix`, `priority_scheduler_overrides` propres à chaque faction, avec **0 référence invalide** dans toutes les doctrines IA).

**Cependant, les journaux d'exécution réelle révèlent un problème structurel majeur (`ANO-13`, Critique pour l'expérience solo)** :
- Dans la partie test de 2h15 à 8 joueurs, le moniteur moteur a enregistré **199 événements `AI STALL`**, concentrés sur **Ori (82 stalls, dont un blocage continu de 3 606 secondes = 60 minutes !)**, **Asurans (44)**, **Goa'uld (35)** et **Ba'al (30)**.
- **Cause racine prouvée par la télémétrie moteur** :
  1. **Deadlock de supply & laboratoires militaires (Ori)** : À 807/820 supply avec **120 872 crédits** en banque, Ori est bloqué sur `ori_research_max_supply_3` avec `native_status: "insufficient_military_research_points"`. Le scheduler n'arrive pas à débloquer des laboratoires militaires supplémentaires, empêchant toute production de vaisseaux capitaux (qui coûtent 145 à 225 supply !) pendant une heure entière.
  2. **Épargne paralysante sur les super-vaisseaux & goulot d'exotiques (Anciens)** : À 56 min, l'IA Ancienne n'a que **8/540 de supply utilisé** avec 6 620 crédits, car `fleet_balance` économise pour un `ancients_aurora` (160 supply, >7 350 crédits) pendant que son `ancients_capital_colony` est bloqué par `insufficient_exotics` (3 exotiques requis dès le premier capital !).
  3. **Uniformisation stratégique (`strategy_pool`)** : `player_ai.uniforms` force 100 % des IA sur la seule personnalité `sgr87_coordination` (`weight: 1`), supprimant la variété naturelle entre IA agressives, défensives ou opportunistes.
  4. **Oubli de `force_design` chez `sgr_goauld_baal`** : Ba'al retombe sur le template générique au lieu d'une composition dédiée.

---

## 4. Analyse individuelle de chaque faction

### 4.1 Les Anciens (Lantéens) — `sgr_ancients`
- **Identité & roster** : Faction d'élite « peu de vaisseaux, puissance unitaire extrême » (183 techs, 21 unités, 18 structures, 50 objets vaisseau, 23 objets planète). Flotte iconique (*Aurora*, *Orion*, *Destiny*, *Vaisseau-Graine*, *Puddle Jumper*, *Atlantis*). Drones à 920 de pénétration et 70 % de contournement de bouclier.
- **Forces** : Meilleure profondeur de personnalisation du jeu ; objets emblématiques (Avant-poste d'Antarctique, Dispositif d'Attero, Porte des Étoiles orbitale, Fauteuil de contrôle, E2PZ) ; *Atlantis* quasi indestructible (75 140 EHP).
- **Faiblesses & problèmes** :
  - Escadrilles de chasseurs (`ancients_puddlejumper` et `ancients_shuttle`) limitées à 1 appareil avec 75 s de reconstruction : très en retrait face aux chasseurs Tau'ri/Ori.
  - Coûts unitaires en crédits/supply/exotiques si élevés (Aurora 160 sup, Battleship 220 sup) qu'ils provoquent des blocages d'épargne de l'IA en début/milieu de partie.
  - Aucune ligne de voix Stargate dédiée (`0/117` dialogues personnalisés).

### 4.2 Les Asgard — `sgr_asgard`
- **Identité & roster** : Hyper-technologie, boucliers dominants, **zéro chasseur** (fidèle au canon !), vitesse tactique supérieure, 177 techs, 20 unités (*Odin*, *Beliskner*, *Heimdall*, *O'Neill*, *O'Neill Mk2*, *Daniel Jackson*, *Tyr*, *Thor*, croiseurs *Vanir*, *Forseti*, *Freyr*).
- **Forces** : Excellente couverture vocale héritée de SGR2 (115 dialogues custom) ; identité gameplay très claire (boucliers + rayons plasma/ions + haute mobilité) ; base stellaire la plus puissante du mod (41 980 EHP, 1 435 DPS).
- **Faiblesses & problèmes** :
  - Pas de commerce (`trade = undefined`), rendant l'économie sensible en longue guerre d'usure.
  - `asgard_titan_thor` à **vitesse 1 250** avec 804–1 236 DPS : disproportionné en mobilité pour un Titan.
  - Victoire factionnelle la plus longue du jeu (**1 800 s / 30 min** et 5 objectifs requis, contre 3 objectifs / 20 min pour 4 autres factions).

### 4.3 Les Goa'uld (Grands Maîtres / Anubis) — `sgr_goauld`
- **Identité & roster** : Empire massif (supply max **2 200**, extraction astéroïdes `0.5/0.5`), 165 techs, 15 unités (*Tel'tak*, *Al'kesh*, *Ha'tak*, *Ha'tak d'Anubis*, *Kull Assault*, *Ra*, *Sokar*, *Apophis*, Titan *Vaisseau-mère d'Anubis*).
- **Forces** : Économie planétaire la plus riche (30 objets planétaires, mines de Naquadah) ; 46 dialogues custom ; branche Anubis bien caractérisée (boucliers d'Anubis, guerriers Kull, Ha'tak d'Anubis).
- **Faiblesses & problèmes** :
  - Absence de `diplomatic_tag` dans `sgr_goauld.player` (`ANO-08`).
  - Compte à rebours de victoire factionnelle de **5 secondes** (`ANO-19`).
  - Déséquilibre macro métal/cristal vs crédits constaté en télémétrie IA.
  - Un croiseur complet (`goauld_cruiser_horkesh`, vaisseau d'Osiris) existe en fichiers complets dans `main` mais reste totalement orphelin/non branché (`ANO-09`).

### 4.4 Les Goa'uld (Domaine de Ba'al) — `sgr_goauld_baal`
- **Identité & roster** : Seconde doctrine Goa'uld axée logistique, cristaux et guerre gravitationnelle (162 techs, 13 unités, Titan *Vaisseau de Ba'al*).
- **Forces** : Excellente idée de sous-faction (Ba'al étant le Grand Maître le plus pragmatique et opportuniste de SG-1), avec un Titan distinct et 8 recherches propres (`baal_logistics`, `baal_crystals`, `baal_gravity_warfare`).
- **Faiblesses & problèmes** :
  - **Sous-différenciation mécanique** : Par rapport à `sgr_goauld`, Ba'al perd `hatak_anubis` et `kull_assault` sans recevoir **aucun vaisseau non-Titan exclusif** en échange (13 unités contre 15).
  - Oublis d'intégration : pas de `diplomatic_tag`, pas de `ai.force_design`, et absent de `unit_sections` dans `faction_picker_pages.manifest` (qui ne liste que `sgr_goauld`).
  - Même compte à rebours de victoire de 5 secondes.

### 4.5 Les Wraith — `sgr_wraith`
- **Identité & roster** : Prédateurs organiques sans boucliers, coques régénératrices, supply lié aux planètes (« terrains de chasse »), 122 techs, 17 unités (*Darts*, *Scourge*, *Destroyer*, *Croiseur E2PZ*, *Vaisseau-Ruche*, *Ruche de Todd*, *Ruche kamikaze*, *Super-Ruche*).
- **Forces** : Identité mécanique la plus radicale du mod ; meilleure couverture audio (117 dialogues custom) ; IA Wraith performante et stable dans les logs (seulement 6 stalls mineurs, 1 342 de supply atteint naturellement).
- **Faiblesses & problèmes** :
  - Seulement **4 composants planétaires** et 45 techs civiles : arbre civil squelettique.
  - Bug de schéma `min_unit_level` sur `wraith_cruiser_battlecruiser` et `wraith_cruiser_destroyer` (`ANO-02`).
  - Plusieurs unités à DPS/coût ou DPS/supply nettement trop élevé (`wraith_frigate_scourge`, `wraith_cruiser_destroyer`, `wraith_capital_hiveship`), alors que le Titan `wraith_titan_superhive` (300 supply !) n'a que 19 100 EHP sans boucliers, le rendant étonnamment fragile sous focus concentré.
  - Les 5 techs `wraith_research_max_supply_0..4` conservent leurs noms/icônes Vanilla **Vasari** (`vasari_max_supply_*`).

### 4.6 Les Asurans & Réplicateurs — `sgr_asurans`
- **Identité & roster** : Collectif machine hybride fusionnant les Asurans de Pégase (*Aurora*, *Adamas*, *Oberoth*, *Titan Epheus*, *Base Gaïa*) et les Réplicateurs en blocs de la Voie Lactée (*Essaims*, *Araignées* reconstituées en 12 s, *Ha'tak/Beliskner infectés*, *Croiseurs/Cuirassés Réplicateurs*). 142 techs, 23 unités, 19 structures, auto-réparation nanite et capacité *Prise de contrôle* (`seize_control`).
- **Forces** : Roster très riche et inventif ; synergies thématiques fortes (usines E2PZ industrielles, assimilation/réclamation) ; 0 bug de chaîne VFX/capacité.
- **Faiblesses & problèmes** :
  - **Double identité lore** (voir section 5) : fusionne deux civilisations distinctes du canon Stargate.
  - **Coexistence doublon** avec le NPC `sgr_npc_asurans` qui peut apparaître dans la même partie qu'un joueur `sgr_asurans`.
  - 4 portraits (`Asurans0..3.player_portrait`) non branchés (`ANO-10`), 0 voix custom, clé morte `bypass_shields_chance` racine sur 5 armes drones (`ANO-07`), `asurans_starbase_gaia` très faible en DPS (184 DPS), et `asurans_cruiser_tantillus` nettement trop tanky (661 EHP/supply).
  - 44 stalls IA constatés en partie réelle (élimination précoce).

### 4.7 Les Ori (Croisade) — `sgr_ori`
- **Identité & roster** : Croisade théocratique ultra-élitiste au plafond de supply le plus bas (`1 650`), reposant sur des Vaisseaux-Mères quasi-Titans (145–225 supply), l'*Arche*, le Titan *Adria*, les *Vaisseaux de Prieurs*, les Super-Portes et les auras d'Origine. 141 techs, 14 unités, 17 structures.
- **Forces** : Fantaisie visuelle et mécanique immédiatement reconnaissable (rayons d'énergie dorés à très haute pénétration >900, Super-Porte, conversion/prêche des Prieurs, bombardiers puissants).
- **Faiblesses & problèmes** :
  - **Crise d'IA la plus sévère du mod** : 82 `AI STALL` dans la partie 8 joueurs, dont **60 minutes de blocage complet** à 807/820 supply avec 120 872 crédits.
  - Description lobby EN contenant le terme Vanilla **`"Advent cathedrals"`** et un compteur obsolète (`~101 techs` au lieu de `141`).
  - `ori_prior_ship` réutilise la capacité `ancients_capital_colonize` (fonctionnel, mais peu thématique) ; 0 voix custom ; coexistence redondante possible avec le NPC `sgr_npc_ori_crusade`.

### 4.8 Les Tau'ri (Terre / SGC) — `sgr_tauri`
- **Identité & roster** : Progression technologique en 3 Ères (X-303 *Prométhée* et railguns → BC-304 *Dédale/Apollo* et téléportation d'ogives Mark IX → *Odyssée* E2PZ, rayons plasma Asgard et Titans *BC-305 George Hammond* / *Hephestus*). Le plus vaste roster du mod : **26 unités**, **24 structures**, **11 capitaux**, **2 Titans**, 149 techs.
- **Forces** : Courbe de montée en puissance (3 Ères SGC) très gratifiante et fidèle à l'arc narratif de SG-1/Atlantis ; modèles 3D emblématiques (Prométhée, BC-304, Station Midway, Hadès).
- **Faiblesses & problèmes** :
  - **Surcharge / inflation de roster** : 11 vaisseaux capitaux (dont `tauri_bc304` générique et `tauri_bc304_daedalus` aux stats de base strictement identiques), `tauri_cruiser_hera` partageant exactement les mêmes capacités de soutien porte-avions que `tauri_carrier` mais avec 0 escadrille, et un second Titan (`tauri_titan_hephestus`) qui surclasse totalement le `tauri_bc305_titan` tout en se déplaçant à vitesse 1 250.
  - **Déséquilibres extrêmes** : Chasseurs/bombardiers F-302 deux fois trop puissants (`77,1` / `169,1` sqDPS) alors que la base stellaire `tauri_starbase_hades` est la plus faible du jeu (`104 DPS`).
  - **Coût GPU** : 5 modèles 3D de 8,5 à 9,7 Mo (Prometheus + 4 variantes BC-304/305).
  - **Audio & UI** : 0 voix custom SGC, description lobby obsolète (`~103 techs, 37 objets` vs 149 techs / 40 objets).

### 4.9 Les 9 puissances mineures (NPCs)
Le mod intègre 9 factions mineures Stargate (alors que `.mod_meta_data` n'en annonce encore que « six ») : **Aschens**, **Asurans (NPC)**, **Collectif Ursini**, **Curie Tollan**, **Flotte Nakai & Menaces Spatiales**, **Les Voyageurs**, **Croisade Ori**, **Nation Jaffa Libre** et **Alliance Lucienne** (sur le slot `pirate_npc`, équipée d'armes Tel'tak/Al'kesh/Ha'tak).
- **Anomalies NPC confirmées** :
  - `sgr_npc_asuran_base_code_command.npc_reward` cassé (`type: send_raid_action`, `ANO-01`).
  - `sgr_npc_ori_crusade` sans enchères (13 warnings moteur par partie, `ANO-12`) et seulement 2 récompenses (niveaux 0 et 2, rien aux niveaux 1 et 3).
  - `sgr_npc_free_jaffa` et `sgr_npc_travelers` pointant sur un `color_group` inexistant (`sgr_npc_tollan`, `ANO-03`).
  - 5 NPC utilisant des textures brutes au lieu de `.player_portrait` / `.player_icon` (`ANO-04`), et réutilisant les panneaux de réputation Aschen ou Asuran.

---

## 5. Analyse de la fidélité à l'univers Stargate

### 5.1 Réussites majeures (respect du canon SG-1 / Atlantis / Universe)
- **Terminologie VF exemplaire** : Usage cohérent et systématique des termes officiels francophones (`E2PZ` 61× / `ZPM` 0×, `Vaisseau-Ruche` 52× / `Hive` 0×, `Naquadah` 62×, `Wraith` invariable 86×).
- **Identités technologiques authentiques** :
  - Asgard sans chasseurs, rayons à plasma/ions, boucliers puissants, héritage légué aux Tau'ri.
  - Anciens articulés autour des drones perce-boucliers, de l'Avant-poste d'Antarctique, du Dispositif d'Attero, d'Atlantis, de *Destiny* et du *Vaisseau-Graine*.
  - Tau'ri matérialisant fidèlement l'évolution de l'humanité (X-303 → BC-304 → ogives Mark IX téléportées → rayons Asgard → Station Midway).
  - Artefacts galactiques iconiques (`Sangraal` anti-Ori et `Marteau de Thor`).
  - Factions mineures issues des 3 séries (Tollan, Aschens, Nation Jaffa Libre, Alliance Lucienne de SG-1 ; Voyageurs, Asurans d'Atlantis ; Ursini et Nakai de *Stargate Universe* !).

### 5.2 Entorses, approximations et opportunités canoniques
1. **Fusion Asurans (Pégase) + Réplicateurs mécaniques (Voie Lactée)** : Choix de gameplay compréhensible pour densifier l'arbre et le roster, mais canoniquement les Asurans (création lantéenne sur Asuras) et les Réplicateurs en blocs (création de Reese, ennemis des Asgard) sont deux lignées distinctes. Le mod l'assume dans sa description (« Collectif machine alliant flotte Asuran de Pégase et Croiseurs Réplicateurs »), mais les deux branches gagneraient à être présentées comme une **bifurcation doctrinale explicite** (à la manière d'Anubis vs Ba'al) plutôt que mélangées par défaut.
2. **Curie Tollan pilotant un croiseur Asgard (`asgard_cruiser_forseti`)** : Dans SG-1, les Tollan disposent d'une défense planétaire redoutable (Canons à ions) mais ne possèdent pas de flotte de guerre lourde, encore moins Asgard. Des patrouilleurs légers ou une défense exclusivement centrée sur les canons à ions seraient plus fidèles.
3. **Noms de vaisseaux « fanon » chez les Tau'ri et Ori** : À côté des vaisseaux canoniques (*Prométhée*, *Dédale*, *Odyssée*, *Apollo*, *George Hammond*), le roster Tau'ri introduit une dizaine de classes mythologiques grecques (*Heracles*, *Achilles*, *Concordia*, *Poseidon*, *Excalibur*, *Scorpion*, *Hephestus*, *Hadès*). Si cela enrichit le roster RTS, *Hephestus* éclipsant le *BC-305 George Hammond* affaiblit la lisibilité canonique. De même, côté Ori, la série ne montre que les Vaisseaux-Mères, chasseurs et Vaisseaux de Prieurs ; les frégates/croiseurs (*Templar*, *Inquisitor*, *Crusader*, *Champion*) et le Titan *Adria* sont des extrapolations ludiques cohérentes mais éloignées de la doctrine Ori canonique (très peu de classes, ultra-dominantes).
4. **Incohérences textuelles mineures** : `"Advent cathedrals"` dans la description EN des Ori (`ANO-20`), noms de techs `vasari_max_supply_*` chez les Wraith (`ANO-21`), et 5 occurrences de `"Oris"` au pluriel contre 104 `"Ori"` invariable en FR.
5. **Doublons joueur/NPC en partie** : Permettre l'apparition de `sgr_npc_asurans` et `sgr_npc_ori_crusade` alors qu'un joueur joue déjà `sgr_asurans` ou `sgr_ori` peut créer une confusion narrative (même si le moteur ne le bloque pas).

---

## 6. Inventaire synthétique des anomalies découvertes

*(L'inventaire détaillé avec preuves exactes, conséquences et étapes de correction figure dans [`ANNEXE_A_INVENTAIRE_ANOMALIES.md`](./ANNEXE_A_INVENTAIRE_ANOMALIES.md).)*

### 6.1 Anomalies confirmées (prouvées par les fichiers et/ou les journaux)

| ID | Gravité | Certitude | Domaine | Résumé | Difficulté |
| :--- | :---: | :---: | :--- | :--- | :---: |
| **ANO-01** | **Critique** | 100 % | Technique / NPC | `sgr_npc_asuran_base_code_command.npc_reward` utilise `"type": "send_raid_action"` et `"raid"`, absents du moteur 2.20.0. | Faible |
| **ANO-13** | **Critique** | 100 % | IA / Gameplay | 199 `AI STALL` en partie 8J réelle (Ori bloqué 60 min à 807/820 supply avec 120k crédits ; Anciens bloqués à 8/540 supply). | Élevée |
| **ANO-14** | **Haute** | 100 % | Équilibrage | Écarts extrêmes entre Titans (19k–75k EHP ; 305–1 236 DPS) non compensés. | Moyenne |
| **ANO-15** | **Haute** | 100 % | Équilibrage | 3 Titans (`tauri_titan_hephestus`, `tauri_bc305_titan`, `asgard_titan_thor`) ont une vitesse de **1 250** (> corvettes). | Faible |
| **ANO-16** | **Haute** | 100 % | Équilibrage | `tauri_titan_hephestus` surclasse totalement `tauri_bc305_titan` pour le même supply (245) et la même limite globale (1). | Faible |
| **ANO-17** | **Haute** | 100 % | Équilibrage | Bases stellaires : écart de **1 à 14 en DPS** (`tauri_starbase_hades` 104 DPS, `asurans_starbase_gaia` 184 DPS vs `asgard_starbase` 1 435 DPS). | Faible |
| **ANO-18** | **Haute** | 100 % | Équilibrage | Chasseurs Tau'ri (`F-302` 77,1 sqDPS, `F-302 Bomber` 169,1 sqDPS) 2,2×–4,3× au-dessus des autres ; Puddle Jumpers/Shuttles à 18 sqDPS / 75s. | Faible |
| **ANO-02** | **Moyenne** | 100 % | Technique | Clé inexistante `"min_unit_level"` dans `items.levels` de `wraith_cruiser_battlecruiser` et `wraith_cruiser_destroyer`. | Faible |
| **ANO-03** | **Moyenne** | 100 % | Technique / UI | `color_group: "sgr_npc_tollan"` inexistant référencé par `sgr_npc_free_jaffa` et `sgr_npc_travelers`. | Faible |
| **ANO-04** | **Moyenne** | 95 % | Technique / UI | 5 NPC passent des noms de textures brutes au lieu de `.player_portrait` / `.player_icon` dans `npc.visuals[0]`. | Faible |
| **ANO-12** | **Moyenne** | 100 % | Technique / NPC | `sgr_npc_ori_crusade` génère 13 warnings moteur par partie (aucune enchère valide) et n'a que 2 récompenses (lv0/lv2). | Faible |
| **ANO-19** | **Moyenne** | 100 % | Équilibrage | Victoire factionnelle Goa'uld / Ba'al à **5 secondes** de compte à rebours contre 1 200–1 800 s pour les 6 autres factions. | Faible |
| **ANO-08** | **Moyenne** | 100 % | IA / Diplomatie | `sgr_goauld` et `sgr_goauld_baal` omettent `diplomatic_tag` ; `sgr_goauld_baal` omet aussi `ai.force_design` et les `unit_sections` du lobby. | Faible |
| **ANO-22** | **Moyenne** | 100 % | Audio | **201 / 228** `.sound` de `main` n'ont pas de `sound_group` (contournement potentiel des curseurs de volume et priorités audio). | Faible |
| **ANO-20** | **Moyenne** | 100 % | UI / Lore | Terme Vanilla `"Advent cathedrals"` dans `PlayerFactionDescription.ori` (EN) + compteurs techs/objets/NPC obsolètes dans descriptions et `.mod_meta_data`. | Faible |
| **ANO-21** | **Moyenne** | 100 % | UI / Lore | `wraith_research_max_supply_0..4` conservent les textes et icônes Vanilla Vasari (`vasari_max_supply_*`). | Faible |
| **ANO-10** | **Faible** | 100 % | UI / Orphelins | 4 portraits `Asurans0..3.player_portrait` créés mais non branchés (`faction_picker` utilise une vignette d'unité). | Faible |
| **ANO-09** | **Faible** | 100 % | Maintenabilité | 32 entités, 6 meshes (3,15 Mo) et 18 textures orphelines (dont le croiseur complet `goauld_cruiser_horkesh` d'Osiris). | Faible |
| **ANO-05** | **Faible** | 100 % | Métadonnées | `.mod_meta_data` référence `SGR2LogoSmall/Large.png` absents de la racine du sous-mod. | Très faible |
| **ANO-06** | **Faible** | 100 % | Métadonnées | Le moteur lit `target game version=0.0.0` (avertissement au démarrage). | Très faible |
| **ANO-07** | **Faible** | 100 % | Technique | Clé redondante morte `bypass_shields_chance` à la racine de 5 armes `asurans_drone*.weapon`. | Très faible |
| **ANO-23** | **Faible** | 100 % | Dépendance SGR2 | Erreur de syntaxe JSON dans `4286987\entities\sgr_npc_asuran_base_code_command.ability` + 14 entités SGR2 non manifestées. | N/A (parent) |

### 6.2 Problèmes potentiels / risques (à valider en jeu)

| ID | Gravité | Certitude | Résumé |
| :--- | :---: | :---: | :--- |
| **ANO-11** | Moyenne | 85 % | Charge GPU/RAM des 6 meshes de 6,9–10 Mo (dont 4 copies du BC-304 à 60k tris) et saturation `pool(unit)` sur grandes batailles tardives. |
| **ANO-24** | Moyenne | 80 % | Économie Wraith très dépendante de la taille de carte (étranglement possible sur carte 2J / 20 planètes vs snowball sur grande carte). |
| **ANO-25** | Moyenne | 75 % | Pénurie de crédits vs surplus métal/cristal pour l'IA Goa'uld en fin de partie (60k métal/50k cristal vs 1,4k crédits dans les logs). |
| **ANO-26** | Faible | 75 % | 3 sessions dans les logs sans `Teardown resource factories` (arrêt brutal ou crash silencieux) et 10 portraits PNG 1168×1458 lourds (2–3,4 Mo). |

---

## 7. Propositions d'amélioration techniques, visuelles et ludiques

### 7.1 Techniques & Stabilité
1. **Réparer immédiatement les schémas invalides** : Convertir `sgr_npc_asuran_base_code_command.npc_reward` en `"type": "spawn_units"` (sur le modèle exact de `send_pirate_raid.npc_reward`), remplacer `min_unit_level` par des `prerequisites` de recherche sur les deux croiseurs Wraith, créer `sgr_npc_tollan.player_color_group` ainsi que les 5 `.player_portrait`/`.player_icon` NPC manquants, ajouter un bloc `auctions` (et 2 récompenses lv1/lv3) à `sgr_npc_ori_crusade`, et copier les deux logos PNG à la racine du sous-mod.
2. **Débloquer l'IA Ares 2.20** :
   - Ajouter dans `ai.priority_scheduler_overrides` (en particulier pour **Ori**, **Anciens**, **Asurans** et **Goa'uld**) une règle prioritaire construisant les laboratoires militaires nécessaires dès que `used_fleet_supply / max_fleet_supply > 0.80` afin d'empêcher tout blocage sur `insufficient_military_research_points`.
   - Réduire la dépendance aux exotiques du tout premier capital colonisateur ou relever la priorité d'`exotic_throughput` en début de partie pour les Anciens.
   - Ouvrir `strategy_pool` dans `player_ai.uniforms` à 2 ou 3 variantes pondérées (ex. `sgr87_coordination` 50 %, `ares_strategy_trident` 25 %, `ares_strategy_dominate` 25 %) pour restaurer la diversité des comportements IA.
   - Compléter `sgr_goauld_baal.player` (`diplomatic_tag: "opportunist"`, `ai.force_design`) et `sgr_goauld.player` (`diplomatic_tag: "imperialist"`).
3. **Industrialiser un script de CI/validation locale** : Reprendre nos scripts d'audit (`scripts/`) en vérification automatique avant chaque version (`8.9.x`) pour garantir 0 régression de schéma, 0 orphelin involontaire et 0 texte désynchronisé.
4. **Nettoyer le cycle de vie des fichiers** : Supprimer les 32 entités et 6 meshes morts (ou activer le croiseur `goauld_cruiser_horkesh` chez Ba'al !), et unifier les préfixes historiques (`sgr85_`, `sgr86_`, `sgr87_`, `sgr89_`) sur les nouvelles créations.

### 7.2 Visuel, Audio & Expérience Utilisateur
1. **Optimiser les 4 copies du BC-304** : Au lieu de 4 fichiers `.mesh` quasi identiques de 8,55 Mo (34,25 Mo) à 60 000 triangles, réduire la géométrie à ~25–30k triangles (indiscernable à distance RTS) et mutualiser autant que possible le mesh avec des matériaux ou `skin_stages` distincts.
2. **Normaliser les `.sound`** : Renseigner le `sound_group` approprié (`weapon_muzzle_*`, `ability`, `ui`, `dialogue`, `music`, `explosion`) sur les 201 fichiers `.sound` qui en sont dépourvus.
3. **Harmoniser la présentation dans le lobby** :
   - Brancher `Asurans0..3.player_portrait` dans `player_race.uniforms` et `faction_picker_pages.manifest`, et ajouter une entrée `sgr_goauld_baal` cohérente dans `unit_sections`.
   - Unifier le ton des `PlayerFactionDescription.*` (1 phrase d'ambiance + 1 ligne synthétique de style de jeu exacte et à jour) sur les 8 factions, supprimer `"Advent cathedrals"` et corriger le décompte des factions mineures dans `.mod_meta_data`.
   - Remplacer les clés `vasari_max_supply_*` des Wraith par des intitulés/icônes Stargate (*Terrains de chasse / Capacité de la Ruche*).
4. **Identité sonore des 4 factions muettes** : Créer (ou distinguer par filtrage/effets) des banques de voix/signaux UI pour Tau'ri (radio SGC / bips radar), Ori (chœurs/cloches), Asurans (synthèse froide) et Anciens (tonalités cristallines) afin de combler le fossé immersif face aux Asgard et Wraith.

### 7.3 Gameplay & Équilibrage
1. **Re-calibrer les 3 axes majeurs de combat** :
   - **Titans** : Ramener la vitesse de `tauri_titan_hephestus`, `tauri_bc305_titan` et `asgard_titan_thor` dans une fourchette réaliste (**600–750** ; 750 pour l'agilité Asgard/BC-305, 575 pour le mastodonte Hephestus). Différencier nettement les deux Titans Tau'ri (ex. `BC-305 George Hammond` = croiseur de commandement rapide anti-flotte/frappe Horizon ; `Hephestus` = forteresse lente de siège/soutien, ou passer le BC-305 en supercapital limité à 1).
   - **Bases stellaires** : Remonter la puissance de feu de `tauri_starbase_hades` (de 104 vers ~550–700 DPS), `asurans_starbase_gaia` (de 184 vers ~650–800 DPS) et `ori_starbase` (de 316 vers ~650–750 DPS) tout en tempérant légèrement `asgard_starbase` (1 435 → ~1 100 DPS).
   - **Chasseurs/Bombardiers** : Abaisser le DPS unitaire des `tauri_f302` (`19,3 → ~10–11`) et `tauri_f302_bomber` (`42,3 → ~22–26`), et passer les `ancients_puddlejumper` à une escadrille de 2–3 appareils (ou réduire le temps de reconstruction de 75 s à 35–40 s) pour rendre les porte-avions Anciens compétitifs.
2. **Enrichir Ba'al et l'arbre civil Wraith** :
   - Donner à **Ba'al** le croiseur orphelin `goauld_cruiser_horkesh` déjà présent sur disque + une variante de soutien/sabotage pour lui offrir une vraie différence de flotte face à Anubis.
   - Ajouter 4 à 6 composants planétaires aux **Wraith** (ex. *Cocon de stase*, *Fosse de récolte*, *Relais télépathique de Ruche*, *Nœud organique*) pour étoffer leur gameplay d'empire.
3. **Revoir le compte à rebours Goa'uld (5 s → 900–1 200 s)** et le **ratio crédits/ressources Goa'uld** en fin de partie (convertisseur de Naquadah ou hausse des taxes/commerce).
4. **Rationaliser le roster Tau'ri** : Fusionner ou distinguer clairement `tauri_bc304` vs `tauri_bc304_daedalus` (statut Héros unique bien lisible) et `tauri_carrier` vs `tauri_cruiser_hera` (donner à l'*Hera* un rôle de croiseur d'escorte/bouclier distinct au lieu des capacités de porte-avions sans hangars).

---

## 8. Idées de nouvelles fonctionnalités

1. **Système de Porte des Étoiles tactique inter-planétaire étendu** : Étendre la mécanique de Porte des Étoiles orbitale/planétaire (déjà présente chez Anciens/Ori/Tau'ri) avec des **iris / boucliers de porte** contre les raids éclair ou la corruption culturelle, et une synergie avec l'artefact *Marteau de Thor* (interdiction d'accès aux Goa'uld/Wraith dans un puits).
2. **Crise galactique de fin de partie configurable (« Croisade Ori » ou « Invasion Réplicatrice »)** : Exploiter `sgr_npc_ori_crusade` et les entités `sgr87_signal_*` déjà esquissées pour déclencher une véritable crise mid/late-game (ouverture d'une Super-Porte neutre avec vagues progressives, désactivable si un joueur joue déjà Ori).
3. **Bifurcation doctrinale Asurans vs Réplicateurs de la Voie Lactée** : À l'image de `sgr_goauld` / `sgr_goauld_baal`, scinder ou proposer un choix exclusif en jeu entre *Directive Oberoth* (flotte Asuran pure, Auroras/E2PZ/drones) et *Essaim de Cinquième* (blocs Réplicateurs, assimilation de coques ennemies, nuées d'Araignées).
4. **Sous-faction « Alliance des Quatre Races » / Diplomaties canoniques** : Ajouter un fichier `uniforms/diplomatic_tag.uniforms` dédié à Stargate (affinités naturelles Tau'ri–Asgard–Anciens, hostilité absolue Ori–Anciens et Wraith–Anciens, rivalité Goa'uld–Goa'uld) pour dynamiser la diplomatie IA.
5. **Scénarios narratifs Stargate dédiés** : En complément des 3 cartes géométriques `sgr87_routes_2/4/6`, créer 1 à 2 cartes canoniques emblématiques (*Galaxie de Pégase* : Atlantis, Asuras, Ruches Wraith, Voyageurs ; *Voie Lactée* : Terre, Dakara, Orilla, Tollana, Super-Porte Ori).
6. **Activation du croiseur Hor'kesh d'Osiris & réforme de la Curie Tollan** : Intégrer `goauld_cruiser_horkesh` chez Ba'al, et doter la Curie Tollan d'un canon à ions orbital fixe ultra-dissuasif au lieu d'un croiseur Asgard.

---

## 9. Feuille de route priorisée

| Priorité | Lot / Action | Importance | Coût dev | Bénéfice attendu | Anomalies traitées |
| :---: | :--- | :---: | :---: | :---: | :--- |
| **P0** | **Correctifs techniques immédiats** : Réparer `sgr_npc_asuran_base_code_command.npc_reward` (`spawn_units`), ajouter `sgr_npc_tollan.player_color_group`, enchères `sgr_npc_ori_crusade`, supprimer `min_unit_level` et `bypass_shields_chance` racine, copier logos PNG, corriger `diplomatic_tag` + `force_design` Goa'uld/Ba'al. | Critique | **Faible** (0,5–1 j) | **Très élevé** — Élimine tous les bugs de schéma et warnings NPC/lobby. | ANO-01, 02, 03, 05, 06, 07, 08, 12 |
| **P0** | **Déblocage de l'IA Ares 2.20** : Règle de déblocage labos militaires sur saturation de supply (Ori/Asurans/Goa'uld), assouplissement du premier capital Ancien (exotiques/épargne), diversification `strategy_pool`. | Critique | **Moyen** (2–3 j) | **Critique** — Supprime les blocages IA de 30–60 min et transforme les parties solo. | ANO-13, 25 |
| **P1** | **Passe d'équilibrage combat v9.0** : Vitesses Titans (1250 → 600–750), recalibrage EHP/DPS Titans & différenciation Hephestus/BC-305, remise à niveau Bases stellaires (Hadès/Gaïa/Ori), nerf F-302 & up Puddle Jumpers, compte à rebours Goa'uld (5 s → 1200 s), nerf Scourge/Destroyer Wraith et Tantillus. | Haute | **Moyen** (2–4 j) | **Très élevé** — Rend les 8 factions réellement compétitives entre elles. | ANO-14, 15, 16, 17, 18, 19 |
| **P1** | **Polish UI, Audio & Lore** : Corriger `"Advent cathedrals"` et compteurs lobby/métadonnées, remplacer `vasari_max_supply_*`, brancher `Asurans0..3.player_portrait` et `sgr_goauld_baal` dans `faction_picker`, créer 5 portraits/icônes NPC propres, renseigner `sound_group` sur les 201 `.sound`. | Haute | **Faible** (1–2 j) | **Élevé** — Gain immédiat de finition perçue par le joueur. | ANO-04, 10, 20, 21, 22 |
| **P2** | **Enrichissement asymétrique & nettoyage** : Activer `goauld_cruiser_horkesh` pour Ba'al, supprimer les autres fichiers orphelins, ajouter 4–6 items planétaires Wraith, rationaliser `tauri_cruiser_hera` / `tauri_bc304`, optimiser les 4 meshes BC-304 (60k → 30k tris). | Moyenne | **Moyen** (3–5 j) | **Élevé** — Meilleure rejouabilité, identité accrue et meilleures performances tardives. | ANO-09, 11, 24 |
| **P3** | **Évolutions majeures** : Banques audio/voix pour Tau'ri/Ori/Anciens/Asurans, `diplomatic_tag.uniforms` Stargate, crise galactique Ori/Réplicateurs, cartes canoniques Pégase/Voie Lactée. | Stratégique | **Élevé** (1–3 sem.) | **Très élevé** — Fait passer le mod au niveau d'une conversion totale de référence. | — |

---

## 10. Limites de l'analyse et éléments nécessitant une vérification en jeu

1. **Comportement moteur non documenté** : Sans exécuter le jeu, certains comportements internes de Sins II 2.20.0 (ex. tolérance exacte au chargement de textures brutes dans `npc.visuals[0].portrait/icon`, impact réel de `min_unit_level`, déclenchement exact en jeu de la récompense `sgr_npc_asuran_base_code_command`) doivent être validés par un test ciblé en jeu.
2. **Dégâts effectifs en bataille et capacités actives** : Nos métriques de combat comparent les DPS/EHP de base de niveau 1 (et la pénétration/contournement), mais n'exécutent pas les simulations temps réel des **capacités actives, auras, buffs nanites, téléportations d'ogives Mark IX, drones à tête chercheuse, champs de stase et synergies d'objets de niveau 10**. Un test en mode bac à sable (duels 1v1 de Titans, assauts de Bases stellaires, batailles de 1 500 supply) reste indispensable pour ajuster finement les valeurs après rééquilibrage.
3. **Rendu 3D, échelles visuelles et FPS en bataille massive** : L'audit binaire vérifie l'intégrité des meshes, matériaux, mipmaps et `mesh_point`, mais ne permet pas d'observer les échelles relatives entre vaisseaux, l'éclairage PBR/émissif, le clipping de tourelles, ni le framerate réel lors d'engagements impliquant plusieurs BC-304/Auroras et des centaines de projectiles.
4. **Cause des 3 logs sans fermeture propre** : Les fichiers `sins2_log_30096.txt`, `sins2_log_16780.txt` et `sins2_log_2216.txt` s'arrêtent en pleine partie sans `Teardown resource factories` ni trace d'exception : seul l'utilisateur sait s'il s'agissait d'arrêts volontaires (Alt+F4) ou de plantages silencieux.
5. **Équilibrage multi-cartes des Wraith et de l'IA** : L'impact exact de la courbe de supply planétaire Wraith sur les cartes 2 joueurs (`sgr87_routes_2`) et l'efficacité des correctifs IA doivent être vérifiés par 2 à 3 simulations accélérées en mode observateur (IA vs IA sur 90 minutes).
