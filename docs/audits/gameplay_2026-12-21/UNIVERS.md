# Fidélité à Stargate et lisibilité en partie

L’objectif retenu est de conserver huit façons de jouer capables de se battre sur toutes les tailles de carte. L’écart à la série devient prioritaire quand il fait acheter la mauvaise recherche, masque une faiblesse ou empêche de reconnaître une unité. Les rapprochements ci-dessous portent sur les mécaniques et les noms observés dans la version examinée. Les liens externes renvoient à des résumés d’épisodes et à l’encyclopédie communautaire GateWorld. Aucun de ces textes ne définit les statistiques du mod.

## Anciens

**Cohérent, avec une précision à apporter.** La cité-vaisseau combine drones, bouclier et déplacement exceptionnel. Les [drones anciens](https://gateworld.net/wiki/Ancient_drone_weapon) et la [cité d’Atlantis](https://www.gateworld.net/wiki/Atlantis) justifient ce rôle. Les 35 650 points se lisent sur le bouclier propre d’Atlantis. Sa projection possède ses propres conditions, une portée de 9 000 à 21 000 m selon le rang et une consommation d’antimatière. L’infobulle devrait distinguer ces propriétés. Vérifier la réaction simultanée du bouclier d’Atlantis et d’un allié sur la limite du rayon. Voir [les capacités](donnees/capacites.csv), entrée `ancients_titan_atlantis_shield_projection`.

## Asgard

**Incohérence interne à corriger.** La recherche « Laboratoire itinérant de Thor » annonce le Daniel Jackson. La coque unique est affichée comme Kvasir dans les deux langues. Le [Daniel Jackson de la série](https://www.gateworld.net/wiki/Daniel_Jackson_%28ship%29) est bien un bâtiment scientifique associé à Thor. On peut conserver la classe inventée en affichant « Daniel Jackson, classe Kvasir » pour le héros et Kvasir pour le programme antérieur. Sa limite individuelle fonctionne dans les données. Voir [les héros](donnees/heros.csv) et [la confrontation des textes](donnees/coherence.csv).

## Goa’uld d’Anubis

**Liberté de conception.** Les [guerriers Kull](https://gateworld.net/wiki/Kull_warrior) sont issus du programme d’Anubis sur Tartarus. Le croiseur d’assaut Kull est une interprétation navale plausible. Décrire le rôle de transport ou d’assaut dans l’infobulle si c’est l’intention. Conserver un angle mort contre les corvettes est défendable dès lors qu’une escorte accessible peut le couvrir. Voir [le test de ciblage](donnees/contres.csv).

## Goa’uld de Ba’al

**Spécialisation plausible.** La recherche « Réseau Industriel & Clonage de Ba’al » reprend la thématique des [clones et de la reprise des ressources d’Anubis](https://gateworld.net/wiki/Baal). Réserver le croiseur Kull à Anubis donne une identité de jeu aux deux voies. L’absence de Kull chez Ba’al peut être conservée si son économie et ses réponses militaires restent compétitives. Le Jan’tak est commun. Le Hor’kesh hors catalogue ne doit plus compter comme option de Ba’al. Voir [les unités](donnees/unites.csv) et [les recherches](donnees/recherches.csv).

## Wraith

**Thème solide, réglage à éprouver.** La Super-Ruche et les E2PZ prolongent directement [Enemy at the Gate](https://www.gateworld.net/atlantis/s5/enemy-at-the-gate/). Donner un rôle à la population et aux installations de clonage est un choix de jeu cohérent. Un avantage tactique de départ avec deux Ruches et un avantage économique lié à la conquête appellent deux tests distincts. Aucune raison de fixer un plafond sur le seul fondement de la série. Voir [les projections](donnees/ravitaillement_wraith.csv) et [les ouvertures](donnees/avances_mesures.csv).

## Tau’ri

**Évolution alternative assumable.** Dans la série, le [George Hammond](https://www.gateworld.net/wiki/George_Hammond_%28ship%29) appartient à la série BC-304. L’appellation BC-305 et son rôle de Titan sont une suite imaginée. On peut les garder en annonçant un successeur ou une refonte. En revanche, la promesse de l’Apollo dans « Flotte Capitale Tau’ri Élargie » est vérifiable dans l’arbre. Elle envoie le joueur vers un sujet qui ne débloque pas son vaisseau. Voir [les écarts de déblocage](donnees/coherence.csv).

## Asurans

**Mélange de deux lignées.** Les [Asurans](https://www.gateworld.net/wiki/Asurans) sont issus des nanites créées par les Anciens dans Pégase. Les [Réplicateurs de Reese](https://www.gateworld.net/wiki/Replicators) ont une histoire distincte dans la Voie lactée. Les coques infectées et les unités de type araignée élargissent volontairement le catalogue jouable si le Collectif peut assimiler ces technologies. Une phrase dans la branche Réplicateur suffirait à expliquer le rapprochement. Le bonus de l’arme de dislocation vise seulement sept identifiants. Le joueur doit pouvoir reconnaître ces cibles en combat. Voir [les interactions](donnees/interactions.csv), ligne `sgr_ability_arg_disruptor`.

## Ori

**Interprétation acceptable, chiffre à rectifier.** Le [vaisseau de guerre ori](https://www.gateworld.net/wiki/Ori_warship) repose sur une arme frontale puissante. La spécialisation en rayons et la diversification des classes sont cohérentes avec un jeu de stratégie. La valeur de pénétration n’est pas une question d’univers. La recherche d’Adria annonce 1 500, le faisceau vaut 665 de base. Corriger l’information avant d’envisager une modification de puissance. Voir [les montages](donnees/armes.csv) et [les écarts](donnees/coherence.csv).

## Règle de décision

Pour une variation d’univers, préserver la différence si son rôle et son contre sont lisibles. Pour une contradiction vérifiée entre deux fichiers, aligner en premier lieu le texte et les valeurs effectivement disponibles. Toute modification du coût, de la puissance ou du nombre de vaisseaux doit être jugée sur la grille complète de formats et sur des parties jouées.
