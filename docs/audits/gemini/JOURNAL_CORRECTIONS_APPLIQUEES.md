# Journal des Corrections Appliquées — *SGR2_Lore_Overhaul* (post-audit 8.9.39)

**Date** : 18 décembre 2026  
**Mod modifié** : `C:\Users\bapti\AppData\Local\sins2\mods\SGR2_Lore_Overhaul` *(aucun fichier du jeu de base, de SGR2 ou de M.E.M n'a été touché)*  
**Sauvegarde intégrale avant modification** : `C:\Users\bapti\Downloads\SGR2_Audit_Gemini\backup_8.9.39` (2 040 fichiers)  
**Scripts de patch reproductibles** : `C:\Users\bapti\Downloads\SGR2_Audit_Gemini\patch_scripts\`

---

## 1. Lot P0-A — Correctifs techniques & schémas moteur 2.20.0
- **`ANO-01`** : Réécriture de `entities/sgr_npc_asuran_base_code_command.npc_reward` au format natif Sins II 2.20 (`"type": "spawn_units"`, `"special_operation_unit_kind": "sgr_npc_asuran_attack_ships"`, `"spawn_units_ownership_type": "npc_player"`).
- **`ANO-02`** : Remplacement de la clé inexistante `min_unit_level` par des `prerequisites` technologiques valides (`wraith_research_upgrade_hull_points_1` et `_3`) dans `wraith_cruiser_battlecruiser.unit` et `wraith_cruiser_destroyer.unit`.
- **`ANO-03`** : Création de `player_colors/sgr_npc_tollan.player_color_group`, `sgr_npc_free_jaffa.player_color_group` et `sgr_npc_travelers.player_color_group` ; 9/9 NPC ont désormais un `color_group` valide.
- **`ANO-04`** : Création des 5 `.player_portrait` et 5 `.player_icon` dédiés pour `sgr_npc_free_jaffa`, `sgr_npc_nakai`, `sgr_npc_tollan`, `sgr_npc_travelers` et `sgr_npc_ursini`, et branchement dans `npc.visuals[0]`.
- **`ANO-05`** : Copie de `SGR2LogoSmall.png` et `SGR2LogoLarge.png` à la racine du sous-mod et mise à jour de `.mod_meta_data` (« neuf puissances mineures Stargate »).
- **`ANO-07`** : Suppression de la clé racine morte `bypass_shields_chance` sur les 5 armes `asurans_drone*.weapon` (la valeur active dans `firing.torpedo_firing_definition` est conservée).
- **`ANO-08`** : Ajout de `"diplomatic_tag": "imperialist"` sur `sgr_goauld.player` et `"diplomatic_tag": "opportunist"` + `ai.force_design` dédié sur `sgr_goauld_baal.player`.
- **`ANO-12`** : Ajout d'un bloc `auctions` complet + 2 nouvelles récompenses de réputation (lv1 `sgr_npc_ori_crusade_tithe_grant`, lv3 `sgr_npc_ori_crusade_sanctified_escort`, manifestées et traduites EN/FR) dans `sgr_npc_ori_crusade.player`.

## 2. Lot P0-B — Déblocage de l'IA Ares 2.20
- **`ANO-13`** (`uniforms/player_ai.uniforms`) :
  - Diversification de `strategy_pool` : `sgr87_coordination` (50 %), `ares_strategy_trident` (25 %), `ares_strategy_dominate` (25 %).
  - Promotion des priorités globales : `supply_research` (`p=2`, seuil `0.58`), `research_track_demand` (`p=3`, `min_tier=2`, `300s`), `required_planet_tracks` (`p=3`), `planet_surveys_exotic` (`p=3`), `military_research_idle` (`p=2`).
- **`ANO-13` & `ANO-25`** (`entities/sgr_*.player`) :
  - Ajout d'un plancher `military_labs_floor` (`p=3`, max 2/monde, max 10) + promotion `supply_research`/`research_track_demand`/`required_planet_tracks` sur les 8 factions jouables (suppression du deadlock Ori de 60 min).
  - Promotion d'`exotic_throughput` (`p=3`) pour Ori/Asurans, de `planet_surveys_exotic` (`p=2`) et `fleet_mix` (`p=2`) pour les Anciens, et de `commerce_track_starved` (`p=2`, seuil `24 cr/s`) + `trade_port_capacity` (`p=3`) pour Goa'uld et Ba'al.
  - Lissage du coût en exotiques des premiers capitaux colonisateurs (`ancients_capital_colony`, `asurans_capital_colony`, `ori_prior_ship`) de 3 à 2 exotiques.

## 3. Lot P1-A — Passe d'équilibrage combat
- **Vitesses Titans (`ANO-15`)** : `tauri_titan_hephestus` `1250 -> 575`, `tauri_bc305_titan` `1250 -> 725`, `asgard_titan_thor` `1250 -> 750`.
- **Titans & différenciation Tau'ri (`ANO-14`, `ANO-16`)** :
  - `tauri_titan_hephestus` : forteresse Aegis (`56 550 EHP`, `413 DPS`, vitesse `575`).
  - `tauri_bc305_titan` : Titan d'assaut rapide/artillerie (`39 058 EHP`, `465 DPS` @ `988 pén.`, vitesse `725`, armes dédiées `tauri_bc305_asgard_plasma_beam` et `tauri_bc305_missile_mark9`).
  - `wraith_titan_superhive` : EHP `19 100 -> 29 605`, regen coque `16,6 -> 22,1/s`, DPS `1 120 -> 986`.
  - `ancients_titan_atlantis` : bouclier `0,8×` (`62 640 EHP`), drones `107 -> 130` (`425 DPS` @ 70 % bypass).
  - `asurans_titan_epheus` : rayon dédié (`324 -> 480 DPS`).
  - `ori_adria_titan` : rayon Adria `540 -> 880` (`343 -> 448 DPS`).
  - `asgard_titan_thor` : boucliers `1,2×` (`30 540 EHP`), ion/rayon ajustés.
  - `goauld_titan_anubis` & `goauld_titan_baal` : EHP `1,25×`, plasma lourd/moyen `0,85×`.
- **Bases stellaires (`ANO-17`)** : Écart de DPS ramené de **13,8×** à **2,1×** via armes dédiées (zéro effet de bord sur les vaisseaux) : `tauri_starbase_hades` `104 -> 580 DPS`, `asurans_starbase_gaia` `184 -> 651 DPS`, `ori_starbase` `316 -> 692 DPS`, `asgard_starbase` `1 435 -> 1 218 DPS`.
- **Chasseurs (`ANO-18`)** : `tauri_f302` `77,1 -> 41,1 sqDPS`, `tauri_f302_bomber` `169,1 -> 96,4 sqDPS`, `ancients_puddlejumper` & `ancients_shuttle` `squadron_size 1 -> 2` et `build_time 75s -> 40s` (`18 -> 36 sqDPS`).
- **Victoire Goa'uld/Ba'al (`ANO-19`)** : `victory_countdown_in_seconds` porté de `5` à `1 200` secondes.
- **Outliers** : `wraith_frigate_scourge` armes `0,72×`, `wraith_cruiser_destroyer` armes `0,75×`, `asurans_cruiser_tantillus` EHP `0,72×`, `ancients_corvette_covert_puddlejumper` EHP `1,65×`.

## 4. Lot P1-B — Polish UI, Audio & Lore
- **`ANO-10`** : Portrait `sgr_asurans` dans `faction_picker_pages.manifest` pointé vers `sgr_portrait_oberoth_large` ; suppression des 4 portraits placeholders obsolètes `Asurans0..3.player_portrait`.
- **`ANO-20`** : Suppression de `"Advent cathedrals"`, mise à jour des compteurs techs/objets, harmonisation rédactionnelle des 8 descriptions de factions (EN/FR) et correction des 5 `"Oris"` → `"Ori"` en FR.
- **`ANO-21`** : Surcharge de `wraith_research_max_supply_0..4.research_subject` avec noms, descriptions EN/FR et icônes Wraith dédiés (zéro reliquat `vasari_max_supply_*`).
- **`ANO-22`** : Ajout de `sound_group` valides Sins II sur les 7 `.sound` de combat qui n'en avaient pas (les sons de dialogue/UI restent sans `sound_group`, conformément au jeu de base).

## 5. Lot P2 — Enrichissement Ba'al, Wraith & Nettoyage
- **Domaine de Ba'al** : Activation exclusive du croiseur `goauld_cruiser_horkesh` et de sa recherche `goauld_research_v7_osiris_horkesh` (palier 1, coordonnée libre `[3, 1]` dans `military_development`).
- **Wraith** : Ajout de 4 composants planétaires thématiques (`wraith_item_planet_culling_pit`, `wraith_item_planet_stasis_chambers` [+80 Supply], `wraith_item_planet_hive_relay`, `wraith_item_planet_biomass_conduit`), portant le total de 4 à 8 et câblés dans l'IA Wraith.
- **Nettoyage (`ANO-09`)** : Suppression de 9 armes mortes orphelines et de leurs entrées dans `weapon.entity_manifest`.

## 6. Validation automatisée post-corrections
- **JSON valides** : 2 541 / 2 541 (0 erreur, 0 BOM)
- **Manifests** : 0 erreur (0 manquant, 0 doublon, 0 non enregistré)
- **Moteur / Assets** : 0 effet d'arme non lié, 0 `mesh_point` manquant, 0 texture/portrait/icône/`color_group` manquant, 0 chevauchement d'arbre de recherche, 0 unité/objet/capacité inaccessible, **0 erreur IA**
- **Localisation** : parité parfaite 16 467 / 16 467 EN/FR, **0 terme Vanilla (`Advent`/`Vasari`) résiduel**, **0 `"Oris"`**

## 7. Éléments restants hors périmètre JSON (à faire en outils externes ou en jeu)
- **P2 (Blender)** : Décimation des 4 copies du mesh BC-304 (`60k -> 25–30k` tris) et du Prométhée (`50k -> 25–30k` tris).
- **P3 (Audio/Contenu majeur)** : Enregistrement/montage de banques de voix custom pour Tau'ri, Ori, Anciens et Asurans ; création de cartes canoniques Pégase/Voie Lactée ; `uniforms/diplomatic_tag.uniforms` Stargate dédié.
- **Validation en jeu** : Lancer une partie rapide IA vs IA (ou test bac à sable) pour confirmer la disparition des `AI STALL` Ori/Anciens et vérifier le ressenti de la nouvelle courbe d'équilibrage.


---

## Lot 5 — Dissociation des recherches hybrides & Fiches de description tactiques (8 factions)

### 1. Dissociation déblocage vs amélioration (`apply_split_research.mjs`)
- **11 recherches hybrides** mêlant déblocage d'unités/structures et bonus globaux (`empire_modifiers`/`weapon_modifiers`/`unit_modifiers`) ont été scindées en **nœud de déblocage pur** + **nœud d'amélioration distinct** (avec le déblocage en prérequis, coordonnées libres validées sans chevauchement, manifeste `research_subject.entity_manifest`, joueurs et textes EN/FR mis à jour) :
  1. **Anciens** : `ancients_research_citadel_defense` → `ancients_research_upgrade_citadel_defense` (`[7,1]`)
  2. **Anciens** : `ancients_research_unlock_destiny` → `ancients_research_upgrade_destiny_ftl` (`[6,3]`)
  3. **Anciens** : `ancients_research_unlock_ship_orion` → `ancients_research_upgrade_orion_hangars` (`[8,2]`)
  4. **Asgard** : `asgard_research_vanir_raid_doctrine` → `asgard_research_upgrade_vanir_raid_doctrine` (`[6,2]`)
  5. **Asurans** : `asurans_research_gate_satellite` → `asurans_research_upgrade_gate_satellite_beams` (`[6,2]`)
  6. **Ori** : `ori_research_fighters_ori` → `ori_research_upgrade_fighters_ori` (`[2,3]`)
  7. **Ori** : `ori_research_unlock_supergate` → `ori_research_upgrade_supergate_transit` (`[9,2]`)
  8. **Tau'ri** : `tauri_research_era1_trinium_railguns` → `tauri_research_upgrade_era1_trinium_railguns` (`[2,3]`)
  9. **Tau'ri** : `tauri_research_era2_bc304_program` → `tauri_research_upgrade_era2_asgard_hyperdrive` (`[4,1]`)
  10. **Wraith** : `wraith_research_intergalactic_hunt` → `wraith_research_upgrade_intergalactic_hunt` (`[8,1]`)
  11. **Wraith** : `wraith_research_kamikaze_swarms` → `wraith_research_upgrade_kamikaze_swarms` (`[7,6]`)
- Les 8 recherches à mutation MEM d'origine SGR2 (7 Anciens + `asgard_research_unlock_weapon_beam`) ont été volontairement conservées intactes afin de préserver les mutations d'armes MEM.

### 2. Fiches de description tactiques bilingues FR + EN (`apply_unit_descriptions.mjs`)
- **272 descriptions d'unités, structures, bases stellaires et escadrilles** appliquées au format uniforme **`Rôle · Force tactique concrète. Limite ou conseil d'emploi.`** dans `fr.localized_text` et `en.localized_text` :
  - **Tau'ri** : les 51 fiches de Codex (`descriptions_tauri.tsv`) intégrées + 3 compléments (`tauri_bc304` de série, constructeur, cargo Midas).
  - **7 autres factions** : 218 fiches rédigées à la main d'après les statistiques réelles post-correctifs (Anciens, Asgard, Goa'uld, Ba'al, Wraith, Asurans, Ori).
- **8 `.unit_skin` SGR2 à description vide (`""`) corrigés** : `ancients_puddlejumper`, `ancients_shuttle`, `ancients_starbase`, `ancients_orbital_spacegate`, `asgard_starbase`, `goauld_interceptor_deathglider`, `wraith_starbase`, `wraith_strikecraft_dart`.
- Archive complète exportée pour relecture : `C:\Users\bapti\Downloads\SGR2_Audit_Gemini\descriptions_all_8_factions.tsv`.

### 3. Validation automatisée post-lot 5
- Erreurs JSON (hors 3 `.scenario` ZIP) : **0**
- Erreurs de manifestes MAIN : **0**
- Chevauchements réels `(domain, field, coord)` dans les arbres de recherche : **0**
- Erreurs `researchTreeIssues` / unités ou objets inaccessibles / IA : **0**
- Parité EN/FR (`inEnNotFrCount`, chaînes vides, termes vanilla, `Oris`, `Wraiths`, `ZPM` FR) : **0 anomalie**


---

## Lot 6 — Passe complète d'équilibrage alignée sur les 4 races de base SGR2 (`apply_balance_pass_vs_sgr2.mjs`)

### Diagnostic de référence (4 races de base SGR2 : Anciens, Asgard, Goa'uld, Wraith)
L'analyse comparative avant correctif a mis en évidence **4 grands déséquilibres structurels** entre les 4 races d'origine SGR2 et les 3 factions ajoutées (Tau'ri, Asurans, Ori) + quelques unités ajoutées dans les races de base :
1. **Multiplicateurs cumulés d'arbres de recherche 2,5x à 3,5x trop élevés en fin de partie** sur Tau'ri, Asurans et Ori :
   - Référentiel 4 races SGR2 : dégâts navires `+25 %` à `+55 %`, cadence `0 %` à `-25 %` (multiplicateur DPS final `1,3x`–`1,9x`) ; EHP `+28 %` à `+60 %` → **puissance cumulée ~1,7x à 2,9x**.
   - Avant correctif : Tau'ri (`+146 %` / `-30 %`, `+117 %` bouclier → **~5,0x**), Asurans (`+98 %` / `-39 %`, `+94 %` bouclier → **~4,9x**), Ori (`+87 %` / `-41 %`, `+119 %` bouclier → **~6,0x**).
2. **Bombardiers Tau'ri et Ori à 2,8x–3,0x le DPS des escadrilles SGR2** (`96,4` et `102,4` sqDPS vs `32–36` sqDPS sur Anciens/Goa'uld/Wraith) et Araignées Asurans à `12 s` de reconstruction (vs `30–40 s`).
3. **Pénétration d'armure excessive (`1 100–1 500`)** sur les faisceaux Ori, Asurans et Tau'ri (annulant totalement l'armure face aux `450–920` des 4 races SGR2).
4. **Écarts de coût/EHP/supply** : capitaux/titans Tau'ri trop peu chers et trop endurants (`Héraclès` `35 420` EHP, `Héphaïstos` `66 222` EHP > Atlantis), bases stellaires Ori/Asurans à `11 800` pour `30 000` EHP, vaisseaux-blocs Réplicateurs Asurans 3x trop faibles en DPS (`0,27x–0,34x`), `ancients_destiny` (`648` DPS pour `19 k`), `wraith_capital_hiveship_kamikaze` (`664` TotDPS), et plafond de ravitaillement Anciens/Asgard trop bas (`1 800`/`1 750`).

### Correctifs appliqués (81 recherches, 13 armes, 27 unités, 3 courbes de supply, 2 textes FR/EN)
- **Arbres de recherche (81 fichiers)** : recalibrage progressif des bonus navire-à-navire (hors bombardement planétaire) de Tau'ri, Asurans et Ori dans le couloir exact SGR2 :
  - Tau'ri : DMG `+35..+51 %`, CD `-10..-12 %`, Coque/Blindage/Bouclier `+35/+35(+35)/+58 %`.
  - Asurans : DMG `+37..+49 %`, CD `-12..-16 %`, Coque/Blindage/Bouclier `+30/+30(+30)/+50 %`.
  - Ori : DMG `+32..+47 %`, CD `-13..-18 %`, Coque/Blindage/Bouclier `+38/+30(+35)/+60 %`.
- **Escadrilles** : `tauri_f302_bomber` (`96,4 → 54,3` sqDPS), `ori_bomber` (`6 → 4` appareils, `102,4 → 56,5` sqDPS, `1 410 → 760` sqEHP + fiche FR/EN mise à jour), `asurans_replicator_spider` (`12 s → 22 s` de reconstruction).
- **Pénétration d'armure plafonnée au référentiel SGR2 (`780–950`)** : faisceaux Tau'ri (`1 200 → 780/820`), Ori (`1 350/1 500 → 880/950`), Asurans (`1 100/1 260 → 820/900`), Destinée (`980 → 820`).
- **Ravitaillement max** : Anciens `1 800 → 2 000`, Asgard `1 750 → 1 950`, Asurans base `2 000 → 1 950` (`2 250` avec techs), Goa'uld `2 350`, Tau'ri `2 150`, Ori `1 850`.
- **Unités calibrées** :
  - **Tau'ri** : capitaux (`apollo`, `concordia`, `poseidon`, `scorpion`, `excalibur`, `achilles`, `heracles`) et titans (`bc305`, `hephestus`) recalés sur la médiane SGR2 (`DPS/Sup 1,06x`, `EHP/Sup 1,05x`, `Cost 67 k` sur Titans).
  - **Ori** : `ori_cruiser_crusader` (`36 → 44` sup, `+25 %` coût), `ori_adria_titan` (`60 k → 71 k`, `974` TotDPS), `ori_starbase` (`11,8 k → 16,5 k`).
  - **Asurans** : renforcement des vaisseaux-blocs trop faibles (`replicator_hatak`, `replicator_beliskner`, `replicator_battleship`, `aurora`/`oberoth`, `titan_epheus` `704 → 787` TotDPS) et recalage des excès (`atropos`, `replicator_cruiser`, `starbase_gaia` `11,8 k → 15,7 k`, `replicator_station` EHP `/2`).
  - **Unités ajoutées aux races de base** : `ancients_destiny` (`540 → 321` canons, coût `19 k → 24,5 k`), `wraith_capital_hiveship_kamikaze` (`408 → 250` canons + `256` Darts = `506` TotDPS), `wraith_cruiser_e2pz_heavy` (`42 → 50` sup), `wraith_frigate_scourge` (`64 → 41` DPS).

### Validation post-lot 6
- `0` erreur de manifeste, `0` erreur JSON (hors 3 `.scenario` ZIP), `0` `missingWeaponMeshPoints`, `0` `unboundWeaponEffects`, `0` chevauchement d'arbre, `0` anomalie IA, `0` écart EN/FR.


---

## Lot 7 — Alignement intégral des 8 factions sur l'équilibrage d'origine de *Stargate Races 2* (`4286987`)

Suite à la demande de réalignement sur le mod SGR2 d'origine (sans l'inflation de statistiques introduite par `SGR2_Lore_Overhaul`) :

### 1. Restauration exacte des 4 races de base SGR2 (`align_all_to_original_sgr2.mjs` + `sync_base4_exact_sgr2.mjs`)
- **73 unités** et **74 armes** + **55 clones d'armes** + **30 armes Asgard consolidées** restaurés aux statistiques exactes de `Stargate Races 2` (`4286987`) : **0 dérive** sur l'ensemble des unités d'origine Anciens, Asgard, Goa'uld et Wraith (ex. Atlantis `30 200` EHP / `144` DPS, Ragnarok `21 000` EHP / `1 112` DPS, Anubis `19 000` EHP / `784` DPS, Super-Ruche `15 000` EHP / `856` DPS).
- **Éléments préservés intactement** : réduction des montages Asgard à `≤ 2` par type (à DPS strictement identique à SGR2), modèles 3D, icônes redressées, fiches de description, héros uniques, recherches dissociées, corrections de bugs et ressources de départ unifiées (`4 500 / 950 / 850`).
- **Courbes de ravitaillement max** restaurées à SGR2 d'origine : Anciens `2 200`, Asgard `2 000`, Goa'uld & Ba'al `2 150` (`2 000 + 150`), Tau'ri `2 050`, Asurans `2 150`, Ori `1 950`.
- **Escadrilles Anciens** (`ancients_puddlejumper`, `ancients_shuttle`) restaurées à `squadron_size = 1` / `75 s` (fiches FR/EN mises à jour en conséquence).

### 2. Alignement des 3 factions ajoutées (Tau'ri, Asurans, Ori), de Ba'al et des 18 unités `NEW_IN_LO`
- **Arbres de recherche** (`81` techs recalées) : toutes les factions convergent désormais dans la plage SGR2 d'origine (**`+24 %` à `+40 %`** dégâts navire, **`0 %` à `-15 %`** CD, **`+20 %` à `+35 %`** coque/armure, **`+30 %` à `+45 %`** bouclier).
- **Unités & armes** (`84` unités + `81` armes ajoutées + `18` unités `NEW_IN_LO`) :
  - **Capitaux** (réf. SGR2 : `11 000` EHP, `217` DPS, `15 356` coût, `440` pen) : Tau'ri `10 930` EHP (`0,97×` DPS/Sup, `0,95×` EHP/Sup), Asurans `10 870` EHP, Ori `14 750` EHP.
  - **Titans** (réf. SGR2 : `20 250` EHP, `784` DPS, `54 500` coût) : Ba'al `19 570` EHP / `692` DPS / `34,4 k`, Tau'ri `24 670` EHP / `559` DPS / `55,1 k`, Asurans `22 300` EHP / `638` DPS / `55,6 k`, Ori `22 940` EHP / `747` DPS / `58,2 k`.
  - **Bases stellaires** (réf. SGR2 : `21 250` EHP, `9,6 k–16,5 k` coût) : Tau'ri `21 000` EHP / `13,0 k`, Asurans `23 940` EHP / `12,3 k`, Ori `25 830` EHP / `12,9 k`.
  - **Escadrilles** : F-302 `35,4` sqDPS, Bombardier Tau'ri `42,0` sqDPS, Bombardier Ori `43,5` sqDPS / `640` sqEHP (vs Planeur `35,0`, Dart `32,0`).

### 3. Validation post-lot 7
- **0 dérive** sur les unités de base SGR2, **0 erreur JSON/manifeste**, **0 `missingWeaponMeshPoints`**, **0 `unboundWeaponEffects`**, **0 chevauchement d'arbre**, **0 anomalie IA**, **100 % parité EN/FR**.


---

## Lot 8 — Extension complète de la peau asurane (style pilote 8.9.22) aux 9 vaisseaux restants

Extension de la palette 8.9.22 (coque gris acier sombre `[0.055, 0.055, 0.06]`, hublots et lueurs rouges, `metallic_factor: 0.9`, `emissive_factor: 1.6`, `emissive_hue_strength: 0`) via Blender 4.2 + `habillage.py` + `meshbuilder` + `texconv` (`BC5_SNORM` + `BC7_UNORM` mipmappés) :

| Unité asurane | Modèle Ancien source | Nouveau modèle asuran | Triangles | Repères exacts |
| :--- | :--- | :--- | :---: | :---: |
| `asurans_frigate_scout` | `ancients_frigate_scout` | `sgr_asu_frigate_scout` | 3 616 | 9 |
| `asurans_frigate_colony` | `ancients_frigate_colony` | `sgr_asu_frigate_colony` | 9 536 | 14 |
| `asurans_frigate_destroyer` | `ancients_frigate_destroyer` | `sgr_asu_frigate_destroyer` | 7 978 | 11 |
| `asurans_cruiser_mirus` | `ancients_cruiser_mirus` | `sgr_asu_cruiser_mirus` | 8 820 | 15 |
| `asurans_cruiser_tantillus` | `ancients_cruiser_tantillus` | `sgr_asu_cruiser_tantillus` | 8 832 | 9 |
| `asurans_battlecruiser` | `ancients_battlecruiser` | `sgr_asu_battlecruiser` | 79 392 | 51 |
| `asurans_adamas` | `ancients_adamas` | `sgr_asu_adamas` | 34 304 | 65 |
| `asurans_capital_colony` | `ancientsdestiny` | `sgr_asu_capital_colony` | 61 236 | 42 |
| `asurans_capital_battleship` | `ancients_invictus_juggernaut` | `sgr_asu_capital_battleship` | 59 236 | 62 |

- **Total généré et installé** : `9` `.mesh`, `9` `.mesh_material`, `36` textures `.dds`, `9` `.unit_skin` mis à jour (`63` fichiers au total). Les modèles des Anciens d'origine ne sont pas modifiés.
- **Validation** : `0` erreur de manifeste, `0` `missingMeshMaterialsOrTextures`, `0` `missingWeaponMeshPoints`, `0` `unboundWeaponEffects`.
- **Planche avant/après** : `C:\Users\bapti\Downloads\SGR2_Audit_Gemini\Planche_peau_asurans_9.png`.
