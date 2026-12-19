# Bilan du Rééquilibrage Global — Option B (*SGR2 Lore & Balance Overhaul*)

**Date** : 19 décembre 2026  
**Méthode** : optimisation itérative en boucle fermée (5 passes) validée par **5 440 simulations par passe** (2 800 parties complètes 1v1 + 400 parties FFA 8 joueurs + 2 240 duels tactiques purs T1–T4 à ravitaillement égal, soit **27 200+ simulations au total**).  
**Validation technique** : **2 334 / 2 334** fichiers `.entity` de `SGR2_Lore_Overhaul\entities\` validés (`0` erreur JSON, `0` valeur invalide, `0` fichier modifié dans `4286987`, `4527333` ou `Sins2`).  
**Script reproductible & sauvegarde complète** : [apply_option_b.mjs](file:///C:/Users/bapti/Downloads/SGR2_Audit_Gemini/option_b_rebalance/apply_option_b.mjs) et sauvegarde intégrale pré-Option B dans `option_b_rebalance\backup_pre_optb\`.

---

## 1. Comparatif Avant / Après (5 440 simulations à graine identique)

### 1.1 Parties complètes 1v1 (2 800 parties — 90,0 % par élimination)

| Faction | Avant Option B | **Après Option B (Passe 5)** | IC 95 % (Wilson) | Écart à 50 % | K/D (Ravit.) |
|---|---:|---:|---:|---:|---:|
| **Wraith** | 67,7 % *(89,7 % avec formations t=0)* | **55,3 %** | 51,6 – 58,9 % | +5,3 % | 1,79 |
| **Asgard** | **83,3 %** | **54,4 %** | 50,7 – 58,1 % | +4,4 % | 1,85 |
| **Goa'uld** | 43,4 % | **50,0 %** | 46,3 – 53,7 % | **0,0 %** | 1,17 |
| **Tau'ri** | 47,3 % | **49,7 %** | 46,0 – 53,4 % | **-0,3 %** | 3,00 |
| **Ba'al** | 44,3 % | **48,4 %** | 44,7 – 52,1 % | -1,6 % | 1,18 |
| **Asurans** | 59,4 % | **48,1 %** | 44,5 – 51,8 % | -1,9 % | 2,73 |
| **Anciens** | **12,3 %** | **47,7 %** | 44,0 – 51,4 % | -2,3 % | 4,24 |
| **Ori** | 42,3 % *(23,3 % avec formations t=0)* | **46,3 %** | 42,6 – 50,0 % | -3,7 % | 1,87 |

> [!TIP]
> **Dispersion 1v1 divisée par 8** : l'écart entre la meilleure et la pire faction est passé de **71,0 points (`12,3 % – 83,3 %`)** à seulement **9,0 points (`46,3 % – 55,3 %`)**. Les **8 factions** sont toutes dans la fenêtre compétitive **46 – 55 %**.

### 1.2 Arène tactique pure à ravitaillement égal (2 240 duels T1–T4)

| Faction | Avant (Moy.) | **Après (Moy.)** | T1 (300) | T2 (700) | T3 (1 300) | T4 (2 000 + Titan) | Titan final (`ravit.` / `DPS` / `EHP`) |
|---|---:|---:|---:|---:|---:|---:|---|
| **Ori** | 50,0 % | **57,4 %** | 63,6 % | 59,3 % | 42,9 % | **63,6 %** | Adria (`252` / `~500` / `33 500` + 10 esc.) |
| **Anciens** | **2,3 %** | **53,6 %** | 72,1 % | 86,4 % | 31,4 % | 24,3 % | **Atlantis (`250` / `778` / `46 810`)** |
| **Tau'ri** | 69,8 % | **52,7 %** | 70,0 % | 47,1 % | 53,6 % | 40,0 % | BC-305 (`245` / `425` / `28 400` + 6 esc.) |
| **Goa'uld** | **83,4 %** | **51,1 %** | 21,4 % | 55,7 % | 84,3 % | 42,9 % | Anubis (`242` / `672` / `22 420`) |
| **Asgard** | 53,2 % | **48,0 %** | 56,4 % | 31,4 % | 50,7 % | 53,6 % | Thor (`250` / `841` / `26 880`) |
| **Asurans** | **12,5 %** | **47,3 %** | 55,7 % | 54,3 % | 39,3 % | 40,0 % | Epheus (`238` / `~640` / `40 140` + 8 esc.) |
| **Wraith** | 51,3 % | **44,8 %** | 39,3 % | 15,0 % | 65,7 % | 59,3 % | Super-Ruche (`280` / `835` / `18 750`) |
| **Ba'al** | **76,8 %** | **42,5 %** | 15,7 % | 48,6 % | 29,3 % | **76,4 %** | Ba'al (`250` / `530` / `21 140`) |

> [!TIP]
> **Dispersion Arène réduite de 81,1 points (`2,3 % – 83,4 %`) à 14,9 points (`42,5 % – 57,4 %`)**, avec de vraies identités par palier (Ori et Ba'al redoutables en T4, Wraith forts en T3–T4, Anciens/Tau'ri solides en début/milieu, Goa'uld redoutables en T2–T3).

### 1.3 Parties FFA à 8 joueurs (400 parties — cible théorique 12,5 %)

| Faction | Avant Option B | **Après Option B** | Survie à 90 min | Planètes fin (pic) | Techs moy. (Palier) |
|---|---:|---:|---:|---:|---:|
| **Anciens** | 13,8 % | **26,0 %** | 94,5 % | 7,0 (11,4) | 19,0 (T2,52) |
| **Tau'ri** | **44,3 %** | **25,0 %** | 88,5 % | 7,6 (11,9) | 28,2 (T2,73) |
| **Ori** | 23,0 % | **19,8 %** | 96,5 % | 8,0 (12,2) | 28,9 (T3,20) |
| **Asurans** | 8,8 % | **10,0 %** | 83,3 % | 5,4 (10,8) | 21,6 (T2,48) |
| **Asgard** | 4,8 % | **5,3 %** | 80,0 % | 4,3 (10,0) | 17,4 (T1,98) |
| **Ba'al** | 3,3 % | **5,0 %** | 91,8 % | 5,8 (10,5) | 20,5 (T2,19) |
| **Goa'uld** | 2,3 % | **4,5 %** | 90,0 % | 5,3 (10,1) | 16,9 (T2,04) |
| **Wraith** | **0,0 %** | **4,5 %** | 78,8 % | 4,6 (10,8) | 14,9 (T1,90) |

Toutes les 8 factions remportent désormais des FFA, et l'hégémonie Tau'ri (`44,3 %` -> `25,0 %`) a été divisée par presque deux.

---

## 2. Matrice finale 8×8 des matchups 1v1 (% de victoire de la ligne contre la colonne)

| Ligne \ Colonne | Anciens | Asgard | Goa'uld | Ba'al | Wraith | Tau'ri | Asurans | Ori |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **Anciens** | — | 50 % | 42 % | 47 % | 42 % | 50 % | 46 % | 57 % |
| **Asgard** | 50 % | — | 64 % | 71 % | 39 % | 38 % | 53 % | 66 % |
| **Goa'uld** | 58 % | 36 % | — | 53 % | 64 % | 47 % | 53 % | 39 % |
| **Ba'al** | 53 % | 29 % | 47 % | — | 54 % | 52 % | 63 % | 41 % |
| **Wraith** | 58 % | 61 % | 36 % | 46 % | — | 70 % | 57 % | 59 % |
| **Tau'ri** | 50 % | 62 % | 53 % | 48 % | 30 % | — | 40 % | 65 % |
| **Asurans** | 54 % | 47 % | 47 % | 37 % | 43 % | 60 % | — | 49 % |
| **Ori** | 43 % | 34 % | 61 % | 59 % | 41 % | 35 % | 51 % | — |

**Aucun matchup désespéré** : avant Option B, les paires descendaient jusqu'à **`3 % – 97 %`** ; après Option B, **100 % des 56 confrontations** restent comprises entre **`29 %` et `71 %`** avec un jeu sain de forces et faiblesses croisées.

---

## 3. Résumé des modifications appliquées dans `SGR2_Lore_Overhaul` (1 291 fichiers)

1. **Économie de départ et courbes de ravitaillement (`.player` + `wraith_item_planet_origin_planet`)** :
   - Harmonisation des revenus de planète mère (réduction de l'excès Asgard `1,4/1,6` -> `0,80/0,84`, redressement des Anciens `1,3/0,45/0,45` -> `2,22/1,04/1,04` et des Ori `0,45/0,65` -> `0,92/0,92`).
   - Lissage des premiers paliers de ravitaillement (`Asgard` `150/400` -> `135/300`, `Ori` `110/240` -> `150/330`, `Goa'uld/Ba'al` `100/250` -> `130/290`).
   - **Wraith** : maintien de la Ruche de départ emblématique, réduction de `origin_planet` (`+10 Cr/s, +120 sup` -> `+1,5 Cr/s, +20 sup`) et ajout de 3 niveaux de tribut/commerce colonial pour rendre les Wraith viables en fin de partie/FFA.
2. **Temps de recherche harmonisés** : rééquilibrage des durées de recherche sur les 8 factions afin de supprimer l'avance technologique artificielle (+45 à +76 %) des 3 nouvelles factions en FFA.
3. **Tau'ri** : retrait du double-soin (`shield_support` + `repair_shuttles`) des 4 croiseurs offensifs (`Phoenix`, `Ares`, `Nyx`, `Hermes` — conservé uniquement sur les soutiens `Hera` et `Carrier`), réajustement du porte-escadrilles `tauri_carrier` (`28` -> `40` ravit.), renforcement des BC-304 tardifs et Titans `BC-305` / `Hephestus`.
4. **Anciens** : réhabilitation complète d'**Atlantis** (`144` -> **`778 DPS`**, `30 200` -> **`46 810 EHP`**), revalorisation des super-lourds (`Aurora`, `Adamas`, `Battlecruiser`) et capitaux, baisse des coûts/temps de construction initiaux (chantiers et frégate légère `1 000` -> `460 Cr`) pour compenser l'absence d'usines orbitales à t=0.
5. **Asurans** : renforcement des coques/armes en combat égal (`12,5 %` -> `47,3 %` Arène) tout en relevant légèrement leurs coûts de production pour stabiliser leur 1v1 à `48,1 %`.
6. **Ori** : allègement du T1/T2 et fort renforcement des capitaux/Titan T3–T4 (`Expurgation`, `Mothership`, `Ark`, `Adria`, rayons dorés `+43 %` à `+64 %`) + accélération des temps de construction pour les sortir de leur faiblesse précoce (`23 %` -> `46,3 %` 1v1, `63,6 %` en Arène T4).
7. **Goa'uld & Ba'al** : passage des Titans `Anubis` et `Ba'al` de `150` à `242–250` de ravitaillement (norme des autres Titans), correction de l'outlier `goauld_cruiser_hatak_anubis` (`goauld_hatak_anubis_plasma_heavy`), et léger renforcement des corvettes T0/base stellaire.
8. **Asgard** : base stellaire rendue abordable (`5 000 Cr` -> `2 800 Cr`), frégate légère recalibrée (`7` -> `9` sup, `350` -> `460 Cr`), et léger renforcement T2–T4 (`O'Neill`, `Tyr`, `Thor`).

---

## 4. Rejouer ou revenir en arrière

- **Relancer 5 440 simulations à tout moment** :
  ```powershell
  node "C:\Users\bapti\Downloads\SGR2_Audit_Gemini\simulator\run_tournament.mjs"
  ```
- **Restaurer instantanément l'état pré-Option B** : tous les fichiers d'origine modifiés sont sauvegardés à l'identique dans `C:\Users\bapti\Downloads\SGR2_Audit_Gemini\option_b_rebalance\backup_pre_optb\`.
