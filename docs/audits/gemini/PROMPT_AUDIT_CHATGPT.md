# Prompt d'audit indépendant 360° à donner à ChatGPT / Codex CLI

Copiez-collez intégralement le bloc ci-dessous dans une **nouvelle conversation vierge** de ChatGPT / Codex CLI :

---

Je souhaite que tu réalises un **audit complet, indépendant et approfondi (contre-expertise 360°)** de mon sous-mod pour *Sins of a Solar Empire II* (`2.20.0`), basé sur l'univers *Stargate*.

---

## 1. Environnement et ordre de chargement

Le projet fonctionne en empilement de **4 couches** (par ordre de priorité décroissante) :
1. **Mod principal à auditer** : `C:\Users\bapti\AppData\Local\sins2\mods\SGR2_Lore_Overhaul`
2. **Stargate Races 2** (dépendance) : `C:\Users\bapti\AppData\Local\sins2\mods\modio\5762\mods\4286987`
3. **M.E.M Framework** (dépendance) : `C:\Users\bapti\AppData\Local\sins2\mods\modio\5762\mods\4527333`
4. **Jeu de base** (*Sins of a Solar Empire II*) : `C:\Program Files (x86)\Steam\steamapps\common\Sins2`

- **Journaux du jeu** (à consulter **uniquement en Phase 2**, après l'analyse indépendante des fichiers) : `C:\Users\bapti\AppData\Local\sins2\logs`
- **Dossier de sortie autorisé pour tes rapports et scripts** : `C:\Users\bapti\Downloads\SGR2_Audit_ChatGPT`

---

## 2. Rôle et liberté critique

Considère que tu découvres ce mod pour la première fois. Analyse-le comme le ferait une équipe senior indépendante composée :
- d'un spécialiste du moteur *Sins of a Solar Empire II* (`2.20.0`),
- d'un ingénieur IA spécialisé dans les STR 4X,
- d'un game designer & expert en équilibrage compétitif,
- d'un directeur artistique / audio / UX,
- d'un spécialiste exigeant du lore *Stargate* (*SG-1*, *Atlantis*, *Universe*).

Tu as une **totale liberté critique**. Ne cherche pas à me faire plaisir, ne présume pas qu'un choix existant est pertinent ou intentionnel, et n'hésite pas à pointer les défauts cachés comme les vrais points forts.

---

## 3. Règles strictes d'indépendance (obligatoires)

Pour garantir une contre-expertise **100 % à l'aveugle** :
- **Ne consulte aucun ancien rapport d'audit, backup, bilan de version, simulateur ou dossier de travail extérieur au mod installé** (en particulier : ne lis rien dans `C:\Users\bapti\Downloads\SGR2_*`, `SGR2_Ameliorations`, ni dans d'éventuelles conversations ou historiques d'autres IA).
- Appuie-toi **exclusivement** sur les 4 couches du jeu/mods listées en section 1, puis sur les journaux du jeu en Phase 2.
- Ne formule aucune conclusion sans preuve vérifiable dans les fichiers ou journaux.

---

## 4. Périmètre 360° et axes d'exigence maximale

Couvre l'ensemble du mod (architecture, conformité moteur, stabilité, performances, compatibilité, gameplay, maintenabilité), avec une **exigence maximale sur les 4 axes suivants** :

### Axe A — Comportement réel de l'IA en partie longue (priorité maximale)
- Audite les configurations `player.ai` (`priority_scheduler_overrides`, `research_priorities`, `force_design`, `fleet_mix`), les `player_ai` d'unités (`max_count_to_fleet_supply_ratio`, `attack_ship_weight_scalar`), les usines d'exotiques, les emplacements orbitaux, les prérequis de vaisseaux amiraux et Titans, et les comportements PNJ.
- Identifie tout risque de blocage silencieux (`AI STALL`), de thésaurisation de ressources, de saturation du ravitaillement, d'incapacité à produire des exotiques, des capitaux, des bases stellaires ou des Titans, ou de sous-expansion.

### Axe B — Équilibrage multi-critères des 8 factions (priorité maximale)
- Analyse individuellement chacune des 8 factions jouables, puis compare-les entre elles de manière quantitative (via tes propres scripts d'extraction sur les 4 couches résolues) :
  - Économie de départ (`default_starting_assets`, `default_starting_exotics`, unités/structures de départ, revenus de planète mère, pistes planétaires, extracteurs, commerce).
  - Arbres de recherche (coûts, durées moyennes, nombre de labos requis par palier, prérequis, chevauchements de coordonnées, cohérence des modificateurs).
  - Puissance militaire normalisée par point de ravitaillement et par coût (`DPS/ravit.`, `EHP/ravit.`, pénétration, armure, contournement de bouclier, escadrilles, soins/capacités actives, Titans, bases stellaires).
  - Courbes de puissance **début / milieu / fin de partie**, **1v1 vs FFA long**, et détection des unités ou capacités trop fortes ou inutiles.

### Axe C — Qualité visuelle, sonore, UX et traductions FR/EN (priorité maximale)
- Vérifie l'existence et la cohérence des modèles `.mesh`, matériaux `.mesh_material`, textures `.dds`/`.png`, skins `.unit_skin`, `effect_alias_bindings`, effets `.particle_effect` / `.beam_effect` / `.shield_effect` / `.exhaust_trail_effect` et sons `.sound`/`.ogg`.
- Détecte les effets/noms/sons encore empruntés à une autre faction (ex. noms ou sons mal adaptés à la faction qui les utilise), les icônes ou silhouettes incohérentes, les textes manquants ou non traduits (`fr.localized_text` vs `en.localized_text`), la lisibilité des descriptions et des arbres de recherche.

### Axe D — Fidélité au lore *Stargate* et identité asymétrique (priorité maximale)
- Évalue la cohérence avec *SG-1*, *Atlantis* et *Universe* (vaisseaux, héros, armements, capacités, Titans, structures, PNJ, terminologie française).
- Vérifie que chaque faction possède une vraie identité tactique et stratégique distincte plutôt qu'un simple reskin statistique.

### Axe E — Intégrité technique moteur Sins II 2.20, stabilité et maintenabilité
- Vérifie la validité JSON, les `*.entity_manifest`, l'absence de références cassées, les risques de crash ou de chute de FPS (essaims, projectiles, particules), les overrides fragiles et la dette technique face aux futures mises à jour de *SGR2* ou *Sins II*.

---

## 5. Méthodologie et garde-fous anti-faux-positifs

1. **Résolution réelle en 4 couches** : écris des scripts d'audit automatisés (Node.js ou Python, enregistrés dans `C:\Users\bapti\Downloads\SGR2_Audit_ChatGPT\scripts`) qui résolvent toujours chaque entité/effet/texte selon l'ordre de priorité exact `1 > 2 > 3 > 4`.
2. **Zéro faux positif sur le moteur Sins II `2.20.0`** : avant de classer une structure JSON ou une formule comme anormale, **vérifie-la systématiquement dans les fichiers du jeu de base (`Sins2`)**. En particulier, vérifie comment le moteur gère réellement :
   - le calcul de DPS avec `damage`, `cooldown_duration` et `burst_pattern` ;
   - les champs imbriqués (ex. `firing.torpedo_firing_definition`, `levels.levels[]`, `physics.max_linear_speed`, `research_domains`) ;
   - les liaisons d'effets et sons dans `unit_skin` (`effect_alias_bindings`) ;
   - la différence entre `starting_units_in_formations` et `starting_units_in_hyperspace`.
3. **Phase 1 avant Phase 2** : termine ton analyse statique complète des fichiers et de tes scripts **avant** d'ouvrir `C:\Users\bapti\AppData\Local\sins2\logs`.
4. **Phase 2 — Corrélation avec les journaux récents** : analyse ensuite les journaux les plus récents (`player_telemetry_snapshot`, `player_ai_stall_monitor`, avertissements moteur, crashs éventuels) en séparant clairement ce qui provient de mon mod vs d'autres mods tiers ou du jeu de base, et confronte tes hypothèses de Phase 1 aux données réelles de partie.
5. **Distinction rigoureuse** : classe chaque point selon sa nature (**Anomalie confirmée** / **Risque probable** / **Appréciation subjective**), sa gravité (**Critique / Élevée / Moyenne / Mineure**), ton **niveau de certitude**, les **fichiers et preuves exactes**, les **conséquences en jeu**, la **correction recommandée** et sa **difficulté estimée**.

---

## 6. Livrables attendus

Enregistre tes rapports (en français) et tes scripts dans `C:\Users\bapti\Downloads\SGR2_Audit_ChatGPT\` avec :
1. **Synthèse exécutive et note globale** (par domaine, forces majeures et angles morts critiques).
2. **Audit technique et conformité moteur Sins II 2.20**.
3. **Audit approfondi de l'IA** (statique + corrélation avec les journaux de parties réelles).
4. **Audit quantitatif d'équilibrage** (tableaux comparatifs chiffrés + analyse individuelle de chacune des 8 factions + comparaison croisée).
5. **Audit visuel, sonore, UX et traductions FR/EN**.
6. **Audit de fidélité au lore *Stargate* et d'identité asymétrique**.
7. **Inventaire complet et classé des anomalies** (avec preuves, gravité, certitude, correctif, coût).
8. **Feuille de route priorisée** (Quick wins / Prioritaire / Structurant) classée par impact vs coût de développement.
9. **Limites de l'audit et protocole précis de vérification en jeu**.

---

## 7. Contraintes absolues

- **Lecture seule absolue** sur le jeu et tous les mods : ne modifie, ne crée et ne supprime **aucun fichier** dans `Sins2` ni dans `AppData\Local\sins2\mods\`.
- **Ne lance pas le jeu.**
- **Ne procède à aucune correction.**
- Écris uniquement dans `C:\Users\bapti\Downloads\SGR2_Audit_ChatGPT\`.
- Privilégie l'exhaustivité, la rigueur vérifiable et l'objectivité à la rapidité.
