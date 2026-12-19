# BRIEFING IA — Reprise du projet `SGR2 Lore & Balance Overhaul` sur un nouveau PC

> **Mode d'emploi pour l'utilisateur :** Sur ton nouveau PC, ouvre le dossier `Mod-Stargate` dans ton assistant IA (Antigravity / Claude Code / Codex) et dis-lui simplement :
> *« Lis `BRIEFING_IA_NOUVEAU_PC.md` en entier pour reprendre le contexte complet du mod SGR2 Lore & Balance Overhaul. »*

---

## 1. Identité du projet & Architecture à 4 couches

Le projet est **`SGR2 Lore & Balance Overhaul`** (nom interne du dossier : `SGR2_Lore_Overhaul`, version affichée `8.9.39` + correctifs post-audit du 19/12/2026), un sous-mod majeur pour **Sins of a Solar Empire II** (`v2.20.0.0`) dans l'univers **Stargate**.

### Pile de chargement (par priorité décroissante)
1. **Couche 1 (L1 — SEULE COUCHE MODIFIABLE)** :
   - Installée dans le jeu : `%LOCALAPPDATA%\sins2\mods\SGR2_Lore_Overhaul`
   - Versionnée dans ce dépôt : `mod/SGR2_Lore_Overhaul/`
2. **Couche 2 (L2 — LECTURE SEULE)** : *Stargate Races 2* (mod.io game `5762`, mod ID **`4286987`**)
   - Chemin : `%LOCALAPPDATA%\sins2\mods\modio\5762\mods\4286987`
3. **Couche 3 (L3 — LECTURE SEULE)** : *M.E.M Framework* (mod.io game `5762`, mod ID **`4527333`**)
   - Chemin : `%LOCALAPPDATA%\sins2\mods\modio\5762\mods\4527333`
4. **Couche 4 (L4 — LECTURE SEULE)** : Jeu de base *Sins of a Solar Empire II*
   - Chemin standard Steam : `C:\Program Files (x86)\Steam\steamapps\common\Sins2`
- **Journaux du jeu** : `%LOCALAPPDATA%\sins2\logs`

> **Règle d'or absolue :** Ne JAMAIS modifier les couches L2, L3 ou L4. Toute correction ou surcharge passe exclusivement par **L1 (`SGR2_Lore_Overhaul`)**.

