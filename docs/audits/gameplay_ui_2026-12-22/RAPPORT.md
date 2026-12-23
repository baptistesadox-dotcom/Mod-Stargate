# Audit du gameplay et de l’interface — 22 décembre 2026

Version auditée : `8.9.39` du dépôt, identique à la copie installée dans Sins II (2.20.0), avec les changements tau’ri d’aujourd’hui. Aucun fichier du mod n’a été modifié.

## En bref

Le mod est techniquement propre : aucune référence cassée, aucun prérequis inversé, aucune image manquante. Les problèmes sont de cohérence. **41 constats, dont 14 de gravité haute.**

Trois causes expliquent la plupart des constats graves :

1. **L’IA n’avance plus en recherche.** Dans ta partie d’aujourd’hui, trois IA ont entassé 111 000 à 193 000 crédits, bloquées entre les paliers 1 et 3. Les capitaux, Titans et bases que tu ne vois presque jamais en face viennent sans doute en grande partie de là.
2. **Les trois peuples ajoutés (Tau’ri, Asurans, Ori) et les cinq d’origine n’ont pas les mêmes règles.** Accès au Titan, coût de victoire, rangs de capacité, ravitaillement, silhouettes : l’écart suit presque toujours cette frontière.
3. **Les images n’ont pas suivi les modèles.** Icônes de l’ancien modèle, silhouettes de travers, visage d’un Aschen pour cinq peuples.

### Par quoi commencer

| Ordre | Constats | Travail | Effet attendu |
|---|---|---|---|
| 1 | G03, G14 | Seuils de recherche et réglages IA | IA qui construit capitaux et Titans |
| 2 | G02, G04, G01 | Données de planètes et départ Basique | Fin des achats à perte, départ équitable |
| 3 | G05 | Rangs de capacité de 9 vaisseaux | Progression jusqu’au niveau 10, surtout pour les Ori |
| 4 | V04, V06, V14 | 10 images à tourner, 3 à repeindre, quelques champs | Carte lisible, sans nouveau rendu |
| 5 | V03, V01, V02 | Nouveaux rendus et panneaux | Interface conforme aux modèles et aux peuples |
| 6 | G06, G09, G07, G08 | Arbitrages d’équilibrage | À décider ensemble |

## Constats de gravité haute

| N° | Axe | Constat | Certitude |
|---|---|---|---|
| G01 | 6 | Le départ « Basique » n’est pas le même jeu selon la faction | Données |
| G02 | 6 | Goa’uld : le dernier niveau de développement fait perdre du revenu | Données |
| G03 | 7 | L’IA reste bloquée en recherche et entasse des crédits | Observé en partie |
| G04 | 3 | Wraith : composants planétaires sans emplacement | Données |
| G05 | 2 | 9 vaisseaux n’ont pas assez de rangs de capacité pour 10 niveaux | Données |
| G06 | 4 | L’accès au Titan coûte jusqu’à 6 fois plus cher selon la faction | Données |
| G07 | 5 | Raids Asurans et Nakai : jusqu’à 250 de ravitaillement dès 5 à 10 minutes | Données |
| G08 | 5 | Quatre alliés vendent une paix que le joueur a déjà | Données |
| G09 | 6 | La victoire de faction coûte de 1 à 1,8 selon le peuple | Données |
| V01 | 8 | Le visage d’un Aschen représente cinq autres peuples | Vu sur planche |
| V02 | 8 | Portraits et emblèmes de PNJ tirés d’images inadaptées | Vu sur planche |
| V03 | 8 | 10 icônes tau’ri montrent l’ancien modèle | Vu sur planche |
| V04 | 8 | Silhouettes de carte mal orientées et Titans affichés trop tôt en icône | Données et planche |
| V05 | 8 | Aucune faction jouable n’a son emblème | Données |

## Détail par axe

### Axe 1 — Vaisseaux, structures, héros et armements

#### G11 — Le Dédale est un BC-304 qui occupe une place de super-capital

*Moyenne · Données*

