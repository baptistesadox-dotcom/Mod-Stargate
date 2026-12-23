# Comparatif complet : *Stargate – Empire at War: Pegasus Chronicles* vs notre mod *SGR2 Lore Overhaul*

**Date :** 21 décembre 2026  
**Source EAW analysée :** `D:\SteamLibrary\steamapps\workshop\content\32470\1145741406\Data` *(déjà décompressé en fichiers libres — aucune extraction `.MEG` nécessaire)*  
**Base actuelle analysée :** `mod/SGR2_Lore_Overhaul` (L1, v8.9.39) + `Stargate Races 2` (L2, `4286987`)  
**Statut :** Audit comparatif en lecture seule — **aucun fichier du mod n'a été modifié**.

---

## 1. Synthèse exécutive — Où EAW apporte le plus gros gain

*Stargate – Empire at War: Pegasus Chronicles* (SGMG) contient **2 110 modèles `.ALO`** (`7,85 Go`), **1 767 textures `.dds`/`.tga`** (`3,20 Go`), **77 pistes musicales `.mp3`** (`227 Mo`), **2 195 fichiers de voix `.wav`** (**1 141 répliques anglaises/universelles** sur **96 locuteurs**, plus 1 054 doublons allemands `_GER`), et **252 bruitages `.wav`** (armes, moteurs, Portes/Superporte, boucliers, explosions, interface).

Notre mod possède déjà **28 modèles 3D importés d'EAW** (`10` Tau'ri `sgr_tauri_*_eaw`, `9` Réplicateurs `sgr_replicator_*`, `6` Aschen `sgr_aschen_*`, `3` Travelers `sgr_traveler_*`), de solides modèles PBR 2K/4K en L2 pour les 4 races d'origine (Anciens, Asgard, Goa'uld, Wraith) et des vaisseaux majeurs Tau'ri déjà rehaussés (`BC-304` `8,75 Mo`, `Prométhée` `9,92 Mo`, `BC-305` `8,81 Mo`).

En revanche, l'analyse en direct des fichiers du mod révèle **quatre manques massifs que Stargate EAW peut combler presque à 100 %** :

