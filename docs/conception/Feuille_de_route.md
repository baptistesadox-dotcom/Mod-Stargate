# Les prochaines évolutions de SGR2

*Stargate Races 2 • Lore & Balance Overhaul • 8.1.6 • 13 décembre 2026*

Je commencerais par rendre les choix de flotte plus clairs. Les deux titans tau’ri ont les mêmes quatre capacités et le plus résistant coûte moins de places. Côté Réplicateurs, le joueur adverse a surtout besoin de voir quand il risque de perdre un vaisseau et comment le sauver.

> **Note graphique** — Ha’tak infecté • Petit défaut de texture signalé par le joueur sur la 8.1.6. Fiche asurans_replicator_hatak, modèle sgr_replicator_hatak, trois matériaux et douze textures de coque référencées. Le relevé antérieur ne signale aucun fichier manquant. L’apparence exacte et la cause restent inconnues. Point consigné seulement, sans modification ni lien établi avec les anciens crashs.

La 8.1.6 installée sert de référence après ton retour positif. Le présent document repose sur les cahiers des charges, les échanges Gemini du projet, le premier audit, les bilans de correction et la lecture ciblée de fichiers actuels. Aucun lancement du jeu, test, simulation, changement du mod ou tâche programmée pour ce travail.

## Les quatre étapes que je recommande

**1. Protéger la version de référence**  
Avant un prochain changement, conserver un exemplaire complet de la 8.1.6 et reporter les corrections des imports dans les règles de conversion. Les sauvegardes des deux derniers correctifs ne couvrent que les fichiers remplacés.  
ST02 · ST01

**2. Lever les ambiguïtés sans toucher aux statistiques**  
Corriger les mentions de Tartarus et du Protocole Essaim, distinguer les deux araignées, afficher les prérequis du port IOA et le délai de capture.  
UI02 · UI01 · UI05 · UI04 · RE01

**3. Mettre les choix de faction au premier plan**  
D’abord spécialiser les titans tau’ri. Ensuite s’assurer que les deux voies goa’uld permettent la victoire avant d’introduire leur exclusivité. Préparer séparément chaque variante.  
EQ01 · FA02 · FA01

**4. Optimiser les ressources lourdes**  
Commencer par le Beliskner et la station d’astrophysique. Préserver la qualité de près et laisser de côté le défaut du Ha’tak tant qu’il reste une simple note.  
ST03 · ST04

## Ce qui est déjà en place

**Acquis à préserver**  
Les groupes de ciblage, les rôles, plusieurs rangs et hangars ont été repris en 8.1.4. La 8.1.5 a modifié trois marqueurs de carte. La 8.1.6 a corrigé cinq catégories de cible et ajusté deux autres unités. Le dernier retour joueur est favorable. Il ne couvre pas toutes les cartes et configurations.

**Rectification de l’audit ori**  
Dans entities/sgr_ori.player, la Peste des Prêcheurs ajoute 25 % au temps de production des unités et des exotiques sur les planètes ennemies sous influence ori. Les Séminaires diffusent la culture à partir du niveau 3 de la piste de recherche, avec un taux configuré à 0,01. Les deux effets sont déclarés dans la fiche de faction. Leur comportement en partie reste à confirmer.

**Contenu déjà présent**  
Les sept factions, les sept mineurs, le Destinée, le Sermon, l’A.R.G., le rétrofit plasma, les objectifs des trois nouvelles factions et les deux scripts de crise ont déjà des fichiers. Les propositions portent sur leur usage. Le premier audit de la 8.1.3 et les constats de la V5 sont des repères historiques.

**Choix à garder**  
Un seul Apophis puissant, Orion en capital limité à deux avec une silhouette deux fois plus grande, drones à 70 puis 85 %, doctrine de Ba’al pour toute la flotte, Kull spécialisés dans la guerre planétaire et maintien d’un plancher de reconstruction wraith.

## Six vaisseaux à comparer

| Coque | Points bruts | Flotte | Durée | Crédits | Métal | Cristal | Exotiques |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| BC-305 George Hammond | 33 100 | 245 | 380 s | 14 800 | 3 400 | 3 100 | 7 |
| Héphaïstos | 72 500 | 230 | 240 s | 14 800 | 2 850 | 2 150 | 7 |
| Prométhée | 8 200 | 55 | 85 s | 3 100 | 750 | 480 | 3 |
| Concordia | 16 400 | 72 | 90 s | 3 600 | 650 | 540 | 2 |
| Aurora des Anciens | 22 050 | 150 | 120 s | 7 350 | 1 075 | 750 | 0 |
| Aurora asurane | 20 411,8 | 145 | 90 s | 7 350 | 1 075 | 750 | 0 |

Valeurs de départ des fiches locales avant bonus. Les points bruts additionnent coque, blindage et bouclier. Le total d’exotiques masque les différences de type. Les coûts de recherche, la durabilité, les arcs, la régénération, les escadrilles et les capacités peuvent changer le résultat. Ce tableau ne prédit pas un vainqueur.

**Titans**  
À prix égal en crédits et avec les mêmes exotiques de construction, l’Héphaïstos offre 2,19 fois les points bruts, demande 15 places de moins et sort 140 s plus tôt. Les recherches passent par des branches différentes. Je donnerais au BC-305 le rôle de percée et à l’Héphaïstos la protection de flotte, en gardant les chiffres actuels pour cette première variante.

**Colonisation**  
Pour 17 places de plus, le Concordia double les points bruts du Prométhée et demande un exotique de moins. Tous deux disposent de deux places d’escadrille au départ. Le Prométhée gagnerait à devenir l’option rapide et accessible pour ouvrir une deuxième colonie.

