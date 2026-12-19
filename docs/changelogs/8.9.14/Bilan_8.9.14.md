# Bilan 8.9.14 : images de la série pour les autres factions

**Installée le 16/12/2026 à 10:13**, par-dessus la 8.9.13. Pas encore vérifiée en jeu.

Planche complète : `SGR2_Ameliorations\Recherches_autres_factions_images_serie.png`.

## Ce qui change

Même principe que pour les Tau'ri : **105 recherches liées à Stargate** reçoivent une capture de la série, tirée de l'encyclopédie de Stargate-Fusion.com.

| Faction | Recherches | Exemples |
|---|---|---|
| Ori | 24 | vaisseau-mère, chasseurs, Prêcheurs, Doci, Adria, Celestis, peste, superporte |
| Asurans | 15 | Oberoth, Asuras, blocs réplicateurs, code d'attaque, E2PZ, neutronium |
| Goa'uld (et Ba'al) | 16 | Apophis, Anubis, Osiris, Ha'tak, Tel'tak occulté, Al'kesh, boucliers, naquadah |
| Asgard | 16 | Thor, Loki, Freyr, clonage, chambre de stase, Othala, Vanirs |
| Anciens | 21 | Ascension, Oma Desala, Jumper, Atlantis, Attero, Dakara, Portes, DHD, fauteuil de contrôle |
| Wraith | 13 | Ruche, Dart, croiseur, reines, Todd, hybrides de Michael |

Les autres recherches gardent leur image actuelle :
- **Améliorations génériques ou par niveau** (colonisation, extraction, coque, blindage, boucliers I à V…) : image du jeu de base.
- **Déblocages de vaisseaux et de bâtiments** : rendus 3D de Stargate Races 2.

**Bonus sans téléchargement :** 18 recherches (surtout les vaisseaux et stations des Anciens) avaient une icône mais pas d'image d'infobulle. Elles reçoivent maintenant le rendu de faction déjà présent dans Stargate Races 2. Les recherches ajoutées par Codex qui n'avaient aucune icône (Dakara, Osiris, planètes protégées, culling wraith…) ont désormais une image.

## Droits

Comme pour la 8.9.13 : des captures appartenant à MGM, à garder pour ton mod local.

## Contenu (754 fichiers)

- **123 fiches de recherche :**
  - 57 fiches du mod modifiées ;
  - 66 fiches de Stargate Races 2 copiées dans le mod avec la nouvelle image. Elles remplacent celles de SGR2 tant que le paquet est installé ; si SGR2 met ces recherches à jour, il faudra refaire la copie.
- **630 images** `sgr_sgf_*.png` (138 Mo).
- `.mod_meta_data` : le mod affiche [8.9.14].

Le détail par faction et la liste des infobulles complétées sont dans `Detail_par_faction.txt`.

## Contrôles

- **Vérificateur :** 0 erreur. Rapport identique à celui de la 8.9.13, sans nouvel avertissement ni nouvelle remarque.
- **Test sur une copie du mod :** l'installation fait 754 opérations, la relance aucune, et la restauration ramène la 8.9.13 à l'identique.
- **Installation réelle :** les 754 fichiers sont conformes, et le mod affiche 8.9.14.

## Revenir à la 8.9.13 (jeu fermé)

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\SGR2_8.9.14\Restaurer_8.9.13.ps1"
```

## Outils

Dans `SGR2_Outils\Images_recherches` :
- `choix_factions.tsv` : la liste ;
- `factions\*.tsv` : tous les arbres de recherche, avec l'origine de chaque image ;
- `recadrer.ps1` : le recadrage ;
- `planche_recherches.ps1` : la planche.

Paquet : `SGR2_Outils\Paquets\build_8914.js`.
