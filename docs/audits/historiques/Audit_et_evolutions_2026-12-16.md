# SGR2 Lore & Balance Overhaul : audit à neuf et pistes d'évolution

16/12/2026, mod en version 8.9.14. J'ai repris le mod comme si je le découvrais : fichiers, journaux du jeu, vérificateur, chiffres de toutes les unités, textes, IA, PNJ et cartes. Ce document liste tout ce qui peut encore évoluer, des petites corrections aux idées ambitieuses.

Repères de lecture :
- **Charge** : S (une heure ou moins), M (une demi-journée), L (plusieurs jours).
- **Nouveau** : constat de cet audit. **Ouvert** : déjà proposé le 15/12 (`Propositions_Claude_2026-12-15.md`), toujours d'actualité.
- Rien n'a été modifié pendant cet audit.

---

## 1. En bref

Les 10 évolutions qui me paraissent les plus utiles, dans l'ordre :

1. **Tester en jeu les versions 8.9.8 à 8.9.14.** Aucune partie n'a été lancée depuis leur installation. Sept versions s'empilent sans validation, et un plantage resterait difficile à attribuer (T1).
2. **Trancher l'écart de ressources de départ.** Les Tau'ri, les Asgard et les Wraith commencent avec 4 500 crédits, les autres factions avec 1 000 (E1).
3. **Refaire les images de bulle des vaisseaux remplacés.** Le Dédale, le Ha'tak et le Prométhée montrent encore leurs anciens modèles (V1).
4. **Un tableau de bord d'équilibrage interactif**, puis une passe d'équilibrage chiffrée : capitaux tau'ri très résistants, titan goa'uld très offensif (E2, E3).
5. **Finir les structures ori** : dix bâtiments utilisent encore les modèles Advent du jeu de base (V3).
6. **Différencier visuellement les Asurans et l'Alliance lucienne**, qui reprennent tels quels des modèles des Anciens et des Goa'uld, avec l'outil d'habillage qui a servi aux Tau'ri (V4, V5).
7. **Portraits de dirigeants, écran de choix de faction et écrans de chargement** en captures de la série, comme pour les recherches (V6).
8. **Vaisseaux héros uniques** : Dédale, Odyssée, Apophis, Thor, Todd, Adria… (G2).
9. **Une carte du lore** : Voie lactée et Pégase reliées par Midway ou par la superporte (G6).
10. **Faire le ménage** : 153 Mo de textures orphelines dans le mod, 31 Go d'anciennes versions dans Téléchargements (T3, O2).

---

## 2. État des lieux chiffré

| Faction | Unités | Structures | Recherches | Modèles du jeu de base | Départ (crédits / métal / cristal) |
|---|---|---|---|---|---|
| Tau'ri | 51 | 24 | 118 | 0 | 4 500 / 950 / 850 |
| Goa'uld | 31 | 14 | 164 | 2 (extracteurs) | 1 000 / 400 / 250 |
| Ba'al | 29 | 14 | 161 | 2 (extracteurs) | 1 000 / 400 / 250 |
| Asgard | 36 | 16 | 175 | 2 (extracteurs) | 4 500 / 950 / 850 |
| Anciens | 41 | 18 | 183 | 2 (extracteurs) | 1 000 / 400 / 250 |
| Wraith | 29 | 12 | 121 | 0 | 4 500 / 1 050 / 750 |
| Ori | 33 | 17 | 112 | 10 (structures Advent) | 1 000 / 400 / 250 |
| Asurans | 42 | 19 | 111 | 0 (mais 11 modèles des Anciens) | 1 000 / 400 / 250 |