Coque, armes, prix (3 924/840/813), ravitaillement (76) et temps (118 s) identiques. Depuis aujourd’hui, il consomme aussi une des 3 places de super-capital et demande une recherche de palier 3 à 1 700/300/500.

- **Où :** tauri_bc304_daedalus.unit
- **Correction proposée :** Lui donner 15 à 20 % de boucliers en plus et un prix proche de l’Apollo, ou le remettre hors plafond.

#### G21 — Le SOL n’a pas de contrepartie, et l’IA a peu de chances de l’obtenir

*Moyenne · Données*

1 256 DPS et 98 000 PV, contre 353 à 590 DPS de base et 24 000 à 48 000 PV pour les autres Titans. Choix assumé de boss, mais il partage le plafond d’un Titan avec le Hammond et l’Héphaïstos, qui se débloquent bien avant. Il demande 14 recherches et 80 min de recherche.

- **Où :** tauri_titan_sol.unit, sgr_tauri.player
- **Correction proposée :** Lui donner sa propre balise de plafond. L’indiquer dans la fiche de faction.

#### G25 — Restes de configuration

*Basse · Données*

10 plafonds d’unités ne visent aucun vaisseau. Les barres ori réservent 5 colonnes à des catégories vides alors que 5 capitaux tiennent sur 2. « Croiseur Assassin Luxien » alors que la faction s’appelle Alliance lucienne. Trois seuils d’activation automatique existent mais ne sont jamais lus.

- **Où :** unit_limits et unit_build_groups, npc_mercenary_assassin_*, tauri_ability_{prometheus_shields,asgard_shield_burst,odyssey_time_dilation}
- **Correction proposée :** Nettoyage simple.

### Axe 2 — Bonus et capacités

#### G05 — 9 vaisseaux n’ont pas assez de rangs de capacité pour 10 niveaux

*Haute · Données*

7 rangs pour l’Orion, l’Antaeus, le Cuirassé-Blocs, le Dreadnought d’Expurgation, le Vaisseau-Mère, l’Arche et le Vaisseau d’Adria, 5 pour le Vaisseau de Prêcheur, 8 pour le Croiseur de bataille Réplicateur. Tous les capitaux et Titans du jeu de base en ont 10 ou 17. C’est le défaut déjà signalé sur le BC-304. Les Ori sont les plus touchés : 5 coques sur 7.

- **Où :** ancients_orion, asurans_capital_antaeus, asurans_replicator_battlecruiser, asurans_replicator_battleship, ori_prior_ship, ori_capital_expurgation, ori_mothership, ori_ark, ori_adria_titan
- **Correction proposée :** Passer les capacités à rang fixe (Aura, Sermon, Vague psychique, Réassemblage…) en rangs internes, avec des valeurs croissantes.

### Axe 3 — Objets, modules et artefacts

#### G04 — Wraith : composants planétaires sans emplacement

*Haute · Données*

15 types de monde sur 21 ont 0 emplacement de composant chez les Wraith, les 6 autres en ont 1, sans recherche pour en ajouter. Le Conduit de biomasse, annoncé sur 6 types de monde, ne se pose que sur les mondes ferreux. Les Chambres de stase et le Relais télépathique perdent 3 et 5 types. Les 8 composants se disputent un seul emplacement.

- **Où :** sgr_wraith.player (logistics), wraith_item_planet_biomass_conduit, _stasis_chambers, _hive_relay, _zpm_cloning_facility
- **Correction proposée :** Donner 1 emplacement aux mondes minéraux et 2 aux mondes habitables, ou corriger la liste des planètes des 4 objets.

#### G10 — Objets achetables sans aucun effet sur certains vaisseaux

*Moyenne · Données*

Tau’ri : les Condensateurs plasma n’agissent sur aucune arme de 6 capitaux depuis la réduction des rayons d’aujourd’hui, le Lanceur Horizon sur 3, les Silos Mark IX sur le Scorpion. Asurans : le Surchargeur de drones et le Condensateur de faisceau sur 3 capitaux, la Baie d’araignées sur le Cuirassé-Blocs. Les mêmes objets chez les Anciens sont protégés par une condition.

