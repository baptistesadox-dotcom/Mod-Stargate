# Annexe B — Tableaux Quantitatifs d'Équilibrage, Factions, NPCs et Télémétrie IA

Toutes les valeurs ci-dessous ont été extraites directement du système de fichiers virtuel résolu à 4 couches (`SGR2_Lore_Overhaul > Stargate Races 2 > M.E.M Framework > Sins2 2.20.0.0`) par les scripts présents dans [`scripts/`](./scripts/).

---

## B.1 Comparaison macro-économique (8 factions Stargate vs 3 factions Vanilla)

| Faction | Départ Cr/M/C | Supply min → max | Unités | Struct. | Chasseurs | Items V/P | Techs (Mil/Civ) | Extraction M/C | Commerce | Victoire (obj / délai) | Tag diplo |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `sgr_ancients` | 4500/950/850 | 120 → 1 800 | 21 | 18 | 2 | 50 / 23 | **183** (106/77) | 0.3 / 0.3 | 2.5 / 1.25 / 1.25 | 3 / 1 200 s | `ancient` |
| `sgr_asgard` | 4500/950/850 | 140 → 1 750 | 20 | 16 | 0 | 42 / 22 | **177** (95/82) | 0.3 / 0.3 | Aucun | 5 / **1 800 s** | `friendly` |
| `sgr_goauld` | 4500/950/850 | 150 → **2 200** | 15 | 14 | 1 | 49 / 30 | **165** (81/84) | **0.5 / 0.5** | 2.3 / 1.15 / 1.10 | 5 / **5 s** | **Absent** |
| `sgr_goauld_baal` | 4500/950/850 | 150 → **2 200** | 13 | 14 | 1 | 49 / 30 | **162** (78/84) | **0.5 / 0.5** | 2.3 / 1.15 / 1.10 | 5 / **5 s** | **Absent** |
| `sgr_wraith` | 4500/950/850 | 100 + planètes | 17 | 12 | 1 | 42 / **4** | **122** (77/45) | 0.3 / 0.3 | Aucun | 3 / 1 200 s | `imperialist` |
| `sgr_asurans` | 4500/950/850 | 140 → 2 000 | 23 | 19 | 1 | 25 / 13 | **142** (74/68) | 0.3 / 0.3 | 1.3 / 0.75 / 0.75 | 3 / 1 200 s | `xenophobe` |
| `sgr_ori` | 4500/950/850 | 110 → **1 650** | 14 | 17 | 2 | 24 / 13 | **141** (71/70) | 0.3 / 0.3 | 2.0 / 1.00 / 1.00 | 3 / 1 200 s | `zealot` |
| `sgr_tauri` | 4500/950/850 | 130 → 1 900 | **26** | **24** | 2 | 27 / 13 | **149** (84/65) | 0.3 / 0.3 | 2.2 / 1.00 / 1.00 | 3 / 1 200 s | `diplomatic` |
| *TEC Loyaliste (Base)* | *1000/400/250* | *100 → 2 000* | *20* | *18* | *2* | *54 / 35* | *219 (122/97)* | — | — | *Vanilla* | — |
| *Advent Loyal. (Base)* | *1000/400/250* | *100 → 2 000* | *21* | *18* | *2* | *44 / 31* | *203 (109/94)* | — | — | *Vanilla* | — |
| *Vasari Loyal. (Base)* | *0/2400/3000* | *120 → 2 400* | *20* | *16* | *2* | *54 / 28* | *200 (104/96)* | — | — | *Vanilla* | — |

---

## B.2 Tableau comparatif des 9 Titans Stargate (vs 3 Titans Vanilla, niveau 1)

*Note : EHP@500 = `Coque + Bouclier + Armure × (1 + max(0, Résistance_Armure - 500)/100)`. DPS sans burst = `somme(dégâts/recharge)` ; entre parenthèses : avec multiplicateur `burst_pattern` racine.*