**Le mod :**
- 1,5 Go, dont 1,3 Go de textures. Il remplace ou ajoute 466 recherches, 259 unités et 238 apparences.
- Textes : 4 480 clés en français (le mod traduit aussi Stargate Races 2, qui n'a pas de français) et 2 217 en anglais.

**Le vérificateur :**
- 0 erreur ;
- 50 avertissements d'images : variantes 150 % et 200 % absentes, quelques tailles fausses ;
- 186 textures orphelines (153 Mo).

**Les journaux du jeu :**
- La dernière partie date du 15/12 au soir (test de la 8.9.7) et s'est terminée normalement.
- Deux sessions du même soir, à 18:15 et 18:28, s'arrêtent net sans cause écrite. Le plantage connu depuis la 8.9.0 (`sins2.exe+0x953F1E`) n'est toujours pas expliqué.

---

## 3. Stabilité et technique

#### T1 · Une session de test groupée pour 8.9.8 à 8.9.14 · Nouveau · S (toi)
Sept versions sont installées sans test en jeu. Je propose une seule session d'une heure, qui suit les parties E, F et G de la fiche de test :
- une partie tau'ri sur petite carte, avec l'Alliance lucienne activée ;
- un regard sur les arbres de recherche de deux autres factions.

En cas de plantage, l'heure suffit : chaque paquet a son script de retour arrière, et on remonte version par version.

#### T2 · Traquer le plantage `0x953F1E` · Ouvert · M (toi + moi)
Les journaux sont écrits par blocs de 4 Kio : les dernières lignes avant un plantage sont perdues. Méthode proposée :
- trois parties identiques (même carte, mêmes factions, même graine) ;
- noter le moment du plantage ;
- me donner l'heure : je croise avec les entités créées juste avant dans le journal (premier tir d'un type d'arme, première capacité d'une faction…).

Si une faction est en cause, une partie sans elle le confirme.

#### T3 · Nettoyage du mod · Nouveau · S (moi)
Un paquet de ménage, avec restauration comme d'habitude :
- **186 textures orphelines (153 Mo)**, dont les 88 anciennes textures tau'ri remplacées en 8.9.11 ;
- les clés de texte de test `foo` et `bar` ;
- les deux sous-dossiers vides éventuels.

#### T4 · Compléter les 50 images manquantes · Nouveau · S (moi)
Il manque les variantes d'interface 150 % et 200 % des images de bulle de 25 unités : réplicateurs asurans, vaisseaux Aschen et Voyageurs, satellites et stations tau'ri. Je les produis par agrandissement de l'image existante. Les quelques icônes de mauvaise taille sont redimensionnées.

#### T5 · Surveiller les mises à jour de Stargate Races 2 et de M.E.M · Nouveau · S (moi)
- Le mod copie désormais 66 fiches de recherche de SGR2 (8.9.14) et des dizaines d'autres fichiers.
- Si l'équipe SGR publie une nouvelle version, nos copies masqueraient ses changements.

Je propose un petit script qui compare les empreintes des fichiers SGR2 à celles de la 0.471a. Il dit tout de suite quelles copies refaire.

#### T6 · Mods mod.io inutiles · Nouveau · S (toi)
- 17 mods mod.io sont téléchargés, dont seulement 2 actifs.
- L'un d'eux (4275624) a un fichier de description corrompu, que le jeu signale à chaque lancement.
- Se désabonner de ceux qui ne servent plus allège le démarrage et le journal du jeu.

---

## 4. Équilibrage

Les chiffres ci-dessous comparent les moyennes par catégorie. Les dégâts par seconde ne comptent ni les capacités, ni les chasseurs, ni la pénétration des blindages : ce sont des signaux à vérifier, pas des verdicts.

#### E1 · Ressources de départ très inégales · Nouveau · S (décision)
Valeurs de départ par défaut :
- **Tau'ri et Asgard :** 4 500 crédits, 950 métal, 850 cristal ;
- **Wraith :** 4 500 / 1 050 / 750 ;
- **Goa'uld, Ba'al, Anciens, Ori et Asurans :** 1 000 / 400 / 250, les valeurs du jeu de base.

Si le salon de partie utilise ces valeurs, trois factions partent avec 4,5 fois plus de crédits.

Deux choix :
- tout aligner sur une valeur commune ;
- garder une asymétrie voulue, mais compensée.

