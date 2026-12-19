# Étude : refaire tous les vaisseaux tau'ri sur le dessin du BC-304

> **15/12/2026** : essayé en 8.9.10 (assemblage de pièces du BC-304 et du Prométhée), puis abandonné : le rendu ne te plaît pas.

**Réponse : oui, c'est faisable.** Les quatre prototypes ci-dessous ont été assemblés à partir du BC-304, mais rien n'est installé.

![Prototypes](Prototypes_tauri_BC304.png)

## Ce qui existe aujourd'hui

![Vaisseaux actuels](Vaisseaux_tauri_actuels.png)

Il y a **21 vaisseaux tau'ri** qui ne reposent pas encore sur le nouveau BC-304 :
- 6 capitaux ;
- le titan Héphaïstos ;
- 6 croiseurs ;
- 7 frégates, dont 4 civiles ;
- l'éclaireur.

Ce sont des créations de fans faites par Codex : de 1 000 à 22 000 triangles, avec des textures de 512 à 1 024 pixels. Elles suivent déjà la ligne du BC-304 (proue étroite, bloc arrière large, nacelles), mais en version simplifiée. Une refonte « famille BC-304 » est donc cohérente avec le dessin existant.

Déjà faits en 8.9.8 : Apollo, Dédale, Odyssée, BC-305 Hammond (BC-304) et X-303 Prométhée.

## La méthode

1. **Découpe** : le BC-304 est découpé en quatre modules : la proue étroite, le bloc arrière et les deux nacelles de hangar. Le Prométhée peut fournir une deuxième série de pièces (coque, moteurs) pour varier davantage.
2. **Assemblage** : pour chaque vaisseau, une recette choisit les modules, les étire ou les réduit (de 30 % au plus, pour ne pas déformer les textures) et les place.
3. **Allègement** selon les budgets du jeu :

   | Classe | Triangles visés | Budget du jeu |
   | --- | ---: | ---: |
   | Frégate | 10 000 | 12 500 |
   | Croiseur | 20 000 | 25 000 |
   | Capital | 50 000 | 75 000 |
   | Titan | 100 000 | 225 000 |

4. **Mise en place**, comme pour le BC-304 de la 8.9.8 :
   - mise à la longueur et au centre de l'ancien modèle ;
   - points d'armes et de hangars recopiés puis posés sur la coque ;
   - triangles remis dans le bon sens ;
   - une seule série de textures pour toute la flotte (celle du BC-304, déjà installée), donc presque aucune mémoire en plus.

Les scripts existent déjà : `SGR2_Outils\Modeles_importes\assembler_bc304.py` pour l'assemblage, et `importer.cjs` pour la compilation et les points d'ancrage.

## Recettes proposées

| Vaisseau | Rôle | Recette |
| --- | --- | --- |
| **Achille** | capital | BC-304 à la proue allongée de 30 % |
| **Concordia** | capital de soutien | proue un peu allongée, nacelles inclinées vers l'arrière |
| **Excalibur** | capital | proue et bloc allongés, petit bloc posé sur le dos en tourelle |
| **Héraclès** (BC-305X) | capital lourd | prototype : proue allongée, **4 nacelles** |
| **Poséidon** | capital | bloc allongé de 40 %, sans nacelles, proue courte (silhouette « brique ») |
| **Scorpion** | capital | proue longue et étroite, nacelles courtes |
| **Héphaïstos** | titan | bloc élargi, 4 nacelles, **double proue** |
| **Cerberus** | porte-F-302 | prototype : nacelles longues, proue courte |
| **Arès** | guerre électronique | proue entière (avec ses antennes), bloc réduit, sans nacelles |
| **Héra** | ingénierie | **deux proues côte à côte** (catamaran, comme le modèle actuel), bloc arrière |
| **Hermès** | émissaire | BC-304 réduit, petites nacelles |
| **Nyx** | furtif | prototype : aplati, nacelles réduites et rentrées |
| **Phénix** | anti-structures | proue allongée, nacelles abaissées sous la coque |
| **F-303 Railgun** | escorte | mini BC-304 sans nacelles |
| **Morphée** | assaut | bloc large, proue très courte |
| **Tempête** | missiles | proue, bloc réduit, deux petites nacelles (lance-missiles) |
| **Zéphyr** | siège | prototype : sans nacelles, raccourci |
| **Déméter / Midas** | cargos (même modèle) | nacelles en convoi derrière une petite proue |
| **Hestia** | colonisation | bloc et proue courte |
| **Athena** | constructeur | bloc avec une nacelle dessous |
| **Fenrir** | éclaireur | proue seule, raccourcie |

## Limites

- **Air de famille** : tous les vaisseaux partagent les mêmes pièces et les mêmes textures. C'est le but, mais la flotte sera moins variée qu'aujourd'hui. Les silhouettes (nacelles, proues, proportions) restent différentes. Ajouter les pièces du Prométhée apporterait davantage de variété.
- **Frégates** : à 10 000 triangles, elles perdent du détail fin, mais restent bien plus détaillées que les modèles actuels (1 500 à 5 000).
- **Textures sombres** : le BC-304 d'Ace_Fighter est très sombre. En jeu, l'éclairage et la lueur des hublots l'éclaircissent. Si c'est trop sombre, je peux éclaircir légèrement sa texture pour toute la flotte.
- **Images d'infobulle et icônes** : elles resteraient les anciennes. Elles pourraient être rendues ensuite à partir des nouveaux modèles.
- **Licence** : le BC-304 est en CC BY-NC. Les dérivés sont permis, à condition de créditer l'auteur et de ne faire aucun usage commercial.
- **Équilibrage** : rien ne change, seule l'apparence est touchée.

## Charge

Avec les scripts en place, il faut :
1. régler les recettes vaisseau par vaisseau, avec un rendu de contrôle chacun ;
2. compiler ;
3. faire un paquet (8.9.10) testé sur une copie.

Je te montrerais la planche complète des 21 vaisseaux avant toute installation.
