# Audit complet du gameplay — Stargate Races 2 : Lore Overhaul (`v8.9.39`)

- **Date de clôture** : 21 décembre 2026  
- **Périmètre vérifié** : 8 factions jouables, 358 définitions d’unités (`277` jouables distinctes), 1 252 entrées de recherches (`1 098` distinctes), 508 capacités (`312` jouables distinctes), 483 composants, 3 403 montages d’armes, 99 scénarios, 32 configurations de départ, 18 journaux de parties réelles.
- **Synchronisation finale validée** : `8 057` fichiers strictement identiques entre le dépôt et l’installation Sins II (SHA-256 `26d1ae05a5f9d7e4106270346eab39d403f633ffb0d6419f4202a5fa7197077b`), **`2 463` JSON valides, `0` erreur, `0` avertissement**.
- **Volume total de simulations exploitées (vague du 21 décembre)** :
  - **`43 200` parties** de référence (`actuel` : `33 600` duels + `9 600` FFA 8 joueurs sur 6 tailles `20p, 40p, 70p, 100p, 150p, 200p`),
  - **`38 880` parties** de variantes isolées appariées (`paliers`, `sauts`, `vitesse`, `combine` : `8 640` chacune + `commun` : `4 320`),
  - **`9 920` parties** de contrôle des sièges et tracés réels (`1 920` miroirs + `8 000` sur 8 cartes du jeu et du mod dont *Les Deux Rives*),
  - **`41 728` combats d’arène** (`28 672` collectifs T1–T4 × 7 variantes + `13 056` duels ciblés),
  - **`34 944` combats d’ouverture** *Rapide* / *Avancé* (`13` configurations × `2 688` combats) et **`3 584` tests de filtres/contres**.

Voir aussi : [FICHES_FACTIONS.md](FICHES_FACTIONS.md) (fiches détaillées des 8 peuples) et [UNIVERS.md](UNIVERS.md) (fidélité Stargate et lisibilité).

---

## 1. Synthèse courte — Par quoi commencer ?

1. **Tous les défauts objectifs détectés par l’audit sont désormais corrigés, validés (`0` erreur) et installés dans Sins II** (voir section 2). Le mod est sain sur les plans JSON, pistes de départ, emplacements de colonies *Avancé*, montées en niveau, habillages, références IA, textes FR/EN et cohérence des déblocages.
2. **Ne pas lancer de rééquilibrage massif à l’aveugle sur la seule moyenne globale** : en Duel (`actuel`), les 8 factions sont déjà groupées entre **`46,5 %` et `54,5 %`**, mais les résultats basculent fortement selon la **taille de carte** (`20p` vs `200p`), le **format** (Duel vs FFA 8j au score) et **deux règles simplifiées du simulateur** (`paliers` payants `+15,3 pts` de dispersion et `vitesse` d’hyperespace `+8,8 pts`).
3. **Les 4 vrais chantiers d’équilibrage à arbitrer ensuite en priorité** (par ordre d’impact) :
   - **Ori en début de partie & FFA** : `11,8 %` en Arène T1, `3,6 %` en FFA (`0,8 %` sur `70p`), et toujours bloqué à `1` planète dans le journal réel de 12 min du 20 déc. (refus `no_planet` sur la raffinerie) — priorité n° 1 à vérifier en partie réelle puis à soutenir sur le T1/expansion.
   - **Courbe extrême par taille (Wraith `20p` vs Tau’ri `20p–40p` / `150p–200p`)** : Wraith à `82,9 %` en `20p` (mais `33,9 %–39,4 %` sur `40p–150p`, et chute à `12,0 %` si la vitesse d’hyperespace est prise en compte) ; Tau’ri à `16,3 %–28,3 %` sur `20p–40p` puis `69,0 %–84,6 %` sur `150p–200p`.
   - **Asgard en combat pur T2/T4 vs hyperespace** : `27,6 %` en Arène T2 et `24,2 %` en T4 nu (`51,2 %` avec armes optionnelles), mais bondit à `83,8 %` en Duel dès qu’on modélise la vitesse d’hyperespace (`vitesse`) — vigilance sur la combinaison vitesse + buffs tactiques.
   - **Ouverture en mode *Avancé*** : Wraith (`99,6 %`) et Asgard (`86,2 %`) écrasent Ori (`6,4 %`) et Asurans (`7,9 %`) ; un rééquilibrage des compositions (et pas du seul ravitaillement) est requis si ce mode est beaucoup joué.

---

## 2. Correctifs objectifs appliqués et vérifiés (`0` anomalie restante)