- **Où :** tauri_item_{asgard_beam_capacitors,horizon_bomb_rack,mark9_racks}, asurans_item_{drone_overloader,beam_condenser,spider_hangar_bays}
- **Correction proposée :** Ajouter owner_constraint has_weapon ou is_carrier, comme sur ancients_item_beam_boost.

#### G15 — Ravitaillement empilable sans limite pour trois peuples

*Moyenne · Données*

Réacteur d’Icare et Usine d’E2PZ : +75 par planète, 19 types de monde, aucun plafond d’empire. Dix planètes donnent +750, soit 40 à 50 % du plafond normal. Cathédrale ori : +60. Rien d’équivalent ailleurs, sauf +3 et +6 chez les Wraith.

- **Où :** tauri_planet_icarus_core, asurans_planet_zpm_factory, ori_planet_celestis_cathedral
- **Correction proposée :** Limiter à 1 ou 2 exemplaires par empire, ou descendre à +20.

### Axe 4 — Recherches

#### G06 — L’accès au Titan coûte jusqu’à 6 fois plus cher selon la faction

*Haute · Données*

Anciens, Asgard et Goa’uld : palier 3, 1 à 2 recherches, 3 500 à 6 600 de valeur. Wraith, Tau’ri, Asurans et Ori : palier 4. Tau’ri : 6 recherches, 20 830, 33 min. Asurans 14 650, Ori 14 360. À l’inverse, le chantier de Titan ne coûte que 1 000/250/100 en 75 s chez les Asgard et les Tau’ri, comme un chantier capital, contre 2 500/500/500 en 150 s ailleurs.

- **Où :** *_orbital_factory_titan.unit, recherches de déblocage des Titans
- **Correction proposée :** Aligner tous les Titans sur le palier 4, ou descendre les quatre autres au palier 3. Mettre les deux chantiers à 2 500/500/500 et 150 s.

#### G16 — Armes oubliées par les recherches

*Moyenne · Données*

Les deux armes principales du Vaisseau-Mère d’Assimilation, capital de départ des Asurans, portent les tags plasma/énergie qu’aucune recherche asurane n’améliore. Même cas pour le chasseur araignée. Anciens et Asgard n’ont aucune recherche de bombardement, contrairement aux six autres voies.

- **Où :** asurans_core_destiny_pulse_{main,large}__asurans_capital_colony.weapon, asurans_replicator_spider.unit
- **Correction proposée :** Ajouter le tag pulse aux deux armes et cibler le chasseur.

#### G17 — Bonus de recherche hors gabarit

*Moyenne · Données*

Maîtrise du clonage (Asgard) : +150 % en recherche civile et militaire, quand les autres peuples totalisent 0 à 84 %. Culture : +340 % chez les Ori et +225 % chez les Tau’ri, contre +18 à +65 % pour les cinq peuples d’origine. Boucliers goa’uld : +85 à +90 %, contre +30 à +43 %.

- **Où :** asgard_research_upgrade_cloning, recherches culture_rate ori et tau’ri
- **Correction proposée :** Clonage à +50 %. Diviser par deux les bonus de culture ori et tau’ri.

#### G20 — Herald : trois peuples sans parade au linceul

*Basse · À confirmer*

Anciens, Asgard, Goa’uld et Wraith ont 2 à 3 recherches contre l’ensevelissement des planètes. Tau’ri, Asurans et Ori n’en ont pas. La liste vide dlc_pickable_players du mod n’a pas de drapeau d’écrasement : la faction Herald reste probablement sélectionnable.

- **Où :** player.uniforms, recherches planet_shroud_mitigation
- **Correction proposée :** Ajouter la recherche aux trois arbres, ou retirer Herald du salon avec overwrite_dlc_pickable_players.

### Axe 5 — Factions mineures

