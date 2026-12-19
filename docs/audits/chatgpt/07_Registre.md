# 07 · Registre des constats

27 constats retenus. Les gravités portent sur les conséquences possibles. La certitude porte sur la preuve précisée. Les estimations sont des ordres de grandeur en temps de développement ou de test pour une personne. Les travaux qui partagent un protocole ne doivent pas être additionnés. Aucune défaillance critique n’est démontrée. Les candidats bruts écartés sont discutés aux chapitres 02 et 05.

## D01 · Départs normaux différents pour un même peuple

**Élevée · Anomalie confirmée** · Certitude haute · Moyenne · 2–4 j

Anubis reçoit 6500/1650/850 contre 4500/950/850 pour Ba’al. Les quatre absents du mode utilisent le joueur. Le déséquilibre net après bonus reste à mesurer.

- **Preuve** — L2 normal_start_mode.start_mode, faction_configurations. L1 sgr_goauld.player et sgr_goauld_baal.player. J28636 #645, J13108 #676–680
- **Action proposée** — Définir explicitement les huit entrées et les formations voulues, contrôler les montants à la première seconde.

## A01 · Création d’usine répétée sans place

**Élevée · Anomalie confirmée** · Certitude haute sur la trace · Élevée · 3–6 j

98 refus, puis succès après 615 s de jeu. Retard d’investissement et de renouvellement. Ce cas précède la dernière mise à jour des armes.

- **Preuve** — J28636 [9] #29994–37976 puis #39101, requête 1042. Alerte #37536. log_requetes.csv
- **Action proposée** — Préserver des places pour les chantiers, tester une cible de raffineries plus progressive, observer les reprises sur un autre monde.

## A02 · Sous-emploi durable des ressources ori

**Élevée · Anomalie confirmée** · Certitude haute sur la trace, moyenne sur la cause · Élevée · 3–6 j

132 instantanés à forte réserve et moins de 80 % du plafond. Exotiques absents pour un amiral et points militaires insuffisants. État antérieur aux fiches actuelles.

- **Preuve** — J25716 [3] #21749–81334, #62020 et #69925. ori_orbital_factory_exotic.unit, sgr_ori.player.ai
- **Action proposée** — Rejouer les petites expansions, tracer prérequis, place et première raffinerie avant de déplacer sa priorité.

## A03 · Accès tardif aux points militaires et au ravitaillement

**Élevée · Risque probable** · Certitude moyenne à haute · Élevée · 4–8 j

393 alertes avec manque de points militaires dont 14 dans les deux derniers journaux. Une économie riche peut rester à son palier.

- **Preuve** — uniforms/player_ai.uniforms research_labs. J25716 [2] #61657, #83496, #85868. log_cohortes.csv
- **Action proposée** — Mesurer par domaine les points produits par bâtiment et composant. Aligner la demande sur le prochain objectif plutôt que relever toutes les limites.

## A04 · Amiraux anciens rarement renouvelés

**Élevée · Risque probable** · Certitude moyenne à haute · Moyenne · 2–4 j

Aucun siège ancien sur 14 ne dépasse un amiral. Une seule demande explicite sur 148. Les pertes et la durée limitent la conclusion.

- **Preuve** — ancients_capital_carrier.unit, ancients_capital_support.unit, sgr_ancients.player.ai. J29212 #134318. log_trajectoires.csv
- **Action proposée** — Comparer séparément prix ultime, ratio, puis priorité de remplacement du colonisateur.

## A05 · Accès inégal au Titan

**Élevée · Risque probable** · Certitude moyenne · Élevée · 4–8 j

Deux sièges anciens avec Titan, neuf demandes toutes factions. Les chemins à 25 points et les parties interrompues ne permettent pas un diagnostic universel.

- **Preuve** — chaines.csv, log_achats.csv, J13108 #23664 et #28365, J28636 #48328
- **Action proposée** — Tester à coût égal les quatre étapes labo, ultime, chantier et commande. Contrôler une partie prolongée après la demande.

## B01 · Cité très rentable et rapidement déblocable

**Élevée · Risque probable** · Certitude moyenne · Moyenne · 2–5 j

8/8 points de recherche et 70 % de contournement pondéré avant interception. Risque de dominer les cibles à bouclier.

- **Preuve** — ancients_titan_atlantis.unit, ancients_research_unlock_titan.research_subject, ancients_drone.weapon, montages.csv
- **Action proposée** — Mesurer les impacts réels et l’interception à portée comparable. Tester le palier avant les dégâts si le temps d’accès explique l’avantage.

## D02 · Écart potentiellement amplifié en avancé et rapide

**Élevée · Risque probable** · Certitude moyenne · Moyenne · 2–3 j avec D01

Quatre joueurs non décrits. En avancé, repli éventuel à 4500 au lieu de 15000 crédits. En basique, avantage possible dans l’autre sens.

