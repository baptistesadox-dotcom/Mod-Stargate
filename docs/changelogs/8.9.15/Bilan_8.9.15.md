# SGR2 Lore & Balance Overhaul 8.9.15 · Correctifs du test du 16 décembre

S'installe par-dessus la 8.9.14 (`Installer_8.9.15.ps1`, jeu fermé). Retour en arrière : `Restaurer_8.9.14.ps1`.
140 fichiers : 11 ajoutés (réglages de son) et 129 remplacés, surtout des apparences de vaisseaux pour les sons, plus 5 modèles et 2 armes. Essai sur une fausse copie du mod : installation, relance sans effet, retour à la 8.9.14, tout conforme.
Script de construction : `SGR2_Outils\Paquets\build_8915.js`. Il refait ce dossier en gardant `Diagnostic` et ce bilan.

## 1. Plantage à la création du Hor'kesh

**Constat.** Tes deux parties de 17 h 31 et 17 h 47 se sont arrêtées juste après la commande de construction. Les rapports de plantage (`Diagnostic\`) donnent la même adresse que le plantage inexpliqué depuis la 8.9.0 : `sins2.exe+0x953F1E`, lecture à l'adresse 0x1F0.

**Cause.** Le Croiseur Rapide Hor'kesh (classe Osiris) avait ses 6 tourelles toutes fixées sur le même repère du modèle (« above »). Aucune unité du jeu de base, de Stargate Races 2 ou de M.E.M ne met deux tourelles sur un même repère. Ce cas ne se trouvait que dans des unités du mod :
- le Hor'kesh et sa copie pour les PNJ ;
- la base secrète tok'ra, qui plaçait aussi des Hor'kesh en début de partie. Cela explique les plantages au chargement avec les Tok'ra le 14/12 ;
- deux vaisseaux du PNJ Nakai : le vaisseau de commandement Berserker et l'Assassin mercenaire.

**Correction.**
- **Hor'kesh :** six repères ajoutés au modèle, posés sur la coque. Les trois canons à plasma sont à l'avant et sur les flancs du dos. Les trois tourelles de défense sont à l'arrière, sur les flancs et au sommet. Chaque arme a son repère.
- **Boîte de sélection :** elle ne couvrait que la moitié droite du vaisseau. Elle est recalée sur le modèle.
- **Vaisseaux nakai :** même correction. Les tourelles de défense du Berserker, toutes à droite jusqu'ici, sont réparties sur les deux flancs.
- **Base tok'ra :** inchangée. Le PNJ ne peut plus apparaître depuis la 8.9.3, et ses fichiers partent avec le ménage, devenu la 8.9.19.
- **Vérifications :** l'ajout de repères donne octet pour octet le même fichier que l'outil de Sins (meshbuilder.exe), d'après un essai comparatif. Les valeurs d'armes sont inchangées : dégâts, portée et arcs de tir.

## 2. Erreurs au chargement

Deux fenêtres « Missing effect_alias_definition » s'affichaient. Elles viennent de deux vaisseaux de l'Alliance lucienne (8.9.8), qui remplace les pirates :
- **Vaisseau amiral (roi pirate) :** son apparence de vaisseau-mère de Sokar ne déclarait pas les effets de ses quatre capacités (pillage, éclair ionique, navigation à outrance, missile à onde magnétique). Les 19 effets d'origine du jeu de base sont ajoutés.
- **Al'kesh (frégate de siège) :** son arme de bombardement utilise les effets de bombardement goa'uld, absents de son apparence. Les 4 effets sont repris du Ha'tak de SGR2.

## 3. Canons à rail tau'ri et volume des armes

**Ton choix du 16/12.** Tu as écouté les extraits de `SGR2_Ameliorations\Sons_canons_tauri` et retenu :
- **le son :** le canon automatique moyen de l'Alliance commerciale (TEC) du jeu de base, avec 6 variantes qui alternent, à la place de la tourelle du Destiny ;
- **le rythme :** un flux rapide, comme les canons à rail de la série, à la place des salves ;
- **la défense rapprochée :** elle change aussi, avec le son de défense rapprochée TEC (4 variantes).

Le chasseur F-302 utilise le même effet de tir : il prend ce son lui aussi, avec sa cadence inchangée.

**Cadence.** Les dégâts par seconde ne changent pas :

| Arme | Avant | Maintenant |
|---|---|---|
| Canon à rail lourd | 2 coups, 34 dégâts toutes les 3,5 s | 9 coups par seconde, 9,7 dégâts chaque seconde |
| Défense rapprochée | 4 coups, 7,5 dégâts toutes les 1,25 s | 9 coups par seconde, 6 dégâts chaque seconde |

Toutes les recherches et tous les objets qui touchent ces armes jouent en pourcentage. L'équilibrage est donc le même.

**Ce qui change en jeu :**
- les flottes tau'ri afficheront beaucoup plus de projectiles. Surveille la fluidité dans les grosses batailles ;
- avec un délai entre les tirs ramené à 1 s, le canon change de cible plus vite quand la sienne est détruite.

### Volume

**Constat.** Les canons tau'ri s'entendent peu, le rayon asgard beaucoup. Les fichiers audio ont des niveaux voisins : le canon tau'ri est à −13 dB, le rayon à −15 dB. Seul le canon gauss du jeu de base est plus fort, à −8 dB. L'écart vient de la portée du son, la distance au-delà de laquelle le volume baisse :
- **canon tau'ri :** 250, le son de la tourelle du Destiny repris de SGR2 ;
- **rayon asgard en boucle :** 1 900, repris de SGR2 ;
- **jeu de base :** médiane de 900 pour les armes lourdes.

À distance de caméra habituelle, cet écart vaut environ 18 dB.

**Correction.** Onze réglages de son propres au mod réutilisent des fichiers audio existants grâce au champ `data`, comme le fait le jeu de base. Rien n'est copié ni modifié dans le jeu de base ni dans SGR2 :
- **canons tau'ri :** portée 900 (la portée d'origine du son TEC est 250) ;
- **défense rapprochée tau'ri :** portée 450 (100 à l'origine) ;
- **rayon asgard :** portée ramenée de 1 900 à 1 000, toujours en boucle.

Ces réglages s'appliquent à 111 apparences : toutes celles qui déclarent ces effets, dont les Asurans et deux croiseurs asgard qui partagent le même rayon.

**À confirmer en jeu.** Le jeu de base utilise le champ `data` dans ses propres fichiers. Pour le rayon asgard, il pointe ici vers un son de SGR2 : cela n'a jamais été essayé d'un mod à l'autre. Si le rayon devient muet, dis-le-moi : il suffira de copier son fichier audio dans le mod.

## 4. Bombardement planétaire tau'ri

Le bombardement tau'ri (Mark IX) utilisait les effets du bombardement goa'uld : tir et trajet au plasma, son de bombe goa'uld. Il a maintenant ses propres effets, ceux du bombardement de l'Alliance commerciale (TEC) du jeu de base : départ et projectile balistiques, explosion nucléaire et son d'impact inchangés. Cela concerne 10 vaisseaux tau'ri : les BC-304, le BC-305, le Prométhée, l'Achille, l'Excalibur, l'Héraclès, le Zéphyr et l'Héphaïstos.

## 5. Coques transparentes (BC-304, BC-305, Prométhée)

**Constat.** Ta capture du Prométhée montre qu'un grand mur du flanc manque, et qu'on voit à travers l'intérieur de l'autre flanc. Les modèles Sketchfab importés en 8.9.8 étaient prévus pour être dessinés des deux côtés. Une partie de leurs plaques regarde vers l'intérieur, et le jeu ne dessine qu'un côté de chaque face.

Mon premier aperçu ne le montrait pas : à travers le trou, on voyait le mur opposé, lui aussi retourné, et il avait l'air plein. L'aperçu `SGR2_Ameliorations\Correctif_faces_Promethee_BC304.png` colore en magenta l'envers des faces :
- **Prométhée :** de grandes plaques ;
- **BC-304 :** une multitude de petites.

**Correction.** Pour chaque pièce du modèle, des rayons lancés depuis les deux côtés de ses faces disent lequel donne sur le vide :
- **Prométhée :** 13 067 faces retournées sur 50 000 ;
- **BC-304 :** environ 630 faces retournées ;
- **les deux :** les pièces où les rayons ne tranchent pas sont dessinées des deux côtés. Cela fait environ 9 000 triangles de plus sur le BC-304 et 1 800 sur le Prométhée.

Les repères (armes, moteurs), les matériaux et le rayon des modèles ne changent pas. Sont concernés : Daedalus, Apollo, Odyssey, le titan BC-305 et le Prométhée.

## 6. Vérificateur

`SGR2_Outils\Verifier_SGR2.js` contrôle maintenant :
- plusieurs tourelles sur un même repère (erreur) ;
- les effets d'arme non déclarés dans l'apparence (erreur) ;
- les armes fixes qui partagent un repère (remarque, 188 cas, sans plantage connu).

Avec ce paquet, il reste 2 erreurs, toutes deux sur la base tok'ra qui ne peut pas apparaître. Le vérificateur ne contrôle pas les effets des capacités : le jeu les signale lui-même au chargement.

`SGR2_Outils\Lire_plantage.cjs <fichier.dmp>` donne l'adresse et la pile d'un rapport de plantage, à partir des fichiers `%TEMP%\SDCrash.dmp` ou `%LOCALAPPDATA%\Wand\dumps\crash\*.dmp`.

## À tester

1. Au chargement : plus aucune fenêtre d'erreur.
2. En Goa'uld : rechercher puis construire un Hor'kesh. Il doit apparaître et tirer. Regarde aussi si ses tourelles sont bien placées sur la coque.
3. Si tu croises l'Alliance lucienne : le vaisseau amiral utilise ses capacités et l'Al'kesh bombarde.
4. En Tau'ri : les canons tirent en flux continu avec le son TEC, ils s'entendent nettement sans couvrir le reste, et les rayons asgard sont moins envahissants. Aucune arme n'est muette. Surveille aussi la fluidité dans une grosse bataille.
5. Bombardement d'une planète par un BC-304 : projectiles balistiques au départ, plus de plasma goa'uld.
6. Prométhée et BC-304 de près, sous plusieurs angles : plus de mur manquant.
