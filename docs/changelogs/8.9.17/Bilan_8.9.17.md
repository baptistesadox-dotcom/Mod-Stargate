# SGR2 Lore & Balance Overhaul 8.9.17 · Prométhée : grilles, fenêtres et réacteurs

S'installe par-dessus la 8.9.16 (`Installer_8.9.17.ps1`, jeu fermé). Retour en arrière : `Restaurer_8.9.16.ps1`.
6 fichiers : modèle, textures de couleur et de lueur, matériau, apparence et `.mod_meta_data`. Essai sur une fausse copie du mod : installation, relance sans effet, retour à la 8.9.16, tout conforme. Vérificateur : 2 erreurs, toujours celles de la base tok'ra, qui ne peut pas apparaître.
Aperçu : `SGR2_Ameliorations\Promethee_grilles_reacteurs.png`. Script : `SGR2_Outils\Paquets\build_8917.js`.

## 1. Grilles d'aération et fenêtres

**Cause.** À la conversion du modèle Sketchfab (8.9.8), j'avais retiré 569 pièces jugées « intérieures ». Parmi elles se trouvaient les fonds des grilles et ce qu'il y avait derrière les fenêtres. Le jeu ne dessinant qu'un côté des faces, on voyait le ciel à travers les fentes.

**Correction.** Une doublure sombre, placée 1,5 unité derrière la coque, ferme ces fentes. Elle comprend :
- une copie simplifiée de la coque, légèrement élargie pour couvrir les fentes entre plaques voisines ;
- des bouchons sur les trous de la coque.

Deux contrôles évitent qu'elle se voie là où elle ne devrait pas :
- tout morceau de doublure sans coque devant lui est retiré (204 triangles) ;
- tout morceau qui cacherait le fond visible d'un creux est retiré aussi (environ 3 000 triangles).

**Résultat.**
- Les fentes, les fenêtres et les ouvertures de hangar des nacelles apparaissent sombres au lieu de laisser voir le ciel.
- Le modèle passe de 51 769 à 75 896 triangles.
- Les repères (armes, hangars), les matériaux, la taille et la coque visible ne changent pas.

## 2. Réacteurs

- **Lueur :** l'intérieur des deux tuyères est peint en orange dans la texture de couleur et dans le masque de lueur. L'extérieur des fûts reste métallique. Sur le matériau, la lueur passe de 1 à 2 et la teinte du joueur est retirée, pour que les tuyères restent orange quel que soit le joueur.
- **Flamme :** j'ai déclaré la flamme `exhaust_tech_large_01`, celle des vaisseaux capitaux de l'Alliance commerciale (TEC) du jeu de base. Comme ailleurs dans le jeu, elle doit dépendre de la vitesse du vaisseau.
- **Repères :** les deux repères de réacteur sont replacés à la sortie des tuyères et renommés `exhaust.0` et `exhaust.1`, selon la convention du jeu. Leur orientation reste celle d'origine, vers l'arrière.

## Ce qui n'est pas fait

- **BC-304, Apollo, Odyssey, BC-305 :** j'ai essayé la même doublure, mais leur coque très découpée la faisait passer devant certaines plaques (aplats noirs). Leurs rares fentes fines restent comme en 8.9.16.
- **Fenêtres éclairées :** le modèle d'origine prévoit des fenêtres lumineuses, mais la conversion n'a pas gardé leur emplacement dans la texture. Elles restent sombres.

## À tester

1. Le Prométhée de près : plus de ciel à travers les grilles et les fenêtres, et pas de plaque noire anormale sur la coque.
2. Le Prométhée en mouvement : flammes aux deux tuyères, intérieur des tuyères orange.
3. Si la flamme est trop grande ou mal orientée, dis-le-moi. Il existe d'autres flammes, plus petites, dans le jeu de base.
