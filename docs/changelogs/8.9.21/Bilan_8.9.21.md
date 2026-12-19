# SGR2 Lore & Balance Overhaul 8.9.21 · Les 9 structures ori restantes

S'installe par-dessus la 8.9.20 (`Installer_8.9.21.ps1`, jeu fermé). Retour en arrière : `Restaurer_8.9.20.ps1`.

47 fichiers : 9 modèles, 27 matières, 10 apparences et `.mod_meta_data`.

**Contrôles**
- **Essai sur une fausse copie du mod :** installation, relance sans effet, retour à la 8.9.20. Tout est conforme (47 sur 47).
- **Vérificateur :** 0 erreur et 0 avertissement.

**Aperçu :** `SGR2_Ameliorations\Structures_ori_apercu.png`. Rendus individuels : `SGR2_Outils\Modeles_ori\apercus\`.

**Scripts** (dans `SGR2_Outils\`) : `Modeles_ori\structures_ori.cjs` pour les modèles, `Modeles_ori\render_structures.py` et `Modeles_ori\planche.ps1` pour l'aperçu, `Paquets\build_8921.js` pour le paquet.

## Ce qui change

Les structures ori empruntaient jusqu'ici des modèles Advent et marchands du jeu de base. Elles ont maintenant leurs propres modèles, dans le style du laboratoire civil que tu as validé :
- un corps de marbre de Celestis ;
- des nervures et des pointes d'or ;
- un bandeau de feu de l'Origine, seule partie lumineuse.

**Méthode**
- **Géométrie :** les modèles sont entièrement générés par script, sans aucun morceau de modèle existant.
- **Compilation :** `meshbuilder`, puis correction du sens des faces (`fixWinding`).
- **Matières :** exactement celles du laboratoire.
- **Repères :** ceux de l'ancien modèle sont recopiés à l'octet près. Les vaisseaux sortent donc des chantiers au même endroit qu'avant, et les effets de capacité gardent leurs points d'ancrage.

| Structure | Nouveau modèle | Triangles | Repères repris |
|---|---|---:|---:|
| Extracteurs de cristal et de métal | reliquaire à trois griffes d'or | 8 520 | 3 |
| Chantier des frégates | couronne de lancement ouverte au-dessus du point de sortie | 12 840 | 7 |
| Chantier des capitaux | grand disque, puits de feu, anneau d'or et huit pylônes | 16 672 | 24 |
| Chantier des titans | flèche colossale, deux cornes et deux ailes qui encadrent la zone de construction | 22 656 | 5 |
| Fabrique exotique | calice, orbe d'or au-dessus d'un bassin de feu | 12 072 | 3 |
| Laboratoire militaire | lance de la Foi à quatre ailerons | 6 208 | 3 |
| Port de commerce | tour à trois plateaux et pylônes d'or | 11 424 | 3 |
| Plateforme de réparation | fontaine sous trois arches croisées | 13 056 | 3 |
| Inhibiteur de saut | obélisque et trois anneaux-sceaux | 11 808 | 3 |

**Ce qui ne change pas**
- Les modèles du jeu de base : les Advent et les marchands gardent les leurs.
- La taille : chaque modèle reste proche de celle de l'ancien, de ±15 %. Seul le chantier des titans s'avance davantage vers sa zone de construction.

## Limites connues

- **Bulles de bouclier :** elles gardent la forme des anciens modèles Advent, comme pour le laboratoire civil. Elles n'apparaissent qu'à l'impact. Celle du chantier des titans ne couvre pas ses cornes avant.
- **Images d'interface :** les icônes et les images de bulle restent celles des structures Advent. Je peux les refaire à partir des rendus des nouveaux modèles si tu le souhaites.

## À tester

1. **Construction :** construis chaque structure ori. Le modèle apparaît, sans trou ni face transparente.
2. **Chantiers :** les frégates, les capitaux et les titans sortent bien de leur chantier. Les titans se construisent devant les cornes.
3. **Lumière :** le bandeau de feu brille sans éblouir, comme sur le laboratoire civil.
4. **Extracteurs :** ils restent bien posés sur leur astéroïde.