### Correctifs déjà présents au passage du 21 décembre
- **Montées de niveau** (`ruptures.csv` : **`0`**) : régression de coque et saut de cadence `-90 %` de Sokar niv. 10 corrigés, ainsi que les 10 baisses d’armure niv. 10 (Asgard/Tau’ri) et les baisses sur Titans.
- **Départs *Rapide* et *Avancé*** (`departs_anomalies.csv` : **`0`**) : les `194` anomalies de recherches hors arbre/doublons/parents et les colonies Anciennes attribuées aux autres factions ont été corrigées.
- **Textes de recherches & chiffres d’unités** (`textes_a_corriger.csv` : **`0`**, `bilan_textes.json` : **`0`** chiffre divergent).
- **Armes, unités & ciblage** : portée Flèche Wraith ramenée à `8 000 m`, Hor’kesh retiré de l’arbre/construction de Ba’al, Morphée et Sanctificatrice reclassés `corvette`, frégates Wraith et croiseur Vanir autorisés à les cibler.
- **Carte, IA & Titans** : conflit PNJ Aschen sur *La Couronne des exilés* résolu (`0` conflit), plafond de labos IA relevé `34 → 52` (`26` pts militaires max pour un T4 à `25` max), `1` exotique ultime offert à la recherche pour les 8 factions, chantier Titan Tau’ri débloqué par l’une ou l’autre des deux branches Titan (`700 s` pour l’Héphaïstos).

### Dernier lot de correctifs appliqués lors de la clôture (21 décembre)
| Domaine | Fichier(s) modifié(s) | Correction appliquée | Contrôle après correctif |
|---|---|---|---|
| **Pistes hors limites** | `sgr_wraith.player`, `normal_start_mode.start_mode`, `advanced_start_mode.start_mode` | Wraith `logistics: 1 → 0` (max déclaré `0` sur `swamp`) ; Asgard *Avancé* `mining: 4 → 3` (max déclaré `3` sur `terran`) | `depassements: []` (`0/780`) |
| **Slots colonies *Avancé*** | `advanced_start_mode.start_mode` | Anubis & Ba’al : `2×` défenses plasma (`4 ≤ 5`) + `logistics: 2` (`4 ≤ 5` même sur astéroïdes) ; Wraith : `defense: 0 → 1` (`2 ≤ 5`) | `deficit: {}` (`0/128`) |
| **Hangar Ancien (IA + texte)** | `ancients_orbital_hangar_defense.unit` (L1), `fr/en.localized_text` | Référence IA TEC remplacée par `ancients_pulse_medium` ; précision « après amélioration » pour les 9 tourelles | `aucun groupe identique: 0` |
| **Ha’tak auxiliaire** | `sgr87_aux_goauld_cruiser_hatak.unit_skin` (L1), `.unit`, `unit_skin.entity_manifest`, `fr/en.localized_text` | Habillage, nom (« Ha’tak auxiliaire ») et description dédiés mentionnant `32` sup et `2` escadrilles | `partages: 0` |
| **Portée d’engagement** | `tauri_cruiser_phoenix.unit`, `ancients_cruiser_legatus.unit` | `max_range_weapon_index` aligné sur `tauri_siege_nuke` (`9 200 m`) pour le Phénix et `ancients_citadel_pulse_medium` (`6 200 m`) pour le Legatus *(les brawlers BC-304/Aschens gardent volontairement la portée de leurs batteries principales)* | `portée: 14 → 12` |
| **Cohérence textes & héros** | `fr.localized_text`, `en.localized_text` | Adria `1500 → 665 pén.` ; retrait de l’Apollo de `tauri_research_v7_capital_fleet` ; harmonisation **Daniel Jackson (classe Kvasir)** ; **Triage EN `75% → 90%`** ; Epheus `8 lanceurs de drones` et portées `8 800 / 6 600 m` ; distinction bouclier propre / projection d’**Atlantis** ; 7 descriptions de **DPS** recalées sur les vraies valeurs de base (et max équipé si conditionnel) | `écarts_textes: {}`, `heros: []`, `Errors (0)`, `Warnings (0)` |

---

## 3. Résultats chiffrés — Équilibrage global, par taille, Arène & Tracés réels

### 3.1. Série de référence `actuel` (`43 200` parties : `33 600` Duels + `9 600` FFA 8j)