#### E2 · Un tableau de bord d'équilibrage interactif · Ouvert, enrichi · M (moi)
Une page que tu ouvres dans le navigateur, générée à partir des fichiers du mod à chaque version. Pour chaque unité :
- coût, ravitaillement, points de vie, blindage, boucliers, dégâts par seconde et portée ;
- écart à la médiane de sa catégorie.

Elle comporterait des filtres par faction et par catégorie, et un comparateur « combien de frégates X pour tuer un croiseur Y ». Elle remplacerait l'ancien comparateur HTML de Codex.

#### E3 · Une passe d'équilibrage ciblée · Nouveau · M (moi, puis tes tests)
Signaux relevés :

| Catégorie | Constat |
|---|---|
| Capitaux | Les Tau'ri ont 2,1 points de vie par unité de coût, contre 1,1 à 1,7 ailleurs : de 20 % (Goa'uld) à 85 % (Anciens) de résistance en plus à coût égal. |
| Titans | Le titan goa'uld fait 4,5 dégâts par seconde par unité de coût (environ 1 200 dégâts par seconde), soit 1,5 fois le suivant et 3 à 4 fois la plupart des titans. Celui des Anciens n'en fait que 0,5. |
| Titans | Le titan wraith est le plus fragile : 19 100 points de vie, contre 26 000 à 53 000 pour les autres. |
| Croiseurs | Ceux des Anciens et des Asurans coûtent 2 à 3 fois plus que les autres et pèsent 75 de ravitaillement : ce sont presque des capitaux. |
| Corvettes | Les corvettes asurans et wraith font 2 à 5 fois plus de dégâts par unité de coût que les autres. |

Pour chaque cas, je propose une retouche limitée (10 à 25 %), dans un paquet facile à annuler.

