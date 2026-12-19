# Annexe A — Inventaire Exhaustif des Anomalies Découvertes (`ANO-01` à `ANO-26`)

Chaque anomalie ci-dessous distingue clairement son statut (**Anomalie confirmée** vs **Problème potentiel / Risque**), sa gravité, son niveau de certitude, les fichiers exacts concernés, les preuves vérifiables issues de nos scripts d'audit ou des journaux, ses conséquences possibles, la correction recommandée et la difficulté estimée.

---

## Catégorie 1 — Anomalies techniques, schémas et moteur (Sins II 2.20.0)

### ANO-01 — Type `send_raid_action` et clé `raid` invalides dans une récompense NPC Asurans
- **Statut** : Anomalie confirmée
- **Gravité** : Critique (fonctionnalité NPC cassée)
- **Certitude** : 100 %
- **Fichier concerné** : `SGR2_Lore_Overhaul\entities\sgr_npc_asuran_base_code_command.npc_reward`
- **Preuves identifiées** :
  - Le fichier déclare `"type": "send_raid_action"` et un bloc racine `"raid": { "units": ..., "supply": 1000 }`.
  - L'inspection des 83 `.npc_reward` du jeu de base `2.20.0.0` montre que `send_raid_action` et `raid` n'existent pas. Les récompenses de raid officielles (ex. `Sins2\entities\send_pirate_raid.npc_reward`) utilisent `"type": "spawn_units"` avec un bloc `"spawn_units": { "player_ai_usage": "raid_enemy_planet", "spawn_units": { ... }, "supply": ..., "spawn_units_ownership_type": "npc_player" }`.
  - Cette récompense est exposée au niveau de réputation 2 de `sgr_npc_asurans.player` (coût 10 influence, recharge 3 000 s).
- **Conséquences possibles** : La récompense de niveau 2 des NPC Asurans ne déclenche aucun raid lorsqu'un joueur ou une IA l'achète, ou échoue silencieusement à l'exécution.
- **Correction recommandée** : Réécrire `sgr_npc_asuran_base_code_command.npc_reward` sur le modèle exact de `send_pirate_raid.npc_reward` (`"type": "spawn_units"`, bloc `"spawn_units"`, `"spawn_units_ownership_type": "npc_player"`).
- **Difficulté estimée** : Faible (15 min + test en jeu).

### ANO-02 — Clé inexistante `min_unit_level` dans `items.levels` sur 2 croiseurs Wraith
- **Statut** : Anomalie confirmée
- **Gravité** : Moyenne
- **Certitude** : 100 %
- **Fichiers concernés** :
  - `SGR2_Lore_Overhaul\entities\wraith_cruiser_battlecruiser.unit`
  - `SGR2_Lore_Overhaul\entities\wraith_cruiser_destroyer.unit`
- **Preuves identifiées** :
  - Les deux fichiers définissent `items.levels` avec 3 entrées dont `{ "max_ship_component_count": 2, "min_unit_level": 2 }` et `{ "max_ship_component_count": 3, "min_unit_level": 4 }` (ou `3`/`4` sur le Destroyer).
  - 0 occurrence de `min_unit_level` dans tout le jeu de base Sins II 2.20.0. Le schéma officiel de `items.levels` (ex. `dlc2_vasari_loyalist_super_capital_ship.unit`) n'accepte que `max_ship_component_count` et `prerequisites` (recherches).
- **Conséquences possibles** : La condition de niveau d'expérience est ignorée ; les emplacements supplémentaires d'objets sont soit débloqués immédiatement dès le niveau 1, soit non appliqués selon la logique de lecture du tableau par le moteur.
- **Correction recommandée** : Remplacer `min_unit_level` par des `prerequisites` technologiques (ex. paliers de recherche Wraith), ou fixer un nombre unique de slots cohérent avec les croiseurs équivalents.
- **Difficulté estimée** : Faible (15 min).

### ANO-03 — `color_group` inexistant `"sgr_npc_tollan"` sur 2 factions NPC
- **Statut** : Anomalie confirmée
- **Gravité** : Moyenne
- **Certitude** : 100 %
- **Fichiers concernés** :
  - `SGR2_Lore_Overhaul\entities\sgr_npc_free_jaffa.player`
  - `SGR2_Lore_Overhaul\entities\sgr_npc_travelers.player`