**Aurora**  
Les deux Aurora ont le même prix de base. La version d’Asuras sort 30 s plus tôt et transporte des intercepteurs, celle des Anciens est plus résistante et embarque des bombardiers. Cette différence donne déjà une direction à chaque faction.

## Trois textes proposés

**Protocole Essaim de Cuirassés Asuras**  
« Le plafond de super-capitaux passe de 6 à 8. Le temps de construction des vaisseaux diminue de 18 % et le délai de recharge des drones de 14 %. »

**Prise de contrôle réplicatrice**  
« Infeste une corvette, une frégate ou un croiseur ennemi admissible pendant 18 s. Si sa coque cède sous l’effet, le Collectif s’en empare. Maintenez votre vaisseau en vie jusqu’à la fin du compte à rebours. »

**Port commercial IOA**  
« Nécessite la recherche du port commercial et deux emplacements civils libres sur cette planète. Assure les échanges avec un cargo Midas. »

## Les 69 propositions

P1 regroupe les premières priorités. P2 concerne les améliorations de fond. P3 désigne les extensions facultatives. La charge estimée va de S pour une retouche locale à M pour plusieurs éléments liés et L pour une nouvelle mécanique ou une refonte. Les critères décrivent le résultat recherché. Les fonctions qui dépendent du moteur restent des propositions.

## 1. Lisibilité et interface

Aider le joueur à trouver la bonne unité, à comprendre ce qu’elle fait et à choisir ses recherches.

### UI01 · Corriger la promesse du Protocole Essaim

*P1 · Charge S · Asurans*

La recherche cite l’Aurora et ajoute deux places de super-capitaux. L’Aurora asurane porte la catégorie mem_superheavy_cruiser. Le Cuirassé-Blocs porte bien mem_supercapital. Préciser en français et en anglais qui reçoit chaque bonus.

**Résultat visé** — Le texte annonce le passage de 6 à 8 super-capitaux, la production accélérée et les drones sans faire croire à une limite de huit Aurora.

### UI02 · Un nom unique pour chaque titan

*P1 · Charge S · Tau’ri*

La fiche de l’Héphaïstos et sa recherche parlent encore du Tartarus. Le BC-305 apparaît comme George Hammond ou Phénix. Retenir « BC-305 George Hammond » et « Héphaïstos » dans le menu, les recherches, les descriptions et les variantes anglaises.

**Résultat visé** — Les deux noms concordent du déblocage au chantier. Aucun troisième titan fictif n’est suggéré.

### UI03 · Rendre le chantier lisible au premier coup d’œil

*P1 · Charge M · Tau’ri*

L’audit initial comptait 25 vaisseaux et 24 structures. Dans les groupes permis par M.E.M, réunir les trois BC-304, séparer les deux titans et marquer chaque rôle par un pictogramme et un mot. Réserver la couleur à la famille technologique.

**Résultat visé** — À petite échelle, le joueur repère un colonisateur, une escorte et un porte-chasseurs sans ouvrir toutes les fiches. Prévoir des libellés courts pour les grands zooms d’interface.

### UI04 · Expliquer le port commercial IOA

*P1 · Charge S · Tau’ri*

La fiche actuelle demande la recherche du port et deux emplacements civils. Annoncer ces conditions avant achat, ainsi que l’arrivée du cargo Midas. Conserver le signalement historique « limite atteinte » à part.

**Résultat visé** — Le joueur sait pourquoi une planète à une place libre refuse le port. Si le refus revient avec quatre places libres avant le premier port, relever le plafond indiqué par le jeu.

### UI05 · Séparer les deux araignées dans les menus

*P1 · Charge S · Réplicateurs*

L’Essaim araignée est une corvette de chantier à 8 places. Le Drone araignée est un intercepteur d’escadrille. Donner à l’un une silhouette groupée et à l’autre un emblème d’escadrille. Conserver les marqueurs de carte de la 8.1.5.

**Résultat visé** — Les premières lignes indiquent « Corvette • Chantier » ou « Intercepteur • Hangar ». La classe et le marqueur moteur restent inchangés.

### UI06 · Réécrire les infobulles à partir des valeurs réelles

*P1 · Charge S · Toutes*

Commencer par l’Assimilation, le Sermon et la Recharge solaire. Afficher cible et portée, coût en antimatière, durée, recharge et effet par rang. Employer les valeurs liées au jeu quand l’interface le permet.

**Résultat visé** — Extrait proposé pour le Sermon — « Portée 6 800 • Rayon 3 600 • Durée 14 s • Coût 65 • Recharge 50 s ». Décrire séparément le soin allié et les malus ennemis.

### UI07 · Distinguer les recherches civiles et militaires

*P2 · Charge M · Toutes*

Employer des symboles de mine, crédit, laboratoire et culture pour les métiers civils. Réserver les silhouettes de navires aux déblocages. Prioriser les recherches minières ori, les trois nouveaux arbres et les technologies qui partagent une icône générique.

**Résultat visé** — Une technologie économique indique la ressource améliorée même si son nom est tronqué. Toute technologie qui débloque une unité montre cette unité.

### UI08 · Harmoniser les portraits et la traduction

*P2 · Charge M · Toutes*

Rassembler les variantes de noms, les dernières chaînes M.E.M et les annonces de crise en français et en anglais. Le vieux journal mentionnait un portrait Tau’ri conservé en changeant de peuple. Distinguer une préférence sauvegardée d’un portrait indisponible.