#### E4 · Taille des arbres de recherche · Nouveau · S (décision)
Les factions propres au mod (Tau'ri, Ori, Asurans) ont environ 115 recherches, celles de SGR2 de 120 à 183. Ce n'est pas un problème en soi. On peut toutefois enrichir les trois factions du mod de recherches emblématiques : rétro-ingénierie tau'ri, Livre des Origines ori, base de code asurane.

---

## 5. Visuels

#### V1 · Images de bulle des modèles remplacés · Nouveau · M (moi)
- **Le problème :** depuis la 8.9.8, le Ha'tak, les quatre BC-304 (Dédale, Apollo, Odyssée, Hammond) et le Prométhée ont de nouveaux modèles, mais leur image de bulle et leur icône montrent toujours les anciens.
- **La solution :** l'extension Blender déjà installée sait faire le rendu 918 × 432 du jeu. Je produis les images de ces 7 modèles, puis celles des 22 vaisseaux tau'ri à la nouvelle peau, pour un style homogène.

#### V2 · Faire tourner l'outil d'habillage sur d'autres flottes · Nouveau · M par flotte (moi)
L'outil créé pour les Tau'ri (`habillage.cjs`) garde les formes et refait la peau. Il peut servir ailleurs :
- **Alliance lucienne :** des Ha'tak et Tel'tak récupérés, coque rapiécée et couleurs dépareillées (V5) ;
- **Asurans :** une teinte propre pour les 11 vaisseaux qui reprennent les modèles des Anciens (V4) ;
- **Wraith ou Goa'uld :** si certaines textures te paraissent fades.

#### V3 · Structures ori · Ouvert · M (moi, après ton avis)
- **Le constat :** dix structures ori utilisent les modèles Advent du jeu de base (chantiers, laboratoires, port, extracteurs…). Le pilote du laboratoire civil est installé depuis le 15/12.
- **Ce qui manque :** ton avis sur son style après la session de test. Je fais ensuite les neuf autres.

#### V4 · Les Asurans ressemblent trop aux Anciens · Nouveau · M (moi)
- 11 vaisseaux asurans sur 42 utilisent exactement les modèles des Anciens : Aurore, Mirus, Tantillus, Adamas, Destinée…
- C'est fidèle à la série (les Asurans ont copié les vaisseaux lantiens), mais rien ne les distingue à l'écran, à part la couleur d'équipe.
- Une peau asurane (métal sombre, lueurs rouges) les rendrait reconnaissables.

#### V5 · L'Alliance lucienne a les vaisseaux goa'uld tels quels · Nouveau · M (moi)
- Tel'tak, Al'kesh, Ha'tak et vaisseau de Sokar ont le même aspect que chez les Goa'uld.
- Une peau « récupérée » (plaques rapiécées, peinture lucienne) éviterait de les confondre avec une IA goa'uld en partie.

#### V6 · Portraits, choix de faction et chargement en images de la série · Nouveau · M (moi)
Prolongement direct des recherches (mêmes réserves de droits : usage local) :
- **Portraits de joueurs :** O'Neill, Apophis, Ba'al, Thor, Moros, Todd, Adria, Oberoth. Ils remplaceraient au passage `Tauri0` et `Ori0`, qui génèrent des avertissements.
- **Écran de choix de faction :** une scène emblématique par faction.
- **Écrans de chargement :** la salle de la Porte, Atlantis, une flotte de Ha'tak, une ruche…

#### V7 · Extracteurs aux modèles du jeu de base · Nouveau · S à M (moi)
Les extracteurs de métal et de cristal des Goa'uld, des Asgard, des Anciens et des Ori sont ceux du jeu de base. On peut en faire des variantes simples dans le style de chaque faction : pyramide goa'uld, structure asgard lisse, cristaux des Anciens.

#### V8 · Modèles encore à trouver · Ouvert · M (moi + ton choix)
Restent du plan modèles 3D :
- l'Al'kesh, le croiseur wraith, l'Atlantis (modèles CC BY repérés le 15/12) ;
- les 28 modèles « EaW », qui posent une question de droits (autre équipe).

#### V9 · Petites animations · Ouvert · L (moi)
Le moteur peut animer des pièces de modèles :
- anneaux de la superporte qui tournent ;
- cristaux pulsants ori ;
- ouverture des hangars de la ruche wraith.

Long à faire, mais très visible.

---

## 6. Gameplay et lore

Ces idées vont de la retouche à l'ajout de systèmes. Le moteur ne charge aucun script Lua venant d'un mod (vérifié le 15/12). Tout doit donc passer par les données : capacités, buffs, recherches, PNJ, cartes.

#### G1 · Une mécanique propre par faction · Nouveau · M à L
Certaines existent (clonage asgard, ascension des Anciens). Celles qui manqueraient :

| Faction | Mécanique | Faisabilité |
|---|---|---|
| Tau'ri | **Rétro-ingénierie** : détruire un vaisseau ennemi rapporte des points de recherche (récupération d'épaves) | à étudier : le moteur gère les débris récupérables |
| Goa'uld | **Sarcophage** : un capital ressuscite une fois, au prix d'une perte d'influence | probable (résurrection d'unités) |
| Wraith | **Moisson** : bombarder une planète vole de la population pour soigner la flotte | probable (les raids ori tuent déjà de la population) |
| Ori | **Conversion** : la culture convertit les planètes ennemies plus vite, les Prêcheurs propagent la peste | en partie existant, à renforcer |
| Asurans | **Réplication** : les vaisseaux endommagés se réparent en consommant du métal | probable (régénération liée aux ressources) |
| Asgard | **Téléportation** : retirer un vaisseau ami en danger et le renvoyer au chantier | à étudier |

#### G2 · Vaisseaux héros uniques · Nouveau · M
Une seule unité de chaque, avec un nom, une capacité signature et un portrait (V6) :
- **Tau'ri :** Dédale, Odyssée (cœur asgard), Hammond ;
- **Goa'uld :** vaisseau amiral d'Apophis, d'Anubis ;
- **Ba'al :** Ha'tak de Ba'al ;
- **Asgard :** O'Neill de Thor ;
- **Wraith :** ruche de Todd ;
- **Ori :** vaisseau d'Adria ;
- **Anciens :** Orion ;
- **Asurans :** croiseur d'Oberoth.

Le moteur sait limiter une unité à un exemplaire.