#### G07 — Raids Asurans et Nakai : jusqu’à 250 de ravitaillement dès 5 à 10 minutes

*Haute · Données*

À ce moment, un joueur plafonne entre 135 et 195. Dans le jeu de base, le raid équivalent arrive à 30 min avec 75 de ravitaillement. La portée d’un saut limite le danger, sauf sur petite carte.

- **Où :** sgr_npc_asurans.player, sgr_npc_nakai.player (raid_types)
- **Correction proposée :** Premier raid à 900–1 200 s, paliers 80/150/300/600/1 000.

#### G08 — Quatre alliés vendent une paix que le joueur a déjà

*Haute · Données*

Ursini, Tollans, Jaffa libres et Tok’ra sont alliés dès le départ, mais leur première récompense est un cessez-le-feu de 60 min pour 3 points d’influence. Aucun PNJ allié du jeu de base ne vend cela.

- **Où :** sgr_npc_{ursini,tollan,free_jaffa,tokra}_alliance.npc_reward
- **Correction proposée :** Remplacer par un avantage réel : vision partagée, tarif de marché, éclaireur, petite livraison.

#### G13 — Hangars vides chez les PNJ

*Moyenne · Données*

Les Ha’tak des Jaffa libres et des Tok’ra ont 1 à 2 escadrilles, mais ces joueurs n’ont aucun chasseur constructible. Le hangar de la Croisade ori attend des bombardiers absents.

- **Où :** sgr_npc_free_jaffa.player, sgr_npc_tokra.player, sgr_npc_ori_crusade.player
- **Correction proposée :** Ajouter goauld_interceptor_deathglider et ori_bomber à buildable_strikecraft.

#### G18 — Récompenses de réputation mal graduées

*Moyenne · Données*

Jaffa libres et Tok’ra : le dernier palier vaut autant ou à peine plus que le précédent (Jaffa 600/600 contre 1 500/400) pour plus d’influence. Leur renfort est un seul Ha’tak. Les Asurans envoient 1 000 de ravitaillement pour 10 points, les Nakai 166 pour 9.

- **Où :** sgr_npc_free_jaffa_dakara_council, sgr_npc_tokra_intel_grant, sgr_npc_asuran_base_code_command
- **Correction proposée :** Objets uniques au dernier palier, comme chez les Tollans. Ramener la commande asurane vers 300.

#### G19 — Raids à une seule coque

*Basse · Données*

Ursini, Tollans, Jaffa et Tok’ra n’envoient qu’un type de vaisseau sur les 5 paliers de menace. Jaffa et Tok’ra ont exactement les mêmes. La résistance tok’ra attaque donc en Ha’tak.

- **Où :** raid_types des 4 .player
- **Correction proposée :** Tel’tak et Al’kesh pour les Tok’ra, mélange Ha’tak/Al’kesh pour les Jaffa.

### Axe 6 — Économie, départs et victoires

#### G01 — Le départ « Basique » n’est pas le même jeu selon la faction

*Haute · Données*

Les Tau’ri commencent avec les deux chantiers, le Prométhée et 2 éclaireurs, soit la dotation du mode Normal. Wraith, Asurans et Ori ont un capital gratuit. Asgard, Anubis et Ba’al n’ont qu’un chantier de frégates, les Anciens une seule frégate coloniale. Aucun n’a de jeton de capital. Valeur : 9 184 (Wraith) contre 1 200 (Asgard).

- **Où :** basic_start_mode.start_mode
- **Correction proposée :** Donner à tous un chantier de frégates et rien d’autre, ou un capital à tous. Ajouter home_planet_track_levels aux Tau’ri, Anciens, Asurans et Ori.

#### G02 — Goa’uld : le dernier niveau de développement fait perdre du revenu

*Haute · Données*

L’ajout d’une base fixe (0,42 puis 0,72) s’arrête avant le dernier niveau, qui revient à 0. À population maximale, monde volcanique, niveau 3 → 4 : métal 1,69 → 1,30/s (−23 %). Lune volcanique −37 %, lune glacée −32 %, glace −20 %, ville (niveau 4 → 5) 47,2 → 37,9 crédits/s. 10 cas par voie, et une recherche est requise pour y accéder.