- **Preuves identifiées** :
  - Dans `npc.visuals[0]`, les deux fichiers déclarent `"color_group": "sgr_npc_tollan"`.
  - Aucun fichier `player_colors/sgr_npc_tollan.player_color_group` n'existe dans les 4 couches (`main` ne contient que `sgr_npc_ori_crusade.player_color_group`, `sgr2` ne contient que `sgr_npc_aschen` et `sgr_npc_asurans`). `sgr_npc_tollan.player` lui-même pointe vers `"sgr_npc_aschen"`.
- **Conséquences possibles** : Fallback vers une couleur par défaut/blanche ou incohérence visuelle des territoires, icônes et flottes de la Nation Jaffa Libre et des Voyageurs.
- **Correction recommandée** : Créer `player_colors/sgr_npc_tollan.player_color_group` (et idéalement des groupes propres `sgr_npc_free_jaffa` et `sgr_npc_travelers`) ou référencer un groupe existant.
- **Difficulté estimée** : Faible (15–30 min).

### ANO-04 — Identifiants de textures brutes passés à `portrait` et `icon` sur 5 NPC
- **Statut** : Anomalie confirmée (impact visuel à vérifier en jeu)
- **Gravité** : Moyenne
- **Certitude** : 95 %
- **Fichiers concernés** :
  - `SGR2_Lore_Overhaul\entities\sgr_npc_free_jaffa.player` (`sgr_sgf_tauri_research_jaffa_alliance_tooltip_picture` / `_hud_icon`)
  - `SGR2_Lore_Overhaul\entities\sgr_npc_nakai.player` (`npc_nakai_mothership_tooltip_picture` / `_hud_icon`)
  - `SGR2_Lore_Overhaul\entities\sgr_npc_tollan.player` (`tollan_ion_cannon_tooltip_picture` / `_hud_icon`)
  - `SGR2_Lore_Overhaul\entities\sgr_npc_travelers.player` (`npc_traveler_flagship_tooltip_picture` / `_hud_icon`)
  - `SGR2_Lore_Overhaul\entities\sgr_npc_ursini.player` (`npc_ursini_cruiser_tooltip_picture` / `_hud_icon`)
- **Preuves identifiées** :
  - Dans le jeu de base (`pirate_npc.player`, `aluxian_npc.player`), dans SGR2 (`sgr_npc_aschen`, `sgr_npc_asurans`) et même dans `main` (`sgr_npc_ori_crusade.player`), `npc.visuals[0].portrait` référence un fichier `.player_portrait` et `icon` un fichier `.player_icon` (avec tailles `tiny`/`medium`/`large`).
- **Conséquences possibles** : Portraits ou icônes absents, déformés ou mal redimensionnés dans la barre diplomatique, la carte galactique et le panneau de réputation NPC.
- **Correction recommandée** : Créer les 5 fichiers `.player_portrait` et 5 fichiers `.player_icon` dédiés (sur le modèle de `player_icons/sgr_npc_ori_crusade.player_icon`) et les référencer dans `npc.visuals[0]`.
- **Difficulté estimée** : Faible (1 h).