| Priorité | Domaine | État actuel dans notre mod (L1 + L2) | Apport immédiat de Stargate EAW | Effort technique |
|---:|---|---|---|---|
| **1** | **Musiques** (*Tau'ri, Ori, Asurans*) | **Tau'ri : 0 piste SG** (`24` vanilla TEC) ; **Ori : 0 piste SG** (`25` vanilla Advent) ; **Asurans : 0 piste propre** (copie Anciens) | **77 `.mp3`** dont **15+ thèmes Tau'ri/SG-1**, **9 thèmes Ori/Superporte**, **1 thème Réplicateurs** + pistes inédites Anciens/Asgard/Goa'uld/Wraith | **Très faible** (`ffmpeg` `.mp3 → .ogg` + `.sound` + `player_race.uniforms`) |
| **2** | **Voix d'unités & narrateurs** | **Tau'ri : 0/54**, **Ori : 0/34**, **Asurans : 0/44**, **Anciens : 0/45 fonctionnelles** *(15 skins L2 pointent vers des `.sound` absents !)*, **PNJ : 0/16** | **1 141 répliques EN** sur **96 locuteurs** : **330 Tau'ri**, **74 Anciens**, **59 Asurans**, **56 Ori**, **351 Goa'uld/Jaffa**, **189 Wraith**, **55 Asgard**, **27 Tok'ra** | **Faible** (`ffmpeg` `.wav → .ogg` + `.sound` + mapping `unit_skin` / `.player`) |
| **3** | **Bruitages Portes, Armes & Moteurs** | **0 son** de Superporte/Porte/DHD/E2PZ/Boucliers ; **0 son d'arme** Tau'ri & Asurans ; **0 moteur** Stargate (hors 2 skins Asurans) | **252 `.wav`** : **Superporte (4)**, **Porte/DHD (12)**, **109 armes** (7 Railguns, Ori, Asgard, Drones, Réplicateurs, Wraith, Mineures), **28 moteurs**, **41 explosions**, **8 boucliers** | **Faible** (`ffmpeg` `.wav → .ogg` + `.sound` + liaison `.particle_effect` / `unit_skin`) |
| **4** | **Modèle 3D Superporte & upgrades Ori / Tau'ri / Bases** | `ori_supergate.mesh` (`1,49 Mo` procédural) ; `ori_mothership` (`1,64 Mo`) ; `ori_starbase` (`1,60 Mo`) ; `tauri_starbase` (`496 Ko`) ; `tauri_f302` (`107 Ko`) ; `2` constructeurs encore vanilla (`ori_constructor`, `asgard_frigate_constructor`) | **Superporte complète** (`6,05–15,78 Mo` + 7 textures + Kawoosh), **Vaisseau-mère Ori (`69 Mo`)**, **Adria (`27 Mo`)**, **Station/Satellite/Chantier Ori**, **Stations Tau'ri T1–T5 (`3,8–8,8 Mo`)**, **F-302/T-302**, **Porte Pégase/Voie Lactée**, **Extracteurs/Chantiers** | **Moyen à élevé** (Blender ALO → décimation si >15 Mo → glTF → `meshbuilder` + `fixWinding` + repères/hardpoints) |

> [!WARNING]
> **Rappel juridique & publication** (voir [Superporte_Empire_at_War.md](file:///C:/Users/baptiste/Mod-Stargate/docs/conception/Superporte_Empire_at_War.md)) : *Stargate – Empire at War* (SGMG) ne publie pas de licence de réutilisation libre. Tout import d'assets EAW (modèles, sons, textures) reste strictement réservé à un **usage personnel local** tant que l'équipe SGMG n'a pas donné son autorisation explicite.

---

## 2. Zoom spécial : Superporte Ori & Portes des Étoiles

C'est le pack le plus emblématique et le plus complet disponible dans EAW — il couvre à la fois la **3D**, les **textures**, les **VFX**, les **bruitages** et la **musique** :

| Composant | Ce qu'on a actuellement (L1) | Ce qu'apporte Stargate EAW | Intérêt |
|---|---|---|---|
| **Modèle 3D Superporte** | `ori_supergate.mesh` (`1,49 Mo`, généré par script Codex) | `Map_Space_Building_SuperGate.ALO` (`6,05 Mo`, variante spatiale utilisée en escarmouche & mode Vague Ori), `Map_Planet_SuperGate_Only.ALO` (`12,23 Mo`, anneau seul haute définition), `Map_Planet_SuperGate_no_EH.ALO` (`5,19 Mo`, sans horizon), `Map_Planet_SuperGate_UC.ALO` (`6,09 Mo`, en construction), `Planet_GC_Supergate.ALO` (`15,78 Mo`, avec trou noir) | **Très élevé** — remplacement direct de `ori_orbital_supergate` (en conservant les 17 repères de `ori_supergate`) |
| **Textures & Horizon des événements** | Textures procédurales générées | 7 `.dds` dédiées : `Map_Planet_SuperGate_Ring_Diffuse`, `EnergyLines_Diffuse`, `Horizon_Diffuse` (bleu), `Horizon_green_Diffuse`, `Horizon_yellow_Diffuse`, `Horizon_Normal`, `Map_WA_Space_Supergate` | **Très élevé** — véritable anneau Ori + horizon texturé |
| **Effet Kawoosh / particules** | Effets génériques Sins II | `P_Supergate_Kawoosh.ALO`, `P_STARGATE_KAWOOSH.ALO`, `Map_Land_Building_Stargate_Kawosh.ALO` (`1,37 Mo`), `Ori_Particle_SuperGateShip_Glow_Big/Small.ALO` | **Moyen** (référence géométrique/texture pour un `.particle_effect` Sins II) |
| **Portes spatiales classiques** | `tauri_orbital_stargate.mesh` (`645 Ko`), `asurans_gate_satellite_3d.mesh` (`1,08 Mo`) | `Map_Space_Building_PegasusGate.ALO` (`620 Ko`), `Map_Land_Building_Stargate_Ring_Milkyway.ALO` (`1,41 Mo`), `Ring_Pegasus.ALO` (`820 Ko`), `Tollana.ALO` (`850 Ko`), `Asuran_Space_Unit_Gate_Satellite.ALO` (`1,72 Mo`), `Map_Asset_Stargate_Destroyer.ALO` (`5,76 Mo`) + **25 textures** DHD/anneaux/horizon/distorsion | **Élevé** — embellit `tauri_orbital_stargate` et le satellite-porte Asuran |
| **Sons Superporte & Porte** | **Aucun** (`ori_orbital_supergate` joue `planetmodule_psiorbitalfrigatefactory_onselection_0` ; `tauri_orbital_stargate` joue `planetmodule_techorbitalfrigatefactory_onselection`) | **`Supergate_Open.wav`**, **`Supergate_Close.wav`**, **`Supergate_Dial.wav`**, **`Supergate_Horizon.wav`**, **`Stargate_Open/Close/Enter/Horizon_Loop.wav`**, **`Stargate_DHD_Press_1..7.wav`**, **`Stargate_DHD_Dial_Complete.wav`**, **`SGU_Gate_Dial.wav`** | **Immense (gain immédiat)** — transforme instantanément la sélection et l'activation des portes ! |
| **Musiques Superporte** | **Aucune** | **`Battle_Of_The_Supergate.mp3`** (`3,78 Mo`), **`Supergate.mp3`** (`1,59 Mo`) | **Immense** — thèmes officiels pour la playlist Ori |

---

## 3. Comparatif des modèles 3D par faction

> [!NOTE]
> Les tailles `.ALO` incluent souvent le squelette, les animations, plusieurs sous-maillages et des sommets non compressés : un `.ALO` de `25–70 Mo` (comme `Ori_Space_Unit_MotherShip.ALO` ou `Tauri_Space_Unit_Pometheus.ALO`) devra être **nettoyé/décimé dans Blender** (cible `3–10 Mo` en `.mesh`) avant export vers Sins II pour préserver la fluidité en grandes batailles.

### 3.1. Inventaire global des modèles actifs dans notre mod (L1 + L2)

| Faction | Skins live | Meshes L2 (SGR2 PBR) | Meshes L1 (custom / procédural / EAW) | Meshes vanilla `BASE` restants | Déjà importés d'EAW |
|---|---:|---:|---:|---:|---:|
| **Ori** | 34 | 0 | 33 *(procéduraux `245 Ko–5,1 Mo`)* | **1** (`ori_constructor` → `advent_constructor_ship`) | 0 |
| **Tau'ri** | 54 | 0 | 54 *(BC-304/X-303/BC-305 HD + 10 EAW + procéduraux)* | 0 | **10** |
| **Asurans** | 44 | 0 | 44 *(coques Anciennes retexturées + 9 Réplicateurs + structures légères)* | 0 | **9** *(Réplicateurs)* |
| **Anciens** | 45 | 38 | 6 | 0 *(hors dummy victoire)* | 0 |
| **Asgard** | 37 | 32 | 4 | **1** (`asgard_frigate_constructor` → `advent_constructor_ship`) | 0 |
| **Goa'uld / Ba'al** | 36 | 29 | 6 | 0 *(hors astéroïde)* | 0 |
| **Wraith** | 33 | 29 | 3 | 0 *(hors dummy victoire)* | 0 |
| **PNJ / Mineures** | 16 | 0 | 16 *(6 Aschen, 3 Travelers, Ursini, Grace, Nakai, Berserkers)* | 0 | **9** *(6 Aschen + 3 Travelers)* |

### 3.2. Opportunités 3D détaillées par faction

#### A. Ori — **Plus gros potentiel d'amélioration visuelle 3D**
Aujourd'hui, tous les vaisseaux et structures Ori sont des modèles procéduraux générés par script (`245 Ko` à `1,74 Mo`, sauf le Titan `ori_adria_titan` à `5,07 Mo`), et le constructeur utilise encore le vaisseau vanilla Advent.

| Unité SGR2 actuelle | Mesh actuel | Modèle EAW disponible | Gain estimé |
|---|---|---|---|
| `ori_orbital_supergate` | `ori_supergate` (`1,49 Mo` proc.) | `Map_Space_Building_SuperGate.ALO` (`6,05 Mo`) / `Map_Planet_SuperGate_Only.ALO` (`12,23 Mo`) | **Majeur** (modèle emblématique canon) |
| `ori_mothership` | `ori_mothership` (`1,64 Mo` proc.) | `Ori_Space_Unit_MotherShip.ALO` (`69,08 Mo`, à décimer) | **Majeur** (silhouette « anneau-toilette » canon ultra détaillée) |
| `ori_adria_titan` | `ori_adria_titan` (`5,07 Mo`) | `Ori_Space_Hero_Adria_Super_MotherShip.ALO` (`27,32 Mo`, à décimer) | **Élevé** (option canon pour le Titan d'Adria) |
| `ori_starbase` | `ori_starbase` (`1,60 Mo` proc.) | `Ori_Space_Building_Station.ALO` (`5,85 Mo`) | **Élevé** |
| `ori_defense_satellite` | `ori_defense_satellite` (`245 Ko` proc.) | `Ori_Space_Building_Satellite.ALO` (`8,17 Mo`) | **Majeur** (canon satellite Ori fidèle à la série) |
| `ori_orbital_factory_*` | `sgr_ori_orbital_factory_*` (`864 Ko–2,1 Mo` proc.) | `Ori_Land_Building_ShipYard.ALO` (`21,10 Mo`, adaptable en chantier orbital) | **Élevé** |
| `ori_orbital_culture` | `ori_orbital_culture` (`580 Ko` proc.) | `Map_Space_Building_ORI_WM_Sensor.ALO` (`2,54 Mo`) | **Élevé** |
| `ori_cruiser_*` / `ori_corvette_interceptor` / `ori_fighter` / `ori_prior_ship` | `404 Ko–1,15 Mo` proc. | `Ori_Space_Unit_Cruiser.ALO` (`1,49 Mo`), `Corvette.ALO` (`1,25 Mo`), `Fighter.ALO` (`1,21 Mo`), `Doci.ALO` (`700 Ko`) | **Bon à élevé** (chasseurs et croiseurs canon) |
| `ori_constructor` | `advent_constructor_ship` (**vanilla BASE**) | `Ori_Space_Unit_Doci.ALO` ou `Map_Building_Ori_Tower_01/EnergyGenerator` dérivé | **Élevé** (supprime le 1er des 2 derniers meshes vanilla) |

#### B. Tau'ri — **Complément ciblé (base stellaire, chasseurs, structures)**
Nos vaisseaux phares (`tauri_bc304_*` `8,75 Mo`, `tauri_x303_prometheus` `9,92 Mo`, `tauri_bc305_titan` `8,81 Mo`) sont **déjà en haute définition**, et **10 structures/satellites EAW** (`B-302`, `Midway`, `ISS`, `AG-3`, `Railgun`, `Missile`, `Shield`, `ARS`, `Sensor`, `Mine`) sont **déjà importés**. Les vraies pépites restantes dans EAW sont :

| Unité SGR2 actuelle | Mesh actuel | Modèle EAW disponible | Gain estimé |
|---|---|---|---|
| `tauri_starbase_hades` | `tauri_starbase` (**`496 Ko`** proc.) | `Tauri_Space_Building_StationTech1..5.ALO` (**`3,82–8,76 Mo`**, 5 niveaux visuels !) | **Majeur** — remplace une base stellaire très légère par une station Tau'ri évolutive |
| `tauri_f302` | `tauri_f302` (**`107 Ko`**!) | `Tauri_Space_Unit_F-302.ALO` (`445 Ko`) + variantes `T-302`/`T-302C` (`2,4–2,5 Mo`) & `X-301` (`1,5 Mo`) | **Élevé** |
| `tauri_orbital_extractor_*` | `tauri_orbital_extractor` (`244 Ko`) | `Tauri_Space_Building_Mine.ALO` (`12,54 Mo`) | **Élevé** |
| `tauri_orbital_factory_*` | `tauri_orbital_factory_*` (`240–800 Ko`) | `Tauri_Space_Building_Large_Shipyard.ALO` + modules / `Tauri_Land_Building_ShipYard.ALO` (`17,57 Mo`) | **Élevé** |
| `tauri_titan_hephestus` | `tauri_titan_hephestus` (`1,62 Mo`) | `Tauri_Space_Hero_SOL.ALO` (`23,36 Mo` + tourelles séparées) | **Optionnel** (si tu veux un 2e Titan/vaisseau-mère Tau'ri très massif) |
| `tauri_orbital_stargate` | `tauri_orbital_stargate` (`645 Ko`) | `Map_Land_Building_Stargate_Ring_Milkyway.ALO` (`1,41 Mo`) / `Map_Space_Building_PegasusGate.ALO` (`620 Ko`) | **Bon** |
| `tauri_colony` / `tauri_civilian_*` | `147–333 Ko` | `Tauri_Space_Unit_Cargoship.ALO`, `DropShip.ALO` | **Bon** |

#### C. Asurans & Réplicateurs — **Différencier visuellement les Asurans des Anciens**
Actuellement, les gros vaisseaux Asurans (`sgr_asu_aurora`, `sgr_asu_battlecruiser`, `sgr_asu_adamas`, etc.) sont des retexturations de coques Anciennes SGR2 (`3,8–10,2 Mo`), les **9 unités Réplicateurs** viennent déjà d'EAW, mais les **15 structures orbitales Asuranes** restent des meshes procéduraux très légers (`109–831 Ko`).
- **EAW apporte en plus** : une lignée dédiée `Asuran_Space_Unit_*` pour varier les silhouettes (`Cruiser` `7,23 Mo`, `Dreadnought` `4,43 Mo`, `Frigate` `3,20 Mo`, `Destroyer` `1,97 Mo`, `Corvette` `1,84 Mo`, `Heavy_Transporter` `2,12 Mo`, `Heavy_Bomber` `1,86 Mo`, `Gate_Satellite` `1,72 Mo`, `Heavy_Fighter` `820 Ko`, `Battle_Drone` `320 Ko`), ainsi que les héros Réplicateurs **`Replicator_Space_Hero_RepliCarter.ALO` (`12,19 Mo`)** et **`Replicator_Space_Hero_Fifth.ALO` (`5,91 Mo`)**.

#### D. Anciens, Asgard, Goa'uld & Wraith — **Compléments de structures et variantes rares**
Ces 4 factions ont déjà d'excellents modèles 3D PBR dans SGR2 L2 (`28–38` unités par race). EAW n'est pas utile pour remplacer leurs flottes de base, mais apporte des **pièces uniques manquantes** :
- **Asgard** : `Map_Space_Building_AsgardFurnace.ALO` (`3,54 Mo`), `Map_Asset_Othala_RingShipYard.ALO` (`3,29 Mo`), `Asgard_Space_Unit_Carrier.ALO` (`3,74 Mo`), `Vanir_Space_Unit_Frigate.ALO` (`3,28 Mo`), `Tauri_Space_Hero_Odin.ALO` (`7,69 Mo`), et de quoi remplacer `asgard_frigate_constructor` (le **2e et dernier mesh vanilla `BASE`** du mod).
- **Anciens** : Forteresses & stations `Ancient_Space_Building_Fortress_Tech_1..4` (`9,5–32,7 Mo`), `Headquarters` (`19,5 Mo`), `Large_Shipyard` (`23,0 Mo`), `Mine` (`16,8 Mo`), `Map_Asset_Ancient_Janus_Lab.ALO` (`8,86 Mo`), `Attero_Device` (`16,2 Mo`).
- **Goa'uld / Ba'al** : `Goauld_Space_Building_HassaraStation.ALO` (`8,77 Mo`, la station du sommet des Grands Maîtres !), `Large_Shipyard` (`13,0 Mo`), `StationTech1..5` (`4,1–8,7 Mo`), `Mine` (`7,15 Mo`), `Anubis_Super_Hatak` (`9,17 Mo`), `Goauld_Emblems.dds`.
- **Wraith** : `Wraith_Space_Building_Shipyard.ALO` (`30,9 Mo`), `StationTech1..5` (`4,1–14,8 Mo`), `Mine` (`3,04 Mo`), `Wraith_Space_Hero_Todd.ALO` (`9,21 Mo`).

#### E. Factions mineures / PNJ & Skydomes spatiaux
- **Grace** : `Grace_Space_Unit_Mothership.ALO` (**`8,80 Mo`**) vs notre `npc_grace_mothership.mesh` (`647 Ko`) — gros saut qualitatif !
- **Tollans** : `Tollan_Ion_Cannon.ALO` (`10,45 Mo`) + complexe Tollana (idéal pour renforcer les défenses orbitales PNJ Tollan).
- **Nouvelles factions PNJ possibles** : **Genii** (`Genii_Space_Unit_Destroyer` `4,08 Mo`, `Kolya` `3,73 Mo`, chasseurs + bruitages Flak/Missile), **Course spatiale / Hebridan-Serrakin** (`10+` vaisseaux), `Unknown_Space_Unit_Martin_Lloyds_Ship` (`8,23 Mo`), `Pegasus_Cyborg_Mothership` (`5,99 Mo`).
- **Skydomes spatiaux** : **24 skydomes `.ALO` + 36 textures skybox `.dds`** (`Two_Galaxies`, `P3Y_229`, `Supernova`, `DustCloud`, `Kheb`, `Othala`, `Wrath_Large`, etc.) exploitables pour enrichir nos cartes personnalisées (*Les Deux Rives*, *La Couronne des exilés*, etc.).

---

## 4. Comparatif des musiques (plus gros « Quick Win » immersif)

Dans `uniforms/player_race.uniforms`, **3 factions jouables sur 8** n'ont aucune identité musicale Stargate propre :

| Faction | Musiques actuelles (hors menu) | Manque constaté | Pistes EAW directement réutilisables (`.mp3` sur 77 au total) |
|---|---|---|---|
| **Tau'ri** | **0 piste Stargate** / 24 vanilla TEC | **100 % vanilla Sins II** | **~15 pistes dédiées** : `1945_SGC_Theme1/5`, `Abydos-SG1`, `SGC_Battle_Preparation`, `SGC_Battle1`, `SG1_Vs_The_Aliens`, `O_NeillInbound`, `Return_To_Active_Duty`, `The_Armada`, `The_Decision_Main_Title`, `Final_Battle` (`16 Mo`), `A_New_Adventure`, `The_Bomb`, `Tauri_Lose`, `Tauri_Lose1`, `Resistance` |
| **Ori** | **0 piste Stargate** / 25 vanilla Advent | **100 % vanilla Sins II** | **9 pistes dédiées** : `Battle_Of_The_Supergate`, `Supergate`, `Ori_Ark_Battle`, `The_Ori_Fleet`, `The_Doci`, `Journey_To_Celestis`, `STARGATE_ORIGINS`, `Chosen_For_Life_Or_Death`, `Ancient_Chant` |
| **Asurans** | 29 pistes **copiées 1:1 des Anciens** + 8 vanilla | **0 piste propre** | `Replicator.mp3` + pistes sombres/tendues (`Stargate_Tense_theme`, `The_Cure`, `The_Hologram`, `Murderer_Of_Untold_Millions`, `space_ambient1`, `Map-Loading`) pour créer une ambiance distincte des Anciens |
| **Anciens** | 29 pistes SGA/SGU + 8 vanilla *(victoire/défaite/bataille)* | Déjà très riche (remplacer surtout les 8 vanilla) | `Atlantis_Battle`, `AtlantisTakesFlight`, `Gate_To_Atlantis`, `Merlin`, `Morgan_Le_Fay`, `The_Rising`, `Teyla_Village`, `Nox_Theme1` |
| **Asgard** | 28 pistes SG-1 + 6 vanilla | Déjà très riche | `Thors_Arrival`, `indeterminable_situation-Nox`, `Stargate_Advice` |
| **Goa'uld & Ba'al** | 21 pistes SG + 4 vanilla *(identique pour Anubis & Ba'al)* | Ba'al pourrait avoir son accent propre | **`Baal_Divided`**, **`Baals_move`**, `Abydos-Goauld_Battle`, `Alkesh_Invasion`, `Kull_Warrior`, `Last_Of_The_System_Lords`, `Serpent`, `Hathor`, `Quetesh_Takes_Over`, `Jaffa_Battle/1`, `Goauld_Lose`, `Desert_Tokra` |
| **Wraith** | 21 pistes SGA/FMA + 5 vanilla | Déjà très riche | `Dart_Battle`, `Wraith_Lair`, `Wraith_Abductions`, `Wraith_howl`, `Wraith-Seeing_The_Dead`, `Wraith_Lose`, `Wraith_Lose1` |

---

## 5. Comparatif des voix (unités & narrateurs) — + anomalie L2 détectée

L'audit direct de tous les `unit_skin` et `.player` fusionnés (L1 + L2) révèle un constat encore plus fort que prévu, y compris **un bug caché dans SGR2 L2 pour les Anciens** :

| Faction | Voix d'unités actives (L1+L2) | Narrateur `.player` actif | Apport EAW (**1 141 répliques EN/univ.** sur **96 locuteurs**) |
|---|---|---|---|
| **Tau'ri** | **0 / 54** *(100 % vanilla TEC)* | **0 / 117** *(vanilla)* | **330 répliques EN (26 locuteurs)** : `Daedalus (23)`, `Prometheus (19)`, `Apollo (12)`, `Korolev (12)`, `Sun Tzu (12)`, `Artemis (14)`, `X303 (10)`, `X304 (8)`, `F-302 Fighter/Bomber (10)`, `O'Neill (16)`, `Carter (14)`, `Jackson (18)`, `Teal'c (23)`, `Hammond (11)`, `Mitchell (12)`, `Emmerson (17)`, `Lorne (13)`, `Zelenka (11)`, `Bill Lee (9)`, `Paul Davis (11)`, `SGA (15)`, `Marine (31)`... |
| **Anciens** | **0 / 45 fonctionnelles !** *(15 skins L2 pointent vers `ancients_trebal_*`/`auroracaptain`/`helia` **absents** de `L2/sounds` + 27 vanilla)* | **0 / 117** *(vanilla)* | **74 répliques EN (6 locuteurs)** : `Janus (20)`, `Aurora (16)`, `Helia (16)`, `Atlantis/Woolsey (10)`, `Melia (7)`, `Moros (5)` → **répare instantanément les 15 skins muets + donne enfin une vraie voix aux Anciens !** |
| **Asurans** | **0 / 44 vraies voix** *(2 bips `sgr87_selection`, 42 vanilla Vasari)* | **0 / 117** *(vanilla)* | **59 répliques EN (5 locuteurs)** : `Oberoth (16)`, `Niam (16)`, `Atavus (13)`, `Cetus (7)`, `Trebal (7)` *(exactement les héros et commandants Asurans de notre mod !)* |
| **Ori** | **0 / 34 vraies voix** *(1 bip `sgr87_chantier`, 33 vanilla Advent)* | **0 / 111** *(vanilla)* | **56 répliques EN (4 locuteurs)** : **`Adria (27)`**, **`Ori_Prior (15)`**, `Ori_Soldier (8)`, `Priest (6)` *(couvre le Titan Adria, les Prieurs, les Vaisseaux-mères et la flotte Ori)* |
| **Goa'uld & Ba'al** | **19 / 36 OK** *(+ 3 liens cassés `goauld_jaffa1/5/8`, 13 vanilla)* | **46 / 117** *(71 vanilla)* | **351 répliques EN (31 locuteurs)** : `Anubis (16)`, `Ba'al (14)`, `Apophis (14)`, `Sokar (14)`, `Osiris (17)`, `Ra (13)`, `Seth (15)`, `Cronus (12)`, `Yu (11)`, `Herak (12)`, `Heru'ur (12)`, `Bra'tac (16)`, `Super Ha'tak (9)`, `New/Old Ha'tak (17)`, `Jaffa (55+)` → permet aussi de donner une **voix distincte à Ba'al** face à Anubis |
| **Wraith** | **17 / 33 OK** *(+ 4 liens cassés `firstofficeralliance`/`todd_spire`/`defiantone`, 11 vanilla)* | **117 / 121** *(Todd — déjà excellent)* | **189 répliques EN (18 locuteurs)** : `Todd (19)`, `Steve (15)`, `Michael (13)`, `Queen (13)`, `General (10)`, `SuperHive (11)`, `Hive (10)`, `Cruiser (11)`, `Corvette (11)`, `Destroyer (10)`, `Artillery (10)`, `Fighter/Bomber (5)`, `Station (6)` |
| **Asgard** | **22 / 37 OK** *(15 structures vanilla)* | **115 / 120** *(Thor — déjà excellent)* | **55 répliques EN (4 locuteurs)** : `Thor (16)`, `Daniel Jackson (14)`, `Beliskner (13)`, `O'Neill (12)` |
| **PNJ / Mineures** | **0 / 16** *(100 % vanilla)* | — | **Tok'ra (27 EN : `Selmak 18`, `Tok'ra 9`)**, **Nation Jaffa Libre (`Bra'tac 16`, `Jaffa_Rebel 7`)**, **Mercenaire (`Aris_Boch 20`)** |

---

## 6. Comparatif des effets sonores (Armes, Moteurs, Boucliers, Explosions, UI)

Actuellement, l'ensemble de L1 + L2 ne contient que **27 bruitages d'armes custom** (`7` Anciens, `1` Asgard, `7` Goa'uld, `8` Wraith, `3` Ori, `1` bip Réplicateur), **0 bruitage d'arme Tau'ri**, **0 son de Porte/Superporte**, **0 son de bouclier Stargate**, et **0 moteur Stargate** sur les vaisseaux (tous jouent `ambient_loop_*` / `engine_*` vanilla Sins II).

| Catégorie | Actuel dans SGR2 (L1 + L2) | Disponible dans EAW (**252 `.wav`**) | Pépites prioritaires |
|---|---|---|---|
| **Armes (`Weapon`, 109 `.wav`)** | **Tau'ri : 0**, **Asurans : 0**, **Asgard : 1**, **Ori : 3**, **Anciens : 7** *(0 drone !)*, **Goa'uld : 7**, **Wraith : 8** | **109 fichiers** couvrant les 8 factions + 4 mineures | **Tau'ri** : `Railgun` (7 variantes !), `Tauri_Missile_Heavy/Medium/Small`, `Tauri_AG3`, `Tauri_B302_Bomb_Drop`, `Daedalus_Variations_Plasma_Heavy` ; **Asgard** : `Asgard_Plasma_Beam`, `Asgard_Ion_Heavy/Middle/Mortar` ; **Anciens** : `Ancient_Drone_Heavy/Medium`, `Ancient_Jumper_Drone`, `Ancient_Superlaser`, `Ancient_Anti_Ship` ; **Asurans/Rép.** : `Asuran_Gate_Sat_Laser`, `Replicator_Heavy/Medium/Small_Impulse`, `Anti_Replicator_Weapon` ; **Ori** : `Ori_Superlaser/2`, `Ori_Plasma`, `Ori_Prior_Staff` ; **Goa'uld** : `Anubis_Flash`, `Goauld_Orbital_Strike`, `Goauld_Kull_Weapon_Shot` ; **Wraith** : `Wraith_Cull_Beam`, `Wraith_Artillery`, `Wraith_Dart_Laser`, `Wraith_Torpedo` ; **PNJ** : `Aschen_*_Laser (4)`, `Traveler_Plasma`, `Grace_*_Energy`, `Genii_Flak/Missile` |
| **Moteurs (`Engine`, 28 `.wav`)** | Quasi **100 % vanilla Sins II** | **28 boucles moteurs + `Hyperspace_Off.wav`** | `Ori_Engine`, `Tauri_BC304_Engine`, `Tauri_X303_Engine`, `Tauri_F302_Engine`, `Ancient_Cityship`, `Ancient_Puddlejumper_Engine`, `Asgard_Heavy/Medium/Low_Engine`, `Goauld_Hatak/Alkesh/Deathglider_Engine`, `Wraith_Hive/Cruiser/Dart_Engine`, `Hyperspace_Off` |
| **Effets Stargate & Boucliers (`Effects`, 66 `.wav`)** | **0 son Stargate** | **66 effets cultes** | **`Supergate_Open/Close/Dial/Horizon`**, **`Stargate_Open/Close/Enter/Horizon_Loop`**, **`Stargate_DHD_Press_1..7`**, **`ZPM_Insert`**, **`Asgard_Beam`**, **`Wraith_Beam`**, **`Ringtransporter`**, **`PJumper_Stealth_On/Off`**, **`Stargate_Replicator_Convert`**, **`Shield_Activation/Deactivation/Absorb_* (8)`**, **`Engine_Boost_Tauri`** |
| **Explosions (`Explosions`, 41 `.wav`)** | 100 % vanilla Sins II (+ 3 `sgr87_bris`) | **41 explosions spatiales & points durs** | `Explosion_Aurora_Class`, `Explosion_VBig`, `Explosion_Cruiser/Frigate/Corvette/Figther_Death_*`, `Hardpoint_Destroyed_1..8` |
| **Interface (`GUI`, 8 `.wav`)** | Vanilla Sins II | **8 sons UI** | `Enemy_Fleet_Alarm`, `Button_Select/Press/Error`, `Finish_Battle_Loading` |

---

## 7. Plan d'intégration recommandé par vagues (par rapport gain / effort)

Si tu souhaites intégrer tout ou partie de ces assets dans ta version locale, voici l'ordre le plus rentable :

1. **Vague 1 — Audio « Choc immersif immédiat » (100 % automatisable par script `ffmpeg`, zéro risque gameplay)**
   - **Musiques** : doter **Tau'ri** (15 pistes SG-1), **Ori** (9 pistes Ori/Superporte) et **Asurans** (playlist sombre/Réplicateurs distincte) de leurs vraies bandes originales, et enrichir **Ba'al** (`Baal_Divided`, `Baals_move`).
   - **Bruitages clés** : **Superporte & Porte des Étoiles**, **Railguns / Missiles / Plasma Asgard Tau'ri**, **Drones Anciens**, **Canons ioniques Asgard**, **Faisceau satellite & Impulsions Asurans/Réplicateurs**, **Plasma/Superlaser Ori**, **Boucliers & Moteurs** par faction.
2. **Vague 2 — Voix d'unités & réparation des skins muets (automatisable par script)**
   - Équiper **Tau'ri** (Daedalus, Prometheus, Apollo, F-302, O'Neill/Carter/Hammond), **Ori** (Adria, Prieurs), **Asurans** (Oberoth, Niam, Atavus, Cetus, Trebal), **réparer les 15 skins muets des Anciens** (Janus, Aurora, Helia, Atlantis/Woolsey) + les 7 liens cassés Goa'uld/Wraith, et donner des voix aux **PNJ** (Tok'ra, Jaffa libres, Aris Boch).
3. **Vague 3 — La Superporte Ori & les modèles prioritaires Ori / Tau'ri (pipeline Blender → `meshbuilder`)**
   - Convertir **`Map_Space_Building_SuperGate.ALO`** (ou `Map_Planet_SuperGate_Only.ALO` + textures `Ring`/`EnergyLines`/`Horizon`) pour `ori_orbital_supergate` en conservant ses 17 repères.
   - Remplacer les **2 derniers meshes vanilla `BASE`** (`ori_constructor`, `asgard_frigate_constructor`).
   - Upgrader les modèles légers les plus visibles en jeu : **`ori_mothership`** (version décimée), **`ori_defense_satellite`**, **`ori_starbase`**, **`tauri_starbase_hades`** (`StationTech5`), **`tauri_f302`** et **`npc_grace_mothership`**.
4. **Vague 4 — Bonus esthétiques optionnels**
   - Structures orbitales hautes définitions (chantiers, extracteurs, station Hassara Goa'uld, laboratoire de Janus, canon ionique Tollan), lignée Asurane dédiée (`Cruiser`/`Dreadnought`/`Frigate`) + héros `RepliCarter`/`Fifth`, et sélection de **skydomes spatiaux** pour nos cartes.
