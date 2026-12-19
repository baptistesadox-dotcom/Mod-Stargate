# SGR2 Lore & Balance Overhaul 8.9.31 · Équilibrage : structures

S'installe par-dessus la 8.9.30 (`Installer_8.9.31.ps1`, jeu fermé). Retour en arrière : `Restaurer_8.9.30.ps1`.

8 fichiers. Script : `SGR2_Outils\Paquets\build_equilibrage.js`. Grille : `SGR2_Ameliorations\Grille_cible_equilibrage.md` (médianes figées sur la 8.9.19).

## Règles

- **Correction par le prix,** jusqu'au bord le plus proche de la fourchette de la faction. Les trois ressources bougent dans la même proportion, arrondies à 5, avec un facteur compris entre 0,6 et 1,6.
- **Au-delà de ces bornes,** la vie (coque, armure, boucliers, à tous les niveaux) complète la correction, entre 0,7 et 1,3. L'indice suit la racine de la vie : réduire la vie de 20 % le baisse d'environ 10 %.
- **Unité partagée par deux factions** (Goa'uld et Ba'al) : elle prend l'intersection de leurs fourchettes.
- **Sans correction :** les écarts de moins de 5 %, les porte-escadrilles jugés trop faibles (leurs appareils ne sont pas comptés), les super-armes, les stations uniques et les héros uniques.

## Structures : 7 unités corrigées

| Faction | Unité | Prix avant | Prix après | Vie | Indice avant → après | Cible |
|---|---|---|---|---|---|---|
| Anciens | Base stellaire Avalon | 4000 · 1200 · 800 | 5980 · 1795 · 1195 | — | 1,69 → 1,13 | 0,85 à 1,15 |
| Asgard | Défense ionique *(copié de SGR2)* | 750 · 125 · 125 | 670 · 110 · 110 | — | 0,91 → 1,02 | 1,00 à 1,30 |
| Asgard | Station Valhalla | 5000 · 1300 · 1200 | 7070 · 1840 · 1695 | — | 1,81 → 1,28 | 1,00 à 1,30 |
| Asurans | Batterie Défensive Lourde Asuran | 1150 · 340 · 300 | 1015 · 300 · 265 | — | 0,90 → 1,02 | 1,00 à 1,30 |
| Goa'uld et Ba'al | Défense à plasma Goa'uld *(copié de SGR2)* | 750 · 150 · 125 | 450 · 90 · 75 | ×1,01 | 0,61 → 1,02 | 1,00 à 1,15 |
| Goa'uld et Ba'al | Base stellaire Sommet | 2000 · 585 · 415 | 3200 · 935 · 665 | ×0,70 | 2,34 → 1,22 | 1,00 à 1,15 |
| Wraith | Base stellaire Suzerain Wraith | 2400 · 600 · 450 | 3640 · 910 · 680 | — | 1,94 → 1,28 | 1,00 à 1,30 |

**Non corrigées :**

- Plateforme Hangar F-302 SGC (Tau'ri, indice 0,49) : porte-escadrilles : ses appareils ne sont pas comptés.
- Station Orbitale SGC Hadès (Tau'ri, indice 0,37) : porte-escadrilles : ses appareils ne sont pas comptés.
- Champ de Mines Orbital au Naquadah (Tau'ri, indice 1,17) : écart de 2 % seulement.
- Station Pont de Mi-Chemin (Midway) (Tau'ri, indice 0,43) : super-arme ou station unique : sa valeur tient à sa capacité.
- Super-Canon Orbital Horizon (Tau'ri, indice 0,14) : super-arme ou station unique : sa valeur tient à sa capacité.
- Sentinelle planétaire (Asgard, indice 2,09) : super-arme ou station unique : sa valeur tient à sa capacité.
- Baie de défense à hangars (Anciens, indice 0,82) : porte-escadrilles : ses appareils ne sont pas comptés.
- Relais Orbital Super-arme de Dakara (Anciens, indice 0,16) : super-arme ou station unique : sa valeur tient à sa capacité.
- Bastion Hangar de Chasseurs Ori (Ori, indice 0,50) : porte-escadrilles : ses appareils ne sont pas comptés.
- Citadelle de la Croisade Ori (Base Stellaire) (Ori, indice 0,94) : porte-escadrilles : ses appareils ne sont pas comptés.
- Bastion Hangar d'Araignées (Asurans, indice 0,56) : porte-escadrilles : ses appareils ne sont pas comptés.
- Citadelle Orbitale Gaïa (Base Stellaire) (Asurans, indice 0,69) : porte-escadrilles : ses appareils ne sont pas comptés.
- Hangar Lourd à Nanites Asuran (Asurans, indice 0,48) : porte-escadrilles : ses appareils ne sont pas comptés.
- Forge Orbitale Réplicateur (Asurans, indice 1,33) : écart de 2 % seulement.

## À tester

1. Une partie complète contre l'IA : chaque faction doit avoir un moment où elle domine, et aucune ne doit écraser toutes les autres d'un bout à l'autre.
2. Les prix affichés au chantier correspondent aux tableaux ci-dessus.
3. Dis-moi quelle unité paraît encore trop forte ou trop faible : je corrige la grille ou l'unité.
