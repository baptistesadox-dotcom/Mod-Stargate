# 8.9.10 : flotte tau'ri refaite sur le BC-304, avec des pièces du Prométhée

> **Abandonnée le 15/12/2026** : le rendu du mélange BC-304 / Prométhée ne te plaît pas. Ce paquet n'est pas installé et ne doit pas l'être.

**Préparée et testée sur une copie, pas installée.** Elle s'installe par-dessus la 8.9.9, jeu fermé.

![Planche](Planche_flotte_tauri.png)

*Rendu Blender. Chaque vaisseau est cadré seul, donc les tailles ne sont pas comparables entre les cases.*

## Ce qui change

**22 modèles refaits**, c'est-à-dire les 21 vaisseaux tau'ri qui n'étaient pas encore à base de BC-304. Déméter et Midas ont chacun leur fichier. Chacun est un assemblage de pièces de deux modèles :
- **BC-304** (Ace_Fighter) : proue, bloc arrière, nacelles de hangar ;
- **Prométhée** (smokda24) : aiguille avant, poupe, nacelles-réacteurs.

| Vaisseaux | Assemblage | Triangles |
| --- | --- | ---: |
| Achille, Excalibur, Héraclès | BC-304 allongé ; Achille avec une passerelle du Prométhée sur le dos, Excalibur avec une tourelle dorsale, Héraclès avec 4 nacelles | 50 000 |
| Concordia, Poséidon | BC-304 avec les nacelles-réacteurs du Prométhée sur les flancs ; Poséidon en « brique » allongée | 50 000 |
| Scorpion | longue aiguille du Prométhée sur un bloc BC-304 | 50 000 |
| Héphaïstos (titan) | bloc élargi, double proue, 4 nacelles, citadelle du Prométhée | 100 000 |
| Cerberus, Nyx | BC-304 : porte-F-302 aux longues nacelles ; furtif aplati | 20 000 |
| Arès, Phénix | aiguille ou proue, bloc réduit, nacelles-réacteurs (sous la coque pour Phénix) | 20 000 |
| Héra | catamaran : deux aiguilles du Prométhée et un bloc | 20 000 |
| Hermès | Prométhée réduit avec de petites nacelles BC-304 | 20 000 |
| F-303, Morphée, Tempête, Zéphyr | petits assemblages des deux modèles | 10 000 |
| Fenrir (éclaireur) | Prométhée seul, raccourci | 6 000 |
| Déméter, Midas, Hestia, Athena | poupe du Prométhée ou bloc BC-304, nacelles en conteneurs | 10 000 |

**Mise en place**, pour chaque vaisseau :
- il prend la longueur et le centre de son ancien modèle ;
- ses points d'armes, de capacités et de tourelles sont recopiés puis posés sur la nouvelle coque. Le détail par vaisseau est dans `Detail_par_vaisseau.txt` ;
- ses triangles sont remis dans le bon sens.

**Couleurs** : le BC-304 était presque noir (luminance médiane 41 sur 255). Il passe à 110, avec plus de contraste. Le Prométhée est accordé au même gris légèrement bleuté. Cela vaut aussi pour l'Apollo, le Dédale, l'Odyssée, le Hammond et le Prométhée de la 8.9.8, qui utilisent les mêmes textures.

**Crédits** : `CREDITS.txt` précise que ces vaisseaux sont des assemblages des deux modèles, sous leurs licences (CC BY-NC et CC BY).

## Limites

- **Air de famille** : les capitaux restent très proches du BC-304. Les croiseurs et les frégates se distinguent mieux grâce aux pièces du Prométhée.
- **Images d'infobulle et icônes** : elles restent les anciennes.
- **Anciennes textures** : celles des 21 vaisseaux (112 Mio) ne servent plus. Elles restent dans le mod pour permettre le retour en arrière.
- **Placement des armes** : les points sont posés sur la coque la plus proche. Sur Héphaïstos, le plus grand, ils ont bougé jusqu'à 62 unités.

## Contrôles faits hors jeu

- Vérificateur : **0 erreur**, mêmes avertissements qu'en 8.9.9.
- Chaque modèle :
  - a été compilé et relu ;
  - a tous ses triangles dans le bon sens ;
  - a tous ses points d'origine ;
  - respecte le budget de sa classe.
- Copie du mod :
  - installation conforme au manifeste (63 fichiers) ;
  - relance sans effet ;
  - retour à la 8.9.9 identique à l'origine.

## Installer / revenir à la 8.9.9 (jeu fermé)

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\SGR2_8.9.10\Installer_8.9.10.ps1"
```

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\SGR2_8.9.10\Restaurer_8.9.9.ps1"
```

## Outils

Tout est dans `SGR2_Outils\Modeles_importes` :
- `couleurs.cjs` : teinte commune ;
- `flotte_tauri.cjs` : les 22 recettes et la compilation ;
- `flotte_tauri.py` : l'assemblage dans Blender ;
- `planche_flotte.ps1` : la planche.

Pour retoucher un vaisseau, il suffit de modifier sa recette puis de lancer `node flotte_tauri.cjs <nom>`.

Le paquet se construit avec `SGR2_Outils\Paquets\build_8910.js`.