**Résultat visé** — Un nouveau profil a une image par défaut cohérente. Aucun réglage personnel n’est réinitialisé. Les messages des deux langues annoncent le même effet.

## 2. Réplicateurs et Asurans

Différencier la production industrielle d’Asuras et l’expansion par assimilation des Réplicateurs.

### RE01 · Afficher le compte à rebours de l’assimilation

*P1 · Charge S · Réplicateurs*

La prise de contrôle courante dure 18 s, coûte 95 d’antimatière et se recharge en 75 s. Le transfert s’effectue si la cible succombe sous l’effet. Donner un état visible à la victime et une description de sortie possible par réparation, protection ou retraite.

**Résultat visé** — Un joueur comprend qu’il doit maintenir sa coque en vie pendant le délai. L’expiration seule ne lui fait pas perdre l’unité.

### RE02 · Éviter la capture en chaîne des capitaux

*P1 · Charge M · Réplicateurs*

Le pouvoir supérieur possède trois rangs et sa durée annoncée varie de 18 à 22 s. Examiner le cas de deux lanceurs visant le même capital, le décès du lanceur et le dépassement de flotte. Préférer une brève immunité après résistance réussie si la réapplication est trop forte.

**Résultat visé** — Une seule capture est attribuée. Les titans et bases restent exclus. Toute règle de dépassement est explicite et ne supprime aucune unité alliée.

### RE03 · Rendre l’onde A.R.G. honnête et utile

*P1 · Charge S · Réplicateurs*

Le filtre arg_enemy_filter cible plusieurs classes ennemies sans condition de faction visible. La dénomination anti-Réplicateurs suggère une spécialisation. Décrire la portée réelle immédiatement. Réserver un effet renforcé aux blocs identifiables dans une variante ultérieure.

**Résultat visé** — Les Anciens, Asgard et Tau’ri voient qui est touché. Aucun supplément anti-blocs ne s’applique par erreur à tous les adversaires.

### RE04 · Créer deux plans de développement viables

*P2 · Charge M · Asurans*

Mettre d’un côté l’Aurora industrielle, les drones et les noyaux quantiques, de l’autre la fonderie nanite, les blocs et la capture. Donner à chaque côté une recherche de milieu de partie qui concurrence l’autre par son coût en cristal.

**Résultat visé** — Les deux parcours disposent d’un éclaireur, d’une réponse aux chasseurs et d’une solution de siège. Une flotte hybride reste possible plus tard.

### RE05 · Distinguer Ha’tak, Beliskner et Cuirassé-Blocs

*P2 · Charge M · Réplicateurs*

Mettre en avant la reconstruction et l’absorption du Ha’tak, la mobilité et l’écran protecteur du Beliskner, la résistance du Cuirassé-Blocs. Réserver l’interception de masse au porte-chasseurs. Conserver le Cuirassé-Blocs sans bonus de hangar.

**Résultat visé** — À budget voisin, chaque coque répond à une menace différente. Aucune intervention sur la texture signalée.

### RE06 · Encadrer la Réplication infinie

*P2 · Charge M · Asurans*

La directive cumule +300 places, −18 % sur les prix de production, −22 % sur les durées et un gain de restauration. Le Protocole Essaim donne aussi −18 % sur les durées. Afficher leur portée et étudier le cumul avant toute hausse générale.

**Résultat visé** — Si la reconstruction de flotte devient trop rapide, déplacer d’abord le bonus de temps de la directive vers les seuls chantiers spécialisés, si le moteur le permet.

### RE07 · Donner une fonction aux épaves

*P3 · Charge L · Réplicateurs*

Proposer une récupération de blocs limitée après destruction d’une unité ennemie. La commencer avec une simple remise temporaire au chantier le plus proche si le moteur expose l’événement. Exclure les invocations et les unités déjà récupérées.

**Résultat visé** — Une même perte ne produit qu’une récompense. La faction garde une économie jouable même sans combat.

## 3. Factions et progression

Donner à chaque faction un choix stratégique identifiable et à son adversaire une façon d’y répondre.

### FA01 · Rendre le choix Anubis ou Ba’al réellement exclusif

*P1 · Charge M · Goa’uld*

Les deux déblocages ont le même prérequis de chantier et coûtent chacun six minutes de recherche. Le plafond de titans ne suffit pas à prouver l’exclusion de leurs bonus. Prévoir un choix explicite au premier engagement, conservé après une perte. Si le verrou de recherche est impossible, étudier un seul emplacement de doctrine.

**Résultat visé** — Ba’al renforce toute la flotte. Anubis ouvre les améliorations d’élite et la doctrine Kull reste orientée assaut planétaire et garnisons. L’IA ne paie jamais les deux voies.

### FA02 · Protéger l’accès à la victoire des deux voies

*P1 · Charge M · Goa’uld*

La déclaration de victoire cite Anubis. Les deux titans disposent d’Oblitération et les deux Yeux demandent la catégorie titan. Ces éléments ne suffisent pas à établir que Ba’al est bloqué. Examiner la chaîne des Yeux et la condition réelle avant de verrouiller les doctrines.

**Résultat visé** — Les deux voies expliquent comment viser la victoire par les cinq planètes. Apophis reste unique. FA01 dépend de cette vérification.

### FA03 · Affirmer la rareté des vaisseaux lantéens

*P2 · Charge M · Anciens*

Conserver l’Orion au double de la taille de l’Aurora, en capital limité à deux. Lui réserver la protection de formation contre les nuées si nécessaire. Garder la progression de contournement de bouclier des drones à 70 puis 85 % sur les équipements compatibles.

