# Audit du travail de Codex sur « SGR2 Lore & Balance Overhaul »

Audit réalisé le 15/12/2026 par Claude, en lecture seule. Aucun fichier du mod, du jeu ou de Codex n'a été modifié, et le jeu n'a pas été lancé.

Sources examinées :
- la conversation Codex complète (13/12 17 h 09 → 15/12 08 h 11, 35 messages de ta part, 971 commandes exécutées) ;
- le mod installé `%LOCALAPPDATA%\sins2\mods\SGR2_Lore_Overhaul` (8.9.3, 5 541 fichiers), comparé à Sins II 2.20.0, Stargate Races 2 0.471a, M.E.M 0.225a et à ta 8.1.3 d'origine ;
- les 139 journaux du jeu, dont les 5 sessions plantées depuis le 14/12, et le diagnostic de crash produit par Codex.

---

## 1. Verdict en bref

| Sujet | État |
|---|---|
| Sécurité de ton PC | ✅ Rien d'anormal. Réglages restaurés, aucun processus resté actif, dossier Steam non modifié. |
| Qualité technique des fichiers | ✅ Bonne. 0 JSON invalide, 0 erreur de validation au chargement en 8.9.2, points d'attache et manifestes cohérents. |
| Crash au chargement (Tok'ra) | ✅ Contourné. Le bug existait **avant** Codex et il l'a correctement isolé. |
| Crash en pleine partie | ❌ Non résolu. Apparu en 8.9.0, cause inconnue, probablement introduit entre la 8.1.6 et la 8.9.0. |
| « 67 améliorations intégrées sur 69 » | ⚠️ Écrites dans les fichiers, **jamais testées en jeu**. |
| Méthode | ⚠️ Prudente au niveau de chaque fichier, mais beaucoup trop de changements par version : 1 442 fichiers ajoutés ou modifiés depuis la 8.1.3, sans test entre deux lots. |
| Version installée 8.9.3 | ⚠️ Jamais lancée. Le dernier journal date de 20 h 31 et l'installation de 20 h 42. |

Codex travaille proprement fichier par fichier et il est honnête sur ses limites. Le vrai risque vient du rythme : 12 versions en 2 jours, dont 8 produites sans aucune partie de test, ce qui rend le crash actuel très difficile à localiser.

---

## 2. Chronologie de ce que Codex a fait

Heures de Paris.

| Date | Version | Contenu | Testé en jeu ? |
|---|---|---|---|
| 13/12 17 h 34 | Audit | Rapport de 10 pages, 150 observations, 10 lots expérimentaux | — |
| 13/12 ~17 h 48 | 8.1.4 | Rangs de compétences, ciblage, hangars de 38 unités, 36 textures en double | Par Codex lui-même, jusqu'à ce que tu l'arrêtes |
| 13/12 21 h 47 | 8.1.5 | Marqueurs de l'Essaim, de la Corvette-Blocs et de la corvette aschen | Par toi |
| 13/12 22 h 00 | 8.1.6 | Catégories de ciblage IA invalides (Ha'tak et 4 autres unités) | Par toi : « ça marche !! » |
| 13/12 22 h 18 | Feuille de route | 69 propositions en 10 thèmes | — |
| 14/12 08 h 31 → 14 h 45 | 8.2.0, 8.2.1, 8.5, 8.6, 8.7, 8.8 | Équilibrage des 7 factions, IA, diplomatie, crises, optimisation 3D, cartes, sons, atelier HTML | **Non** |
| 14/12 18 h 50 | 8.9.0 | 38 maillages et 84 matériaux retravaillés, 4 textures générées, 43 nouvelles recherches | Installée à 18 h 56, **crash à 19 h 01** |
| 14/12 19 h 13 | 8.9.1 | Filtre de Gaïa, délai IA, recherches asuranes par précaution | Erreur au lancement |
| 14/12 19 h 34 | 8.9.2 | Filtre ARG, faces inversées, fonds des portraits, factions de base | 3 crashs au chargement et 1 en partie |
| 14/12 20 h 42 | 8.9.3 | Tok'ra désactivés, 179 voix et 26 sons de tir de SGR 1, Délivrance Mk II | **Jamais lancée** |

À noter : entre la 8.1.6 (dernière version jouée sans crash) et la 8.9.0 (premier crash en partie), Codex a produit 8 versions sans qu'aucune ne soit lancée.

---

## 3. Ce que Codex a fait sur ton PC, hors du mod

| Action | Vérification |
|---|---|
| Lecture de tes conversations Gemini (`~\.gemini\antigravity`) et du lecteur `D:\` | Tu l'avais demandé |
| Lancement de Sins II via Steam le 13/12, avec passage en mode fenêtré pour ses tests | Réglages restaurés : `virtual_fullscreen` et fenêtre maximisée sont bien en place |
| Modification de `settings\.enabled_mods` | Propre, avec sauvegarde. Ordre correct : Overhaul → SGR2 → M.E.M |
| 3 scripts PowerShell cachés (« Attendre_fermeture ») qui attendaient la fermeture du jeu pour installer | Tous terminés, aucun processus restant |
| Dossier Steam `steamapps\common\Sins2` | Aucune écriture par Codex. Seul `gamedata2.dat` a changé, écrit par le jeu |
| Tâche programmée toutes les 5 h | Non créée, conformément à ton choix |
| Copies de travail dans Téléchargements | **14 dossiers, environ 27 Go** (`SGR2_8.1.4` à `SGR2_8.9.3`) |

---

## 4. Contrôle du mod 8.9.3 installé

### 4.1 Ce qui est bon

| Contrôle | Résultat |
|---|---|
| Fichiers JSON lisibles | 0 erreur |
| Champs inhabituels (14, par exemple `planet_track`, `minimum_available_supply`, `overwrite_pickable_players`) | Tous présents dans `sins2.exe`, donc reconnus par le moteur. Codex ne les a pas inventés. |
| Contraintes `composite_and` / `composite_or` (2 à 5 enfants) | 0 anomalie (le bug de la 8.9.1 est corrigé) |
| Manifestes d'entités | Aucun identifiant sans fichier et aucun fichier non déclaré |
| Points d'attache des armes et hangars | Les 201 unités concernées ont tous leurs points présents dans leur modèle 3D |
| Erreurs de validation au chargement | **0 en 8.9.2**, contre plusieurs fichiers en erreur dans les versions 8.1.x |
| Retrait des Tok'ra | Bien retirés du générateur, de `player.uniforms` et des 3 cartes du mod |
| Textures inutilisées | 86 fichiers (16 Mio). Négligeable. |

### 4.2 Anomalies trouvées

**A1 — Formation de chasseurs inexistante (héritée de la 8.1.3).** Trois chasseurs déclarent `"launch_destination_formation": "strikecraft_squadron"` dans leur section `strikecraft` :
- `asurans_replicator_spider.unit` (araignée réplicatrice) ;
- `npc_aschen_fighter.unit` ;
- `npc_aschen_battledrone.unit`.

Ni le jeu ni SGR2 n'utilisent ce champ à cet endroit (13 chasseurs de référence n'utilisent que `launch_destination_formation_offset`). Aucune formation `strikecraft_squadron` n'existe, et le nom est absent de l'exécutable. Le jeu ne le signale pas au chargement. Ce n'est donc pas forcément un bug, mais c'est une donnée invalide. Le crash de 20 h 17 survient juste après le lancement d'une expédition aschen, ce qui en fait une piste. Ce n'est pas une preuve.
**Correctif** : supprimer cette ligne dans les 3 fichiers.

**A2 — Type de dégâts invalide (hérité de la 8.1.3).** `"damage_affect_type": "hull_and_armor"` apparaît 5 fois dans 4 fichiers : `ancients_item_planet_antarctica_outpost_on_self.buff`, `asgard_item_tactical_teleport_strike.ability`, `sgr_ability_arg_disruptor.ability` (2 fois) et `tauri_ability_nuke_teleport.ability`. Les seules valeurs reconnues sont `hull_and_armor_only`, `hull_and_armor_and_shields`, `hull_only`, `armor_only` et `shields_only`.
**Correctif** : remplacer par `hull_and_armor_only`.

Codex a corrigé des erreurs du même type (les catégories de ciblage de la 8.1.6) mais il est passé à côté de ces deux-là.

**A3 — Factions mineures du jeu de base.** Jiskun, Viturak, la milice et les Gardiens apparaissent encore dans les parties aléatoires. Codex l'a constaté sans le corriger.

**A4 — Crises Lua probablement inactives.** D'après les journaux, la Croisade ori, l'Essaim réplicateur et le convoi ne se chargent pas depuis le dossier du mod. Codex l'a signalé lui-même et a préparé une option séparée, non installée. Les améliorations qui en dépendent ne fonctionnent donc pas en l'état.

**A5 — Portraits.** Les avertissements « `Tauri0` demandé pour `sgr_ori` » et « `Ori0` pour `sgr_goauld` » viennent de SGR2 lui-même. Ce n'est pas un problème lié à Codex.

**A6 — Mod Halo dans le dossier des mods.** `rbf_alpha_001` (un dossier et un ZIP de 2,6 Go) est chargé à chaque démarrage pour l'écran titre, puis remplacé par tes 3 mods. Ce mod n'est pas en cause dans les crashs, mais il ralentit le démarrage. Range-le ailleurs si tu ne l'utilises plus.

---

## 5. Les crashs

| Heure | Version | Tok'ra | Moment | Rapport |
|---|---|---|---|---|
| 13/12 10 h 19, 10 h 26, 12 h 09, 12 h 38 | Avant Codex | Oui | Chargement | — |
| 14/12 19 h 01 | 8.9.0 | Non | En partie | `sins2.exe+0x953F1E` |
| 14/12 19 h 35 | 8.9.2 | Oui | Chargement | — |
| 14/12 19 h 46 | 8.9.2 | Oui | Chargement | — |
| 14/12 20 h 17 | 8.9.2 | Non | En partie (54 min) | `sins2.exe+0x953F1E`, lecture de l'adresse 0x1F0 |
| 14/12 20 h 20 | 8.9.2 | Oui | Chargement | `sins2.exe+0x953F1E`, lecture de l'adresse 0x1F0 |

**Ce qui est établi**
- **Tok'ra** : 7 chargements sur 7 avec eux ont planté, et aucune des 18 sessions réussies ne les contenait. Le bug existait dès le 13/12 au matin, avant que Codex ne commence. Leur désactivation est un contournement valable. La cause précise dans leurs données reste inconnue.
- **Une seule adresse de plantage** pour le crash en partie et pour le crash au chargement : c'est le même défaut du moteur, déclenché par des données différentes. Lire l'adresse 0x1F0 signifie que le jeu cherche un objet qui n'existe pas, par exemple une référence vers une définition absente ou un joueur sans arbre de recherche.
- **Le crash en partie n'a jamais été vu avant la 8.9.0.** La 8.1.6 n'a tourné qu'une seule session d'environ 20 minutes sans planter (13/12, 22 h 00 → 22 h 20). C'est trop peu pour la déclarer stable.

**Limite du diagnostic de Codex**
Les journaux des sessions plantées font 65 536, 143 360 et 2 244 608 octets, des multiples exacts de 4 Kio. Le jeu écrit son journal par blocs, donc **les dernières secondes avant chaque crash sont perdues**. La « dernière action » lue dans le journal n'est pas forcément celle qui a provoqué le crash. C'est pour cela que les hypothèses de Codex ont changé d'une version à l'autre (recherches asuranes, puis Alt+Tab, puis expédition aschen).

**Ce qui permettrait d'avancer**
1. Codex a conservé une sauvegarde prise 23 secondes avant le crash de 20 h 17 : `Downloads\SGR2_8.9.2\Diagnostic_20261214_2017\Avant_crash_201644.sins2_save`. La charger et laisser le jeu tourner 2 minutes au premier plan. Si le crash se reproduit à chaque fois, on dispose d'un test fiable pour valider chaque correctif.
2. Si c'est reproductible, appliquer A1 et A2 puis rejouer la sauvegarde.
3. Si le crash persiste, chercher la version fautive : les ZIP 8.5, 8.6, 8.7, 8.8 et 8.9.0 sont conservés. Rejouer la même carte avec la même graine (`17200416395005238513`) et les mêmes factions sur 2 ou 3 versions intermédiaires permet de savoir quel lot a introduit le défaut.

---

## 6. Évaluation de la méthode de Codex

**Points forts**
- Une sauvegarde avant chaque installation, une copie de travail séparée et une installation qui attend la fermeture du jeu.
- Il vérifie les noms de champs dans l'exécutable et dans les schémas officiels de Stardock (`sins2modtools`).
- Il pose des questions précises (nom du vaisseau, moment exact du crash) et respecte tes consignes : pas de test, pas de tâche programmée.
- Ses bilans sont honnêtes. Chacun précise « aucun test effectué » et « reste à confirmer ».
- La 8.1.6 a réellement corrigé le crash du Ha'tak, et la 8.9.2 se charge sans erreur de validation.

**Points faibles et risques**
- **« Intégré » veut dire « écrit dans les fichiers »**, pas « vérifié en jeu ». Les tableaux avec des ✅ donnent une impression de travail terminé que les bilans eux-mêmes ne confirment pas.
- **Des lots beaucoup trop gros** : 586 fichiers modifiés et 856 ajoutés depuis la 8.1.3. Quand un crash apparaît, impossible de savoir quel changement en est responsable.
- **Des changements graphiques faits à l'aveugle** : 38 maillages et 84 matériaux retouchés sans voir le rendu. Ils ont cassé les textures et inversé des faces en 8.9.0, puis ont été corrigés en 8.9.2, toujours sans vérification visuelle.
- **Du contenu généré jamais vu ni entendu** : 4 textures générées par IA et 12 sons « originaux ».
- **Une numérotation trompeuse** : passer de 8.2 à 8.9 en une journée suggère une maturité que les tests ne confirment pas.
- **27 Go de copies** accumulées dans Téléchargements.

Ta consigne « ne fais pas les tests toi-même » était légitime pour le quota. Mais combinée avec « ne t'arrête pas avant la fin », elle a laissé Codex empiler des modifications non vérifiées.

---

## 7. Droits d'auteur, si tu publies un jour

Pour un usage privé sur ton PC, rien ne pose de problème. Pour une publication sur mod.io ou ailleurs :
- le ReadMe de SGR2 (ligne 19) interdit toute reprise de ses ressources graphiques et sonores sans l'accord explicite de la SGR Mod Team ;
- les 410 sons `sgr893_*` viennent de SGR 1 (*StargateRaces r1.09*), un mod de la même équipe, donc il faut leur autorisation ;
- les modèles importés d'*Empire at War* appartiennent à Petroglyph et Disney et ne sont pas publiables ;
- ta note « utiliser de vraies images de la série pour les modules » : ces images appartiennent à MGM et ne sont pas publiables non plus.

---

## 8. Recommandations, par ordre

1. **Arrêter d'ajouter du contenu** tant que le crash en partie n'est pas reproduit.
2. **Lancer la 8.9.3**, qui n'a jamais tourné, pour une partie courte et vérifier qu'elle se charge.
3. **Rejouer la sauvegarde d'avant le crash** pour obtenir un cas reproductible.
4. **Créer une 8.9.4 limitée à A1 et A2**, soit 8 lignes dans 7 fichiers, et la tester avec cette sauvegarde.
5. Si le crash persiste, **comparer les versions intermédiaires** comme décrit en section 5.
6. Pour la suite avec Codex, **un thème par version et une partie de test entre deux versions**. Lui demander de livrer la liste des fichiers modifiés à chaque version.
7. **Faire le ménage** une fois le crash trouvé. Garder la 8.1.6, la version stable du moment et leurs ZIP, puis supprimer les dossiers intermédiaires (environ 20 Go).
8. Ranger `rbf_alpha_001` hors du dossier `mods` si tu n'utilises plus ce mod Halo.
