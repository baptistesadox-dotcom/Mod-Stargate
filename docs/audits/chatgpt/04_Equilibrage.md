# 04 · Économie, recherche et puissance comparée

## Le budget qui influence vraiment le premier contact

Les nombres sont dans l'ordre crédits / métal / cristal. Les huit fiches `.player` définissent le même stock 4 500/950/850 et un exemplaire de chacun des quatre exotiques ordinaires, sauf les Wraith qui en donnent deux de chaque. La colonne « normal » retient la configuration SGR2 si elle existe, sinon le repli attesté par les journaux. Les taux de mère désignent seulement `home_planet.levels[0].income_rates`. S'y ajoutent pistes, population, composants et éventuels bonus. La colonne S correspond aux unités prescrites par le seul fichier joueur, avant complément du mode, en comptant la borne basse des effectifs.

| Doctrine | Normal | Taux mère | Commerce / mines du joueur | S | Commerce par point déclaré |
|---|---|---|---|---:|---|
| Anciens | 5 500/1 450/1 050 | 2,22/1,04/1,04 | 3/1 | 82 | 2,5/1,25/1,25 |
| Asgard | 5 000/1 500/1 250 | 1,72/0,8/0,84 | 2/1 | 54 | non déclaré |
| Asurans | 4 500/950/850 | 1,75/0,84/0,84 | 1/3 | 85 | 1,3/0,75/0,75 |
| Anubis | 6 500/1 650/850 | 1,94/0,87/0,8 | 1/1 | 0 | 2,3/1,15/1,1 |
| Ba’al | 4 500/950/850 | 1,94/0,87/0,8 | 1/1 | 0 | 2,3/1,15/1,1 |
| Ori | 4 500/950/850 | 2,10/0,92/0,92 | 3/1 | 17 | 2/1/1 |
| Tau’ri | 4 500/950/850 | 1,65/0,74/0,68 | 2/1 | 65 | 2,2/1/1 |
| Wraith | 5 500/1 650/850 | 0/0,58/0,56 | 1/2 | 110 | non déclaré |

Les Anciens et Asurans reçoivent chacun un colonisateur capital en hyperespace. Les Ori reçoivent le vaisseau de Prieur et un éclaireur. Les formations Asgard et Tau’ri incluent deux éclaireurs, deux usines et respectivement Odin ou le Prométhée. Les Wraith ont en plus une station de réparation, la Ruche constituant leur capital initial. Les deux fichiers Goa’uld donnent un chantier de frégates et une catégorie de capital gratuit. Le mode normal d'Anubis mentionne en plus un chantier capital, une station de réparation et des éclaireurs, avec commerce 3. Les formations du mode ne se cumulent pas dans notre calcul avec les formations du joueur. Vérifier l'attribution de la gratuité au lancement.

Le mode rapide définit 10 000/2 250/1 600 et l'avancé 15 000/4 500/3 500 pour les quatre bénéficiaires. Si le même repli est appliqué ailleurs, les absents seraient fortement désavantagés. En mode basique le risque s'inverse, notamment face aux Wraith à 100/50/25. Seul le mode normal a un repli démontré ici. Voir `modes.csv`.

**Pistes.** Sur la terrienne type, le niveau commercial des Anciens et Ori donne 1,8 + 0,024 par habitant et celui des Tau’ri et Asgard 1,1 + 0,016. Les Asurans ont 0,5 + 0,010 et des mines à 0,00576 par habitant et par minerai, soit 2,4 fois la composante minière ancienne à population égale. L'extraction d'astéroïdes des deux Goa’uld donne 0,5 par minerai contre 0,3 ailleurs, soit +66,7 %. Les Wraith ont sur marécage des mines à 0,5 + 0,005 par habitant en métal et 0,3 + 0,003 en cristal dans la fiche. Leur mode normal remplace plusieurs niveaux. Le zéro de crédits de la mère ne signifie pas un revenu total nul. Dans `depart.csv`, les places libres sont des estimations pour le joueur seul. Le marécage n'a qu'une entrée logistique alors que la fiche prescrit l'indice 1. Le calcul borne au dernier niveau. Le mode normal wraith fixe 0. Voir `planetes.csv` pour les pistes des 21 types de chaque fiche quand disponibles.

