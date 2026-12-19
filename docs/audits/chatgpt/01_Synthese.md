# 01 · Contre-expertise indépendante de SGR2 Lore & Balance Overhaul

**Verdict · 6,8/10.** Les huit doctrines sont jouables au sens des définitions et représentées par des IA dans les traces. La configuration ne justifie pas encore un classement compétitif. Le premier chantier est l'égalité d'accès aux moyens de production, dès le lancement puis quand les planètes se remplissent. Une baisse générale des dégâts brouillerait ce diagnostic.

Audit du 19 décembre 2026 · Overhaul 8.9.39 · SGR2 0.471a · M.E.M 0.225a · exécutable 2.20.0.0, journaux de build 333. Aucune partie lancée ni modification des sources. Le périmètre exclut les dossiers de travail, rapports antérieurs et sources extérieures. Du contexte historique était préchargé par l'interface. Je n'ai ouvert aucun historique et aucun constat ne s'appuie sur ce contexte. L'indépendance des preuves est vérifiable, la virginité absolue de la session ne peut être garantie.

## Ce qui change les décisions

1. **Corriger les règles de départ avant d'équilibrer.** En mode normal, SGR2 fournit quatre budgets. Les quatre autres doctrines retombent à 4 500/950/850. À l'intérieur d'un même peuple, Anubis ouvre avec 2 000 crédits et 700 métal de plus que Ba’al, hors bonus et choix de partie. Le moteur annonce explicitement le repli pour Ba’al. Voir D01.
2. **Tester les blocages par ressource précise.** Un joueur ancien a subi 98 refus d'emplacements sur une seule demande avant réussite. Une IA ori a conservé de gros stocks et une flotte sous 80 % du plafond sur 132 relevés successifs, avec des alertes d'exotiques. Ces deux cas portent le même numéro de version mais précèdent les tout derniers fichiers. Voir A01–A04.
3. **Réexaminer le parcours des Titans.** Deux trajectoires IA ont pu aligner un Titan, toutes deux anciennes. Atlantis combine un parcours à 8 points civils et 8 militaires, 46 810 PV bruts et une forte puissance théorique. Les deux Titans terriens exigent 25 points militaires. Les empires ne sont pas observés assez longtemps à armes égales pour en déduire un taux de victoire.
4. **Rendre les chiffres de l'interface fiables.** Treize titres de ravitaillement sur quinze chiffrés divergent du palier correspondant en français et en anglais. La sélection asuran annonce 142 recherches pour 143 entrées. L'abondance de clés traduites masque cette dette de synchronisation.
5. **Conserver les acquis.** Les 8 456 entrées de manifestes ont un fichier. Les vérifications des arbres n'ont trouvé ni cycle, ni superposition sur un même champ, ni priorité hors arbre. Les huit doctrines ont au moins une trajectoire avec une base stellaire. Les Wraith lient réellement leur plafond à la population et les Asurans se réparent en combat.

## Appréciation par domaine

| Domaine | Note /10 | Poids | Motif principal |
|---|---:|---:|---|
| IA et parties longues | 5,5 | 30 % | Expansion et bases effectives, mais débouchés tardifs inégaux et manque d'amiraux anciens |
| Équilibre | 6 | 25 % | Asymétrie tangible, départs et chemins de déblocage mal comparables |
| Technique, maintenance et performances | 8 | 15 % | Bonne intégrité locale, doublons hérités, version trop peu discriminante |
| Visuel, son, UX, FR/EN | 7,5 | 15 % | Actifs abondants et reliés, chiffres obsolètes et voix génériques |
| Cohérence interne du lore et identité | 8,5 | 15 % | Mécaniques reconnaissables, ambiguïtés de nom et de chronologie |

La moyenne pondérée vaut 6,75, arrondie au dixième. Cette appréciation éditoriale utilise 5 pour une fonction présente avec défauts gênants, 7 pour une qualité solide mais inégale, 9 pour une qualité étayée sur presque tout le domaine. Ni FPS, ni fidélité canonique externe, ni qualité du mix ne reçoivent une note de mesure. Aucun défaut critique reproductible de chargement n'est établi.

## Lire les preuves

Les fichiers portent les numéros 02 à 09 demandés. Le registre 07 classe tous les constats retenus et renvoie aux preuves. Les fichiers CSV sont dans `donnees/`, les outils Node dans `scripts/`. Dans les tableaux, **L1** désigne l'Overhaul, **L2** SGR2, **L3** MEM, **L4** le jeu. Un nom d'entité sans répertoire se trouve dans `entities/`. **J13108 #676** indique la ligne physique 676 du fichier se terminant par `_13108.txt` dans `logs/`. Les noms complets et empreintes figurent dans `log_inventaire.csv`. Les numéros entre crochets des joueurs sont les indices du moteur, à partir de zéro.

Le dernier journal en cours de rédaction a été lu jusqu'à la borne consignée dans `perimetre_logs.json`. La durée maximale de 214 minutes concerne une trace antérieure aux dernières retouches. Dans l'échantillon le plus proche du contenu installé, le recul maximal est de 47 minutes. Les résultats longs sont donc des alertes à reproduire.