| Faction | Titan | Supply | Coût (Cr/M/C + Ex) | Coque / Armure (str) / Bouclier | **EHP@500** | Regen B/C | **DPS** (burst) | Pén. moy. | Bypass | Portée | Esc. | **Vitesse** |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Anciens | `ancients_titan_atlantis` | 255 | 20625/6875/5500 (+13) | 9760 / 2880 (110) / 62500 | **75 140** | 15 / 5 | 350,2 | 920 | **70 %** | 6 600 | 0 | 575 |
| Tau'ri | `tauri_titan_hephestus` | 245 | 26740/5150/3885 (+7) | 24500 / 15500 (280) / 32500 | **72 500** | **30,5** / 4 | 413,1 | 705 | 1 % | 8 800 | 6 | **1 250** |
| Ori | `ori_adria_titan` | 285 | — | 10500 / 5000 (195) / 21500 | 37 000 | — | 343,4 | 934 | 0 % | — | **10** | 575 |
| Asurans | `asurans_titan_epheus` | 265 | 19000/4875/4875 (+7) | 9600 / 5200 (190) / 19500 | 34 300 | 18,8 / 5 | 323,6 | **1 009** | 6 % | 8 800 | 8 | 575 |
| Tau'ri | `tauri_bc305_titan` | 245 | 18500/4250/3875 (+7) | 9800 / 5800 (194) / 17500 | 33 100 | 20,3 / 4 | **305,1** | 923 | 11 % | 9 200 | 6 | **1 250** |
| Asgard | `asgard_titan_thor` | 250 | 18750/5000/6250 (+13) | 3540 / 3600 (173) / 19500 | 26 640 | 19,2 / 4 | 804,3 (**1 236**) | 531 | 0 % | 8 500 | 0 | **1 250** |
| Ba'al | `goauld_titan_baal` | 220 | 27000/7600/5600 (+7) | 10055 / 5027 (149) / 9118 | 24 200 | 13,8 / 6 | **1 065,0** | 578 | 0 % | 8 000 | 0 | 650 |
| Goa'uld | `goauld_titan_anubis` | 220 | 27000/7600/5600 (+7) | 9041 / 4520 (149) / 8130 | 21 691 | 13,8 / 6 | **1 187,2** | 593 | 0 % | 8 000 | 0 | 650 |
| Wraith | `wraith_titan_superhive` | **300** | 24000/7250/4750 (+15) | 12800 / 6300 (207) / **0** | **19 100** | 0 / **16,6** | **1 120,2** | 520 | 0 % | **12 000** | 0 | 500 |
| *TEC (Base)* | *`trader_loyalist_titan`* | *150* | *9600/2900/1900 (+7)* | *14520 / 5000 (130) / 6000* | *25 520* | *10 / 6* | *1 154,7* | *425* | *0 %* | *12 000* | *0* | *575* |
| *Advent (Base)* | *`advent_loyalist_titan`* | *150* | *7500/2500/3000 (+7)* | *12500 / 1850 (100) / 11000* | *25 350* | *10 / 6* | *244,5* | *370* | *0 %* | *8 000* | *0* | *625* |
| *Vasari (Base)* | *`vasari_loyalist_titan`* | *150* | *0/5300/4300 (+7)* | *15880 / 4140 (90) / 8260* | *28 280* | *10 / 6* | *786,0* | *552* | *7 %* | *10 000* | *0* | *540* |

---

## B.3 Comparaison des Bases stellaires (niveau de base, hors modules)