## Recherche

1 253 inscriptions dans les huit listes, répétitions entre doctrines incluses. Les colonnes de temps et de prix additionnent tous les sujets une fois dans chaque liste. Elles excluent les frais de palier, les exotiques, la vitesse de recherche, les constructions et les améliorations. Les paliers ont les mêmes besoins en points dans les deux domaines pour ces joueurs.

| Doctrine | Sujets | Durée moyenne en s | Somme en s | Budget total C/M/X | Points par palier 0 à 4 | Ravitaillement de base puis paliers |
|---|---:|---:|---:|---|---|---|
| Anciens | 186 | 328,5 | 61 095 | 237590/44280/66343 | 1/4/8/15/25 | 150/300/600/1100/1600/2200 |
| Asgard | 178 | 235,3 | 41 885 | 237670/41843/66245 | 1/4/8/15/25 | 135/300/800/1200/1600/2000 |
| Asurans | 143 | 268,3 | 38 370 | 188614/43788/50431 | 1/4/8/15/25 | 140/300/600/1020/1450/1850 |
| Anubis | 165 | 213,4 | 35 205 | 214720/37605/58815 | 1/3/6/10/15 | 130/290/500/1000/1500/2000 |
| Ba’al | 163 | 210,3 | 34 285 | 208670/36305/57090 | 1/3/6/10/15 | 130/290/500/1000/1500/2000 |
| Ori | 143 | 311,5 | 44 550 | 193677/37556/55339 | 1/4/8/15/25 | 150/330/480/840/1280/1750 |
| Tau’ri | 151 | 358,5 | 54 135 | 202668/42878/49436 | 1/4/8/15/25 | 130/290/560/950/1400/1800 |
| Wraith | 124 | 232,6 | 28 845 | 169360/29865/46911 | 1/3/7/12/20 | 100 puis population et bonus |

Les labos ordinaires fournissent un point dans leur domaine. À eux seuls, ceux des Goa’uld occupent 30 places pour 15 points et ceux des Wraith 40 pour 20. Les cinq autres peuples mobilisent 25 places pour 25 points. Le dernier palier civil Goa’uld coûte 7 500/750/2 000 et 600 s contre 6 400/1 200/2 000 et 240 s ailleurs. Le nombre de labos ne suffit donc pas à comparer le coût d'accès. Les modificateurs de ravitaillement ajoutent notamment 300 aux Asurans, 150 aux deux Goa’uld, 200 aux Ori et 250 aux Tau’ri, conditionnellement à la recherche. Les valeurs des paliers ne prédisent pas à elles seules le plafond final.

Aucun doublon d'identifiant au sein d'une liste, cycle, prérequis vers un palier supérieur ou collision exacte de domaine, champ et coordonnées n'a été isolé. Le contrôle ne mesure pas les collisions de libellés à l'écran. Les 80 lignes de `paliers.csv` détaillent prix, temps, sujets et coût orbital. `modificateurs.csv` et `verif_mods.csv` permettent de distinguer valeurs additives et scalaires. La présence d'un modificateur légitime ne garantit pas la cible ou la portée voulue.

## Puissance normalisée et hypothèses