**Résultat visé** — Les groupes d’Aurora ont encore besoin d’une escorte. Aucun bonus global supplémentaire aux Jumpers.

### FA04 · Lier le Destinée à ses voyages

*P2 · Charge M · Anciens*

La Recharge solaire existe et restaure déjà 3 800 points de bouclier. Afficher la logique d’accumulation. En option, accorder une recharge accélérée près d’une étoile si le jeu permet cette condition. Garder une recharge minimale partout.

**Résultat visé** — Le Destinée récompense le positionnement et reste jouable sur une carte où les étoiles sont difficiles d’accès.

### FA05 · Faire de la mobilité un rôle de secours

*P2 · Charge M · Asgard*

Associer les sauts rapides et le projecteur d’Hala à une doctrine de secours allié. Présenter deux équipements concurrents, un soutien de boucliers ou une spécialisation plasma. Espacer les ralentissements répétés.

**Résultat visé** — L’adversaire peut se retirer entre deux perturbations. Conserver la mobilité avant de relever la résistance de toute la flotte.

### FA06 · Faire sentir le coût de la régénération

*P2 · Charge M · Wraith*

Articuler les quatre modules planétaires du premier relevé autour de la croissance, du clonage, du ravitaillement des Ruches et de la défense. Conserver un plancher de reconstruction en cas de perte de population.

**Résultat visé** — Un empire affaibli peut relancer une flotte. L’accélération E2PZ a un coût visible et ne rend pas la croissance planétaire secondaire.

### FA07 · Transformer la culture en choix territorial

*P2 · Charge M · Ori*

La Peste des Prêcheurs et les Séminaires sont définis dans sgr_ori.player. Montrer les usines touchées, le niveau 3 de recherche requis et la défense culturelle possible. Séparer le rôle de colonisation du Missionnaire du soutien du Prêcheur.

**Résultat visé** — L’adversaire sait comment sortir de l’influence. Le Sermon conserve un rôle tactique et une éventuelle conversion planétaire reste interruptible.

### FA08 · Donner une spécialité à chaque BC-304

*P2 · Charge M · Tau’ri*

Dédale polyvalent avec rétrofit plasma, Apollo spécialisé dans le barrage Horizon et Odyssée dans la dilatation temporelle. Opposer l’investissement de rétrofit à une spécialisation de défense d’escadrille au même stade.

**Résultat visé** — Les variantes partagent une famille graphique. Chacune a une capacité mise en avant et un équipement conseillé atteignable à son palier.

### FA09 · Donner un rôle à Midway face à la porte orbitale

*P2 · Charge M · Tau’ri*

Les deux structures activent le même mécanisme de couloir. La station coûte 4 200 crédits contre 1 850 pour la porte et apporte déjà une coque renforcée et des défenses. Présenter la porte comme liaison économique et Midway comme point d’appui frontalier.

**Résultat visé** — La carte de construction précise ce que finance le surcoût. Envisager un soutien limité aux renforts uniquement si la station manque encore d’intérêt.

### FA10 · Spécialiser les planètes et les bases

*P2 · Charge M · Toutes*

Proposer trois profils par nouvelle faction avec ses modules actuels. Tau’ri choisit entre commerce IOA, laboratoire SGC et défense. Asuras choisit entre fonderie, calcul et garnison. Les Ori choisissent entre dîme, scriptorium et croisade.

**Résultat visé** — La fiche de chaque profil affiche le coût d’opportunité en emplacements et l’ordre des prérequis. Une base de victoire conserve des choix défensifs.

## 4. Économie et équilibre

Comparer les coûts, le temps et la capacité de remplacement. Garder les asymétries qui créent des décisions.

### EQ01 · Redonner un choix entre les deux titans

*P1 · Charge M · Tau’ri*

L’Héphaïstos cumule une résistance brute de 72 500, un chantier de 240 s et 230 places. Le BC-305 affiche 33 100, 380 s et 245 places. Ils partagent quatre capacités et une capacité initiale de six escadrilles. Recommandation principale, réserver Horizon au BC-305 et proposer à l’Héphaïstos une protection de groupe inspirée du Scorpion.

**Résultat visé** — Documenter le coût complet de chaque branche, y compris les recherches antérieures. Isoler la spécialisation avant de changer le prix, les dégâts ou la résistance.

### EQ02 · Donner au Prométhée une vraie ouverture économique

*P1 · Charge M · Tau’ri*

Le Prométhée et le Concordia partagent colonisation, réparation et ralliement. Le premier coûte 55 places et trois exotiques, le second 72 places et deux exotiques. Conserver le Concordia en soutien de groupe. Envisager de réduire d’un exotique économique le prix du Prométhée si l’accès bloque le départ.

**Résultat visé** — Comparer l’heure d’arrivée de la première colonie et la capacité à financer l’escorte. Garder le Prométhée intéressant même lorsque les deux options sont disponibles.

### EQ03 · Isoler le coût de flotte de l’Aurora

*P2 · Charge M · Anciens*

L’audit initial donnait 147 points bruts par place contre environ 79 dans SGR2. Une variante à 165 places au lieu de 150 n’est pertinente que si les groupes comparables confirment un avantage. Avec 600 places, on peut aligner quatre Aurora à 150, mais seulement trois à 165.

**Résultat visé** — Tenir compte des places restantes et de leur escorte. À budget de 660, quatre Aurora restent possibles dans les deux cas. Ne pas modifier les drones dans le même lot.

### EQ04 · Comparer les petites coques en groupes entiers

*P2 · Charge S · Réplicateurs*