| Faction | Duel global | `20p` | `40p` | `70p` | `100p` | `150p` | `200p` | FFA 8j (cible 12,5 %) | Arène T1–T4 (`ouverts`) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **Anciens** | 48,0 % | **28,4 %** | **70,6 %** | **64,4 %** | 55,6 % | 37,4 % | **31,6 %** | **21,4 %** *(39,8 % en 20p)* | 58,1 % *(T1: 26 %, T4: 75 %)* |
| **Asgard** | 48,3 % | 59,0 % | 58,4 % | 47,1 % | 41,9 % | 42,6 % | 41,0 % | **16,1 %** | 39,1 % *(T2: 28 %, T4: 24 %)* |
| **Anubis** | 52,8 % | **64,4 %** | **66,9 %** | 58,0 % | 48,1 % | 43,1 % | **36,4 %** | 9,7 % *(4,4 % en 20p)* | **62,1 %** *(T1: 90 %)* |
| **Ba’al** | 50,0 % | 58,6 % | **65,4 %** | 56,8 % | 47,5 % | 41,0 % | **30,9 %** | 10,0 % *(3,3 % en 20p)* | **63,8 %** *(T1: 85 %)* |
| **Wraith** | 46,5 % | **82,9 %** | **33,9 %** | **35,9 %** | 39,4 % | 38,8 % | 48,4 % | **21,6 %** *(28,3 % en 70p)* | 47,8 % |
| **Tau’ri** | 46,7 % | **28,3 %** | **16,3 %** | **34,4 %** | 47,8 % | **69,0 %** | **84,6 %** | 11,9 % | 41,2 % |
| **Asurans** | 54,5 % | **36,3 %** | 42,4 % | 53,9 % | **67,0 %** | **66,9 %** | 60,6 % | **5,7 %** *(2,6 % en 70p)* | 49,2 % |
| **Ori** | 53,0 % | 42,3 % | 46,1 % | 49,4 % | 52,7 % | **61,1 %** | **66,6 %** | **3,6 %** *(0,8 % en 70p)* | 38,6 % *(T1: **11,8 %**)* |

- **Dispersion globale (`actuel`)** : `24,45 %` en Duel, `44,56 %` en FFA, **`34,50 %`** à poids égal (`dispersion.csv`).
- **Matchups les plus asymétriques en Duel (moyenne sur 6 tailles)** : aucune paire ne dépasse `60 %` en moyenne globale (max `59,4 %` Asurans vs Wraith, `59,3 %` Asurans vs Tau’ri, `58,0 %` Ori vs Tau’ri) — les déséquilibres sont avant tout **liés à la taille de carte et au tempo**, pas à un contre absolu sur toute la courbe.
- **Éliminations vs Score** : `86,0 %` d’éliminations en Duel `20p` et `40,8 %` en `40p`, mais **`1,6 %` en `70p`**, **`0,4 %` en `100p`**, **`0,0 %` en `150p–200p`** et **`0,02 %` (`2/9 600`) en FFA**. En Duel au score, le territoire explique `94–100 %` du gagnant (`accord_scores.csv`).

### 3.2. Contrôle des sièges et 8 tracés réels (`9 920` parties — `controle_sieges.csv`, `cartes_factions.csv`)
- **Biais de siège éliminé** : en miroirs symétriques, l’amplitude entre siège 1 et siège 2 est de `0,0` à `6,25 pts` (`48,1 % – 53,1 %`) sur les 6 tailles ; sur *Les Deux Rives*, `52,2 % / 47,8 %` (original), `48,2 % / 51,8 %` (inversé), `50,4 % / 49,6 %` (mélangé). Seule la carte vanilla *Le front* (degrés de capitales asymétriques `6` vs `2`) montre un avantage géographique réel de siège (`37,8 %` vs `62,2 %`).
- **Résultats sur les 4 duels à tracés réels** (*Face-à-face*, *Lutte de pouvoir*, *Les Deux Rives*, *Le front*) : **Wraith** y domine massivement (`71,8 % – 94,6 %`), tandis que **Ori** y souffre beaucoup (`8,9 % – 17,1 %` sur les 3 cartes courtes, `46,1 %` sur *Les Deux Rives*). En FFA sur les 4 grandes cartes réelles (*Titans de Cimtar*, *Tous comme un*, *Exavorta*, *Ashred*), **Wraith (`20–34,7 %`)** reste premier partout et **Ori (`3,8–7,8 %`) / Asurans (`4,1–9,4 %`)** ferment la marche.

### 3.3. Arène tactique T1–T4 (`28 672` combats — `arene.csv`)
| Variante Arène | Anciens | Asgard | Anubis | Ba’al | Wraith | Tau’ri | Asurans | Ori |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **`ouverts` (armes de base)** | 58,1 % | 39,1 % | 62,1 % | 63,8 % | 47,8 % | 41,2 % | 49,2 % | 38,6 % |
| **`options` (+ montages conditionnels)** | 56,3 % | **49,2 %** | 61,1 % | 63,1 % | 49,4 % | 38,3 % | 46,0 % | 36,7 % |
| **`sans_escadres`** | 58,8 % | 45,0 % | 63,5 % | 64,9 % | **33,2 %** | 45,6 % | 50,1 % | 38,9 % |
| **`sans_capacites`** | 56,7 % | **33,0 %** | **72,8 %** | 67,1 % | 47,4 % | 36,5 % | 46,1 % | 40,5 % |
| **`portee_max` (index d’approche)** | 52,6 % | 37,5 % | 65,1 % | 66,0 % | **54,5 %** | 41,0 % | 48,5 % | 34,8 % |