### Les 8 factions jouables
1. `sgr_ancients` — **Anciens** (`2 200` ravitaillement, `186` recherches, Titan : *Atlantis*)
2. `sgr_asgard` — **Asgard** (`2 000` ravitaillement, `178` recherches, Titan : *Ragnarok / Thor*)
3. `sgr_goauld` — **Goa'uld (Anubis)** (`2 000` ravitaillement, `165` recherches, Titan : *Vaisseau-Mère d'Anubis*)
4. `sgr_goauld_baal` — **Goa'uld (Ba'al)** (`2 000` ravitaillement, `163` recherches, Titan : *Vaisseau-Mère de Ba'al*)
5. `sgr_wraith` — **Wraith** (ravitaillement dynamique par terrains de chasse planétaires, `124` recherches, Titan : *Super-Ruche*)
6. `sgr_tauri` — **Tau'ri** (`1 800` ravitaillement, `151` recherches, 3 Ères SGC, Titans : *BC-305* / *Héphaïstos*)
7. `sgr_asurans` — **Asurans / Réplicateurs** (`1 850` ravitaillement, `143` recherches, Titan : *Epheus*)
8. `sgr_ori` — **Ori** (`1 750` ravitaillement, `143` recherches, Titan : *Vaisseau d'Adria*)

---

## 2. État exact du mod au 19/12/2026 (tout ce qui est DÉJÀ fait et validé)

Le mod dans `mod/SGR2_Lore_Overhaul/` (`8 012` fichiers, `1,65 Go`) intègre l'ensemble des travaux suivants, tous validés à **`0` erreur / `0` avertissement sur `2 421` fichiers JSON** :

1. **Chantiers Claude Code / Codex (`8.1.4 → 8.9.39`)** :
   - 88 nouvelles recherches (Tau'ri, Ori, Asurans), héros uniques débloqués par recherche (Dédale, Apollo, Ra, Sokar, O'Neill, Daniel Jackson, Todd, Oberoth), PNJ 100 % Stargate (Nation Jaffa Libre, Aschen, Tollans, Ursini, Voyageurs, Nakai, Alliance Luxienne), nouveaux modèles 3D (Prométhée, 9 structures Ori, extracteurs, portraits & écrans de chargement).
   - Dissociation des recherches de déblocage et d'amélioration, intégration des fiches descriptives sur les 8 factions.
2. **Extension de la peau Asurane (9 vaisseaux)** :
   - Style visuel Asuran (pilote `8.9.22`) étendu aux 9 autres vaisseaux asurans qui empruntaient un modèle des Anciens (`docs/audits/gemini/Planche_peau_asurans_9.png`).
3. **Simulateur multi-cœurs & Rééquilibrage global « Option B » (5 passes itératives)** :
   - Simulateur JavaScript/Node.js multi-threads (`scripts/simulator/`) modélisant les vraies règles du moteur Sins II et exécutant **5 440 simulations en ~20 s** (2 800 1v1 + 400 FFA 8J + 2 240 duels tactiques T1–T4).
   - Équilibre 1v1 ramené de `12,3 % – 83,3 %` à **`44,7 % – 56,3 %`** (moyenne Arène T1–T4 : `41,1 % – 58,6 %`).
4. **Arme dédiée Réplicateurs & Déblocage IA Ori / Goa'uld** :
   - Nouvelle arme `asurans_replicator_block_cannon.weapon` + particules dédiées `asurans_replicator_blocks_{bolt,muzzle,impact}.particle_effect` montée sur les 4 unités Réplicateurs de la Voie Lactée.
   - Renommage propre des 42 armes Asurans en FR/EN + remplacement du son résiduel de rayon Asgard (`sgr_asgard_beam_travel_attenue`) sur les 43 `.unit_skin` asurans.
   - Déblocage IA Ori (et Goa'uld/Ba'al) : `default_starting_exotics` (`1/1/1/1`), `ori_orbital_factory_exotic` à `2` emplacements et déplacé en T0 `[1,2]`, `ori_research_unlock_mothership` en T1 `[3,2]`, poids IA corrigés.
5. **Amélioration visuelle des drones d'Atlantis & des Anciens** :
   - `burst_pattern: [0, 0.14, 0.28, 0.42]` (×4 = 72 drones/salve à DPS strictement identique) sur `ancients_titan_atlantis_drone.weapon` et `burst_pattern: [0, 0.22]` sur 15 autres lance-drones.
   - Halo doré agrandi (`effects/ancients_drone_glow.particle_effect`) et **traînée d'échappement retirée** volontairement sur demande de l'utilisateur (`entities/ancients_drone.unit_skin`).
6. **Correctifs complets du contre-audit indépendant ChatGPT (19/12/2026)** :
   - **4 `.start_mode` unifiés** (`normal`, `quick`, `advanced`, `basic`) pour les 8 factions (`4 500/950/850` en normal, `10 000/2 250/1 600` en rapide, `15 000/4 500/3 500` en avancé, `1 200/400/250` en basique).
   - **Atlantis** déplacée de Palier 2 `[5,0]` → **Palier 3 `[7,0]`** (`2 600/550/750`, `420 s`, alignée sur le Ragnarok Asgard, `0` inversion de prérequis avec ses 3 recherches T3 dépendantes).
   - **Capitaux Anciens IA** débloqués (coûts exotiques + ratios `max_count_to_fleet_supply_ratio` + priorités scheduler `sgr_ancients.player`).
   - **Plafond global de labos IA** (`uniforms/player_ai.uniforms`) : `labs_max: 18 → 34`, `labs_per_planet: 1.5 → 2.0`, `labs_per_planet_cap: 3 → 4`.
   - **3 buffs L2 à clés dupliquées** corrigés en L1 (`ancients_cruiser_mirus_bolster_shields.buff`, `wraith_cruiser_battlecruiser_dart_kamikaze_on_target.buff`, `goauld_item_emergency_shield_storage.buff`).
   - **8 armes `spawn_torpedo` Tau'ri** normalisées : `effects.burst_pattern` déplacé à la racine `burst_pattern` (standard Sins II).
   - **Textes FR & EN synchronisés** : 15 recherches de ravitaillement (`_name`, `_name_uppercase`, `_description`), 6 fiches de sélection, boucliers Niv. 1 Thor (`19 200`) & Adria (`19 460`), `0` occurrence résiduelle du mot anglais `Supply` en FR.

---

## 3. Cartographie complète du dépôt

| Chemin | Contenu | Utilité pour l'IA |
|---|---|---|
| `BRIEFING_IA_NOUVEAU_PC.md` | **Ce document maître** | Point d'entrée obligatoire à lire en premier |
| `README.md` | Guide d'installation / migration PC | Procédure pas-à-pas pour l'utilisateur |
| `mod/SGR2_Lore_Overhaul/` | **Le mod complet prêt à jouer** (`8 012` fichiers) | Source de vérité du mod (à synchroniser avec `%LOCALAPPDATA%\sins2\mods\SGR2_Lore_Overhaul`) |
| `conversations/INDEX_CONVERSATIONS.md` | Index des **6 grandes conversations IA** | Retrouver le raisonnement détaillé d'Antigravity (Gemini), Claude Code et Codex |
| `conversations/{antigravity,claude,codex}/` | Transcriptions Markdown nettoyées (`1,85 Mo`) | Historique complet consultable par `grep` sans bruit JSONL |
| `scripts/install_mod_to_sins2.ps1` | Installation/miroir vers Sins II | Synchroniser le dépôt vers le dossier du jeu |
| `scripts/sync_from_sins2_to_repo.ps1` | Rapatriement depuis Sins II vers Git | Synchroniser les modifs locales vers le dépôt avant commit |
| `scripts/simulator/` | **Simulateur d'équilibrage multi-cœurs** | Lancer `node scripts/simulator/run_tournament.mjs` (~20 s) après tout changement d'équilibrage |
| `scripts/gemini_scripts/` | Scripts de patch, audit et validation (`validate_counter_audit_fixes.mjs`, `apply_option_b.mjs`, `analyze_game_log.mjs`, etc.) | Réutiliser les validateurs et patrons de modification automatisée |
| `scripts/legacy_tools/` | `Verifier_SGR2.js`, `Lire_plantage.cjs` | Outils historiques de vérification et d'analyse de crash |
| `docs/audits/gemini/` | Audit complet, Annexes A/B, Bilan Option B, Rapport simulateur, Journal corrections | Référence technique & équilibrage Gemini |
| `docs/audits/chatgpt/` | Contre-audit indépendant 360° (`01_Synthese.md`..`09_Limites_et_tests.md`, CSV, HTML) | Référence croisée indépendante ChatGPT/Codex |
| `docs/audits/historiques/` | `Rapport_pour_l_utilisateur.md`, `Journal.md`, audits 8.9.3 et 13–16 déc. | Mémoire des versions `8.9.3 → 8.9.39` |
| `docs/conception/` | `Feuille_de_route.md`, `Grille_cible_equilibrage.md`, `Etude_refonte_tauri_BC304.md`, `Fiche_de_test.md`, aperçus 3D | Vision design et chantiers planifiés |
| `docs/codex/` | 51 descriptions Tau'ri, 47 idées de recherches (`.tsv`), diagnostic Hor'kesh | Backlog d'idées prêtes à implémenter |
| `docs/suivi/` | `Suivi_SGR2.html` + données | Tableau de suivi interactif |
| `docs/changelogs/` | 75 bilans `8.1.4 → 8.9.39` | Historique exhaustif version par version |

---

## 4. Règles techniques critiques du moteur Sins II (pièges déjà découverts)

À respecter impérativement lors de toute modification future :
1. **DPS des armes & `burst_pattern`** : Dans Sins II, `damage` est le dégât **total par cycle** (`DPS = damage / cooldown_duration`) — `burst_pattern` découpe visuellement les tirs dans le cycle **sans multiplier le DPS**.
2. **`spawn_torpedo` vs `projectile`** :
   - Les armes `firing_type: "projectile"` utilisent `effects.burst_pattern`.
   - Les armes `firing_type: "spawn_torpedo"` utilisent **`burst_pattern` à la racine** du `.weapon` (JAMAIS `effects.burst_pattern`).
3. **Modes de départ (`.start_mode`)** : Utilisent le tableau `faction_configurations` indexé par `player_definition_id`. Toujours maintenir les **8 factions** dans les 4 fichiers (`normal`, `quick`, `advanced`, `basic`). Les Goa'uld (`sgr_goauld` et `sgr_goauld_baal`) omettent volontairement `free_starting_capital_ship` (ils reçoivent le jeton de capital gratuit vanilla car ils ne démarrent pas avec un capital en formation).
4. **Arbres de recherche** : Vérifier systématiquement `0` collision de coordonnées `(domain, field, field_coord)` et `0` inversion de palier (`prereq.tier <= subject.tier`) sur les 8 factions.
5. **Clés JSON dupliquées** : Toujours vérifier lexicalement l'absence de clés dupliquées dans tout `.buff` / `.ability` / `.unit` modifié (en JSON, la 2e clé écrase silencieusement la 1re).
6. **Faux piège d'audit statique sur Thor** : `asgard_titan_thor.unit` fait bien `866 DPS` réels (un script statique naïf peut sous-estimer ses armes multi-tourelles à `224 DPS` ; ne pas le sur-buffer par erreur).
7. **Terminologie canonique Stargate FR** :
   - Toujours traduire *Supply* par **`ravitaillement`** (jamais « Supply » en FR).
   - **`Ori`** et **`Wraith`** sont invariables en français.
   - Termes canoniques : **`E2PZ`** (ZPM), **`Vaisseau-Ruche`** / **`Ruche`** (Hive Ship), **`Naquadah`**, **`Trinium`**, **`Dédale`**, **`Prométhée`**, **`Odyssée`**.

---

## 5. Chantiers en attente & Décisions ouvertes (Backlog)

Voici les sujets encore ouverts ou mis de côté volontairement par l'utilisateur :

### A. Tests en jeu prioritaires (sur le nouveau PC)
1. Lancer une partie complète (départ Normal + tester Rapide/Avancé) : vérifier `0` popup d'erreur, ressources de départ unifiées, PNJ 100 % Stargate, portraits et écrans de chargement.
2. Vérifier en partie réelle contre l'IA :
   - L'IA **Ori** et l'IA **Anciens** construisent bien leurs vaisseaux capitaux/amiraux et montent en paliers grâce à `labs_max: 34`.
   - **Atlantis** se débloque au Palier 3 et ses salves de 72 drones dorés (sans traînée) sont visuellement propres.
   - Les **Réplicateurs** tirent leurs nouveaux projectiles à blocs métalliques (plus de rayon Asgard ni de son Asgard).
   - Le **Mirus** (réduction de dégâts bouclier) et le **Hoard Ship Wraith** (salve kamikaze de Darts) déclenchent bien leurs deux effets après correction des buffs.
   - Anciens points à confirmer en jeu : stabilité du **Hor'kesh**, coques BC-304 / Prométhée, lumière du réacteur droit du Prométhée, comportement d'approche du Prométhée (ordre des armes), distance de disparition des unités au dézoom, orientation des icônes dézoomées.

### B. Chantiers mis de côté volontairement pour plus tard
- **Refonte de la flotte Tau'ri** (remarques de l'utilisateur mises en attente : trop de variantes Tau'ri ? tirs trop lourds/nombreux ? limiter à 2 armes Asgard par vaisseau ? voir `docs/conception/Etude_refonte_tauri_BC304.md`).
- **Remarques de partie à investiguer en détail** :
  - Lumière du réacteur droit du Prométhée + ordre des armes du Prométhée (se rapproche-t-il pour ses canons Gauss ?).
  - Prix de la recherche « Flotte capitale élargie », effet de la structure de recherche terrestre Tau'ri, présence du marché dans le secteur, pirates Alliance Luxienne, Croisade Ori avec un classe Aurora.
  - Distance LOD / disparition au dézoom & orientation des icônes tactiques dézoomées.
- **Évolutions créatives / contenu futur** :
  - Capacités signature dédiées pour chaque héros + portraits propres à chaque héros.
  - Les **47 idées actives** de Codex (`docs/codex/C_Recherches/`) qui nécessitent de nouvelles capacités ou unités complètes.
  - **Superporte Ori** (bloquée en attente de source/licence libre ; le mod EaW SGMG de 13,6 Go n'a pas de licence affichée).
  - Finitions mineures : formes des bulles de bouclier et silhouettes d'icônes des nouvelles structures Ori et extracteurs Asgard.

---

## 6. Workflow de validation recommandé sur le nouveau PC

Avant et après chaque modification du mod :
1. Modifier uniquement dans `%LOCALAPPDATA%\sins2\mods\SGR2_Lore_Overhaul` (puis rapatrier via `scripts/sync_from_sins2_to_repo.ps1`), ou modifier dans `mod/SGR2_Lore_Overhaul` (puis déployer via `scripts/install_mod_to_sins2.ps1`).
2. Exécuter la validation technique (adapter le chemin L1 si besoin) :
   ```powershell
   node scripts\gemini_scripts\validate_counter_audit_fixes.mjs
   ```
3. Après tout changement d'équilibrage, de coût ou d'arbre de recherche, lancer le simulateur multi-cœurs (`5 440` matchs en ~20 s) :
   ```powershell
   node scripts\simulator\run_tournament.mjs
   ```
4. Pousser les changements propres sur GitHub (`git add`, `git commit`, `git push`).

---

## 7. Prompt prêt à copier-coller sur le nouveau PC

```text
Bonjour ! Je viens de migrer sur un nouveau PC le projet de mod "SGR2 Lore & Balance Overhaul" pour Sins of a Solar Empire II (univers Stargate), situé dans ce dépôt Git.
Lis d'abord BRIEFING_IA_NOUVEAU_PC.md en entier, vérifie l'installation du jeu et des mods (L1 SGR2_Lore_Overhaul, L2 4286987, L3 4527333, L4 Sins2), et confirme-moi que tout est prêt pour continuer le travail.
```