| Faction | Unité | Coût (Cr/M/C + Ex) | Coque / Armure (str) / Bouclier | **EHP@500** | **DPS base** | Pén. moy. | Portée | Esc. | Items SB |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Asgard | `asgard_starbase` | 7070/1840/1695 (+4) | 2240 / 2240 (120) / 37500 | **41 980** | **1 435,2** | 470 | 12 000 | 0 | 19 |
| Anciens | `ancients_starbase` | 5980/1795/1195 (+2) | 11800 / 7080 (165) / 12200 | 31 080 | **1 049,1** | 569 | **15 000** | 3 | 20 |
| Wraith | `wraith_starbase` | 3640/910/680 (+2) | 9600 / 4720 (165) / 0 | 14 320 | **948,0** | 380 | 12 000 | **12** | 18 |
| Goa'uld / Ba'al | `goauld_starbase` | 3200/935/665 (+2) | 5782 / 2891 (110) / 5040 | 13 713 | **800,0** | 315 | 10 000 | 6 | 19 |
| Ori | `ori_starbase` | — | 9800 / 5200 (170) / 16500 | 31 500 | **316,0** | **1 022** | — | 4 | 11 |
| Asurans | `asurans_starbase_gaia` | 4000/1200/800 (+2) | 9500 / 5200 (165) / 14500 | 29 200 | **183,8** | 950 | 8 800 | 4 | 12 |
| Tau'ri | `tauri_starbase_hades` | — | 8500 / 5200 (165) / 11000 | 24 700 | **104,2** | 483 | — | 4 | 11 |

---

## B.4 Comparaison complète des Escadrilles de Chasseurs / Bombardiers

| Faction | Unité | Taille esc. | Temps constr. | DPS unitaire | **DPS escadrille** | EHP unitaire | **EHP escadrille** | Pén. | Bypass | Vitesse |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Tau'ri | `tauri_f302_bomber` | 4 | 50 s | 42,3 | **169,1** | 160 | 640 | 160 | 0 % | 900 |
| Ori | `ori_bomber` | 6 | 40 s | 17,1 | **102,4** | 235 | **1 410** | **540** | 0 % | 1 000 |
| Tau'ri | `tauri_f302` | 4 | 40 s | 19,3 | **77,1** | 110 | 440 | 160 | 0 % | 1 750 |
| Ori | `ori_fighter` | 4 | 40 s | 9,1 | 36,3 | 165 | 660 | 165 | 0 % | 1 750 |
| Goa'uld / Ba'al | `goauld_interceptor_deathglider` | 5 | 30 s | 7,0 | 35,0 | 75 | 375 | 50 | 0 % | 1 500 |
| Wraith | `wraith_strikecraft_dart` | 4 | 40 s | 8,0 | 32,0 | 110 | 440 | 175 | 0 % | 1 750 |
| Asurans | `asurans_replicator_spider` | 4 | **12 s** | 8,0 | 32,0 | 105 | 420 | 175 | 0 % | 1 750 |
| Anciens | `ancients_shuttle` | **1** | **75 s** | 18,0 | **18,0** | 560 | 560 | 100 | 0 % | 1 500 |
| Anciens | `ancients_puddlejumper` | **1** | **75 s** | 18,0 | **18,0** | 400 | 400 | **860** | **70 %** | 900 |
| Asgard | *(Aucun — fidèle au canon)* | — | — | — | — | — | — | — | — | — |

---

## B.5 Médianes par classe et principaux outliers statistiques (hors Titans)

| Classe (nb unités) | Médiane DPS/Sup | Médiane EHP400/Sup | Médiane DPS/1k Coût | Médiane Pén. | Médiane Vitesse |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `corvette` (10) | 3,55 | 250,1 | 28,38 | 317 | 1 000 |
| `frigate` (21) | 2,56 | 277,7 | 18,00 | 357 | 1 000 |
| `cruiser` (44) | 2,97 | 271,2 | 22,54 | 396 | 750 |
| `mem_superheavy_cruiser` (9) | 2,65 | 140,8 | 28,59 | 474 | 800 |
| `capital_ship` (46) | 2,87 | 164,0 | 12,46 | 520 | 800 |
| `titan` (9) | 1,69 | 129,4 | 6,25 | 705 | 650 |

**Outliers majeurs signalés par l'analyse statistique** :
- `wraith_frigate_scourge` (14 sup) : **6,38 DPS/sup** (2,5× médiane) et **54,33 DPS/1k coût** (3,0× médiane).
- `wraith_cruiser_destroyer` (50 sup) : **6,20 DPS/sup** (2,3× médiane).
- `wraith_capital_hiveship` & `wraith_cruiser_todd_hive` (95 sup) : **40,55 DPS/1k coût** (3,25× médiane).
- `asurans_cruiser_tantillus` (25 sup) : **660,8 EHP/sup** (2,4× médiane croiseur — 16 519 EHP pour 25 supply).
- `goauld_frigate_utility1` (6 sup) : **639,2 EHP/sup** (2,3× médiane frégate — 3 835 EHP pour 6 supply).
- `ancients_corvette_covert_puddlejumper` (6 sup) : **72,5 EHP/sup** (3,4× sous la médiane corvette — 435 EHP).

