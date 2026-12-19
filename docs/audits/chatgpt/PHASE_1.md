# Clôture de la phase 1 · 8.9.39

Périmètre L1 Overhaul, L2 SGR2 0.471a, L3 MEM 0.225a, L4 Sins II 2.20.0.0. Les scripts 01 à 06 et leurs tables ont été exécutés avant consultation du répertoire des journaux. Les assertions portent sur les seules données. Les fichiers d'entrée, types et chemins figurent dans donnees/fichiers.csv. Les observations visuelles portent sur les huit portraits de chargement, le Dédale et la base ori en vignette.

## Ce qui tient

- 3 112 documents JSON valides en L1. Les 8 456 identifiants cumulés ont tous un fichier. Aucune clé dupliquée détectée en L1. Contrôles de prérequis, de coordonnées, de types de modificateurs et d'éligibilité des achats sans alerte sur les 8 listes. Les 9 PNJ sont déclarés dans player.uniforms.
- Les effets d'armes se résolvent par étage de skin. Le faux signal des tourelles Destiny disparaît avec child_mesh_alias_bindings. Une liaison de matériau au moins par mesh analysé, contrôles de conteneurs réussis. Les deux langues ont les clés contrôlées. Les accroches et plafonds sont parfois incompatibles avec les chiffres des joueurs. 13 titres de ravitaillement sur 15 chiffrés divergent dans chaque langue.
- La structure des arbres et de la production permet un chemin vers chacun des neuf Titans, avec forte disparité. Le profil de la Cité combine 777,6 de dégâts théoriques par seconde, 46 810 PV et un parcours de 8/8 points de recherche. Les deux Titans terriens passent par 4/25, pour 3 505 et 4 380 s de sujets cumulés. La salve et l'absorption ne sont pas démontrées par du code moteur. Voir montages, chaines et unites.
- Différenciation avérée entre populations wraith, drones, chantiers et composants. Les deux voies Goa'uld partagent 154 sujets et 12 coques. Le discours fusionne volontairement plusieurs époques d'après la juxtaposition des noms et matériels. La conformité au canon externe et l'écoute en situation restent hors preuve.

## Hypothèses à confronter, sans données d'exécution à ce stade

1. H1. Parties longues avec crédits dormants et peu de Titans possibles malgré les chantiers. Seuil de 18 laboratoires et partage 50 %, face à des routes jusqu'à 25 points militaires, plusieurs sources alternatives. Priorités locales sans équivalent global, notamment military_labs_floor. Vérifier la progression, les exotiques, le plafond et les dépenses avant d'attribuer une cause.
2. H2. Tension d'emplacements et d'exotiques différenciée. Coût orbital de 18 places pour la cible de six raffineries anciennes contre six places pour deux terriennes. Examiner constructions, pénuries et amiraux. Les seuils de la première base 3 mondes et 550 engagés peuvent retarder sa construction.
3. H3. Wraith dépendants de la colonisation et de la population. 110 consommés pour 100 de base, composant d'origine +20 et bonus par planète. La Ruche ne raffine que sous mutation. Contrôler progression, pertes et colonisation.
4. H4. 4 configurations sur 8 par mode hérité, écart possible entre lancement normal et définitions par défaut. Ne pas additionner formations et renforts des deux sources. Vérifier le départ réel en jeu.
5. H5. L'avantage brut ancien et les rendements des premiers Asurans pourraient être compensés par les coûts et le ciblage. Séparer duel et partie longue. Les très nombreuses escadrilles ori et asurans sont un risque de charge à tester, aucune chute mesurée.
6. H6. Doublons actifs possibles dans les buffs SGR2 du Mirus, du stockage de bouclier et des Darts. Le JSON asuran isolé est hors manifeste. Chercher des messages précis de chargement sans lui imputer de crash. Risque de dilution sonore par les dialogues des trois races du jeu.

La phase 2 doit isoler la version effectivement jouée, les autres empilements, les joueurs humains, les reprises et la profondeur temporelle. Une absence de message ne réfute pas un défaut d'exécution.
