# Pilote « nouvelle peau » tau'ri : Achille et Zéphyr

16/12/2026. **Style validé le jour même, appliqué à toute la flotte dans le paquet 8.9.11** (`Downloads\SGR2_8.9.11`, pas encore installé). Les fichiers du pilote ont été remplacés par ceux de la flotte.

Planche avant / après : `Pilote_habillage_tauri.png`, dans ce dossier.

## Ce qui change

Les formes ne changent pas : mêmes triangles, mêmes repères d'armes et de moteurs (185 pour Achille, 63 pour Zéphyr, copiés à l'identique), même rayon. Seule la peau est refaite, cuite dans une nouvelle carte UV :

- **Coque gris clair légèrement bleuté**, la même pour toute la flotte. Sur Achille, c'est proche de la teinte actuelle. Zéphyr, aujourd'hui presque noir, devient nettement plus clair.
- **Deux réseaux de plaques** :
  - de grandes plaques alignées, dont environ une sur dix plus sombre (panneaux de blindage) ;
  - des panneaux secondaires plus fins et discrets.
  Les jointures sont légèrement creusées dans la carte de relief.
- **Les détails peints d'origine sont gardés** sous la nouvelle peau : aérations, trappes, marquages de Codex.
- **Rangées de hublots** sur les flancs : des segments de fenêtres alignées, environ un segment sur trois allumé.
- **Vraies lumières et zones de couleur d'équipe** du masque d'origine conservées.
- **Matière réglée comme les textures d'origine** : métal effectif 0,26, rugosité d'environ 0,6, lueur ×1,3.

## Problèmes trouvés et corrigés pendant le pilote

- **Toute la coque luisait.** Le masque d'origine contient un voile de lueur à environ 5 % sur presque toute la coque. La cuisson l'enregistrait en sRGB, ce qui le gonflait à environ 30 %. Les cuissons de valeurs (lueur, rugosité, occlusion) sont maintenant linéaires, et seules les vraies lumières (au-dessus de 20 %) sont gardées.
- **Couleur trop sombre.** Blender multiplie la couleur cuite par (1 − métal). Le métal est mis à 0 pendant cette cuisson.
- **Effet mur de briques noir.** Les joints tombaient à 0. Ils sont maintenant tracés à part, plus fins (environ 2 texels) et plus clairs.
- Le Prométhée et le BC-304 installés en 8.9.8 ont été vérifiés : leur masque n'a pas ce défaut (lueur à 0).

## Mesures

| | Achille | Zéphyr |
|---|---|---|
| Triangles | 5 069 (inchangé) | 1 692 (inchangé, 2 remis à l'endroit) |
| Couleur médiane (sRGB) | 135 / 139 / 148 | 129 / 133 / 142 |
| Surface qui luit | 5,1 % | 2,7 % |
| Zones de couleur d'équipe | 3,5 % | 1,8 % |
| Taille d'un texel | 0,44 unité | 0,15 unité |

## Poids des textures

Aujourd'hui, chaque vaisseau a 4 textures de 1024 px, soit 5,6 Mo.

Le pilote utilise 2048 px pour la couleur et le relief, soit 14 Mo par vaisseau. Sur les 21 vaisseaux, cela ferait environ 175 Mo de plus.

Pour la suite, je propose 2048 px pour les vaisseaux capitaux et les titans, et 1024 px pour les frégates et croiseurs : même poids qu'aujourd'hui pour ces derniers. Zéphyr à 1024 px garderait un texel de 0,3 unité, plus fin que celui d'Achille.

## Suite si le style convient

1. Appliquer à tous les vaisseaux tau'ri (outil `habillage.cjs`, environ 20 s par vaisseau).
2. Faire une planche de toute la flotte à valider.
3. Préparer le paquet 8.9.11 avec installateur, restauration et vérification.
4. Installation à ta demande, jeu fermé, puis test en jeu par toi.

Les réglages se changent facilement :
- teinte de la coque ;
- taille des plaques ;
- quantité de hublots ;
- part des détails d'origine gardée (`detail`, 0,75 dans le pilote).

## Outils

Dans `SGR2_Outils\Modeles_importes` :
- `habillage.cjs` : pilote, recompilation, repères, compression ;
- `habillage.py` : Blender, matière, cuissons, rendus ;
- `planche_habillage.ps1` : planche avant / après.
