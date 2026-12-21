# Fiches détaillées des 8 factions — Audit gameplay (`v8.9.39`)

Toutes les mesures proviennent de la campagne complète du 21 décembre ([RAPPORT_FINAL.md](RAPPORT_FINAL.md)) : `43 200` matchs `actuel`, `38 880` matchs de variantes (`paliers`, `sauts`, `vitesse`, `combine`, `commun`), `9 920` tests de sièges/tracés réels, `28 672` combats d’Arène T1–T4, `34 944` combats d’ouverture *Rapide*/*Avancé* et `89` parcours IA issus de journaux réels.

---

## 1. Anciens (`sgr_ancients`)

- **Identité & fidélité Stargate** : flotte d’élite à drones, boucliers puissants et technologies uniques (*Atlantis*, *Destinée*, *Orion*). Fidélité solide ; la distinction entre le bouclier propre d’Atlantis (`35 650`) et sa projection en dôme (`9 000–21 000 m`), ainsi que le texte EN de *Triage* (`90 %`) et la baie de hangars (`ancients_pulse_medium` + « après amélioration »), sont désormais corrigés.
- **Performances (`actuel`, 43 200 matchs)** :
  - **Duel** : **`48,0 %`** global — très polarisé : `20p: 28,4 %` | `40p: 70,6 %` | `70p: 64,4 %` | `100p: 55,6 %` | `150p: 37,4 %` | `200p: 31,6 %`.
  - **FFA 8j** : **`21,4 %`** *(cible 12,5 %)* — domine surtout les cartes compactes (`20p: 39,8 %`, `40p: 22,2 %`), reste fort partout (`14,2 %–18,9 %`).
  - **Tracés réels** : fort sur *Le front* (`66,1 %`) et *Face-à-face* (`59,3 %`), faible sur *Les Deux Rives* (`22,1 %`) ; équilibré en FFA réel (`10,3 %–13,8 %`).
  - **Arène T1–T4 (`ouverts`)** : **`58,1 %`** — creux net en **T1 (`26,0 %`)**, puis très puissant en **T2 (`72,4 %`)**, **T3 (`58,7 %`)** et **T4 (`75,3 %`)**.
- **Sensibilité simulateur** : monte fortement avec la **vitesse d’hyperespace** (`vitesse`: `62,4 %` Duel / `23,8 %` FFA ; `combine`: `61,1 %` / `21,2 %`) ; baisse sous `sauts` (`39,2 %`).
- **Diversité de flotte & IA** : concentration la plus élevée après Ba’al (**`74,0 %`** sur `ancients_frigate_light` `47,7 %` + `ancients_battlecruiser` `26,4 %` ; `6/21` unités jamais produites dont `ancients_adamas`, `ancients_destiny`, `ancients_cruiser_legatus`). Le Legatus a maintenant son `max_range_weapon_index` aligné sur `6 200 m`.
- **Correctifs appliqués** : `Triage` EN (`90 %`), `ancients_orbital_hangar_defense` (arme IA + texte « après amélioration »), `Legatus` (`max_range_weapon_index: 2`), textes bouclier/projection d’Atlantis.
- **Pistes d’équilibrage futures** : lisser le contraste **T1 faible (`26 %`) / T2–T4 dominant (`72–75 %`)** et la chute en Duel `150p–200p` (`32–37 %`), tout en surveillant la domination en FFA `20p` (`39,8 %`).

---

## 2. Asgard (`sgr_asgard`)

- **Identité & fidélité Stargate** : flotte rapide, boucliers haute technologie, faisceaux plasma et contrôle temporel. L’incohérence de nom du héros (**Daniel Jackson** annoncé en recherche vs **Kvasir** en chantier) est corrigée en **« Daniel Jackson (classe Kvasir) »** en FR et EN.
- **Performances (`actuel`, 43 200 matchs)** :
  - **Duel** : **`48,3 %`** global — courbe régulière mais déclinante avec la taille : `20p: 59,0 %` | `40p: 58,4 %` | `70p: 47,1 %` | `100p: 41,9 %` | `150p: 42,6 %` | `200p: 41,0 %`.
  - **FFA 8j** : **`16,1 %`** — solide sur `20p–150p` (`15,4 %–20,7 %`), plus modéré en `200p` (`10,7 %`).
  - **Tracés réels** : équilibré (`37,5 %–55,4 %` en Duel ; `9,4 %–22,5 %` en FFA).
  - **Arène T1–T4 (`ouverts`)** : **`39,1 %`** — bon en T1 (`53,4 %`) et T3 (`51,3 %`), faible en **T2 (`27,6 %`)** et **T4 nu (`24,2 %`)**, mais remonte fortement à **`49,2 %`** global (`51,2 %` en T4) dès que les armes optionnelles (Thor) sont actives (`options`). Très dépendant des capacités (`33,0 %` en `sans_capacites`).
- **Sensibilité simulateur** : **alerte majeure sur `vitesse` et `combine`** — la vitesse d’hyperespace Asgard propulse la faction à **`83,8 %`** en Duel (`vitesse`) et **`81,9 %`** (`combine`) ! À l’inverse, `paliers` seuls la freinent (`41,0 %` Duel / `9,8 %` FFA).
- **Diversité de flotte & IA** : **meilleure diversité des 8 factions** (`37,2 %` sur le top 2 : `asgard_frigate_antifighter` `20,0 %` + `asgard_frigate_long_range` `17,2 %` ; seulement `3/20` unités non construites dont `asgard_capital_oneill`). En mode *Avancé*, l’ouverture est très forte (`86,2 %` en arène).
- **Correctifs appliqués** : indice `mining: 4 → 3` en mode *Avancé* ; harmonisation **Daniel Jackson (classe Kvasir)** en FR/EN.
- **Pistes d’équilibrage futures** : ne **pas** buffer les Asgard tant que l’impact réel de leur vitesse d’hyperespace n’est pas contrôlé en partie réelle ; si ajustement il y a, transférer un peu de puissance du T4 optionnel/hyperespace vers le T2 de base (`27,6 %`).

---

## 3. Goa’uld d’Anubis (`sgr_goauld`)

- **Identité & fidélité Stargate** : essaims disciplinés de Tel’tak/Ha’tak, technologies volées aux Anciens, croiseur d’assaut Kull (exclusivité thématique justifiée) et super-vaisseau d’Anubis. Sokar niv. 10 et les textes/DPS du Titan sont corrigés.
- **Performances (`actuel`, 43 200 matchs)** :
  - **Duel** : **`52,8 %`** global — profil tempo/mid-game marqué : `20p: 64,4 %` | `40p: 66,9 %` | `70p: 58,0 %` | `100p: 48,1 %` | `150p: 43,1 %` | `200p: 36,4 %`.
  - **FFA 8j** : **`9,7 %`** — fragile sur `20p` (`4,4 %`), proche de la cible sur `40p–200p` (`10,0 %–12,5 %`).
  - **Tracés réels** : très fort sur *Lutte de pouvoir* (`81,8 %`) et *Les Deux Rives* (`64,3 %`), faible sur *Le front* (`25,4 %`).
  - **Arène T1–T4 (`ouverts`)** : **`62,1 %`** — écrase le **T1 (`90,0 %`)**, fort en T2 (`60,0 %`) et T4 (`55,8 %`), plus prenable en T3 (`42,8 %`). Très fort même sans capacités (`72,8 %`).
- **Sensibilité simulateur** : **gros bénéficiaire des `paliers` payants** (`71,3 %` en Duel !), et fort en `combine` (`61,7 %` Duel / `20,1 %` FFA) grâce à des seuils de paliers moins coûteux (`15` pts T4).
- **Diversité de flotte & IA** : `65,8 %` sur `goauld_cruiser_hatak` (`35,9 %`) + `goauld_corvette_teltak` (`29,9 %`), plus `11,6 %` sur `hatak_anubis` (`4/15` jamais construites dont `alkesh`, `ra`). Angle mort assumable contre les corvettes sur `jantak` et `kull_assault` (à escorter). Raffinerie exotique impossible sur planète mère seule (`-7` slots).
- **Correctifs appliqués** : colonies *Avancé* (`2×` défenses + `logistics: 2`, `0` déficit), skin/texte dédié pour le **Ha’tak auxiliaire**, DPS réel du Titan d’Anubis (`387` base / `833` équipé).
- **Pistes d’équilibrage futures** : réduire légèrement la domination pure du **T1 (`90 %`)** et soutenir un peu le **late-game `150p–200p` (`36–43 %`)** ; vérifier l’accès à la raffinerie exotique en 1 planète.

---

## 4. Goa’uld de Ba’al (`sgr_goauld_baal`)

- **Identité & fidélité Stargate** : doctrine industrielle, clonage et logistique impériale, sans le croiseur Kull d’Anubis. Le **Hor’kesh** (ancien clone surpuissant du Jan’tak) a été retiré du catalogue et de l’arbre.
- **Performances (`actuel`, 43 200 matchs)** :
  - **Duel** : **`50,0 %`** global — très proche d’Anubis mais un peu plus bas en très grande carte : `20p: 58,6 %` | `40p: 65,4 %` | `70p: 56,8 %` | `100p: 47,5 %` | `150p: 41,0 %` | `200p: 30,9 %`.
  - **FFA 8j** : **`10,0 %`** — faible en `20p` (`3,3 %`), bien calé sur `40p–200p` (`10,1 %–12,4 %`).
  - **Tracés réels** : même profil qu’Anubis (`81,1 %` *Lutte de pouvoir*, `67,1 %` *Les Deux Rives*, `21,4 %` *Le front* ; FFA `8,1 %–15,9 %`).
  - **Arène T1–T4 (`ouverts`)** : **`63,8 %`** (1ʳᵉ moyenne d’arène) — `T1: 84,9 %`, `T2: 64,7 %`, creux en `T3: 35,0 %`, très fort en `T4: 70,0 %`.
- **Sensibilité simulateur** : comme Anubis, explose sous `paliers` (`74,1 %` Duel) et `combine` (`63,0 %` Duel / `20,0 %` FFA).
- **Diversité de flotte & IA** : concentration maximale du mod (**`76,9 %`** sur `goauld_cruiser_hatak` `47,5 %` + `goauld_corvette_teltak` `29,4 %` ; `4/13` jamais construites). Dans le combat ciblé `contres.csv`, le `goauld_cruiser_jantak` ne fait `0` dégât aux corvettes (son `64/64` contre la corvette Wraith était un artefact de score aux PV restants).
- **Correctifs appliqués** : colonies *Avancé* (`2×` défenses + `logistics: 2`, `0` déficit), skin/texte dédié pour le **Ha’tak auxiliaire**.
- **Pistes d’équilibrage futures** : distinguer un peu plus la courbe de Ba’al de celle d’Anubis (notamment compenser le creux **T3 `35 %`** et le **Duel `200p` `30,9 %`** par son identité industrielle/économique plutôt que de la puissance T1 brute).

---

## 5. Wraith (`sgr_wraith`)

- **Identité & fidélité Stargate** : ruches organiques sans boucliers, chasse/moisson de population, clonage E2PZ et Super-Ruche. La portée aberrante de `86 000 m` sur la Flèche et les textes de la Super-Ruche sont corrigés.
- **Performances (`actuel`, 43 200 matchs)** :
  - **Duel** : **`46,5 %`** global — courbe en « U » très marquée : **`20p: 82,9 %`**, puis chute sur `40p: 33,9 %` | `70p: 35,9 %` | `100p: 39,4 %` | `150p: 38,8 %`, remontée en `200p: 48,4 %` *(et `75,0 %` si cap à 90 min dans `commun`)*.
  - **FFA 8j** : **`21,6 %`** (1ᵉʳ ex-æquo avec les Anciens) — domine `70p–200p` (`21,8 %–28,3 %`).
  - **Tracés réels** : **ultra-dominant** partout (`71,8 %–94,6 %` sur les 4 cartes Duel ; `20,0 %–34,7 %` sur les 4 cartes FFA !).
  - **Arène T1–T4 (`ouverts`)** : **`47,8 %`** — très bien équilibré sur les 4 paliers (`41,4 % / 51,0 % / 57,1 % / 41,6 %`), fortement porté par ses escadrilles (`33,2 %` en `sans_escadres`).
- **Sensibilité simulateur** : **alerte majeure opposée aux Asgard** — dès qu’on modélise la vitesse d’hyperespace réelle (`vitesse`), Wraith s’effondre de `46,5 %` à **`12,0 %`** en Duel (`9,6 %` en `combine`) ! Sous `paliers` seuls, Wraith grimpe au contraire à **`34,1 %`** en FFA.
- **Diversité de flotte & IA** : `55,9 %` sur `wraith_corvette_anticorvette` (`37,0 %`) + `wraith_cruiser_battlecruiser` (`18,9 %`) + `hiveship` (`13,6 %`). En mode *Avancé*, les 2 Ruches de départ écrasent l’ouverture (`99,6 %`). Raffinerie orbitale impossible sur planète mère seule (`-11` slots), compensée en théorie par la raffinerie mobile sur Ruche.
- **Correctifs appliqués** : `logistics: 1 → 0` sur planète mère `swamp` (`sgr_wraith.player` + `normal_start_mode`), `defense: 0 → 1` sur colonies *Avancé* (`0` déficit), DPS réel de la Super-Ruche (`589` base / `938` équipé).
- **Pistes d’équilibrage futures** : vérifier en partie réelle le tempo Wraith (extrêmement fort en `20p`, tracés réels et *Avancé*, mais très pénalisé si leur hyperespace réel est trop lent face aux autres peuples).

---

## 6. Tau’ri (`sgr_tauri`)

- **Identité & fidélité Stargate** : progression technologique marquée (du Prométhée/railguns aux BC-304 plasma Asgard et Titans *BC-305 George Hammond* / *Héphaïstos*). Le double verrou caché du chantier Héphaïstos a été levé, et la fausse promesse de l’USS Apollo dans *Flotte Capitale Tau’ri Élargie* est corrigée.
- **Performances (`actuel`, 43 200 matchs)** :
  - **Duel** : **`46,7 %`** global — **pente de taille la plus extrême du jeu** : **`20p: 28,3 %`** | **`40p: 16,3 %`** | `70p: 34,4 %` | `100p: 47,8 %` | **`150p: 69,0 %`** | **`200p: 84,6 %`** !
  - **FFA 8j** : **`11,9 %`** — la faction **la plus proche de la cible 12,5 %** sur toutes les tailles (`8,4 %` en `20p`, `10,5 %–14,2 %` sur `40p–200p`).
  - **Tracés réels** : bon sur cartes très courtes à accès multiples (*Le front* `59,3 %`, *Face-à-face* `57,9 %`), faible sur *Les Deux Rives* (`26,1 %`) ; bien calé en FFA réel (`7,2 %–14,7 %`).
  - **Arène T1–T4 (`ouverts`)** : **`41,2 %`** — solide en T1 (`49,3 %`), un peu en dessous de la moyenne en T2–T4 (`37,4 % / 37,8 % / 40,4 %`).
- **Sensibilité simulateur** : **fortement pénalisé** par `vitesse` (`29,2 %` Duel), `paliers` (`40,7 %` / `7,2 %` FFA) et surtout `combine` (**`24,2 %` Duel / `4,4 %` FFA**).
- **Diversité de flotte & IA** : `54,0 %` sur `tauri_frigate_morpheus` (`29,5 %`) + `tauri_carrier` (`24,6 %`), plus `tauri_cruiser_ares` (`11,3 %`) ; `7/26` unités jamais construites (dont `hera`, `zephyr`, `daedalus`).
- **Correctifs appliqués** : texte `tauri_research_v7_capital_fleet` (retrait de l’Apollo, renvoi vers Ellis), `tauri_cruiser_phoenix` (`max_range_weapon_index: 2 → 0`, `9 200 m`).
- **Pistes d’équilibrage futures** : **aplatir la pente `20p–40p` (`16–28 %`) vs `150p–200p` (`69–85 %`)** — donner un léger coup de pouce early/T2 tout en calmant un peu le scaling économique/late-game `150p+`, et vérifier la vitesse d’hyperespace des vaisseaux les plus lents qui les pénalise dans `combine`.

---

## 7. Asurans (`sgr_asurans`)

- **Identité & fidélité Stargate** : synthèse entre nanites Asurans (Pégase) et coques Réplicateurs (Voie lactée), assimilation (`seize_control`) et Titan *Epheus*. Les textes d’Epheus (8 lanceurs, portées `8 800 / 6 600 m`) et les DPS d’Adamas / Cuirassé / Citadelle Gaïa sont corrigés.
- **Performances (`actuel`, 43 200 matchs)** :
  - **Duel** : **`54,5 %`** (1ʳᵉ moyenne globale) — monte avec la taille : `20p: 36,3 %` | `40p: 42,4 %` | `70p: 53,9 %` | **`100p: 67,0 %`** | **`150p: 66,9 %`** | `200p: 60,6 %`.
  - **FFA 8j** : **`5,7 %`** — **très faible en FFA** (`2,6 %` en `70p`, `4,4 %–6,1 %` sur `20p–150p`, `9,9 %` en `200p`).
  - **Tracés réels** : fort sur *Le front* (`67,1 %`) et *Face-à-face* (`65,0 %`), faible sur *Les Deux Rives* (`30,4 %`) ; faible en FFA réel (`4,1 %–9,4 %`).
  - **Arène T1–T4 (`ouverts`)** : **`49,2 %`** — profil d’arène très sain (`43,2 % / 44,1 % / 59,2 % / 50,5 %`).
- **Sensibilité simulateur** : gagne encore en Duel sous `vitesse` (`65,8 %`) et `combine` (`63,1 %`), mais reste bloqué bas en FFA (`5,0 %–7,0 %`) dans **toutes** les variantes.
- **Diversité de flotte & IA** : `57,8 %` sur `asurans_replicator_corvette` (`29,8 %`) + `asurans_battlecruiser` (`28,0 %`) + `replicator_swarm` (`15,4 %`) ; `7/23` unités jamais construites (plusieurs gros capitaux : `battleship`, `antaeus`, `aurora`, `replicator_battleship`). En mode *Avancé*, l’ouverture est très faible (`7,9 %`).
- **Correctifs appliqués** : textes `asurans_research_unlock_titan_epheus` (`8 lanceurs`), `asurans_titan_epheus` (`8 800 / 6 600 m`), et DPS de base exacts sur `adamas` (`513`), `capital_battleship` (`588`), `starbase_gaia` (`511`).
- **Pistes d’équilibrage futures** : comprendre et corriger le **décrochage systématique en FFA (`5,7 %`)** (score territorial / tempo multi-fronts vs Duel `100p–150p` à `67 %`), et tester en partie réelle l’impact de `seize_control` et du ciblage de `sgr_ability_arg_disruptor`.

---

## 8. Ori (`sgr_ori`)

- **Identité & fidélité Stargate** : croisés à rayons frontaux lourds, boucliers réactifs, aura des Prieurs et Vaisseau d’Adria. L’erreur de pénétration d’Adria (`1 500 → 665`) et les DPS du Délivrance / Citadelle Ori sont corrigés.
- **Performances (`actuel`, 43 200 matchs)** :
  - **Duel** : **`53,0 %`** global — monte régulièrement avec la taille : `20p: 42,3 %` | `40p: 46,1 %` | `70p: 49,4 %` | `100p: 52,7 %` | `150p: 61,1 %` | **`200p: 66,6 %`**.
  - **FFA 8j** : **`3,6 %`** (**dernier des 8 peuples**) — effondré sur toutes les tailles (`0,8 %` en `70p`, `3,4 %–5,1 %` ailleurs).
  - **Tracés réels** : très faible sur les duels serrés (`8,9 %` *Face-à-face*, `16,1 %` *Le front*, `17,1 %` *Lutte de pouvoir*), correct sur *Les Deux Rives* (`46,1 %`) ; dernier sur 3 des 4 cartes FFA (`3,8 %–7,8 %`).
  - **Arène T1–T4 (`ouverts`)** : **`38,6 %`** (dernier) — **effondrement sévère en T1 (`11,8 %`)**, puis correct en T2 (`42,8 %`), bon en T3 (`57,6 %`) et moyen en T4 (`42,2 %`).
- **Sensibilité simulateur** : **gros perdant des `paliers` payants** (`31,4 %` en Duel, **`1,8 %`** en FFA !) et de `combine` (`35,4 %` / `4,0 %`).
- **Diversité de flotte & IA** : bonne répartition (`50,4 %` sur `ori_frigate_knight` `35,3 %` + `ori_mothership` `15,2 %` + `ori_inquisitor` `13,8 %` ; seulement `3/14` non construites). En mode *Avancé*, dernier (`6,4 %`). Dans le journal réel du 20 déc. (12 min), l’IA Ori reste encore à `1` planète (`no_planet` sur la raffinerie) — **point prioritaire n° 1 à observer en jeu réel**.
- **Correctifs appliqués** : pénétration Adria (`665` FR/EN), DPS de base exacts sur `ori_capital_deliverance` (`358`) et `ori_starbase` (`526`).
- **Pistes d’équilibrage futures** : **priorité n° 1 de la prochaine passe** — renforcer la survie/combativité **T1 (`11,8 %` en Arène)**, débloquer le rythme d’expansion/ouverture IA réelle (expliquant l’effondrement en FFA `3,6 %` et sur les duels courts `9–17 %`), tout en surveillant que le late-game `200p` (`66,6 %`) ne dérape pas.