#### G3 · Le réseau de Portes des étoiles · Ouvert · L (à étudier)
Une planète équipée d'une Porte serait reliée aux autres Portes de l'empire : déplacement rapide des troupes, bonus de commerce ou de culture. Les Anciens ont déjà une « porte spatiale » orbitale. L'étendre à toutes les factions, avec un module de planète « Porte des étoiles », est la piste la plus simple.

#### G4 · Les Tok'ra, enfin · Ouvert · M
Le PNJ Tok'ra existe mais reste désactivé depuis le plantage au chargement de la 8.9.3. Une version construite sur le modèle de la Croisade ori a de bonnes chances de passer :
- uniquement des données, pas de scripts ;
- missions d'espionnage contre les Goa'uld ;
- réputation qui débloque des symbiotes ou des renseignements.

#### G5 · D'autres puissances mineures · Ouvert · L par faction
- **Nation jaffa libre** (Dakara) : alliée contre les Goa'uld, ennemie des Ori.
- **Geniis** : raids et espionnage dans Pégase.
- **Nox** et **Furlings** : protecteurs pacifiques, bonus de diplomatie.
- **Hébridiens** et **Unas**.

#### G6 · Cartes du lore · Ouvert · M par carte (toi dans l'éditeur, moi pour les données)
Les trois cartes du mod sont des « routes » génériques (2, 4 et 6 joueurs). Exemples de cartes à faire :
- la Voie lactée, avec Terre, Abydos, Chulak, Dakara, Langara et Kheb ;
- Pégase : Atlantis, Athos, territoire genii, Asuras ;
- deux galaxies reliées par Midway ;
- une carte « Superporte » où la Croisade ori arrive à coup sûr.

C'est aussi le moyen de garantir l'apparition de la Croisade ori, que tu n'as jamais vue (tirage au sort sur les cartes aléatoires).

#### G7 · Scénarios « batailles célèbres » · Nouveau · M par scénario
Sans script, mais avec des positions et des forces de départ fixées :
- la bataille d'Antarctique ;
- le siège d'Atlantis ;
- la défense de la Terre contre Anubis ;
- la bataille de la superporte.

On les lance comme des escarmouches, avec une situation de départ fidèle.

#### G8 · Artefacts : la suite · Nouveau · S
La 8.9.7 a renommé les 12 artefacts du jeu de base et en a ajouté 2 (Sangraal, Marteau de Thor). On peut compléter avec :
- un E2PZ à usage unique ;
- la banque de données des Anciens (recherche) ;
- le sarcophage (soins) ;
- l'appareil de Dakara (une seule fois par partie) ;
- les pierres de communication (vision).

#### G9 · Diplomatie de lore · Nouveau · M
- L'Alliance des quatre races (Asgard, Anciens, Nox, Furlings) et le Traité des planètes protégées comme bonus de réputation.
- Des malus quand on attaque une faction protégée.

Cela passe par les PNJ et les buffs de réputation que le moteur gère déjà.

---

## 7. IA et PNJ

#### A1 · Vérifier que l'IA utilise les nouveautés · Nouveau · S (moi, dans les journaux)
Après ta session de test, je lis les journaux de l'IA pour vérifier que les IA :
- construisent leurs titans et leurs vaisseaux héros (G2) ;
- utilisent les capacités propres à chaque faction ;
- payent l'Alliance lucienne pour des raids.

#### A2 · Titans après la 2.20 · Ouvert · S
L'IA ARES construit plus de titans depuis la 2.20 : avec E3, revoir leur coût et leurs prérequis.

#### A3 · Réglage des PNJ · Nouveau · S
- Les PNJ « amis » (Aschen, Tollan, Ursini, Voyageurs) et « ennemis » (Asurans, Nakai, Croisade ori) n'ont pas de garantie d'apparition.
- Les Aschen sont « amis » alors que la série en fait une menace sournoise : à discuter.

---

## 8. Textes et interface