- Les 2 691 occurrences de montages et 383 associations de capacités relevées couvrent les constructions et appareils des huit joueurs, dédoublonnés par identifiant de coque pour ces deux tables. Référence de DPS nominal direct, somme des `damage / cooldown_duration` par montage disponible, hors bombardement, prérequis d'objet et de recherche. Les canons de tous arcs sont comptés. Un duel frontal ou une défense antiaérienne peut donner un résultat fort différent.
- Les effets de salve ne multiplient pas l'indice central. `dps_salves_racine` mesure la sensibilité si chaque valeur de la salve racine infligeait les dégâts entiers. Ce calcul extrême change Atlantis de 777,6 à 3 110,4. Aucune des deux interprétations ne vaut mesure en partie. Les chances de contournement et pénétrations sont pondérées par DPS. Une torpille peut être détruite.
- `PV` additionne coque, armure et bouclier initiaux. C'est l'EHP de référence à absorption nulle. `ehp25_s` simule une absorption uniforme arbitraire de 25 %, soit PV / (0,75 × ravitaillement). À ce scénario Atlantis donne 249,65 par point, le Ragnarok 143,36 et la Super-Ruche 89,29. Le jeu décrit une interaction entre durabilité et pénétration dans `tooltip.unit.durability_description`, sans exposer dans les données examinées une formule complète applicable couche par couche. Les valeurs distinctes de force d'armure, délais et récupération sont conservées. Pas de multiplicateur d'armure inventé.
- Coût de comparaison K = crédits + 1,5 × (métal + cristal), d'après `asset_ai_trade_values`. Les rendements par 1 000 K excluent les exotiques, qui restent chiffrés à part. Les bases n'ont pas de dénominateur de ravitaillement valide. Les ailes supposent capacité de base plus ajout du niveau 1, remplissage avec l'escadrille autorisée au DPS théorique le plus élevé, sans perte ni temps de trajet. Le tableau des armes distingue aussi les pièces déblocables.
- Début, milieu et fin désignent les catalogues débloqués jusqu'aux paliers 0, 2 et 4 par prérequis de coque. Chaque ligne retient les médianes de corvettes, frégates et croiseurs ayant `attack_ship`, un coût de ravitaillement et du tir direct. Les valeurs figurent sous la forme DPS/S et PV/S. Le modèle garde le niveau initial et isole l'élargissement du catalogue. Ce n'est pas la croissance d'une même flotte avec toutes ses technologies.

| Doctrine | Effectifs 0/2/4 | Début | Milieu | Fin | Fin par 1 000 K, DPS et PV | Amiraux, DPS/S et PV/S |
|---|---|---|---|---|---|---|
| Anciens | 2/7/10 | 2,60 · 289 | 2,38 · 220 | 2,52 · 193 | 38,50 · 3093 | 2,91 · 206 |
| Asgard | 2/8/10 | 2,52 · 267 | 1,68 · 267 | 1,68 · 267 | 22,58 · 3451 | 2,06 · 140 |
| Asurans | 3/10/15 | 3,66 · 216 | 2,54 · 221 | 2,62 · 216 | 32,16 · 2741 | 2,02 · 190 |
| Anubis | 3/7/9 | 2,50 · 211 | 2,22 · 270 | 1,97 · 217 | 28,08 · 3000 | 2,54 · 166 |
| Ba’al | 3/8/8 | 2,50 · 211 | 2,10 · 274 | 2,10 · 274 | 28,36 · 3100 | 2,54 · 166 |
| Ori | 1/6/6 | 2,49 · 175 | 2,18 · 162 | 2,18 · 162 | 36,98 · 2714 | 1,58 · 156 |
| Tau’ri | 3/10/10 | 2,99 · 199 | 2,95 · 201 | 2,95 · 201 | 37,47 · 2521 | 1,77 · 129 |
| Wraith | 2/9/11 | 2,17 · 173 | 2,00 · 219 | 2,00 · 200 | 25,05 · 2537 | 1,95 · 96 |

## Titans et bases

La chaîne inclut les sujets explicitement requis par la coque, le chantier fixe, la raffinerie et la production d'ultimes. Les prérequis sont parcourus en union et dédoublonnés. C/M sont les points civils et militaires requis pour les paliers les plus hauts de cette union. Le temps est la somme nominale de ces sujets, sans achat de palier, ravitaillement, coût des laboratoires ou simultanéité. Les exotiques sont ceux de la chaîne, ultimes inclus. Une recette ordinaire prend 120 s et un ultime 240 s sans modificateur. Voir `chaines.csv` pour les amiraux et les prix.