Pour 24 places, trois Essaims araignées donnent 6 450 points bruts et deux Corvettes-Blocs 6 900. Le coût total est de 960 contre 920 crédits. Distinguer une menace de nombre et une escorte qui reste en ligne.

**Résultat visé** — Si une option remplace l’autre dans tous les cas, ajuster d’abord le rôle ou le temps de production. Tenir compte de la régénération et des pertes multiples.

### EQ05 · Comparer le Ha’tak infecté à une flottille goa’uld

*P2 · Charge M · Réplicateurs*

À 95 places, l’infecté totalise 18 200 points bruts pour 2 600 crédits et un exotique. À 96 places, trois Ha’tak classiques totalisent 21 390 points pour 4 200 crédits. Le premier concentre les réparations. Les trois autres peuvent se répartir.

**Résultat visé** — Garder deux lectures séparées, budget de flotte et coût de remplacement. La résistance cumulée ne justifie à elle seule aucun changement.

### EQ06 · Équilibrer selon la phase de partie

*P2 · Charge M · Toutes*

Utiliser les 21 confrontations uniques entre sept factions. Distinguer entrée de partie, flotte moyenne de 500 places et fin de partie à 70 % du plafond propre. Ajouter une comparaison à revenu égal et tenir compte de la population wraith.

**Résultat visé** — Les anciens résultats simulés restent des hypothèses. Associer à chaque proposition un motif, un risque et un seul paramètre à modifier. Conserver comme intention historique des combats de grosses unités allongés de 25 à 40 %.

### EQ07 · Ajuster les défenses selon la taille de carte

*P2 · Charge M · Toutes*

Le satellite de Lagrange atteint 16 000 dans le relevé initial. Identifier les endroits où deux satellites se recouvrent et où une station ferme une voie entière. Préférer un coût local progressif ou une limite de densité si nécessaire.

**Résultat visé** — Une petite carte conserve une route d’approche alternative. Les longues portées qui font l’identité de la défense restent utiles sur les grandes cartes.

## 5. Intelligence artificielle

Améliorer les décisions d’ouverture, d’expansion et de combat en utilisant les unités déjà disponibles.

### IA01 · Donner la priorité au Missionnaire pour coloniser

*P1 · Charge M · Ori*

Le Missionnaire est déjà accessible sans exotiques. Réserver les trois exotiques du Prêcheur aux capacités de soutien. Distinguer le besoin de colonisation, le coût d’une escorte et l’accès à une raffinerie.

**Résultat visé** — Dans les journaux fournis par le joueur, suivre le délai de la troisième colonie et les attentes répétées d’exotiques. Une alerte isolée ne suffit pas à conclure à un blocage.

### IA02 · Éviter une économie bloquée par les grands projets

*P1 · Charge M · Tau’ri*

Utiliser le Fenrir et le Déméter pour l’exploration et la colonisation. Prioriser un revenu de base et une escorte avant un deuxième capital, Midway ou une plateforme avancée. Prévoir un autre achat si l’emplacement civil manque.

**Résultat visé** — L’IA dispose d’un choix abordable lorsqu’un port, un exotique ou un prérequis fait défaut. Aucun changement de prix global pour masquer une file bloquée.

### IA03 · Adapter les renforts à ce qui manque

*P2 · Charge M · Asurans*

Alterner coques industrielles et blocs selon les pertes. Prévoir une escorte de protection contre les chasseurs et empêcher l’IA de multiplier les lanceurs de capture quand les cibles sont inéligibles.

**Résultat visé** — Les flottes gardent une utilité face à une base ou à un titan immunisé. Deux lanceurs évitent autant que possible la même cible.

### IA04 · Revoir les capacités automatiques coûteuses

*P2 · Charge M · Toutes*

La prise de contrôle, le Sermon et l’A.R.G. sont proposés en mode automatique. Prioriser les cibles qui justifient le coût, réserver de l’antimatière à la survie et limiter le double emploi des auras.

**Résultat visé** — Chaque capacité a une condition utile de déclenchement dans les limites du moteur. Une seule unité sans valeur ne vide pas toutes les réserves.

### IA05 · Préparer des compositions par objectif

*P2 · Charge M · Toutes*

Prévoir un groupe de reconnaissance, une escorte, un groupe de siège et un groupe de secours. Utiliser uniquement les rôles et catégories reconnus. Conserver les corrections de ciblage et de bombardement existantes.

**Résultat visé** — Chaque plan comporte une unité capable d’accomplir la mission. Les améliorations sont réalisables avec les ressources et recherches du palier.

### IA06 · Adapter les équipements de l’IA à la doctrine

*P2 · Charge M · Toutes*

Proposer deux listes pondérées par capital emblématique. Scorpion en protection, Poséidon en escadrilles, Excalibur en siège, Achille en percée, Héraclès en ligne de bataille. Distinguer les choix de Ba’al et d’Anubis.

**Résultat visé** — Les modules conseillés figurent dans les listes autorisées et prennent en compte le nombre d’emplacements. Aucun ancien identifiant réintroduit.

## 6. Diplomatie et factions mineures

Faire de l’influence une vraie dépense stratégique. Partir des quatre récompenses existantes chez chaque peuple.

### DI01 · Rendre les offres comparables

*P2 · Charge S · Mineurs*

Le premier inventaire compte quatre récompenses par faction mineure et trois groupes d’enchères chez six d’entre elles. Indiquer pour chaque récompense son coût en influence, le niveau de réputation, le délai de retour et les restrictions de cumul.