- **Où :** sgr_goauld.player, sgr_goauld_baal.player (planet_types › tracks)
- **Correction proposée :** Reporter la base fixe sur les derniers niveaux : au moins 0,72 en mine, 1,3 en commerce, et 0,045 par habitant pour la ville.

#### G09 — La victoire de faction coûte de 1 à 1,8 selon le peuple

*Haute · Données*

Asgard : 5 objectifs, 175 % du coût ori et 30 min de compte à rebours. Tau’ri, Asurans et Ori : 3 objectifs, 20 min, 75 exotiques. Anciens : 3 objectifs, 120 exotiques. Goa’uld : 2 Yeux (140 exotiques) puis 5 planètes détruites.

- **Où :** factional_victory des 8 .player, asgard_item_ancient_repository
- **Correction proposée :** Asgard à 3 objectifs et 1 200 s. Ramener les coûts dans une fourchette de ±15 %.

#### G12 — Départ Normal : ressources égales, dotations inégales

*Moyenne · Données*

Vaisseaux et structures offerts : Wraith 13 584, Tau’ri 8 496, Asgard 7 624, Anciens 6 530, Asurans 5 441, Ori 5 260. Les Wraith ont aussi 2 exotiques de chaque type au lieu de 1 (Normal et Basique), les Asgard en mode Rapide.

- **Où :** normal_start_mode.start_mode, quick_start_mode.start_mode
- **Correction proposée :** Uniformiser les exotiques à 1 et offrir un chantier de frégates aux Anciens, Asurans et Ori.

#### G22 — Fiches de faction périmées

*Basse · Données*

Tau’ri : « 1 800 ravitaillement, 151 recherches », en réalité 2 070 et 152, sans mention du SOL. Ori : 1 750/143, en réalité 1 700/145. Anciens : 2 200, en réalité 2 140. Asgard : 2 000, en réalité 2 120.

- **Où :** PlayerFactionDescription.* (FR et EN)
- **Correction proposée :** Mettre à jour, ou retirer les chiffres.

#### G23 — Plus rien à acheter en fin de partie

*Basse · Observé en partie*

312 091 crédits, 100 170 métal et 98 672 cristal en réserve chez le joueur humain à 176 min, avec 143 crédits/s.

- **Où :** Journal 10664
- **Correction proposée :** Envisager des dépenses répétables de fin de partie.

### Axe 7 — Utilisation par l’IA

#### G03 — L’IA reste bloquée en recherche et entasse des crédits

*Haute · Observé en partie*

Partie du 22/12 (8 joueurs, 176 min). Ba’al : 5 planètes, paliers 1/1, 110 882 crédits inutilisés à 120 min. Anubis : 3 planètes, paliers 1/2, 193 225. Wraith : 177 850. Motif du journal : insufficient_military_research_points. Les paliers demandent 4/8/13/21 points (15/25 pour Anciens et Asurans) contre 3/6/10/15 dans le jeu de base, et l’IA construit 2 laboratoires par planète : il lui faut environ 13 planètes pour le palier 3.

- **Où :** research_tiers des 8 .player, player_ai.uniforms (research_labs)
- **Correction proposée :** Revenir vers 1/3/6/10/16 points, ou passer labs_per_planet à 3. Contrôler ensuite sur une partie de 90 min.

#### G14 — Seuil de fin de partie de l’IA hors d’atteinte

*Moyenne · Données*

late_cap attend 2 000 de ravitaillement. Les recherches plafonnent à 1 710 (Wraith), 1 800 (Asurans) et 1 700 (Ori). L’IA de ces peuples ne passe donc pas en mode « plafond atteint, plus de capitaux ».

- **Où :** player_ai.uniforms (capital_doctrine.late_cap)
- **Correction proposée :** Abaisser minimum_supply_cap à 1 500.