#### X1 · Textes : état très bon · Nouveau
- Aucune clé du mod sans français.
- Pas d'anglais oublié dans les textes français.
- Il ne manque que 48 clés en anglais, toutes de M.E.M et de test.

#### X2 · Une touche de lore dans les descriptions · Nouveau · M (moi)
Ajouter aux descriptions des unités et des recherches liées à Stargate une ligne d'ambiance originale. Exemple : « Premier vaisseau terrien doté d'un hyperpropulseur asgard (SG-1, saison 7) ». Les textes seront écrits par moi, pas copiés d'un site.

#### X3 · Noms à harmoniser · Nouveau · S (toi)
Certains noms mélangent français, anglais et latin inventé (« Revenants Imperium », « Juggernauts Invictus »). C'est un choix de style à faire une fois pour toutes.

#### X4 · Version anglaise complète · Nouveau · M (moi, si publication)
Le mod est pensé en français. Avant toute publication, une passe de relecture anglaise des 2 217 clés serait nécessaire.

---

## 9. Ambiance

#### H1 · Sons · Ouvert
- Les 185 voix `sgr893_*` sont copiées de SGR : les permissions sont en attente. Le message à l'équipe SGR est rédigé ; est-il parti ?
- Des bruitages libres de droits (CC0) pourraient remplacer ceux qui posent problème.
- Pas de clonage de voix d'acteurs.

#### H2 · Musique
Abandonné le 15/12, je ne le repropose pas.

---

## 10. Outils et organisation

#### O1 · Le mod sous Git · Nouveau · S (moi)
- **Aujourd'hui :** chaque version est un dossier de paquet. Il y en a 26, soit 31 Go dans Téléchargements.
- **Avec un dépôt Git local** du dossier du mod : historique complet, différences lisibles et retour à n'importe quelle version, sans copies. Il resterait local, rien en ligne.

#### O2 · Archiver les anciennes versions · Nouveau · S (toi décides, je prépare)
Les dossiers `SGR2_8.1.4` à `SGR2_8.9.3`, de Codex, occupent environ 28 Go. On pourrait garder les trois dernières versions et compresser le reste dans une archive.

#### O3 · Un constructeur de paquets unique · Nouveau · S (moi)
Les scripts `build_89x.js` se ressemblent tous. Un seul script prendrait une liste de changements et produirait le paquet, l'installateur, la restauration et le contrôle. Il y aurait moins de risques d'erreur.

#### O4 · Rendus de contrôle automatiques · Nouveau · M (moi)
Une planche de toutes les unités d'une faction, générée à chaque version : on verrait d'un coup d'œil un modèle cassé, une texture manquante ou une face inversée, sans lancer le jeu.

---

## 11. Publication (si un jour tu veux partager le mod)

#### P1 · Deux variantes · Nouveau · M (moi)
- **Variante locale :** tout, y compris les captures de la série.
- **Variante publiable :** sans les captures MGM (images du jeu de base à la place), sans les sons et modèles en attente de permission, avec crédits complets.

Le constructeur de paquets (O3) peut produire les deux.

#### P2 · Permissions · Ouvert
Équipe SGR (sons, textures copiés), auteurs des modèles EaW. Les modèles Sketchfab retenus sont en CC BY ou CC BY-NC : ils sont publiables sans usage commercial, et déjà crédités.

---

## 12. Ordre conseillé

1. **T1** : session de test groupée (toi), puis lecture des journaux (moi).
2. **E1** : décision sur les ressources de départ.
3. **T3 + T4 + V1** : ménage, images manquantes, nouvelles images de bulle (un seul paquet).
4. **E2 puis E3** : tableau de bord, puis passe d'équilibrage.
5. **V3, V4, V5** : structures ori, peaux asurane et lucienne.
6. **V6 et G2** : portraits et vaisseaux héros, qui se répondent.
7. **G4 et G6** : Tok'ra, puis une première carte du lore.
8. **O1 et O2** : à tout moment, ça ne touche pas au jeu.

Dis-moi quelles pistes t'intéressent, ou si tu préfères que j'enchaîne dans cet ordre.