**Résultat visé** — Distinguer ce qui est acheté directement de ce qui est tiré aux enchères. Préserver les répétitions intentionnelles qui pondèrent un tirage.

### DI02 · Tok’ra et Tollans, deux façons de protéger une frontière

*P2 · Charge M · Mineurs*

Chez les Tok’ra, valoriser la reconnaissance, le camouflage et les tunnels. Chez les Tollans, distinguer la matrice de phase qui protège une unité de la grille qui défend une orbite. Rendre explicite la durée de chaque avantage.

**Résultat visé** — La dépense d’influence dépend du besoin de mobilité ou de défense fixe. Une protection permanente n’est pas confondue avec un effet temporaire.

### DI03 · Aschen et Ursini, deux horizons économiques

*P2 · Charge M · Mineurs*

Présenter l’évaluation civile et le moissonneur aschen comme aides immédiates. Mettre la fonderie et le blindage ursini en concurrence avec cet avantage de court terme. Donner une indication du délai de rentabilité de la fonderie.

**Résultat visé** — Une offre reste intéressante en début de partie et une autre sur une longue campagne. Le choix dépend du revenu et du temps restant.

### DI04 · Différencier les Voyageurs des Nakaï

*P2 · Charge M · Mineurs*

Orienter les Voyageurs vers l’escorte mobile, l’hyperpropulsion et les secours lointains. Réserver les Nakaï aux incursions ponctuelles. Annoncer la destination, le délai d’arrivée et le risque de l’opération avant paiement.

**Résultat visé** — Les flottes louées ont un objectif et une durée compréhensibles. Le coût augmente avec la portée ou l’intensité plutôt qu’avec le seul nom de l’unité.

### DI05 · Faire des Asurans mineurs un choix diplomatique

*P2 · Charge M · Mineurs*

Ils ont déjà le renseignement, le satellite, le code de base et le cessez-le-feu. Conserver leur absence d’enchères comme singularité ou proposer une enchère rare de données de calcul. Distinguer visuellement les Asurans mineurs du joueur asuran.

**Résultat visé** — Le code de base et le cessez-le-feu indiquent qui est concerné. Éviter qu’un achat contre les mineurs neutralise directement un joueur humain.

### DI06 · Ajuster les voisins de départ

*P3 · Charge M · Mineurs*

Les anciens profils défensifs les plus bas varient de 400 chez plusieurs peuples à 2 600 chez les Asurans et 3 000 chez les Nakaï. Ces budgets ne donnent pas à eux seuls la difficulté. Proposer une répartition où une faction puissante ne verrouille pas le seul accès d’un départ.

**Résultat visé** — Préserver une voie d’expansion ou une solution diplomatique initiale. Garder la possibilité de secteurs volontairement difficiles.

## 7. Crises et fins de partie

Rendre les objectifs visibles et les événements compréhensibles, du premier avertissement à la fin de la crise.

### CR01 · Établir si les deux crises sont effectivement chargées

*P1 · Charge S · Toutes*

Les scripts Lua existent, leur exécution en partie reste inconnue. Distinguer dans un journal déjà produit l’inscription, l’éligibilité, la sélection d’un adversaire et l’apparition des unités. Ne pas multiplier les vagues pour compenser une absence de déclenchement.

**Résultat visé** — Un événement sans trace reste classé « exécution inconnue ». En l’absence de propriétaire hostile approprié, la crise ne doit pas être attribuée à un allié.

### CR02 · Donner un objectif à la Croisade

*P2 · Charge M · Ori*

La première fenêtre s’ouvre après 25 min avec seuil économique de 22. Le script vise le meneur économique et prévoit une seconde vague après 180 s. Proposer une alerte localisée et la possibilité de rompre le relais avant les renforts.

**Résultat visé** — Le joueur voit où intervenir, combien de temps il lui reste et ce qu’il peut empêcher. Les factions éloignées peuvent intervenir par soutien.

### CR03 · Rendre l’Essaim prévisible et évitable

*P2 · Charge M · Réplicateurs*

Le script sélectionne le meneur militaire puis consulte son score économique, avec un seuil de 30 après 35 min. La seconde vague est prévue 210 s plus tard. Clarifier ce double critère et proposer une récompense si le point d’arrivée est contenu.

**Résultat visé** — La cible comprend ce qui l’a rendue éligible. La seconde vague dépend d’un objectif visible et une sauvegarde rechargée ne doit pas en créer deux.

### CR04 · Éviter deux crises sur le même empire affaibli

*P2 · Charge M · Toutes*

Les fenêtres peuvent se recouper car chaque événement prévoit jusqu’à 15 min de durée. Prévoir un délai de récupération par joueur et trois options de partie si le moteur les expose, sans crises, standard et invasion.

**Résultat visé** — Les paramètres ont une valeur par défaut sobre. Une partie sans crises reste gagnable par les conditions normales.

### CR05 · Personnaliser les victoires sans casser le décompte

*P2 · Charge M · Toutes*

Asurans, Ori et Tau’ri utilisent actuellement trois bases pendant vingt minutes. Commencer par une annonce et un marqueur dédiés pour chaque objectif. En variante, lier la convergence asurane à la production, les sanctuaires ori à la culture et les relais tau’ri au réseau de portes.

**Résultat visé** — Les adversaires comprennent quel objectif contester. Le système actuel reste le repli si les conditions supplémentaires ne sont pas supportées.

### CR06 · Ajouter des événements qui ne se résument pas à une invasion

*P3 · Charge L · Toutes*

Après confirmation du fonctionnement des crises, envisager un pacte de secours asgard, un convoi voyageur à escorter ou une évacuation de monde menacé. Proposer une récompense économique ou diplomatique plafonnée.