---

## B.6 Inventaire des 9 Factions Mineures (NPCs)

| ID | Nom FR | Type remplissage | Unités | Colonise | Récompenses rép. (lv0 → lv3) | Anomalies identifiées |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| `sgr_npc_aschen` | Aschens | Ennemi | 4 | Oui | 4 (lv0,1,2,3) | Propre |
| `sgr_npc_asurans` | Asurans | Ennemi | 10 | Non | 4 (lv0,1,2,3) | **ANO-01** (`base_code_command` cassé) ; doublon avec joueur `sgr_asurans` |
| `sgr_npc_ursini` | Collectif Ursini | Ami | 1 | Oui | 4 (lv0,1,2,3) | **ANO-04** (portrait/icon texture brute) |
| `sgr_npc_tollan` | Curie Tollan | Ami | 1 (`asgard_cruiser_forseti`) | Oui | 4 (lv0,1,2,3) | **ANO-04** ; vaisseau Asgard peu canon |
| `sgr_npc_nakai` | Flotte Nakai & Menaces | Ennemi | 4 | Non | 4 (lv0,1,2,3) | **ANO-04** (portrait/icon texture brute) |
| `sgr_npc_travelers` | Les Voyageurs | Ami | 3 | Oui | 4 (lv0,1,2,3) | **ANO-03** (`color_group` inexistant) + **ANO-04** |
| `sgr_npc_ori_crusade` | Croisade Ori | Ennemi | 5 | Non | **2** (lv0, lv2) | **ANO-12** (13 warnings enchères/partie, lv1/lv3 absents) |
| `sgr_npc_free_jaffa` | Nation Jaffa Libre | Ami | 1 (`hatak`) | Oui | 4 (lv0,1,2,3) | **ANO-03** (`color_group` inexistant) + **ANO-04** |
| `pirate_npc` | Alliance Lucienne | Ennemi (pirate) | 3 (armes Luciennes) | Non | 4 (lv0,1,2,3) | Propre (surcouche réussie du slot pirate) |

---

## B.7 Télémétrie IA réelle (Match 8 joueurs, 2h15 — `sins2_log_333_[2026-12-17][16-04-38]_29488.txt`)

| Joueur | Faction | Stalls totaux | Détail stalls (`planet/ship/cap/idle`) | État fin de match (Cr / M / C) | Statut final |
| :--- | :--- | :---: | :---: | :---: | :---: |
| sadox (Humain) | `sgr_tauri` | — | — | 200 981 / 40 023 / 38 375 | Actif |
| Les Véritables | `sgr_ori` | **82** | 24 / 22 / 21 / 15 (jusqu'à **3 606 s**) | 61 507 / 82 777 / 62 707 | Actif (bloqué) |
| Réplicateurs hum. | `sgr_asurans` | **44** | 22 / 5 / 0 / 17 | 500 / 0 / 0 | **Éliminé** |
| Apophis | `sgr_goauld` | **35** | 21 / 2 / 6 / 6 | **1 468** / **60 615** / **49 682** | Actif |
| Sokar | `sgr_goauld_baal` | **30** | 20 / 2 / 0 / 8 | 0 / 0 / 0 | **Éliminé** |
| Ruche Malveri | `sgr_wraith` | 6 | 6 / 0 / 0 / 0 | 668 / 508 / 20 021 | Actif (1 342 sup à 56m) |
| Créateurs | `sgr_ancients` | 2 | 2 / 0 / 0 / 0 (8/540 sup à 56m) | 305 / 6 685 / 7 117 | Actif |
| Aesir | `sgr_asgard` | 0 | 0 | 679 / 12 057 / 8 374 | Actif |
