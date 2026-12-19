# SGR2 Lore & Balance Overhaul 8.9.28 · Équilibrage : croiseurs, croiseurs de soutien

S'installe par-dessus la 8.9.27 (`Installer_8.9.28.ps1`, jeu fermé). Retour en arrière : `Restaurer_8.9.27.ps1`.

25 fichiers. Script : `SGR2_Outils\Paquets\build_equilibrage.js`. Grille : `SGR2_Ameliorations\Grille_cible_equilibrage.md` (médianes figées sur la 8.9.19).

## Règles

- **Correction par le prix,** jusqu'au bord le plus proche de la fourchette de la faction. Les trois ressources bougent dans la même proportion, arrondies à 5, avec un facteur compris entre 0,6 et 1,6.
- **Au-delà de ces bornes,** la vie (coque, armure, boucliers, à tous les niveaux) complète la correction, entre 0,7 et 1,3. L'indice suit la racine de la vie : réduire la vie de 20 % le baisse d'environ 10 %.
- **Unité partagée par deux factions** (Goa'uld et Ba'al) : elle prend l'intersection de leurs fourchettes.
- **Sans correction :** les écarts de moins de 5 %, les porte-escadrilles jugés trop faibles (leurs appareils ne sont pas comptés), les super-armes, les stations uniques et les héros uniques.

## Croiseurs : 24 unités corrigées

| Faction | Unité | Prix avant | Prix après | Vie | Indice avant → après | Cible |
|---|---|---|---|---|---|---|
| Anciens | Croiseur Tantillus | 1925 · 325 · 275 | 1460 · 245 · 210 | — | 0,66 → 0,87 | 0,85 à 1,15 |
| Anciens | Croiseur de bataille Excalibur | 4475 · 675 · 550 | 4750 · 715 · 585 | — | 1,20 → 1,13 | 0,85 à 1,15 |
| Anciens | Escorteur de Citadelle | 1250 · 260 · 220 | 1790 · 375 · 315 | — | 1,62 → 1,13 | 0,85 à 1,15 |
| Asgard | Dévoreur Jotunn | 900 · 175 · 150 | 770 · 150 · 130 | — | 0,87 → 1,02 | 1,00 à 1,30 |
| Asgard | Restaurateur Eir | 850 · 120 · 150 | 715 · 100 · 125 | — | 0,86 → 1,02 | 1,00 à 1,30 |
| Asgard | Illusionniste Loki | 800 · 80 · 110 | 665 · 65 · 90 | — | 0,85 → 1,02 | 1,00 à 1,30 |
| Asgard | Croiseur Émissaire Forseti | 1350 · 250 · 280 | 1180 · 220 · 245 | — | 0,89 → 1,02 | 1,00 à 1,30 |
| Asgard | Croiseur de Fortification Freyr | 1780 · 360 · 380 | 1675 · 340 · 360 | — | 0,96 → 1,02 | 1,00 à 1,30 |
| Asurans | Escorteur Tantillus Asuran | 1925 · 325 · 275 | 1155 · 195 · 165 | ×1,30 | 0,49 → 0,93 | 1,00 à 1,30 |
| Asurans | Satellite Porte Spatiale Asuran | 1050 · 240 · 320 | 935 · 215 · 285 | — | 0,91 → 1,02 | 1,00 à 1,30 |
| Asurans | Croiseur Lourd Asuran « Atropos » | 1580 · 390 · 360 | 1690 · 415 · 385 | — | 1,37 → 1,28 | 1,00 à 1,30 |
| Asurans | Croiseur Lourd Adamas Asuran | 8075 · 1350 · 900 | 6965 · 1165 · 775 | — | 0,88 → 1,02 | 1,00 à 1,30 |
| Goa'uld | Ha'tak Lourd d'Anubis | 2150 · 450 · 420 | 2570 · 540 · 500 | — | 1,35 → 1,13 | 0,85 à 1,15 |
| Goa'uld et Ba'al | Croiseur Lun'tak | 800 · 225 · 100 | 975 · 275 · 120 | — | 1,38 → 1,13 | 1,00 à 1,15 |
| Goa'uld et Ba'al | Vaisseau-mère Ha'tak | 1400 · 295 · 250 | 1870 · 395 · 335 | — | 1,51 → 1,13 | 1,00 à 1,15 |
| Goa'uld et Ba'al | Croiseur Jan'tak | 900 · 175 · 150 | 730 · 140 · 120 | — | 0,83 → 1,02 | 1,00 à 1,15 |
| Tau'ri | Croiseur Anti-Structures Phénix | 1320 · 310 · 210 | 1530 · 360 · 245 | — | 1,31 → 1,13 | 0,85 à 1,15 |
| Tau'ri | Croiseur Guerre Électronique Arès | 1250 · 270 · 240 | 1450 · 315 · 280 | — | 1,31 → 1,13 | 0,85 à 1,15 |
| Tau'ri | Croiseur Furtif Nyx | 1120 · 230 · 230 | 1250 · 255 · 255 | — | 1,26 → 1,13 | 0,85 à 1,15 |
| Wraith | Croiseur de soutien Maréchal Wraith | 1000 · 200 · 200 | 865 · 175 · 175 | — | 0,88 → 1,02 | 1,00 à 1,30 |
| Wraith | Croiseur Brise-Esprit Wraith | 900 · 125 · 225 | 695 · 95 · 175 | — | 0,79 → 1,02 | 1,00 à 1,30 |
| Wraith | Vaisseau Horde Wraith | 2500 · 400 · 500 | 2180 · 350 · 435 | — | 0,89 → 1,02 | 1,00 à 1,30 |
| Wraith | Cuirassé Flèche Wraith | 3000 · 750 · 500 | 2440 · 610 · 405 | — | 0,83 → 1,02 | 1,00 à 1,30 |
| Wraith | Croiseur Lourd d'Assaut Warmonger | 1480 · 360 · 220 | 1275 · 310 · 190 | — | 0,88 → 1,02 | 1,00 à 1,30 |

**Non corrigées :**

- Croiseur Organique E2PZ (Wraith, indice 0,97) : porte-escadrilles : ses appareils ne sont pas comptés.
- Croiseur d'Infiltration Harbinger (Wraith, indice 0,97) : écart de 3 % seulement.
- Croiseur Porte-Chasseurs Croisé Ori (Ori, indice 0,87) : porte-escadrilles : ses appareils ne sont pas comptés.
- Croiseur Lourd Champion Ori (Ori, indice 0,97) : porte-escadrilles : ses appareils ne sont pas comptés.
- Aurora Asuran (Série Industrielle) (Asurans, indice 0,96) : porte-escadrilles : ses appareils ne sont pas comptés.
- Beliskner Infecté (Réplicateurs) (Asurans, indice 0,98) : écart de 2 % seulement.

## À tester

1. Une partie complète contre l'IA : chaque faction doit avoir un moment où elle domine, et aucune ne doit écraser toutes les autres d'un bout à l'autre.
2. Les prix affichés au chantier correspondent aux tableaux ci-dessus.
3. Dis-moi quelle unité paraît encore trop forte ou trop faible : je corrige la grille ou l'unité.