**Résultat visé** — Un joueur peut accepter, décliner ou laisser expirer la mission. Échec et succès ne bloquent ni la sauvegarde ni la victoire.

## 8. Graphismes et audio

Améliorer la reconnaissance des factions et la cohérence entre la coque, l’effet visible et le rôle de l’unité.

### VI01 · Reprendre les sorties de hangar encore approximatives

*P1 · Charge M · Toutes*

La 8.1.4 comprend quatre positions estimées sur le croiseur réplicateur, l’Arès, l’Hermès et le Tempest. Les trois sorties du croiseur de bataille réplicateur ont été repositionnées en 8.1.6. Distinguer ces deux listes.

**Résultat visé** — Les départs et retours se lisent à la surface de chaque coque. Conserver les emplacements existants tant qu’aucun défaut n’est visible.

### VI02 · Aligner les points d’émission et les effets

*P2 · Charge M · Toutes*

Reprendre les doutes de l’ancien audit sur l’Orion, le drone Berserker et le chasseur Nakaï. Un point nommé différemment peut disposer d’une position explicite correcte. Sur les Tau’ri, différencier le rétrofit plasma du matériel d’origine.

**Résultat visé** — Les effets partent du bon endroit et la direction reste crédible en mouvement. Aucun changement de portée ou de dégâts dans cette passe graphique.

### VI03 · Adapter les boucliers aux silhouettes

*P2 · Charge M · Toutes*

Revoir le centrage des enveloppes du Scorpion, du Concordia et de la mine tau’ri. Donner une signature lisible aux impacts ori dorés, asurans géométriques et tau’ri bleu froid en combinant forme et couleur.

**Résultat visé** — Une protection active se distingue d’un effet de réparation. Les petites unités restent visibles dans les batailles de groupe.

### VI04 · Donner une identité aux bâtiments et à la Superporte

*P2 · Charge L · Ori*

Reprendre en priorité la Superporte, les chantiers et les laboratoires. Employer des surfaces claires et des accents dorés, un état inactif sobre et une animation d’ouverture courte si le moteur le permet. L’ancienne liste de onze bâtiments blancs date de la V5.

**Résultat visé** — Les bâtiments restent identifiables de loin et sans halo. Chaque surface suspecte doit être constatée sur la version actuelle avant réfection.

### VI05 · Donner une signature aux capacités importantes

*P2 · Charge M · Toutes*

Différencier par la forme les états d’assimilation, de dilatation temporelle, de dôme protecteur et de recharge solaire. Réserver les effets les plus lumineux à l’activation ou à la fin de l’effet.

**Résultat visé** — L’animation communique début et expiration. Les alertes nécessaires restent compréhensibles sans dépendre de la couleur.

### VI06 · Donner de la place aux sons utiles

*P2 · Charge M · Toutes*

Réduire la répétition des moteurs et explosions d’escadrilles, distinguer les alertes de crise des confirmations de commande et harmoniser les voix empruntées, en commençant par le constructeur ori. Prévoir un message écrit pour chaque alerte critique.

**Résultat visé** — Une alerte de colonie reste intelligible au milieu d’un essaim. Les voix et sons de remplacement proviennent de ressources utilisables pour le projet.

## 9. Performances et stabilité

Éviter le retour des erreurs d’import et concentrer l’optimisation sur les ressources qui peuvent réellement coûter cher.

### ST01 · Empêcher les prochains imports de réintroduire les crashs

*P1 · Charge S · Toutes*

Reporter les décisions de la 8.1.5 et de la 8.1.6 dans les règles des générateurs Aschen, Voyageurs et Réplicateurs. Distinguer indicateur de carte, classe de production, filtre de capacité et catégorie de cible IA. Préparer les changements hors du dossier installé.

**Résultat visé** — Une nouvelle conversion conserve le marqueur strikecraft des trois corvettes concernées et la catégorie heavy du Ha’tak infecté. Aucun ancien script n’est relancé sur la version active.

### ST02 · Conserver une version de référence complète

*P1 · Charge S · Toutes*

Prévoir un instantané complet de la 8.1.6 avant tout prochain chantier. Y associer la version des dépendances et un relevé des seuls fichiers modifiés à chaque étape. Les dossiers de retour 8.1.5 et 8.1.6 existants sont partiels.

**Résultat visé** — Une restauration ne dépend pas du mélange de plusieurs anciens correctifs. Conserver les parties, préférences et journaux privés à part.

### ST03 · Alléger le Beliskner aux distances usuelles

*P2 · Charge M · Réplicateurs*

Le modèle infecté compte 70 488 triangles. Préparer une variante intermédiaire à environ 35 000 en conservant la silhouette, les UV, les points d’attache et les blocs visibles. Vérifier la prise en charge des niveaux de détail avant de choisir le format.

**Résultat visé** — Aucune baisse imposée en vue rapprochée. Les gains restent inconnus tant que le joueur ne constate pas d’amélioration à caméra comparable.

### ST04 · Simplifier la station d’astrophysique

*P2 · Charge M · Tau’ri*

L’ISS du SGC comporte 23 matériaux pour 56 textures. Regrouper d’abord les petits éléments opaques partageant le même rendu. Garder les parties lumineuses et les masques de joueur indépendants.

**Résultat visé** — Une première variante peut viser 12 à 16 matériaux. Il s’agit d’un objectif graphique, sans promesse de gain en images par seconde.

### ST05 · Réduire le coût des textures très répétées

*P2 · Charge M · Toutes*