### ANO-05 — Logos déclarés dans `.mod_meta_data` absents du répertoire du sous-mod
- **Statut** : Anomalie confirmée
- **Gravité** : Faible
- **Certitude** : 100 %
- **Fichier concerné** : `SGR2_Lore_Overhaul\.mod_meta_data`
- **Preuves identifiées** : `"small_logo": "SGR2LogoSmall.png"` et `"large_logo": "SGR2LogoLarge.png"`, absents de la racine de `SGR2_Lore_Overhaul` (uniquement présents dans `4286987\`).
- **Conséquences possibles** : Vignette vide ou manquante dans le gestionnaire de mods local avant activation de SGR2.
- **Correction recommandée** : Ajouter des logos dédiés (ou copier/personnaliser les deux PNG) à la racine de `SGR2_Lore_Overhaul`.
- **Difficulté estimée** : Très faible (5 min).

### ANO-06 — `target_game_version` interprété comme `0.0.0` par le chargeur de mods
- **Statut** : Anomalie confirmée (journaux du jeu)
- **Gravité** : Faible
- **Certitude** : 100 %
- **Fichiers concernés** : `SGR2_Lore_Overhaul\.mod_meta_data` (ainsi que SGR2 et M.E.M)
- **Preuves identifiées** :
  - Dans `sins2_log_333_[2026-12-17][16-04-38]_29488.txt` L23 & L106 : `Found mod : [SGR2_Lore_Overhaul] { ... target game version=0.0.0 }` suivi de `(9x) [modding_system] Warning: mod target game version 0.0.0 < current game version 2.20.0`.
- **Conséquences possibles** : Avertissement d'incompatibilité dans le gestionnaire de mods malgré la compatibilité réelle avec `2.20.0`.
- **Correction recommandée** : Vérifier le nom/format exact du champ de version cible attendu par Sins II 2.20 (ex. `supported_game_version` ou format numérique/sémantique) sur un mod officiel 2.20 à jour.
- **Difficulté estimée** : Très faible (10 min).

### ANO-07 — Clé redondante morte `bypass_shields_chance` à la racine de 5 armes Asurans
- **Statut** : Anomalie confirmée
- **Gravité** : Faible (propreté de schéma)
- **Certitude** : 100 %
- **Fichiers concernés** :
  - `SGR2_Lore_Overhaul\entities\asurans_drone.weapon`
  - `SGR2_Lore_Overhaul\entities\asurans_drone__asurans_capital_battleship.weapon`
  - `SGR2_Lore_Overhaul\entities\asurans_drone__asurans_cruiser_tantillus.weapon`
  - `SGR2_Lore_Overhaul\entities\asurans_drone__asurans_frigate_light.weapon`
  - `SGR2_Lore_Overhaul\entities\asurans_drone__asurans_orbital_heavy_defense.weapon`
- **Preuves identifiées** : Les 5 fichiers définissent déjà correctement `"bypass_shields_chance": 0.6` dans `firing.torpedo_firing_definition`, mais dupliquent la clé au niveau racine (inexistante dans les 298 armes du jeu de base).
- **Conséquences possibles** : Aucune casse mécanique aujourd'hui (la clé imbriquée est présente), mais risque de désynchronisation si un équilibrage futur ne modifie que la clé racine.
- **Correction recommandée** : Supprimer la clé racine `"bypass_shields_chance"` dans ces 5 fichiers.
- **Difficulté estimée** : Très faible (5 min).

### ANO-08 — Oubli de `diplomatic_tag` sur les 2 factions Goa'uld et de `ai.force_design` / `unit_sections` sur Ba'al
- **Statut** : Anomalie confirmée
- **Gravité** : Moyenne
- **Certitude** : 100 %
- **Fichiers concernés** :
  - `SGR2_Lore_Overhaul\entities\sgr_goauld.player`
  - `SGR2_Lore_Overhaul\entities\sgr_goauld_baal.player`
  - `SGR2_Lore_Overhaul\gui\front_end\faction_picker_pages.manifest`
- **Preuves identifiées** :
  - Les 6 autres factions jouables définissent `"diplomatic_tag"` (`ancient`, `friendly`, `xenophobe`, `zealot`, `diplomatic`, `imperialist`). `sgr_goauld` et `sgr_goauld_baal` ont `diplomatic_tag = undefined`.
  - `sgr_goauld_baal` est la seule faction jouable sur 8 sans `ai.force_design`, et n'a pas d'entrée dédiée dans `unit_sections` de `faction_picker_pages.manifest`.
- **Conséquences possibles** : Neutralité diplomatique anormale des Goa'uld face aux autres factions IA ; composition de flotte générique pour l'IA de Ba'al ; aperçu d'unités dans le lobby non différencié entre Anubis et Ba'al.
- **Correction recommandée** : Ajouter `"diplomatic_tag": "imperialist"` à `sgr_goauld.player`, `"diplomatic_tag": "opportunist"` (ou `"imperialist"`) et un bloc `ai.force_design` dédié à `sgr_goauld_baal.player`.
- **Difficulté estimée** : Faible (20 min).

### ANO-09 — 32 entités, 6 modèles 3D et 18 textures orphelins (dont le croiseur Hor'kesh)
- **Statut** : Anomalie confirmée
- **Gravité** : Faible (dette technique & contenu coupé oublié)
- **Certitude** : 100 %
- **Fichiers concernés** :
  - Croiseur complet inutilisé : `entities/goauld_cruiser_horkesh.unit`, `.unit_skin`, `entities/goauld_research_v7_osiris_horkesh.research_subject`, `meshes/goauld_cruiser_horkesh.mesh`, 18 `textures/goauld_cruiser_horkesh_*.png`.
  - 9 armes inutilisées : `asgard_oneill_mk2_plasma_beam`, `asurans_core_adamas_beam`, `asurans_core_capital_battleship_beam_side`, `asurans_core_capital_battleship_laser`, `asurans_core_cruiser_mirus_laser`, `asurans_core_destiny_pulse_main`, `asurans_core_destiny_pulse_small`, `asurans_core_frigate_light_laser`, `asurans_spider_disruptor`.
  - 2 unités auxiliaires inutilisées : `sgr87_aux_asurans_replicator_battleship.unit`, `sgr87_aux_asurans_replicator_swarm.unit`.
  - 18 paires `action_data_source` + `buff` inutilisées : `sgr86_containment`, `sgr86_convoy`, `sgr87_open_front`, `sgr87_rebuild`, `sgr87_signal_convoi`, `sgr87_signal_echec`, `sgr87_signal_ori`, `sgr87_signal_rep`, `sgr87_signal_succes`.
  - 5 autres meshes inutilisés : `ancients_orion_sgi.mesh`, `replicator_battlecruiser.mesh`, `replicator_cruiser.mesh`, `replicator_spider.mesh`, `tauri_f312_bomber.mesh`.
- **Preuves identifiées** : Aucune référence dans aucune entité, uniform, scénario décompressé ni GUI de la pile complète à 4 couches.
- **Conséquences possibles** : Alourdissement des manifests et du temps de chargement, confusion pour la maintenance, contenu prêt à l'emploi gaspillé (Hor'kesh).
- **Correction recommandée** : Soit activer `goauld_cruiser_horkesh` pour différencier `sgr_goauld_baal`, soit purger les fichiers morts et leurs entrées dans les `.entity_manifest`.
- **Difficulté estimée** : Faible (1 h).

### ANO-10 — 4 portraits joueurs Asurans créés mais non branchés
- **Statut** : Anomalie confirmée
- **Gravité** : Faible
- **Certitude** : 100 %
- **Fichiers concernés** : `player_portraits/Asurans0..3.player_portrait`, `uniforms/player_race.uniforms`, `gui/front_end/faction_picker_pages.manifest`
- **Preuves identifiées** : `Asurans0..3.player_portrait` existent et leurs textures sont valides, mais ne sont référencés nulle part ; `faction_picker_pages.manifest` utilise `"asurans_titan_epheus_tooltip_picture"` à la place d'un portrait de race.
- **Conséquences possibles** : Incohérence visuelle dans l'écran de sélection des factions et choix de portraits réduit pour le joueur Asuran.
- **Correction recommandée** : Enregistrer `Asurans0..3` dans `uniforms/player_race.uniforms` (section `sgr_asurans`) et dans `faction_picker_pages.manifest`.
- **Difficulté estimée** : Faible (15 min).

### ANO-11 — Modèles 3D lourds (4 copies du BC-304) et saturation `pool(unit)` en fin de partie
- **Statut** : Problème potentiel confirmé partiellement par les logs
- **Gravité** : Moyenne
- **Certitude** : 85 %
- **Fichiers concernés** : `meshes/sgr_asu_aurora.mesh` (9,96 Mo), `meshes/tauri_x303_prometheus.mesh` (9,69 Mo), `meshes/tauri_bc305_titan.mesh` (8,60 Mo), `meshes/tauri_bc304_odyssey.mesh` (8,56 Mo), `meshes/tauri_bc304_apollo.mesh` (8,55 Mo), `meshes/tauri_bc304_daedalus.mesh` (8,54 Mo), `meshes/ancients_orion_aurora_x2.mesh` (6,91 Mo).
- **Preuves identifiées** : `CREDITS.txt` confirme 60 000 triangles pour le BC-304 et 50 000 pour le Prométhée ; les logs de parties 8 joueurs affichent systématiquement `[memory_pool] WARNING: pool(unit) has run out of allocated memory` et des pointes `seconds_since_last_render_frame > 1`.
- **Conséquences possibles** : Baisse de FPS et temps de chargement accrus en grandes batailles Tau'ri / Asurans / Anciens.
- **Correction recommandée** : Décimer les modèles BC-304 et Prométhée à ~25–30k triangles (avec normal map préservée) et mutualiser un mesh BC-304 unique si le moteur autorise l'échelle par skin/unité.
- **Difficulté estimée** : Moyenne (demi-journée Blender/export).

### ANO-12 — `sgr_npc_ori_crusade` sans enchères (13 warnings/partie) et seulement 2 récompenses
- **Statut** : Anomalie confirmée (fichiers + logs)
- **Gravité** : Moyenne
- **Certitude** : 100 %
- **Fichier concerné** : `SGR2_Lore_Overhaul\entities\sgr_npc_ori_crusade.player`
- **Preuves identifiées** :
  - Log `sins2_log_333_[2026-12-17][16-04-38]_29488.txt` : `(13x) [npc_state] WARNING: npc <player(sgr_npc_ori_crusade)> has no auctions that passed filter so will be ignored.` (également 7× dans `sins2_log_2216.txt`).
  - `npc.reputation.rewards` ne définit que 2 récompenses (niveaux 0 et 2), laissant les paliers 1 et 3 vides.
- **Conséquences possibles** : Spam de warnings moteur et progression de réputation incomplète auprès de la Croisade Ori.
- **Correction recommandée** : Ajouter un bloc `auctions` minimal (ou désactiver la participation aux enchères si supporté) et compléter les récompenses des paliers 1 et 3 (ex. relique/module Ori + renfort défensif).
- **Difficulté estimée** : Faible (45 min).

---

## Catégorie 2 — Intelligence Artificielle

### ANO-13 — Blocages prolongés (`AI STALL`) en milieu et fin de partie (jusqu'à 60 minutes)
- **Statut** : Anomalie confirmée (journaux de partie réelle)
- **Gravité** : Critique (expérience solo)
- **Certitude** : 100 %
- **Fichiers concernés** :
  - `SGR2_Lore_Overhaul\uniforms\player_ai.uniforms`
  - `SGR2_Lore_Overhaul\player_ai_personalities\sgr87_coordination.player_ai_personality`
  - `SGR2_Lore_Overhaul\entities\sgr_ori.player`, `sgr_ancients.player`, `sgr_asurans.player`, `sgr_goauld.player`, `sgr_goauld_baal.player`
- **Preuves identifiées** :
  - Dans `sins2_log_333_[2026-12-17][16-04-38]_29488.txt` (partie 8 joueurs de 2h15) : **199 `AI STALL`** répartis en Ori (`82`), Asurans (`44`), Goa'uld (`35`), Ba'al (`30`), Wraith (`6`), Anciens (`2`).
  - Diagnostic exact de l'engine sur Ori (stall #150) : `duration=3606.07` (60 min !), `credits=120872`, `used_fleet_supply=807/820`, `blocked_tasks: [{"task":"fleet_supply","item":"ori_research_max_supply_3","native_status":"insufficient_military_research_points"}]`.
  - Diagnostic exact sur Anciens (stall #0) : à 56 min, `used_fleet_supply=8/540`, `credits=6620`, `spending` épargne pour `ancients_aurora` (160 supply) tandis que `ancients_capital_colony` échoue sur `native_status: "insufficient_exotics"` (3 exotiques exigés).
  - En outre, `strategy_pool` dans `player_ai.uniforms` force 100 % des IA sur `sgr87_coordination`.
- **Conséquences possibles** : IA passives, éliminations prématurées (Asurans, Ba'al), empires IA accumulant >80 000 ressources sans jamais construire de flotte de fin de partie.
- **Correction recommandée** :
  1. Ajouter dans `priority_scheduler_overrides` une tâche haute priorité de construction de laboratoires militaires lorsque la supply approche du plafond ou que les techs de supply sont bloquées par les points militaires.
  2. Réduire l'exigence d'exotiques sur les premiers capitaux colonisateurs / élever la priorité de `exotic_throughput` dès l'early game pour les Anciens.
  3. Réduire la réserve d'épargne bloquante pour les super-croiseurs (ou garantir un plancher d'escorteurs avant l'Aurora).
  4. Diversifier `strategy_pool` sur 2–3 personnalités.
- **Difficulté estimée** : Élevée (2–3 jours + simulations IA vs IA de validation).

---

## Catégorie 3 — Équilibrage et Gameplay

### ANO-14 — Écarts extrêmes EHP / DPS entre les 9 Titans Stargate
- **Statut** : Anomalie confirmée
- **Gravité** : Haute
- **Certitude** : 100 %
- **Fichiers concernés** : `ancients_titan_atlantis.unit`, `asgard_titan_thor.unit`, `goauld_titan_anubis.unit`, `goauld_titan_baal.unit`, `wraith_titan_superhive.unit`, `asurans_titan_epheus.unit`, `ori_adria_titan.unit`, `tauri_titan_hephestus.unit`, `tauri_bc305_titan.unit` (et leurs `.weapon`)
- **Preuves identifiées** : Voir Annexe B.2 — EHP@500 de **19 100** (`wraith_titan_superhive`, 300 sup) à **75 140** (`ancients_titan_atlantis`, 255 sup) et **72 500** (`tauri_titan_hephestus`, 245 sup) ; DPS brut de **305** (`tauri_bc305_titan`) et **324** (`asurans_titan_epheus`) à **1 187** (`goauld_titan_anubis`) et **1 236** (`asgard_titan_thor` avec burst).
- **Conséquences possibles** : Duels de fin de partie très inégaux (Super-Ruche Wraith fond sous focus malgré ses 300 supply ; Atlantis et Hephestus quasi immortels face aux flottes conventionnelles).
- **Correction recommandée** : Définir une enveloppe budgétaire commune (indice `EHP × DPS × utilité` normalisé par supply) avec des archétypes assumés mais bornés (ex. ±35 % autour de la médiane, jamais 3,9×).
- **Difficulté estimée** : Moyenne (1–2 jours).

### ANO-15 — Vitesse aberrante (1 250 u/s) sur 3 Titans
- **Statut** : Anomalie confirmée
- **Gravité** : Haute
- **Certitude** : 100 %
- **Fichiers concernés** : `tauri_titan_hephestus.unit`, `tauri_bc305_titan.unit`, `asgard_titan_thor.unit`
- **Preuves identifiées** : `physics.max_linear_speed = 1250` sur ces 3 Titans, contre 500–650 sur les 6 autres Titans Stargate, 540–625 dans le jeu de base, 750 pour les croiseurs et 1 000 pour les corvettes.
- **Conséquences possibles** : Des Titans impossibles à rattraper ou encercler, capables de kiter des flottes légères et de traverser un puits gravitationnel deux fois plus vite que les navires d'escorte.
- **Correction recommandée** : Ramener `max_linear_speed` à `575–625` pour `tauri_titan_hephestus` et `675–750` pour `asgard_titan_thor` et `tauri_bc305_titan` (si l'agilité est voulue comme trait de faction).
- **Difficulté estimée** : Faible (10 min).

### ANO-16 — Redondance interne Tau'ri : `tauri_titan_hephestus` écrase `tauri_bc305_titan`
- **Statut** : Anomalie confirmée
- **Gravité** : Haute
- **Certitude** : 100 %
- **Fichiers concernés** : `tauri_titan_hephestus.unit`, `tauri_bc305_titan.unit`, `sgr_tauri.player`
- **Preuves identifiées** : Même limite globale (`titan: 1`), même supply (`245`), même vitesse (`1 250`), même capacité hangars (`6` escadrilles), mais `tauri_titan_hephestus` possède **2,19× plus d'EHP** (72 500 vs 33 100), **+35 % de DPS** (413 vs 305), une armure 280 vs 194 et une regen bouclier 30,5 vs 20,3.
- **Conséquences possibles** : Choix illusoire (piège de design) — le *BC-305 George Hammond* n'est jamais rationnel face à l'*Hephestus*.
- **Correction recommandée** : Différencier radicalement leurs rôles (ex. *BC-305* = Titan d'assaut/artillerie rapide avec frappe Horizon à très haut DPS mais EHP moyen ; *Hephestus* = Titan forteresse lent à Dôme Aegis) ou reclasser l'un en supercapital distinct.
- **Difficulté estimée** : Faible (30 min).

### ANO-17 — Écart de 1 à 14 en DPS sur les Bases stellaires
- **Statut** : Anomalie confirmée
- **Gravité** : Haute
- **Certitude** : 100 %
- **Fichiers concernés** : `tauri_starbase_hades.unit` (104,2 DPS), `asurans_starbase_gaia.unit` (183,8 DPS), `ori_starbase.unit` (316,0 DPS) vs `asgard_starbase.unit` (1 435,2 DPS), `ancients_starbase.unit` (1 049,1 DPS), `wraith_starbase.unit` (948,0 DPS), `goauld_starbase.unit` (800,0 DPS).
- **Preuves identifiées** : Aucun module de base stellaire de Tau'ri, Asurans ou Ori n'ajoute de nouvelles armes (`weaps=0`), uniquement des modificateurs de stats.
- **Conséquences possibles** : Les bases stellaires Hadès et Gaïa ne jouent plus leur rôle de verrou défensif stratégique et se font raser sans infliger de pertes significatives.
- **Correction recommandée** : Rehausser le DPS de base (ou ajouter des armes via leurs modules offensifs) de `tauri_starbase_hades` (~600 DPS), `asurans_starbase_gaia` (~700 DPS) et `ori_starbase` (~700 DPS), et lisser `asgard_starbase` vers ~1 100 DPS.
- **Difficulté estimée** : Faible (1 h).

### ANO-18 — Déséquilibre massif des escadrilles de chasseurs/bombardiers
- **Statut** : Anomalie confirmée
- **Gravité** : Haute
- **Certitude** : 100 %
- **Fichiers concernés** : `tauri_f302.unit`, `tauri_f302_bomber.unit`, `ancients_puddlejumper.unit`, `ancients_shuttle.unit`, `ori_bomber.unit` (et leurs armes)
- **Preuves identifiées** : Voir Annexe B.4 — `tauri_f302` = **77,1 sqDPS** et `tauri_f302_bomber` = **169,1 sqDPS**, contre `32–36,3 sqDPS` pour les chasseurs Wraith/Asurans/Goa'uld/Ori et seulement **`18,0 sqDPS` (75 s de rebuild)** pour les Puddle Jumpers/Shuttles Anciens (`squadron_size = 1`).
- **Conséquences possibles** : Les porte-avions Tau'ri dominent outrageusement le combat aérien et anti-flotte ; les hangars Anciens sont quasi anecdotiques.
- **Correction recommandée** : Réduire le DPS des armes F-302 d'environ 45 %, et passer les Puddle Jumpers à `squadron_size = 2` (ou `3`) avec un temps de reconstruction ramené à `35–40 s`.
- **Difficulté estimée** : Faible (30 min).

### ANO-19 — Compte à rebours de victoire factionnelle de 5 secondes pour Goa'uld et Ba'al
- **Statut** : Anomalie confirmée
- **Gravité** : Moyenne
- **Certitude** : 100 %
- **Fichiers concernés** : `SGR2_Lore_Overhaul\entities\sgr_goauld.player`, `SGR2_Lore_Overhaul\entities\sgr_goauld_baal.player`
- **Preuves identifiées** : `"victory_countdown_in_seconds": 5` contre `1200` (Anciens, Wraith, Asurans, Ori, Tau'ri) et `1800` (Asgard).
- **Conséquences possibles** : Victoire quasi instantanée dès la pose du 5e objectif, ne laissant aucune fenêtre d'interception aux adversaires.
- **Correction recommandée** : Harmoniser le compte à rebours entre `900` et `1 200` secondes (sauf si l'objectif lui-même impose un long délai de canalisation documenté en tooltip).
- **Difficulté estimée** : Très faible (5 min).

---

## Catégorie 4 — Audio, UI, Localisation et Dépendances

### ANO-20 — Fuite Vanilla `"Advent cathedrals"` et textes/métadonnées obsolètes
- **Statut** : Anomalie confirmée
- **Gravité** : Moyenne (immersion)
- **Certitude** : 100 %
- **Fichiers concernés** : `localized_text/en.localized_text`, `localized_text/fr.localized_text`, `.mod_meta_data`
- **Preuves identifiées** :
  - `PlayerFactionDescription.ori` (EN) : `"5 sculpted 3D Ori structures + Advent cathedrals"` + `"~101 techs"` (réel : `141` techs).
  - `PlayerFactionDescription.tauri` (FR/EN) : `"~103 techs, 37 objets"` (réel : `149` techs, `40` objets, 2 Titans).
  - `.mod_meta_data` : `"six puissances mineures Stargate"` (réel : `8` NPC à réputation + Alliance Lucienne = `9`).
  - Ton hétérogène entre les 4 descriptions SGR2 (phrases courtes d'ambiance) et les 3 descriptions du sous-mod (listes techniques façon patch-notes).
- **Conséquences possibles** : Rupture d'immersion immédiate dès l'écran de sélection des factions et informations chiffrées inexactes.
- **Correction recommandée** : Remplacer `"Advent cathedrals"` par `"golden Ori cathedrals"`, mettre à jour tous les compteurs et harmoniser le style rédactionnel des 8 descriptions.
- **Difficulté estimée** : Faible (30 min).

### ANO-21 — Textes et icônes Vanilla Vasari conservés sur les 5 techs de supply Wraith
- **Statut** : Anomalie confirmée
- **Gravité** : Moyenne (immersion)
- **Certitude** : 100 %
- **Fichiers concernés** : `4286987\entities\wraith_research_max_supply_0..4.research_subject` (non surchargés par `main`) et `wraith_colonize_on_planet.buff`
- **Preuves identifiées** : `"name": "vasari_max_supply_0_research_subject_name"`, `"hud_icon": "vasari_max_supply_0_research_subject_hud_icon"`.
- **Conséquences possibles** : Terminologie et icônes Vasari visibles dans l'arbre militaire Wraith.
- **Correction recommandée** : Surcharger ces 5 `.research_subject` dans `main` avec des noms/descriptions/icônes Stargate Wraith dédiés.
- **Difficulté estimée** : Faible (30 min).

### ANO-22 — 201 fichiers `.sound` sur 228 sans `sound_group` + 4 factions sans voix custom
- **Statut** : Anomalie confirmée
- **Gravité** : Moyenne
- **Certitude** : 100 %
- **Fichiers concernés** : 201 fichiers dans `SGR2_Lore_Overhaul\sounds\*.sound` ; `sgr_ancients.player`, `sgr_asurans.player`, `sgr_ori.player`, `sgr_tauri.player`
- **Preuves identifiées** : `Sound groups: {"(none)":201, "exhaust":1, "weapon_muzzle_heavy":16, "weapon_muzzle_medium":6, "weapon_muzzle_light":4}`. Et `stargate_custom = 0` sur les dialogues UI de 4/8 factions.
- **Conséquences possibles** : Sons non soumis au mixage par catégorie (SFX / Voix / Musique) ni aux plafonds de voix simultanées FMOD ; contraste d'immersion sonore fort entre Asgard/Wraith et Tau'ri/Ori/Anciens/Asurans.
- **Correction recommandée** : Script de normalisation ajoutant le `sound_group` adéquat aux 201 `.sound` ; chantier sonore progressif sur les 4 factions sans voix dédiées.
- **Difficulté estimée** : Faible pour `sound_group` (30 min) ; Élevée pour de nouvelles banques de voix.

### ANO-23 — Erreur de syntaxe JSON et 14 fichiers non manifestés dans le mod parent SGR2
- **Statut** : Anomalie confirmée (hors sous-mod, dans la dépendance `4286987`)
- **Gravité** : Faible (atténuée car non manifesté, mais risque de fragilité amont)
- **Certitude** : 100 %
- **Fichier concerné** : `4286987\entities\sgr_npc_asuran_base_code_command.ability` (ligne 36 col 42) + 14 fichiers non manifestés dans `4286987\entities\`.
- **Preuves identifiées** : `Expected ',' or ']' after array element in JSON at position 1170`.
- **Conséquences possibles** : Risque d'erreur si SGR2 manifeste ce fichier lors d'une mise à jour future.
- **Correction recommandée** : Ne pas dépendre de ce fichier dans `main` (et corriger `ANO-01` côté `main` sans l'utiliser).
- **Difficulté estimée** : N/A (surveillance lors des mises à jour SGR2).

---

## Catégorie 5 — Risques potentiels à vérifier en jeu

### ANO-24 — Sensibilité de l'économie de supply Wraith à la taille des cartes
- **Statut** : Risque potentiel
- **Gravité** : Moyenne | **Certitude** : 80 %
- **Fichiers concernés** : `sgr_wraith.player`, `wraith_colonize.action_data_source`, `wraith_item_planet_zpm_cloning_facility.unit_item`
- **Preuves** : `max_supply` de base fixé à `100` (sans paliers fixes) et dépendant du nombre de planètes colonisées. Fonctionne bien en 8 joueurs (1 342 supply atteints à 56 min), mais non borné sur grandes cartes et risqué sur petites cartes (ex. `sgr87_routes_2`, 20 planètes).
- **Correction recommandée** : Tester sur `sgr87_routes_2` et envisager un plancher de base relevé (`250–300`) ou un bonus compensatoire via structures/ruches.

### ANO-25 — Pénurie chronique de crédits vs excédent métal/cristal sur l'IA Goa'uld
- **Statut** : Risque potentiel appuyé par la télémétrie
- **Gravité** : Moyenne | **Certitude** : 75 %
- **Fichiers concernés** : `sgr_goauld.player`, `sgr_goauld_baal.player`
- **Preuves** : Extraction d'astéroïdes `0.5/0.5` (+67 % vs autres factions) ; en fin de partie 8J, Apophis termine avec `1 467 crédits` contre `60 615 métal` et `49 681 cristal`.
- **Correction recommandée** : Revoir les ratios de coût en crédits des unités/recherches Goa'uld ou le comportement d'usage du marché (`market_policy`) dans l'IA.

### ANO-26 — 3 sessions logs sans `Teardown` propre et 10 portraits PNG volumineux
- **Statut** : Point de vigilance
- **Gravité** : Faible | **Certitude** : 75 %
- **Fichiers concernés** : Logs `sins2_log_30096.txt`, `sins2_log_16780.txt`, `sins2_log_2216.txt` ; 10 fichiers `textures/sgr_portrait_*_selection.png` (2,12–3,44 Mo chacun).
- **Correction recommandée** : Vérifier si ces 3 sessions étaient des fermetures volontaires ; ré-encoder les 10 PNG de sélection via `oxipng`/`pngquant` (gain ~60–75 % de taille sans perte perceptible).