- **Preuve** — L2 advanced_start_mode.start_mode, quick_start_mode.start_mode et basic_start_mode.start_mode. modes.csv
- **Action proposée** — Vérifier les 32 couples doctrine-mode, puis fournir des entrées adaptées.

## T01 · Clés concurrentes dans des buffs hérités

**Moyenne · Anomalie confirmée** · Certitude haute sur les clés · Moyenne · 1–3 j

Deux déclencheurs ou deux durées peuvent se masquer selon le parseur. Aucun effet perdu n’est prouvé.

- **Preuve** — L2 ancients_cruiser_mirus_bolster_shields.buff #11–30, wraith_cruiser_battlecruiser_dart_kamikaze_on_target.buff #6 et #84, goauld_item_emergency_shield_storage.buff #14–15
- **Action proposée** — Tester chaque événement et la durée. Regrouper les entrées en tableaux explicites dans une surcharge ciblée si nécessaire.

## T02 · Version insuffisante pour isoler un test

**Moyenne · Anomalie confirmée** · Certitude haute · Faible · 2–4 h

Plusieurs contenus partagent 8.9.39. Attribution des anciens incidents à la copie actuelle incertaine.

- **Preuve** — L1 .mod_meta_data, dates de sgr_ori.player, ancients_drone.unit_skin, J13108 #106 et J29488, log_inventaire.csv
- **Action proposée** — Archiver l’empreinte des fichiers et attribuer un identifiant par compilation.

## A06 · Surcharges IA sans entrée globale correspondante

**Moyenne · Risque probable** · Certitude moyenne · Moyenne · 1–3 j

military_labs_floor et trade_port_capacity pourraient ne pas être exécutés comme prévu. Aucun rejet explicite.

- **Preuve** — doctrines_ajoutees.csv. sgr_tauri.player.ai.priority_scheduler_overrides et uniforms/player_ai.uniforms
- **Action proposée** — Comparer un témoin et une variante à entrée déclarée globalement. Mesurer les constructions après 600 s.

## A07 · Enchères PNJ parfois écartées

**Moyenne · Risque probable** · Certitude moyenne · Faible · 0,5–1 j

23 messages de filtre vide. L’absence de groupe chez le mineur asuran peut être voulue.

- **Preuve** — J29488 #16267, J16580 #669. sgr_npc_ori_crusade.player.npc.auctions et sgr_npc_asurans.player.npc
- **Action proposée** — Vérifier l’offre par réputation, état de guerre et disponibilité des récompenses. Documenter les exclus.

## A08 · Faible expansion de certains Ori

**Moyenne · Risque probable** · Certitude moyenne · Moyenne · 2–3 j

Médiane de 2,5 mondes à 30 min sur six cas. Répartition des voisins et danger des routes non contrôlés.

- **Preuve** — log_instants.csv, J25716 #46609 et #81334, sgr_ori.player et ori_prior_ship.unit
- **Action proposée** — Comparer mêmes graines et positions puis contrôler escorte, survie du Prieur et recherche planétaire.

## B02 · Pression initiale asuran

**Moyenne · Risque probable** · Certitude moyenne · Moyenne · 1–2 j

4,223 DPS/S sur la corvette, puis restauration améliorée. Avantage d’attrition possible.

- **Preuve** — asurans_replicator_corvette.unit et asurans_research_nanite_self_repair.research_subject. courbes.csv
- **Action proposée** — Duel miroir par coûts, puis deux combats sans réparation extérieure. Ne retoucher qu’un facteur.

## B03 · Écart de rendement des bases

**Moyenne · Risque probable** · Certitude moyenne · Moyenne · 1–3 j

Écart de 27,8 à 147,9 DPS par 1000 K sans modules, avec des résistances et escadrilles différentes.

- **Preuve** — asgard_starbase.unit, wraith_starbase.unit, ancients_starbase.unit. unites.csv
- **Action proposée** — Comparer à coût total avec modules, distance de tir et antiaérien identiques.

## U01 · Plafonds et compteurs périmés en FR et EN

**Moyenne · Anomalie confirmée** · Certitude haute · Faible · 3–6 h

13 titres de palier sur 15 et trois comptes de recherches divergent. Le joueur peut programmer une flotte irréalisable au palier annoncé.

- **Preuve** — L1 localized_text/fr.localized_text et en.localized_text. plafonds.csv, selection.csv. Ex. asurans_research_max_supply_0_name
- **Action proposée** — Générer les intitulés à partir des paliers ou supprimer les chiffres fixes. Séparer bonus et valeur nominale.

## U02 · Noms et caractéristiques ambigus des Titans

**Moyenne · Anomalie confirmée** · Certitude haute sur les valeurs · Faible · 2–4 h

Thor et Ragnarok désignent le même emplacement. Chiffres de bouclier sans niveau de référence.

