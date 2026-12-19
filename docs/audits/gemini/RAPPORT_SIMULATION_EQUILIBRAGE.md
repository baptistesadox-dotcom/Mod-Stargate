# Rapport de Simulation d'Équilibrage — *SGR2 Lore & Balance Overhaul*

**Date d'exécution** : campagne complète de **5 440 simulations** exécutée en **20,02 s** sur 20 threads (`272 sim/s`).  
**Sources de données** : lecture dynamique directe des **4 couches actives du mod** (`SGR2_Lore_Overhaul` > `Stargate Races 2 (4286987)` > `M.E.M Framework (4527333)` > `Sins II`), sans aucune statistique codée en dur.  
**Données brutes** : [simulation_results.json](file:///C:/Users/bapti/Downloads/SGR2_Audit_Gemini/simulator/simulation_results.json)

---

## 1. Synthèse exécutive

La campagne combine trois bancs d'essai complémentaires pour dissocier **puissance de combat pure** et **puissance économique/macro** :

1. **2 800 parties complètes 1v1** (100 parties × 28 paires de factions, cartes symétriques `small`/`medium`/`large`, 4 biais économiques, 5 doctrines IA : `rush`, `balanced`, `tech_boom`, `carrier_swarm`, `fortress`, marchés PNJ, raids pirates, bombardement orbital). **81,4 %** des parties se concluent par **élimination directe** (prise de la planète mère).
2. **400 parties complètes FFA à 8 joueurs** (galaxies de 48 planètes, toutes les factions simultanément, ligne d'équilibre théorique = **12,5 %**).
3. **2 240 duels tactiques purs à ravitaillement égal** (20 duels × 28 paires × 4 paliers technologiques : **T1 = 300**, **T2 = 700**, **T3 = 1 300**, **T4 = 2 000 + Titan + toutes technologies**).

> [!IMPORTANT]
> **Verdict global** : Le simulateur prouve de façon irréfutable que **l'alignement strict sur `Stargate Races 2` d'origine (`4286987`) reproduit ses profonds déséquilibres structurels** (notamment l'économie écrasante de la planète mère Asgard, la faiblesse extrême des Anciens et d'Atlantis, et la domination brute des Goa'uld à ravitaillement égal), tandis que **trois anomalies propres aux factions ajoutées** (vitesse de recherche +45 % à +76 % plus rapide pour Tau'ri/Asurans/Ori, double-soin copié sur 6 classes de croiseurs Tau'ri, et faiblesse des capitaux Ori en T3/T4) créent des écarts nets en FFA et en fin de partie.

---

## 2. Résultats globaux

### 2.1 Classement 1v1 complet (2 800 parties — équilibre cible : 45–55 %)

| Rang | Faction | Victoires 1v1 | IC 95 % (Wilson) | Ratio K/D (Ravit.) | Planètes (pic) | Techs moy. (Palier) | Titans construits |
|---:|---|---:|---:|---:|---:|---:|---:|
| 1 | **Asgard** | **83,3 %** | 80,3 – 85,9 % | 3,56 | 16,9 | 16,7 (T1,94) | 2,7 % |
| 2 | **Wraith** | **67,7 %** | 64,2 – 71,1 % | 1,47 | 14,9 | 8,0 (T0,70) | 0,0 % |
| 3 | **Asurans** | **59,4 %** | 55,7 – 63,0 % | 2,58 | 15,7 | 19,0 (T2,11) | 0,1 % |
| 4 | **Tau'ri** | **47,3 %** | 43,6 – 51,0 % | 2,98 | 13,1 | 28,8 (T1,91) | 0,0 % |
| 5 | **Ba'al** | **44,3 %** | 40,6 – 48,0 % | 0,96 | 12,4 | 14,8 (T1,77) | 2,9 % |
| 6 | **Goa'uld** | **43,4 %** | 39,8 – 47,1 % | 0,98 | 12,4 | 13,3 (T1,78) | 3,4 % |
| 7 | **Ori** | **42,3 %** | 38,7 – 46,0 % | 3,35 | 12,8 | 26,5 (T2,37) | 1,4 % |
| 8 | **Anciens** | **12,3 %** | 10,1 – 14,9 % | 3,01 | 12,7 | 16,4 (T1,82) | 1,4 % |

### 2.2 Matrice 8×8 des matchups 1v1 (% de victoire de la ligne contre la colonne)

| Ligne \ Colonne | Anciens | Asgard | Goa'uld | Ba'al | Wraith | Tau'ri | Asurans | Ori |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **Anciens** | — | 3 % | 16 % | 15 % | 11 % | 14 % | 7 % | 20 % |
| **Asgard** | **97 %** | — | **93 %** | **92 %** | 62 % | **88 %** | 64 % | **87 %** |
| **Goa'uld** | **84 %** | 7 % | — | 48 % | 30 % | 44 % | 45 % | 46 % |
| **Ba'al** | **85 %** | 8 % | 52 % | — | 30 % | 39 % | 51 % | 45 % |
| **Wraith** | **89 %** | 38 % | **70 %** | **70 %** | — | 65 % | **70 %** | **72 %** |
| **Tau'ri** | **86 %** | 12 % | 56 % | 61 % | 35 % | — | 26 % | 55 % |
| **Asurans** | **93 %** | 36 % | 55 % | 49 % | 30 % | **74 %** | — | **79 %** |
| **Ori** | **80 %** | 13 % | 54 % | 55 % | 28 % | 45 % | 21 % | — |

### 2.3 Arène tactique pure à ravitaillement égal (2 240 duels T1–T4)

Ce banc supprime totalement l'économie et oppose deux flottes de **ravitaillement strictement identique** avec toutes les technologies débloquées jusqu'au palier testé :

| Faction | T1 (300) | T2 (700) | T3 (1 300) | T4 (2 000 + Titan) | Moyenne Arène | Source dégâts T4 (Canons / Esc. / Cap.) | Soin moyen T4 |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Goa'uld** | 54,3 % | **92,1 %** | **100,0 %** | **87,1 %** | **83,4 %** | 95 % / 3 % / 1 % | 0 |
| **Ba'al** | 42,1 % | **89,3 %** | **77,1 %** | **98,6 %** | **76,8 %** | 96 % / 1 % / 3 % | 0 |
| **Tau'ri** | **83,6 %** | **72,1 %** | **69,3 %** | 54,3 % | **69,8 %** | 70 % / 24 % / 6 % | **77 249** |
| **Asgard** | 67,1 % | 47,1 % | 45,0 % | 53,6 % | **53,2 %** | 77 % / 0 % / 23 % | 32 253 |
| **Wraith** | 47,9 % | 30,0 % | 63,6 % | 63,6 % | **51,3 %** | 83 % / 7 % / 10 % | 0 |
| **Ori** | **88,6 %** | 54,3 % | **28,6 %** | **28,6 %** | **50,0 %** | 59 % / 39 % / 1 % | 24 124 |
| **Asurans** | **12,1 %** | **9,3 %** | **14,3 %** | **14,3 %** | **12,5 %** | 84 % / 11 % / 5 % | 1 044 |
| **Anciens** | **3,6 %** | **5,7 %** | **0,0 %** | **0,0 %** | **2,3 %** | 84 % / 2 % / 14 % | 10 033 |

### 2.4 Classement FFA 8 joueurs (400 parties — équilibre théorique : 12,5 %)

| Rang | Faction | Victoires FFA | Survie à 90 min | Planètes fin (pic) | Techs (Palier) | Bases stellaires | Ratio K/D |
|---:|---|---:|---:|---:|---:|---:|---:|
| 1 | **Tau'ri** | **44,3 %** | 95,3 % | 8,7 (12,2) | **43,9 (T3,27)** | **3,6** | **3,37** |
| 2 | **Ori** | **23,0 %** | 92,5 % | 8,1 (12,3) | **38,3 (T3,29)** | **3,1** | 1,31 |
| 3 | **Anciens** | **13,8 %** | 86,8 % | 6,8 (12,2) | 23,5 (T2,45) | 0,4 | 1,54 |
| 4 | **Asurans** | **8,8 %** | 86,3 % | 5,6 (11,8) | 24,6 (T2,63) | 0,7 | 1,33 |
| 5 | **Asgard** | **4,8 %** | **97,0 %** | 5,0 (10,3) | 21,3 (T2,54) | **0,0** | 1,57 |
| 6 | **Ba'al** | **3,3 %** | 91,3 % | 5,4 (10,5) | 19,3 (T2,12) | 0,3 | 0,47 |
| 7 | **Goa'uld** | **2,3 %** | 86,3 % | 4,9 (10,0) | 15,8 (T2,06) | 0,4 | 0,50 |
| 8 | **Wraith** | **0,0 %** | 89,0 % | 3,6 (10,5) | **12,0 (T1,27)** | **0,0** | 1,00 |

### 2.5 Courbes par phase de jeu, taille de carte et doctrine (1v1)

| Faction | `< 25 min` | `25–45 min` | `45–70 min` | `70+ min` | Petite | Moyenne | Grande | Rush | Équilibrée | Tech Boom | Porte-esc. | Forteresse |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **Anciens** | 3 % | 1 % | 19 % | 25 % | 3 % | 6 % | 28 % | 18 % | 8 % | 10 % | 11 % | 15 % |
| **Asgard** | **91 %** | **93 %** | **90 %** | 55 % | 86 % | 84 % | 80 % | 84 % | 84 % | 83 % | 86 % | 80 % |
| **Goa'uld** | 29 % | 42 % | 39 % | 52 % | 50 % | 48 % | 32 % | 46 % | 44 % | 48 % | 36 % | 43 % |
| **Ba'al** | 35 % | 41 % | 39 % | 54 % | 50 % | 49 % | 33 % | 44 % | 44 % | 44 % | 44 % | 46 % |
| **Wraith** | **88 %** | **75 %** | 32 % | 72 % | 79 % | 71 % | 52 % | 76 % | 69 % | 66 % | 67 % | 61 % |
| **Tau'ri** | 13 % | 58 % | 55 % | 41 % | 42 % | 47 % | 53 % | 56 % | 42 % | 44 % | 44 % | 51 % |
| **Asurans** | **71 %** | 65 % | 63 % | 43 % | 55 % | 55 % | 69 % | 68 % | 57 % | 51 % | 61 % | 61 % |
| **Ori** | 30 % | 43 % | 49 % | 39 % | 34 % | 40 % | 53 % | 47 % | 39 % | 34 % | 43 % | 48 % |

---

## 3. Les 6 causes profondes vérifiées dans les fichiers du mod

Chaque déséquilibre observé ci-dessus s'explique mathématiquement par un écart concret mesuré dans les fichiers JSON :

### Cause n°1 — Le gouffre économique de la planète mère (`home_planet.levels[0].income_rates`)
*Origine : hérité de `Stargate Races 2 (4286987)` pour les 4 races de base + valeurs disparates sur les 3 nouvelles factions.*

| Faction | Revenu planète mère (`Cr / Métal / Cristal`) | Coût moyen / ravit. | Impact observé |
|---|---:|---:|---|
| **Asgard** | **`2,0 / 1,40 / 1,60`** | 121 | **+211 % Métal et +256 % Cristal** vs Anciens dès la seconde 0 -> 91 % de victoires `< 45 min` malgré une Arène parfaitement équilibrée (`53,2 %`) ! |
| **Asurans** | **`1,45 / 1,25 / 1,20`** | **104** | Châssis identiques aux Anciens mais **2,7× plus de Métal/Cristal** + vaisseaux 17 % moins chers -> `59,4 %` 1v1 (93 % contre les Anciens !) |
| **Tau'ri** | `2,1 / 1,10 / 0,90` | 128 | Solide flux de départ, compense un début prudent |
| **Wraith** | `0 (+10 Origin) / 0,50 / 0,50` | 117 | `+10 Cr/s` immédiats (`wraith_item_planet_origin_planet`) + ravitaillement gratuit via population -> rush surpuissant en 1v1 (`88 %` `< 25 min`), mais **0 crédit sur les colonies** (`commerce: [{}]`) -> s'effondre en FFA (`0 %`) |
| **Goa'uld / Ba'al** | `1,8 / 0,70 / 0,60` | 132 / 138 | Économie de départ modeste qui bride leur armée pourtant dominante en Arène |
| **Ori** | `2,0 / 0,45 / 0,65` | 111 | Très pauvre en métal au départ -> faible en early 1v1 (`30 %` `< 25 min`) |
| **Anciens** | **`1,3 / 0,45 / 0,45`** | 125 | **La planète mère la plus pauvre du jeu** combinée à des vaisseaux chers et lents à produire -> `12,3 %` en 1v1 |

### Cause n°2 — Écart majeur de rendement combat par point de ravitaillement (`DPS/sup` & `EHP/sup`)
*Origine : `Stargate Races 2 (4286987)` (Anciens très bas, Goa'uld très hauts) + alignement récent des Asurans/Ori sur ces bases.*

| Faction | `DPS+Esc / ravit.` | `EHP / ravit.` | Titan (`ravit.` / `DPS` / `EHP` / `esc.`) | Diagnostic Arène |
|---|---:|---:|---|---|
| **Goa'uld** | **2,86** | **226** | Anubis (`150` / **813** / 19 000 / 0) | **#1 Arène (`83,4 %`)** : double avantage DPS/sup + EHP/sup + Titan à **5,42 DPS/sup** ! |
| **Ba'al** | **2,62** | **249** | Ba'al (`150` / **710** / 19 570 / 0) | **#2 Arène (`76,8 %`)** : 98,6 % en T4 grâce à son Titan ultra-compact (150 sup) |
| **Tau'ri** | 2,33 | 155 | BC-305 (`245` / 359 / 20 580 / 6) | **#3 Arène (`69,8 %`)** : frégates/croiseurs puissants + soins massifs |
| **Asgard** | 1,82 | 202 | Thor (`250` / 718 / 21 000 / 0) | **Équilibré (`53,2 %`)** |
| **Wraith** | 2,26 | 185 | Super-Ruche (`300` / 938 / 15 000 / 0) | **Équilibré (`51,3 %`)** |
| **Ori** | 2,22 | 145 | Adria (`285` / 329 / 22 940 / 10) | **Hyper-polarisé** : `88,6 %` en T1 (Chevalier/Templier) mais **`28,6 %` en T3/T4** (Vaisseau-mère Ori à `0,93 DPS/sup` et `84 EHP/sup`, Arche à `0,73 DPS/sup`) |
| **Asurans** | 2,05 | 150 | Epheus (`265` / 429 / 22 300 / 8) | **Faible en Arène (`12,5 %`)** : super-lourds hérités des Anciens (`79–84 EHP/sup`) |
| **Anciens** | **1,62** | **146** | **Atlantis (`250` / `144` / 30 200 / 0)** | **Effondré (`2,3 %`, `0 %` en T3/T4)** : `Aurora` (`79 EHP/sup`), `Adamas` (`76 EHP/sup`) et **Atlantis à `0,58 DPS/sup`** (presque **10× moins de DPS/ravitaillement qu'Anubis** !) |

> [!WARNING]
> **Confirmation directe de votre intuition sur Atlantis** : dans le mod SGR2 d'origine (`4286987`), `ancients_titan_atlantis` ne développe que **144 DPS pour 250 de ravitaillement** (`0,58 DPS/sup`), contre **813 DPS pour 150 de ravitaillement** pour Anubis (`5,42 DPS/sup`) et **718 DPS** pour Thor (`2,87 DPS/sup`). Votre ancien buff d'Atlantis répondait à une faiblesse bien réelle !

### Cause n°3 — Vitesse de recherche +45 % à +76 % plus rapide pour les 3 nouvelles factions
*Origine : `SGR2_Lore_Overhaul` (temps de recherche des arbres Tau'ri, Asurans, Ori).*

| Faction | Temps moyen par recherche | Nombre de techs | Palier moyen atteint en FFA |
|---|---:|---:|---:|
| **Tau'ri** | **221 s** | 151 | **T3,27 (43,9 techs)** |
| **Asurans** | **224 s** | 143 | T2,63 (24,6 techs) |
| **Ori** | **230 s** | 143 | **T3,29 (38,3 techs)** |
| **Goa'uld / Ba'al** | 273 s / 270 s | 165 / 163 | T2,06 / T2,12 |
| **Anciens** | 323 s | 186 | T2,45 |
| **Asgard** | **380 s** | 178 | T2,54 |
| **Wraith** | **388 s** | 124 | **T1,27 (12,0 techs)** |

Cet écart explique directement pourquoi **Tau'ri (`44,3 %`) et Ori (`23,0 %`) dominent les parties longues FFA** : ils débloquent leurs paliers T3/T4, leurs bases stellaires et leurs améliorations presque deux fois plus vite que les Asgard et les Wraith.

### Cause n°4 — Cumul abusif de soins sur les 6 classes de croiseurs Tau'ri
*Origine : `SGR2_Lore_Overhaul`.*

Les **6 classes de croiseurs Tau'ri** (`Hera`, `Carrier`, `Phoenix`, `Ares`, `Nyx`, `Hermes`) possèdent **toutes** à la fois `tauri_ability_carrier_shield_support` (`+425` boucliers / `20 s`) **et** `tauri_ability_carrier_repair_shuttles` (`+550` coque / `60 s`) — y compris les croiseurs de combat offensifs (`Phoenix`, `Ares`, `Nyx`). Combiné aux 11 capitaux/Titans Tau'ri dotés de restauration de boucliers, une flotte Tau'ri soigne en moyenne **77 249 PV par bataille T4** (plus du double des Asgard et 7× plus que les Anciens), propulsant son ratio K/D en FFA à **3,37**.

### Cause n°5 — Coût prohibitif de la Base Stellaire Asgard & pénurie de crédits tardive des Wraith
*Origine : `Stargate Races 2 (4286987)`.*

- `asgard_starbase` coûte **5 000 Cr / 1 300 Métal / 1 200 Cristal + 4 exotiques** (2,5× le prix de la base Goa'uld à `2 000 / 585 / 415`), ce qui explique que les Asgard construisent `0,0` base stellaire en FFA (contre `3,6` pour Tau'ri et `3,1` pour Ori).
- Les **Wraith** ne génèrent aucun crédit commercial sur leurs colonies (`commerce: [{}]`) et leurs recherches durent `388 s` en moyenne : imbattables sur un rush court grâce au `+10 Cr/s` d'`origin_planet`, ils s'asphyxient dès que la partie dépasse 45 minutes sur grande carte ou FFA (`0 %` de victoires FFA).

### Cause n°6 — Identité inversée des Ori (très forts en T1, faibles en T3/T4)
*Origine : `SGR2_Lore_Overhaul`.*

En jeu comme dans le lore Stargate, les **Ori** devraient être lents à démarrer puis terrifiants en fin de partie (Vaisseaux-mères Ori, Arche, Titan Adria). Actuellement, c'est exactement l'inverse en Arène : **`88,6 %` en T1** (frégate Chevalier & croiseur Templier sur-efficients) puis **`28,6 %` en T3/T4** (Vaisseau-mère Ori à `0,93 DPS/sup`, `84 EHP/sup`, Arche à `0,73 DPS/sup`).

---

## 4. Pistes d'équilibrage recommandées (classées par priorité)

Deux philosophies s'offrent à vous avant toute modification des fichiers du mod :

### Option A — Corrections ciblées sur `SGR2_Lore_Overhaul` uniquement (sans toucher aux 4 races SGR2 d'origine)
Si vous souhaitez garder les 4 races SGR2 (`Anciens`, `Asgard`, `Goa'uld`, `Wraith`) intactes à 100 % :
1. **[Priorité 1 · Coût faible · Bénéfice élevé]** Retirer `tauri_ability_carrier_repair_shuttles` et `tauri_ability_carrier_shield_support` des croiseurs offensifs Tau'ri (`Phoenix`, `Ares`, `Nyx`, `Hermes`) pour ne les conserver que sur les véritables unités de soutien/porte-escadrilles (`Hera`, `Carrier`).
2. **[Priorité 1 · Coût faible · Bénéfice élevé]** Harmoniser les durées de recherche de `Tau'ri`, `Asurans` et `Ori` autour de **280–310 s** (au lieu de `221–230 s`) pour supprimer leur avance technologique artificielle en FFA.
3. **[Priorité 2 · Coût faible · Bénéfice élevé]** Inverser la courbe des **Ori** : réduire légèrement les frégates/croiseurs T1 (`Knight`, `Templar` : `-15 %` DPS) et renforcer les capitaux/Titan T3–T4 (`Expurgation`, `Mothership`, `Ark`, `Adria` : `+35 %` EHP et `+30 %` DPS) afin qu'ils incarnent une vraie superpuissance tardive.
4. **[Priorité 2 · Coût faible · Bénéfice moyen]** Réduire légèrement les revenus planète mère des **Asurans** (`1,45 / 1,25 / 1,20` -> `1,50 / 0,80 / 0,75`) et augmenter leur coût/ravitaillement de `+10 %` tout en renforçant leurs super-lourds de `+20 %` EHP (moins forts en rush, plus crédibles en bataille égale).

### Option B — Équilibrage compétitif global des 8 factions (recommandé pour viser 45–55 % partout)
Inclut toute l'Option A, **plus** 4 ajustements chirurgicaux sur les 4 races d'origine pour éliminer les anomalies structurelles de SGR2 (`4286987`) :
1. **[Critique]** **Normaliser les revenus de la planète mère** entre `1,6–2,0 Cr` et `0,70–0,95 Métal/Cristal` (abaisser Asgard de `1,4/1,6` à `0,95/1,05`, remonter Anciens de `1,3/0,45/0,45` à `1,7/0,75/0,75`, remonter Ori métal de `0,45` à `0,70`).
2. **[Critique]** **Revaloriser les super-lourds Anciens et Atlantis** : `+40 %` EHP sur `Aurora`/`Adamas`/`Battlecruiser` (passer de `76–94` à `110–130 EHP/sup`) et rehausser **Atlantis** de `144 DPS` à `~480–550 DPS` (+ hangars de Puddle Jumpers si souhaité) pour le rendre comparable à Thor (`718`) et Anubis (`813`).
3. **[Élevé]** **Calmer le rendement brut Goa'uld / Ba'al en T2–T4** : passer les Titans `Anubis` et `Ba'al` de `150` à `225–250` de ravitaillement (comme tous les autres Titans du jeu !) et réduire de `-12 %` le DPS des Ha'tak/Apophis.
4. **[Moyen]** **Lisser la courbe Wraith** : réduire `origin_planet` de `+10` à `+6,5 Cr/s` (moins écrasant en rush 1v1), ajouter un léger revenu commercial/pillage sur les colonies Wraith et ramener leurs durées de recherche de `388 s` à `~300 s` pour qu'ils restent compétitifs en FFA.

> [!TIP]
> Après toute modification, il suffit de relancer `node run_tournament.mjs` (**20 secondes**) pour vérifier immédiatement l'effet exact sur les 5 440 simulations avant même de lancer une partie dans Sins II !

---

## 5. Limites du simulateur et vérifications en jeu

Bien que le simulateur lise les vrais fichiers JSON du mod et applique les formules exactes du moteur Sins II (armure, contournement de bouclier des drones, rafales, tourelles PD mixtes, escadrilles, paliers de labos, exotiques, limites d'unités), certains aspects ne peuvent être vérifiés qu'en partie réelle :
- **Géométrie 3D et arcs de tir** : le simulateur utilise un axe de distance 1D (engagement à portée réelle), sans simuler le temps de rotation d'un vaisseau à canon frontal fixe (comme le canon principal d'un Vaisseau-mère Ori ou d'un BC-304).
- **Micro-gestion et capacités utilitaires non-combattantes** : camouflage tactique (Puddle Jumper, frégates Anciens), téléportation tactique, culture/allégeance, diplomatie PNJ et capacité active *Cull Planet* des Ruches Wraith (qui génère des ressources en bombardant les populations ennemies en jeu réel — ce qui atténue en partie la pénurie de crédits Wraith observée en FFA).
- **Variabilité humaine** : les 5 doctrines IA couvrent un large spectre stratégique, mais un joueur humain exploitera plus finement les contres spécifiques (ex. masse anti-chasseurs contre les Ori/Tau'ri).