#### G24 — Contenus que l’IA n’a jamais alignés

*Moyenne · Observé en partie*

Sur les parties enregistrées depuis le 20/12, un seul Titan d’IA (Ragnarok). Jamais vus : Apophis, Ra, Atlantis, Super-Ruche, Epheus, Adria, Arche, Délivrance, Oberoth, Todd, Cuirassé asuran, Destinée, Orion.

- **Où :** donnees/ia_jamais_construites.csv
- **Correction proposée :** Probablement lié à G03 et G06. Revoir après leur correction.

### Axe 8 — Visuels 2D et interface

#### V01 — Le visage d’un Aschen représente cinq autres peuples

*Haute · Vu sur planche*

Le panneau de réputation des Ursini, Tollans, Voyageurs, Jaffa libres et Tok’ra est celui des Aschens. Celui des Nakai montre un Asuran. Les Ursini et les Nakai partagent aussi la couleur de ces deux peuples.

- **Où :** visuals.reputation_panel et color_group des 6 .player
- **Correction proposée :** 6 panneaux 552×182 sur le modèle de ceux de la Croisade ori et des Luciens, et 2 couleurs.

#### V02 — Portraits et emblèmes de PNJ tirés d’images inadaptées

*Haute · Vu sur planche*

6 PNJ utilisent une illustration 459×216 comme portrait vertical et une icône 85×40 comme emblème carré : image déformée ou réduite. Pour quatre d’entre eux, c’est un vaisseau à la place d’un visage.

- **Où :** player_portraits/ et player_icons/ de ursini, tollan, nakai, travelers, free_jaffa, tokra
- **Correction proposée :** Portraits 48×60, 175×219, 265×331 et emblèmes 23, 45, 90 px.

#### V03 — 10 icônes tau’ri montrent l’ancien modèle

*Haute · Vu sur planche*

L’illustration et le modèle 3D sont neufs, mais l’icône, l’image de sélection et la silhouette sont anciennes : laboratoire civil, relais, satellite railgun, batterie de missiles, mine, régénérateur, brouilleur, bastion lourd, station Midway, B-302.

- **Où :** textures tauri_orbital_*_{hud_icon,hud_picture,main_view_icon}, tauri_midway_station_*, tauri_f302_bomber_*
- **Correction proposée :** Refaire le rendu depuis les modèles actuels.

#### V04 — Silhouettes de carte mal orientées et Titans affichés trop tôt en icône

*Haute · Données et planche*

Les vaisseaux pointent vers la droite, sauf ceux importés d’Empire at War, à la verticale : SOL, Antaeus, Croiseur Réplicateur, Transport lourd, Vaisseau-Mère, Sanctuaire, Purificateur, 2 Aschens, 1 pirate. Les Titans tau’ri, asuran et ori passent en icône à 60 000–69 000 m contre 150 000–210 000 ailleurs, et sont classés « ship » ou « capital_ship » au lieu de « titan ».

- **Où :** main_view_icon et is_main_view_icon_visible_camera_distance des .unit_skin
- **Correction proposée :** Tourner les 10 images d’un quart de tour. Groupe titan et 150 000 m pour les 6 Titans, capital_ship pour les capitaux ori et asurans.

#### V05 — Aucune faction jouable n’a son emblème

*Haute · Données*

Les 8 emblèmes viennent du jeu de base. Anciens, Tau’ri et Asurans ont le même (TEC loyaliste), Anubis et Ba’al aussi (TEC rebelle). Idem pour les plaques de joueur et les 14 icônes au choix de chaque peuple.

- **Où :** gui.faction_icon des 8 .player, player_race.uniforms
- **Correction proposée :** 8 emblèmes 32×32 et au moins une série d’icônes par peuple.

#### V06 — Barre de classe tau’ri fausse ou hors sujet

*Moyenne · Vu sur planche*