| Titan | C/M | Sujets en s | Exo. dont ultimes | S | DPS / S | PV / S | Pénétr. | Durab. / force | % contourn. | DPS / 1 000 K | Ailes incluses, DPS |
|---|---|---:|---|---:|---:|---:|---:|---|---:|---:|---:|
| Atlantis | 8/8 | 1060 | 14 dont 6 | 250 | 3,11 | 187 | 800 | 1000/100 | 70 | 32,10 | 874 |
| Ragnarok | 15/15 | 890 | 14 dont 6 | 250 | 0,90 | 108 | 536 | 1000/150 | 0 | 7,88 | 224 |
| Epheus | 4/25 | 1885 | 15 dont 5 | 238 | 2,85 | 169 | 605 | 1150/190 | 3,45 | 19,03 | 1070 |
| Anubis | 10/10 | 1015 | 8 dont 4 | 242 | 1,01 | 93 | 603 | 750/120 | 0 | 13,99 | 385 |
| Ba’al | 10/10 | 1015 | 8 dont 4 | 250 | 0,88 | 85 | 393 | 750/120 | 0 | 11,06 | 429 |
| Adria | 1/25 | 2075 | 16 dont 5 | 252 | 1,82 | 133 | 562 | 1200/195 | 0 | 14,74 | 1155 |
| Hammond | 4/25 | 3505 | 18 dont 6 | 245 | 1,78 | 116 | 579 | 1130/194 | 8,84 | 13,48 | 689 |
| Héphaïstos | 4/25 | 4380 | 21 dont 7 | 245 | 1,55 | 130 | 411 | 1120/280 | 0,73 | 9,81 | 631 |
| Super-Ruche | 12/20 | 1120 | 16 dont 7 | 280 | 1,93 | 67 | 332 | 1200/180 | 0 | 16,07 | 708 |

| Base initiale | PV | DPS | DPS / 1 000 K | PV / 1 000 K | Escadrilles | C/M du parcours incluant usine |
|---|---:|---:|---:|---:|---:|---|
| Ancienne | 26 000 | 194,4 | 27,8 | 3714 | 3 | 4/4 |
| Asgard | 34 000 | 636 | 125,9 | 6733 | 0 | 8/8 |
| Gaïa | 23 940 | 511,2 | 69,5 | 3257 | 4 | 4/8 |
| Goa’uld commune | 19 470 | 300 | 85,7 | 5563 | 6 | 6/6 |
| Ori | 25 830 | 525,8 | 67,7 | 3324 | 4 | 1/8 |
| Hadès | 21 000 | 464 | 58,9 | 2667 | 4 | 4/8 |
| Wraith | 12 000 | 588 | 147,9 | 3019 | 12 | 7/7 |

Les Asgard cumulent la meilleure résistance de base par coût et un fort rendement de tir. La base wraith fait mieux sur le feu mais avec 12 000 PV. Tester deux assauts successifs, avec puis sans lutte antiaérienne, avant de retoucher leurs prix. Le modèle exclut les modules de base et les armes liées à un objet.

## Lecture par doctrine et confrontation

**Anciens.** En duel, la frégate légère ouvre à 3,02 DPS/S et la mère est généreuse, mais la reconstitution de l'amiral coûte cher. En partie longue, Atlantis a un accès technologique étonnamment court pour ses PV, sa pénétration et ses drones. L'escorte Citadelle à 4,02 DPS/S ne donne que 145 PV/S. Vérifier son temps de survie et la capacité d'interception adverse. Le Destinée ajoute 3 800 boucliers pour 75 d'antimatière, recharge de 55 s, avec bonus conditionné à l'étoile.

