# SGR2 Lore & Balance Overhaul 8.9.34 · Images d'interface des nouveaux modèles

S'installe par-dessus la 8.9.33 (`Installer_8.9.34.ps1`, jeu fermé). Retour en arrière : `Restaurer_8.9.33.ps1`.

125 fichiers : 108 images et 16 apparences. Contrôles : essai sur une fausse copie conforme (125 sur 125), vérificateur à 0 erreur et 0 avertissement.

## Ce qui change

Les 9 structures ori (8.9.21) et les 3 extracteurs (8.9.23) avaient encore les icônes et les images des anciens modèles Advent et marchands. Ils ont maintenant leurs propres images, rendues à partir des nouveaux modèles :
- **image de bulle :** 459 × 216, plus les versions 150 % et 200 % ;
- **image de panneau :** 265 × 85, et ses versions ;
- **icône :** 85 × 40, et ses versions.

Les petites silhouettes de la carte (icônes de vue principale) restent celles des modèles Advent : ce sont des pictogrammes génériques.

**Apparences rebranchées :**
- les 10 structures ori ;
- les extracteurs goa'uld (aussi utilisés par Ba'al), asgard et anciens, de métal et de cristal.

Scripts : `SGR2_Outils\Modeles_ori\render_icones.py`, `decouper_icones.ps1` et `SGR2_Outils\Paquets\build_8934.js`.

## À tester

1. Dans le menu de construction des structures, survoler chaque structure ori et chaque extracteur : l'image de bulle montre le nouveau modèle.
2. Sélectionner une de ces structures : le panneau montre la nouvelle image.