Les icônes tau’ri portent une barre colorée selon la classe. Le Dédale et l’Apollo gardent la barre orange des capitaux alors qu’ils sont super-capitaux (jaune). Le SOL n’en a pas. La barre apparaît aussi dans 5 objets et 11 capacités qui réutilisent une icône de vaisseau : l’Hyperpropulsion montre l’éclaireur.

- **Où :** tauri_bc304_{daedalus,apollo}_hud_icon, tauri_titan_sol_hud_icon, objets listés dans images_sens.csv
- **Correction proposée :** Repeindre 3 icônes. Donner une vraie icône aux objets et capacités.

#### V07 — Rendus sans texture ou presque noirs

*Moyenne · Vu sur planche*

Aplat cyan : Atropos asuran, BC-305, éclaireur, Prométhée, hangar, port commercial et laboratoire militaire tau’ri. Presque noirs : Vanir et Raid Vanir, Beliskner, 3 Réplicateurs, Ha’tak, Voyageurs, 2 Aschens.

- **Où :** textures *_hud_icon et *_tooltip_picture correspondantes
- **Correction proposée :** Nouveau rendu avec la texture d’albédo et un éclairage commun.

#### V08 — Héros et variantes impossibles à distinguer

*Moyenne · Données*

Même image sur les 4 emplacements : Destinée et vaisseau colonial, Orion et Aurora, Escorteur et Tantillus, O’Neill et Mk II, Vanir et Raid, Ha’tak et Ha’tak d’Anubis, Jan’tak et Kull, les 3 Ruches, Aurora d’Oberoth, Dédale et BC-304, les 2 vaisseaux de Prêcheur. Les 3 classes de Voyageurs aussi. Chaque peuple a une seule image pour ses deux extracteurs.

- **Où :** icones_unites_doublons.csv
- **Correction proposée :** Priorité aux héros : liseré ou teinte propre, puis rendu dédié.

#### V09 — Images du jeu de base encore visibles

*Moyenne · Données*

Constructeurs goa’uld (TEC), wraith (Vasari) et ori (Advent). Laboratoire civil ori. Silhouettes de 9 structures ori, des extracteurs de 5 voies, de 7 coques réplicatrices, des Aschens et des Voyageurs.

- **Où :** icones_unites_empruntees.csv
- **Correction proposée :** Commencer par le Cuirassé-Blocs : sa silhouette dédiée existe déjà dans le mod, sans être branchée.

#### V10 — Objets illustrés par des vaisseaux

*Moyenne · Données et planche*

Tau’ri 32 objets sur 40, Asurans 28 sur 38, Ori 27 sur 37 montrent une unité. Chez les Ori, le même relais sert à 6 objets. 41 objets de ces trois peuples ont une icône et une illustration de sujets différents.

- **Où :** images_sens.csv, planches/objets_*.png
- **Correction proposée :** Un visuel par objet, en commençant par les 27 objets de vaisseau tau’ri.

#### V11 — Capacités presque toutes illustrées par le jeu de base

*Moyenne · Données et planche*

79 à 100 % selon le peuple. Chez les Anciens, 11 capacités partagent l’icône de salve de missiles TEC, essaims de drones compris.

- **Où :** icones_contenu.csv, planches/capacites_*.png
- **Correction proposée :** Priorité aux 53 ultimes.

#### V12 — Recherches : 55 à 75 % d’icônes du jeu de base

*Moyenne · Données et planche*

Certaines contredisent le sujet : des officiers TEC pour les « Hauts Prêcheurs de Celestis », une ingénieure à hologramme pour les « Sanctuaires du Livre d’Origine ». Huit photos servent à plusieurs peuples : l’Alliance jaffa illustre aussi la « Première lecture publique » ori.

- **Où :** planches/recherches_*.png, images_sens.csv
- **Correction proposée :** Remplacer d’abord les images à personnages.

#### V13 — Cadrage : les modèles importés sont minuscules

*Moyenne · Données et planche*