**Asgard.** Départ bien protégé, frégate antiaérienne à 3,71 DPS/S mais seulement 11,54 de pénétration moyenne. Éviter de la classer tueuse de cuirassés. En partie longue, la base et Eir, 360 ou 425 de bouclier toutes les 30 ou 20 s, favorisent les lignes défensives. La Décimation du Ragnarok vise jusqu'à 6–10 cibles primaires pour 600–1 000 chacune selon les valeurs de sa source, avant rebonds. Le rendement modeste du Titan au canon demande un test à cible unique puis contre un groupe.

**Asurans.** Candidat au meilleur assaut précoce. La corvette réplicatrice coûte 12 S pour 50,68 DPS, pénétration pondérée 333 et portée 6 500. La recherche d'auto-réparation au palier 2 ajoute 0,35 aux scalaires de restauration de coque et armure et 0,2 aux facteurs après dégâts. La reconstruction donne 1 450 de coque pour 55 d'antimatière toutes les 42 s. Mesurer l'attrition sur deux engagements. L'Epheus présente 14 escadrilles dans le calcul initial, avec une forte contrainte de recherche.

**Anubis.** En 1v1, la formation et le stock du mode normal avantagent cette voie face à Ba’al. En partie longue, les technologies Kull, Ha’tak et l'Oblitération soutiennent l'assaut. Le Titan demande seulement quatre ultimes sur la chaîne. Les nombreux refus de points militaires du journal J25716 imposent de mesurer le coût des labos à deux places avant toute hausse des revenus.

**Ba’al.** Les 12 coques communes et les mêmes 14 structures laissent peu de différenciation en ouverture. Les cristaux, la logistique et le bouclier gravitationnel doivent fournir le gain ultérieur. Son Titan a 10,5 % de tir direct en moins que celui d'Anubis mais ses six ailes inversent la comparaison idéale face à quatre. Les deux sources d'Oblitération commencent par un coût de 200, une charge de 3 s et un délai de 300–120 s. Vérifier les effets secondaires et l'intérêt réel du choix.

**Ori.** Leur catalogue d'attaque commence avec un seul modèle dans le filtre, le Chevalier. Le Prieur est un capital bon marché de 12 S mais le ratio IA vaut 6 000. Tester le remplacement du premier colonisateur. En FFA, les 16 ailes initiales d'Adria et la vague de rayon 6 500, dégâts 550, pénétration 1 200 et étourdissement de 4,5 s favorisent les regroupements ennemis. Le goulet observé chez une IA est antérieur à ce stade.

**Tau’ri.** Le Nyx combine 3,46 DPS/S, 214 PV/S et 8 400 de portée. Les onze amiraux créent une offre large, mais la médiane de tir par coût des amiraux est la plus basse. La téléportation d'ogive donne 780 dégâts, pénétration 950, pour 85 d'antimatière et 45 s de recharge. La réparation d'urgence vaut 1 350 pour 50 toutes les 48 s. L'Héphaïstos requiert la technologie du BC-305 et une branche supplémentaire. Sa force d'armure de 280 compense potentiellement le faible rendement au canon. Vérifier le choix de l'IA et le temps de protection de ses alliés.

**Wraith.** Début dépendant de la Ruche, récupération et population. Les trois amiraux ont un ratio IA de 140 et aucun prix exotique direct. À 60 min, deux IA seulement donnent une médiane de 1 075,5 engagés. Éviter la généralisation. La Super-Ruche a 12 500 de coque et 6 250 d'armure, aucun bouclier, restauration de coque 12 avec facteur après dégâts de 1, et jusqu'à 24 escadrilles dans son dernier niveau. Tester l'attrition face à l'explosion de dégâts, puis la perte de colonies.

Les 28 paires de doctrines sont dans `similarites.csv`. Les médianes ne constituent pas une matrice de victoires. La capacité de soigner, de concentrer les tirs, d'intercepter et de choisir le terrain peut inverser les classements. Valeurs d'action traçables par nom de capacité dans `capacites.csv`, colonnes source et valeurs.
