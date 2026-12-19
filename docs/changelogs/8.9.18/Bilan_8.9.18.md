# SGR2 Lore & Balance Overhaul 8.9.18 · Prométhée, retouches des réacteurs et des faces

S'installe par-dessus la 8.9.17 (`Installer_8.9.18.ps1`, jeu fermé). Retour en arrière : `Restaurer_8.9.17.ps1`.
6 fichiers : modèle, textures de couleur et de lueur, matériau, apparence et `.mod_meta_data`. Essai sur une fausse copie du mod : installation, relance sans effet, retour à la 8.9.17, tout conforme. Vérificateur : 2 erreurs, toujours celles de la base tok'ra, qui ne peut pas apparaître.
Aperçu : `SGR2_Ameliorations\Promethee_8.9.18_apercu.png`. En haut, gros plans des tuyères ; le magenta y marque les faces que le jeu ne dessine pas. En bas, vues d'ensemble sur fond magenta. Script : `SGR2_Outils\Paquets\build_8918.js`.

## Ce que montraient tes captures

- **De l'arrière :** deux disques blancs éblouissants. Trois effets s'additionnaient :
  - la flamme des grands vaisseaux de l'Alliance commerciale (TEC), trop grande pour le Prométhée ;
  - ma lueur, réglée à 2 ;
  - le halo lumineux du jeu.
- **De côté :** la jupe extérieure d'une tuyère était transparente. Ses faces regardaient vers l'intérieur, et la correction de la 8.9.15 ne l'avait pas vu, parce qu'elle tranchait pièce par pièce.

## Corrections

- **Faces dont l'envers se voit de l'extérieur :** 10 071 faces reçoivent un double retourné, comme dans le rendu des deux côtés du modèle d'origine. Le test se fait face par face : 24 rayons partent de l'envers de chaque face, et un seul qui s'échappe vers l'espace suffit.
- **Doublure sombre :** je l'ai refaite par-dessus. Ses morceaux qui débordaient de la coque, tournés vers elle, sont retirés (1 103), et les bouchons sont orientés vers l'extérieur.
- **Flamme :** `exhaust_tech_medium_01` remplace `exhaust_tech_large_01`.
- **Lueur :**
  - le matériau revient à 1, et l'orange est plus soutenu (255, 120, 40) ;
  - la lueur n'est plus peinte sur une paroi doublée, parce qu'elle se voyait aussi sur l'extérieur du fût.
- **Repères de réacteur :** ils sont recentrés exactement sur les tuyères (±17,7 ; −11,7), d'après le centre mesuré sur leur bord arrière.
- **Bilan :** le modèle passe de 75 896 à 80 277 triangles.

## À tester

1. De l'arrière, en mouvement : une flamme plus petite, et l'intérieur des tuyères orange sans éblouir.
2. De côté et de près : les jupes des tuyères sont pleines, sans trou ni panneau transparent.
3. La flamme prend la couleur principale du joueur, comme toutes les flammes du jeu de base.
