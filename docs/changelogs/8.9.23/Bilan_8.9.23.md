# SGR2 Lore & Balance Overhaul 8.9.23 · Extracteurs goa'uld, asgard et anciens

S'installe par-dessus la 8.9.22 (`Installer_8.9.23.ps1`, jeu fermé). Retour en arrière : `Restaurer_8.9.22.ps1`.

38 fichiers, dont 36 ajoutés et 2 remplacés :
- 3 modèles et 9 matières ;
- 16 textures générées ;
- 6 apparences et 2 unités ;
- le manifeste des apparences et `.mod_meta_data`.

**Contrôles**
- **Essai sur une fausse copie du mod :** conforme (38 sur 38).
- **Vérificateur :** 0 erreur et 0 avertissement.

**Aperçu :** `SGR2_Ameliorations\Extracteurs_apercu.png`.

## Ce qui change

Les extracteurs de métal et de cristal de ces factions empruntaient des modèles du jeu de base : marchands pour les Goa'uld, Ba'al et Anciens, Advent pour les Asgard. Ils ont maintenant des modèles neufs et simples, dans le style de chaque faction. Ils sont entièrement générés par script, sans aucun morceau de modèle existant (décision V7 du 16/12).

| Faction | Modèle | Triangles | Matières |
|---|---|---:|---|
| Goa'uld et Ba'al | pyramide de grès sur plateforme octogonale, pierre de couronnement d'or, bandeau de feu, quatre obélisques, pointe de forage | 136 | grès généré, or et feu des Ori |
| Asgard | soucoupe grise à dôme, anneau bleu, trois pattes qui agrippent l'astéroïde, axe de forage | 4 776 | panneaux asgard générés, lueur bleue |
| Anciens | flèche octogonale à étages, façon Atlantis, bandeaux de fenêtres bleues, quatre tourelles | 304 | panneaux anciens générés, lueur bleue |

**Textures :** les 4 jeux de textures `sgr_proc_*` (grès, panneaux asgard, panneaux anciens, lueur bleue) sont générés par `SGR2_Outils\Modeles_ori\textures_proc.cjs`. Aucune image extérieure n'est utilisée.

**Repères :** ceux de l'ancien modèle sont recopiés à l'octet près, comme pour les structures ori.

## Fichiers recopiés de SGR2

- **Goa'uld et Asgard :** les apparences de leurs extracteurs sont recopiées de SGR2 dans le mod, avec le modèle changé.
- **Anciens :** leurs extracteurs utilisaient directement les apparences marchandes du jeu de base. Ils reçoivent leurs propres apparences, copiées des marchandes avec le modèle changé, et leurs deux unités sont recopiées de SGR2 pour les désigner.

Si SGR2 met à jour ces fichiers, il faudra reporter leurs changements.

## Limites connues

- Les icônes et les images de bulle restent celles des extracteurs marchands et Advent.
- Les bulles de bouclier des extracteurs asgard gardent la forme Advent.

## À tester

1. **Construction :** construis un extracteur de métal et un de cristal avec chacune des factions (Goa'uld, Ba'al, Asgard, Anciens), et vérifie que le modèle repose bien sur l'astéroïde.
2. **Lueurs :** la bleue (Asgard, Anciens) et le feu (Goa'uld) se voient sans éblouir.
3. **Marchands :** leurs extracteurs n'ont pas changé.