Les 36 copies DDS identiques retirées ont déjà libéré 33,5 Mio. Repartir des petites unités nombreuses parmi les textures 2 048 du relevé initial. Envisager 1 024 pour une carte peu visible, à format et chaîne de niveaux de détail comparables.

**Résultat visé** — Dimensions divisées par deux, nombre de texels divisé par quatre pour la carte ciblée. Le gain disque est séparé du gain vidéo. Préserver les détails des grandes coques.

### ST06 · Limiter les effets de masse avant de réduire les modèles

*P2 · Charge M · Toutes*

Cibler la fréquence des traînées, lumières ponctuelles et débris des escadrilles. Proposer un profil visuel léger sans changer les mécanismes de combat ni la durée logique des capacités.

**Résultat visé** — Les impacts utiles et les avertissements restent visibles. Le nombre de triangles de l’ensemble du dossier n’est jamais présenté comme le coût d’une image.

### ST07 · Éviter le nettoyage destructif des anciens modèles

*P2 · Charge S · Toutes*

Les candidats historiques incluent l’ancien Orion SGI, trois coques réplicatrices et le bombardier F-312. Le bombardier en service est aujourd’hui nommé B-302. Recenser les usages indirects dans les scripts et variantes avant d’envisager une archive séparée.

**Résultat visé** — Les sources de conversion et variantes partagées sont récupérables. Aucun fichier supprimé sur le seul motif que son nom manque dans une liste.

### ST08 · Préparer une publication compatible

*P2 · Charge M · Toutes*

Documenter l’ordre Overhaul, Stargate Races 2, M.E.M Framework. Isoler les changements qui exigent une nouvelle partie. Pour le multijoueur, diffuser un relevé des versions, des règles de crise et des modifications de données communes.

**Résultat visé** — Deux joueurs savent s’ils partagent les mêmes fichiers de simulation. Les sauvegardes, identifiants locaux et dossiers de diagnostic restent hors diffusion.

## 10. Outils et extensions

Rendre les choix d’équilibrage traçables et réserver le nouveau contenu aux rôles encore absents.

### OU01 · Actualiser le comparateur de vaisseaux

*P2 · Charge M · Toutes*

Dans l’application compagnon envisagée, afficher la version de jeu et comparer SGR2, 8.1.6 et une proposition. Séparer coût de flotte, exotiques par type, temps de chantier, points bruts, régénération, escadrilles et capacités.

**Résultat visé** — Une variation indique sa source. Un champ inconnu reste inconnu. Les variantes travaillent sur des copies et ne réécrivent pas les données du jeu.

### OU02 · Relier l’arbre à une encyclopédie

*P2 · Charge M · Toutes*

Pour chaque recherche, montrer ses prérequis, sa récompense, son coût cumulé et le premier vaisseau qui en profite. Intégrer modules de planète, objets, capacités, miniatures et récompenses mineures. Inclure les effets portés par la fiche de faction.

**Résultat visé** — Les Séminaires ori sont retrouvés par leur effet de culture même si la fiche de recherche ne contient aucun modificateur direct.

### OU03 · Rendre le simulateur transparent

*P3 · Charge L · Toutes*

Prévoir une matrice 7 × 7 avec scénarios, hypothèses de portée et d’orientation, résistances, escadrilles, cycles de capacités et coût de remplacement. Distinguer soins, transferts d’unité et pertes définitives. Signaler les règles non simulées.

**Résultat visé** — Le lecteur peut remonter d’un résultat à une composition et aux hypothèses. Une simulation éventuelle ne vaut pas confirmation en jeu.

### OU04 · Préparer des variantes sans toucher au jeu

*P3 · Charge M · Toutes*

Un éditeur de valeurs pourrait produire un tableau avant et après et un paquet partiel dans un dossier de travail. Commencer par un seul changement, comme le délai de production du Prométhée. Préserver l’original et indiquer les conflits si la base évolue.

**Résultat visé** — L’export liste les fichiers, la version de départ et le moyen de retour. L’installation reste une décision distincte.

### OU05 · Créer uniquement le contenu qui manque encore

*P3 · Charge L · Toutes*

Avant toute nouvelle coque, préciser la mission, le palier et l’adversaire naturel. Trois pistes méritent une étude, dont une mission autour du monde gadmeer, une doctrine dissidente wraith et un prototype d’interception tau’ri temporaire. Employer des créations originales ou des ressources fournies et autorisées.

**Résultat visé** — Écarter les doublons des unités actuelles et des dépendances. Les Voyageurs, le Beliskner infecté, le Destinée et les bombardiers tau’ri existent déjà.

## Repères locaux

- [Premier audit • état 8.1.3](../Audit_SGR2_2026-12-13/Audit_SGR2.html)
- [Bilan 8.1.4](../SGR2_8.1.4/Bilan_8.1.4.md)
- [Correctif 8.1.5](../SGR2_8.1.5/Correctif_8.1.5.md)
- [Bilan 8.1.6](../SGR2_8.1.6/Bilan_8.1.6.md)
- [Relevé des 28 imports](../SGR2_8.1.6/Inventaire_Empire_at_War.csv)
- [Matériaux des coques](../SGR2_8.1.6/Materiaux_Empire_at_War.csv)
- [Cahier des charges initial](file:///D:/cahier_des_charges_sgr2_lore_overhaul.md)
- [Extension V2](file:///D:/cahier_des_charges_sgr2_v2_expansion.md)
- [Fiches de la version installée](file:///C:/Users/bapti/AppData/Local/sins2/mods/SGR2_Lore_Overhaul/entities/)
