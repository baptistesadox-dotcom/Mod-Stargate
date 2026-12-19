# Bilan 8.9.13 : images de la série pour les recherches tau'ri

**Installée le 16/12/2026 à 10:02**, avec la 8.9.11 (nouvelle peau de la flotte) et la 8.9.12 (retour aux images d'origine), dans cet ordre. Pas encore vérifiée en jeu.

## Ce qui change

- **45 recherches tau'ri liées à Stargate** et l'équipement « Complexe SGC Cheyenne Mountain » ont une capture de la série. Elles viennent de l'encyclopédie de [Stargate-Fusion.com](https://www.stargate-fusion.com/fiches/encyclopedie.html).
- Exemples : l'entrée de Cheyenne Mountain, la salle de la Porte, la Zone 51, le Dédale, l'Odyssée, le F-302, Horizon, la bombe Mark IX, Abydos, les Tok'ra, Midway.
- **Les améliorations par niveau** (blindage, ravitaillement, boucliers, extraction…) gardent l'image du jeu de base.
- Chaque image existe en 6 formats :
  - infobulle : 459 × 216, 689 × 324 et 918 × 432 ;
  - icône de l'arbre : 85 × 40, 128 × 60 et 170 × 80.
- Liste complète et aperçu : `SGR2_Ameliorations\Images_recherches_Stargate.md` et `Apercu_images_Stargate_Fusion_1/2/3.jpg`.

## Droits

Ce sont des captures appartenant à MGM, comme le rappellent les mentions légales du site. Elles sont à garder pour ton mod local : il ne faudrait pas les publier, ni les envoyer à l'équipe SGR.

## Contenu (323 fichiers)

- 46 fiches : seuls les champs `hud_icon` et `tooltip_picture` changent (et `tooltip_icon` pour l'équipement).
- 276 images `sgr_sgf_*.png` (59 Mo).
- `.mod_meta_data` : le mod affiche [8.9.13].

## Contrôles

- **Vérificateur** (8.9.11 à 8.9.13 appliquées virtuellement) : 0 erreur, mêmes avertissements qu'avant.
- **Test sur une copie du mod :**
  - la chaîne 8.9.11, 8.9.12, 8.9.13 s'installe ;
  - une relance ne fait rien ;
  - les trois restaurations ramènent la 8.9.9 à l'identique.
- **Installation réelle :** les 133, 995 et 323 fichiers des trois paquets sont conformes, et le mod affiche 8.9.13.

## Revenir à la 8.9.12 (jeu fermé)

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\SGR2_8.9.13\Restaurer_8.9.12.ps1"
```

## Outils

Dans `SGR2_Outils\Images_recherches` :
- `choix_stargate_fusion.tsv` : la liste ;
- `recadrer.ps1` : le recadrage ;
- `telechargees\tauri` : les originaux.

Paquet : `SGR2_Outils\Paquets\build_8913.js`.