---

## 4. Sensibilité aux hypothèses du simulateur (`38 880` parties appariées — `comparaisons.csv`, `classements.csv`)

L’appariement par graine et bootstrap (`999` répétitions) révèle **deux mécaniques majeures** qui modifient profondément le diagnostic par rapport au simulateur de base :

| Variante vs `actuel` | Dispersion (`actuel` → variante) | Écart `[IC 95 %]` | Verdict | Principaux mouvements de factions (Duel / FFA) |
|---|---:|---:|---|---|
| **`paliers`** *(coût + délai des paliers civ/mil)* | `34,9 % → 50,2 %` | **`+15,29`** `[+11,35 ; +17,60]` | **Impact majeur** | Anubis `+18,5` / Ba’al `+24,0` en Duel ; Wraith `+12,5` en FFA (`34,1 %`) ; **Ori `-21,7` en Duel (`31,4 %`)** et `1,8 %` en FFA ; Tau’ri `-6,1` / `-4,7` |
| **`vitesse`** *(hyperespace du vaisseau le plus lent)* | `34,9 % → 43,7 %` | **`+8,82`** `[+4,93 ; +11,81]` | **Impact majeur** | **Asgard `+35,5` en Duel (`83,8 %`)** & `+8,3` en FFA ; Anciens `+14,4` ; Asurans `+11,3` ; **Wraith `-34,5` (`12,0 %`)** ; **Tau’ri `-17,5` (`29,2 %`)** |
| **`combine`** *(`paliers` + `sauts` + `vitesse`)* | `34,9 % → 48,6 %` | **`+13,73`** `[+9,06 ; +16,51]` | **Impact majeur** | Asgard **`81,9 %`**, Asurans `63,1 %`, Ba’al `63,0 %`, Anubis `61,7 %`, Anciens `61,1 %` vs Ori `35,4 %`, **Tau’ri `24,2 %`**, **Wraith `9,6 %`** |
| **`sauts`** *(distance réelle en nombre de sauts)* | `34,9 % → 33,7 %` | `-1,15` `[-4,32 ; +1,96]` | Non significatif globalement | Tau’ri monte (`61,2 %`), Anciens baisse (`39,2 %`) |
| **`commun`** *(plafond 90 min au lieu de 120 min sur `100p–200p`)* | `34,9 % → 35,3 %` | `+0,44` `[-1,24 ; +1,76]` | Non significatif globalement | Fort effet local en `200p` : Wraith `75,0 %` (90 min) vs `48,4 %` (120 min) |

**Conséquence méthodologique clé** : avant de lancer une nouvelle passe d’équilibrage dans le mod, il est vivement conseillé d’intégrer dans [scripts/simulator/match_engine.mjs](../../../scripts/simulator/match_engine.mjs) le **coût/délai des paliers** et la **vitesse d’hyperespace réelle** (ainsi qu’un indicateur de destruction distinct du score aux PV restants dans `combat_engine.mjs`), puis de valider en **partie réelle Sins II** les deux cas où le simulateur et les journaux divergent le plus (ouverture IA Ori et rythme d’expansion Wraith/Goa’uld).

---

## 5. Limites connues et points à vérifier en partie réelle Sins II

1. **Ouverture IA Ori** : dans le journal du 20 déc. (12 min), l’IA Ori reste bloquée à `1` planète (refus `no_planet` sur la raffinerie exotique), alors que le simulateur la fait coloniser en `1–2 min`. À observer en partie réelle `v8.9.39` post-correctifs.
2. **Raffineries exotiques sur planète mère** : Goa’uld (`-7` slots) et Wraith (`-11` slots) nécessitent toujours une 2ᵉ planète ou des bonus pour poser leur raffinerie orbitale ; vérifier que l’IA Wraith utilise bien son module de raffinage mobile sur Ruche.
3. **Capacités non classées par le simulateur** : sur `312` capacités jouables, `91` sont modélisées dans le simulateur de combat ; les mécaniques spéciales (capture Asurane `seize_control`, aura/sermon Ori, bouclier d’Atlantis en rayon, arme de dislocation `sgr_ability_arg_disruptor`) restent à juger en jeu réel.
4. **Mode *Avancé*** : toutes les erreurs de recherche, pistes et slots de colonies sont corrigées, mais l’écart de puissance des flottes de départ (Wraith `99,6 %` vs Ori `6,4 %` / Asurans `7,9 %`) reste un choix d’équilibrage à arbitrer si ce mode est utilisé en multijoueur.