- **Preuve** — PlayerFactionDescription.asgard, asgard_titan_thor_name, asgard_titan_thor_description et ori_adria_titan.unit.health.levels
- **Action proposée** — Choisir un nom visible unique et afficher le niveau et les conditions des chiffres.

## U03 · Capacité de texte atteinte

**Moyenne · Risque probable** · Certitude moyenne · Moyenne · 1–2 j

Sept avertissements de rendu de texte. Coupe ou omission visuelle possible, aucun écran identifié avec certitude.

- **Preuve** — J16580 #1968, J29488 #12567–12568, log_moteur.csv
- **Action proposée** — Rejouer en FR et EN, changer le zoom UI et isoler la zone avant de raccourcir les textes.

## V01 · Voix génériques sur des unités emblématiques

**Moyenne · Appréciation subjective** · Certitude haute sur les liaisons · Élevée · 3–10 j hors enregistrement

Des références trader, vasari et advent dominent la sélection de ces héros. Risque de confusion à l’écoute.

- **Preuve** — ancients_destiny.unit_skin, asurans_titan_epheus.unit_skin, ori_adria_titan.unit_skin, tauri_bc304_daedalus.unit_skin. voix.csv
- **Action proposée** — Écouter les ordres en aveugle et prioriser des prises autorisées distinctes par héros.

## P01 · Charge potentielle d’escadrilles et d’effets

**Moyenne · Risque probable** · Certitude limitée sur les fps · Moyenne · 1–3 j

Jusqu’à 136 ou 128 appareils théoriques. Replis mémoire et pics de chargement observés, sans causalité prouvée.

- **Preuve** — ori_adria_titan.unit, asurans_titan_epheus.unit, unites.csv, J13108 #690 et #709
- **Action proposée** — Mesurer les centiles de temps d’image puis le coût des appareils sur une scène répétable.

## P02 · Génération de carte à contrôler

**Moyenne · Risque probable** · Certitude limitée sur la cause · Moyenne · 1–3 j

Vingt avertissements sur les voies, un nœud sans candidat amical. Portée jouable inconnue.

- **Preuve** — J36476 #702, J33676 #7600, log_moteur.csv. uniforms/galaxy_generator.uniforms
- **Action proposée** — Comparer le graphe et les remplissages avec les mêmes graines sur une pile témoin.

## T03 · JSON invalide dormant de SGR2

**Mineure · Anomalie confirmée** · Certitude haute · Faible · 1–2 h

Aucun chargement établi. Réactivation future fragile.

- **Preuve** — L2 sgr_npc_asuran_base_code_command.ability #36. hors_manifeste.csv
- **Action proposée** — Garder hors manifeste ou corriger la syntaxe et les dépendances avant toute réintroduction.

## T04 · Version cible affichée à zéro

**Mineure · Anomalie confirmée** · Certitude haute sur le constat · Faible · 1–3 h

Le moteur expose 0.0.0, avertissement peu exploitable malgré le chargement.

- **Preuve** — L1 à L3 .mod_meta_data et J13108 #106–116
- **Action proposée** — Valider le format accepté avec un témoin 2.20 et conserver une matrice des versions validées.

## U04 · Portrait de repli dans les menus

**Mineure · Anomalie confirmée** · Certitude haute · Faible · 2–5 h

63 substitutions hors partie. Une sélection antérieure peut ne pas suivre la race.

- **Preuve** — J13108 #30100, J33724 #320. log_moteur.csv
- **Action proposée** — Reproduire le changement de peuple et vérifier la réinitialisation de la sélection.

## U05 · Repérage des recherches et terminologie

**Mineure · Appréciation subjective** · Certitude haute sur le comptage · Moyenne · 1–3 j

62 valeurs françaises avec Supply, icônes réemployées six fois. Distinction difficile entre branches voisines.

- **Preuve** — selection.csv et localisation.csv, PlayerRaceDescription.wraith, ori_research_max_supply_0_name
- **Action proposée** — Normaliser le vocabulaire et différencier les branches avant de créer une icône pour chaque niveau.

## L01 · Séparation des époques et des collectifs

**Mineure · Appréciation subjective** · Certitude moyenne · Faible · 2–4 h

Le joueur peut confondre adaptation de campagne et désignation de série.

- **Preuve** — sgr_asurans_faction_description, sgr_npc_asurans.player, tauri_bc305_titan_name et ancients_destiny_description
- **Action proposée** — Présenter la chronologie alternative et distinguer le mineur asuran, la Croisade et les programmes spéculatifs.

## B04 · Choix Goa’uld tardivement différencié

**Mineure · Appréciation subjective** · Certitude haute sur la proximité · Moyenne · 1–3 j

Ouverture tactique proche malgré des budgets différents.

- **Preuve** — similarites.csv et sgr_goauld_baal.player.research. 154 sujets communs sur 174.
- **Action proposée** — Signaler les options exclusives et tester une décision de doctrine plus précoce.