Le sujet occupe 11 à 18 % de l’image pour le SOL, Hadès, le Vaisseau-Mère, le Sanctuaire, le Purificateur, l’Antaeus et 2 Réplicateurs. Fonds opaques chez les Tau’ri (51 sur 55), transparents chez les peuples d’origine.

- **Où :** icones_mesures.csv
- **Correction proposée :** Recadrer à 80 % du cadre. Choisir un seul type de fond.

#### V14 — Image de sélection remplacée par l’icône

*Basse · Données*

23 unités asuranes, aschens et voyageurs utilisent l’icône 85×40 là où le jeu attend 265×85. Une image dédiée existe déjà pour 2 Réplicateurs.

- **Où :** hud_picture de 23 .unit_skin
- **Correction proposée :** Brancher les 2 images existantes, produire les 21 autres.

#### V15 — Écran de choix de faction incomplet

*Basse · Données*

16 portraits d’origine n’ont pas le grand format de sélection et leur format salon est de 92×46 au lieu de 150×75. Absents des fiches : SOL, BC-304, Sanctuaire, Purificateur, et tous les Titans des 5 voies d’origine. Le monde affiché est terrien pour les Wraith (départ marécageux) et une ville pour les Asurans (départ terrien).

- **Où :** faction_picker_pages.manifest, player_portraits/
- **Correction proposée :** Compléter unit_sections et homeworld_brushes.

#### V16 — Images orphelines

*Basse · Données*

171 PNG (57 images, 3,7 Mo) ne sont cités par aucun fichier : anciens extracteurs, ancienne porte tau’ri, Hor’kesh.

- **Où :** images_orphelines.csv
- **Correction proposée :** Supprimer, sauf les images de Réplicateurs à brancher (V09, V14).


## Contrôlé, sans défaut

- **Références** : 4 533 entités atteintes depuis les 8 peuples et les 10 PNJ, aucune référence cassée ni hors manifeste. Seul fichier illisible, `sgr_npc_asuran_base_code_command.ability` de Stargate Races 2, que rien n’utilise.
- **Arbres de recherche** : 1 101 recherches, aucune collision, aucun prérequis de palier supérieur, aucune sans effet. Neuf semblent vides mais agissent à travers un autre fichier.
- **Portée des bonus** : les bonus planétaires et de vaisseau sont déclarés au bon endroit après les corrections d’aujourd’hui.
- **Artefacts** : les 14 sont dans le générateur, les 12 d’origine ont gardé leurs valeurs.
- **Cumuls de recharge** : on atteint −112 % de temps de recharge sur le Dédale. Ce n’est pas une capacité gratuite : le jeu de base emploie lui-même −200 % sur un artefact, donc ces réductions ne s’additionnent pas jusqu’à zéro. À garder en tête pour les prochains audits.
- **Textes** : aucun texte atteint sans version française. Les nombres annoncés par les capacités correspondent aux données.
- **Images** : aucune référence vers une image absente. Échelles 150 et 200 présentes, sauf pour 2 images de Stargate Races 2. Les personnages d’écran de chargement n’en ont pas, comme dans le jeu de base.

## Limites

- Je n’ai pas lancé le jeu. Les constats « Données » décrivent les fichiers. Les constats « Observé en partie » viennent des journaux du 20 au 22 décembre, surtout d’une partie de 176 minutes jouée avant les derniers changements tau’ri.
- La valeur d’un coût compte 1 par crédit et 2 par unité de métal ou de cristal.
- Les effets de l’orientation des silhouettes et des portraits étirés sont à vérifier à l’écran.
- G20 dépend du DLC Herald et de la façon dont le jeu fusionne une liste vide.
- Les pourcentages d’icônes empruntées comptent aussi les images génériques acceptables, comme un bouclier ou un monde désertique.

## Fichiers

- `donnees/constats.csv` : tous les constats, triables.
- `planches/` : planches d’unités, d’objets, de recherches et de capacités par peuple, et `pnj_identite.png`. Un nom en orange signale une image du jeu de base.
- `donnees/` : tableaux complets. `scripts/executer.mjs` relance tout.
