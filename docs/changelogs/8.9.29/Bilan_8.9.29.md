# SGR2 Lore & Balance Overhaul 8.9.29 · Équilibrage : vaisseaux capitaux

S'installe par-dessus la 8.9.28 (`Installer_8.9.29.ps1`, jeu fermé). Retour en arrière : `Restaurer_8.9.28.ps1`.

23 fichiers. Script : `SGR2_Outils\Paquets\build_equilibrage.js`. Grille : `SGR2_Ameliorations\Grille_cible_equilibrage.md` (médianes figées sur la 8.9.19).

## Règles

- **Correction par le prix,** jusqu'au bord le plus proche de la fourchette de la faction. Les trois ressources bougent dans la même proportion, arrondies à 5, avec un facteur compris entre 0,6 et 1,6.
- **Au-delà de ces bornes,** la vie (coque, armure, boucliers, à tous les niveaux) complète la correction, entre 0,7 et 1,3. L'indice suit la racine de la vie : réduire la vie de 20 % le baisse d'environ 10 %.
- **Unité partagée par deux factions** (Goa'uld et Ba'al) : elle prend l'intersection de leurs fourchettes.
- **Sans correction :** les écarts de moins de 5 %, les porte-escadrilles jugés trop faibles (leurs appareils ne sont pas comptés), les super-armes, les stations uniques et les héros uniques.

## Vaisseaux capitaux : 22 unités corrigées

| Faction | Unité | Prix avant | Prix après | Vie | Indice avant → après | Cible |
|---|---|---|---|---|---|---|
| Anciens | Corvette Episcor | 5400 · 1825 · 1300 | 4500 · 1520 · 1085 | — | 0,85 → 1,02 | 1,00 à 1,30 |
| Anciens | Porte-vaisseaux Aeolus | 10075 · 3575 · 2025 | 7210 · 2560 · 1450 | — | 0,73 → 1,02 | 1,00 à 1,30 |
| Anciens | Revenant Imperium | 10075 · 3350 · 2250 | 6620 · 2200 · 1480 | — | 0,67 → 1,02 | 1,00 à 1,30 |
| Anciens | Cuirassé Ultionis | 11200 · 3925 · 2700 | 7795 · 2730 · 1880 | — | 0,71 → 1,02 | 1,00 à 1,30 |
| Anciens | Juggernaut Invictus | 13450 · 4475 · 3350 | 9625 · 3205 · 2400 | — | 0,73 → 1,02 | 1,00 à 1,30 |
| Anciens | Cuirassé Classe Orion (Hippaforalkus) | 8800 · 1500 · 1150 | 10040 · 1710 · 1310 | — | 1,46 → 1,28 | 1,00 à 1,30 |
| Asgard | Vaisseau-mère Beliskner | 3750 · 1100 · 1075 | 3455 · 1015 · 990 | — | 0,94 → 1,02 | 1,00 à 1,30 |
| Asgard | Cuirassé O'Neill | 8250 · 1650 · 1650 | 7685 · 1535 · 1535 | — | 0,95 → 1,02 | 1,00 à 1,30 |
| Asgard | Dreadnought Tyr | 5400 · 1300 · 1400 | 4975 · 1200 · 1290 | — | 0,94 → 1,02 | 1,00 à 1,30 |
| Asgard | O'Neill Classe « Thor » Mk II | 9400 · 2150 · 2000 | 6360 · 1455 · 1355 | — | 0,69 → 1,02 | 1,00 à 1,30 |
| Asurans | Vaisseau-Mère d'Assimilation | 5400 · 1825 · 1300 | 5090 · 1720 · 1225 | — | 0,82 → 0,87 | 0,85 à 1,15 |
| Asurans | Cuirassé de Commandement Asuran | 13450 · 4475 · 3350 | 9895 · 3290 · 2465 | — | 0,64 → 0,87 | 0,85 à 1,15 |
| Asurans | Cuirassé-Blocs Réplicateur | 5800 · 2100 · 1350 | 6980 · 2525 · 1625 | — | 1,36 → 1,13 | 0,85 à 1,15 |
| Goa'uld et Ba'al | Vaisseau-mère de Ra | 2500 · 850 · 600 | 3265 · 1110 · 785 | — | 1,28 → 0,98 | 0,75 à 1,00 |
| Goa'uld et Ba'al | Vaisseau-mère d'Osiris | 2500 · 850 · 600 | 3750 · 1275 · 900 | — | 1,47 → 0,98 | 0,75 à 1,00 |
| Goa'uld et Ba'al | Vaisseau-mère de Sokar | 2500 · 850 · 600 | 4000 · 1360 · 960 | ×1,00 | 1,57 → 0,98 | 0,75 à 1,00 |
| Goa'uld et Ba'al | Vaisseau-mère d'Apophis | 9375 · 2500 · 1875 | 11195 · 2985 · 2240 | — | 1,17 → 0,98 | 0,75 à 1,00 |
| Tau'ri | Concordia | 3600 · 650 · 540 | 3880 · 700 · 580 | — | 1,38 → 1,28 | 1,00 à 1,30 |
| Tau'ri | Scorpion | 3850 · 640 · 620 | 4720 · 785 · 760 | — | 1,57 → 1,28 | 1,00 à 1,30 |
| Tau'ri | Achille | 4400 · 820 · 540 | 6740 · 1255 · 825 | — | 1,96 → 1,28 | 1,00 à 1,30 |
| Tau'ri | Excalibur | 4250 · 780 · 560 | 5245 · 965 · 690 | — | 1,58 → 1,28 | 1,00 à 1,30 |
| Tau'ri | BC-305X Héraclès | 7600 · 1350 · 980 | 10330 · 1835 · 1330 | — | 1,74 → 1,28 | 1,00 à 1,30 |

**Non corrigées :**

- X-303 Prométhée (Tau'ri, indice 0,99) : porte-escadrilles : ses appareils ne sont pas comptés.
- BC-304 Dédale (Tau'ri, indice 0,84) : héros unique : garde son avantage.
- BC-304 Apollo (Tau'ri, indice 1,98) : héros unique : garde son avantage.
- Poséidon (Tau'ri, indice 1,31) : écart de 1 % seulement.
- BC-304 Odyssée (Tau'ri, indice 0,76) : porte-escadrilles : ses appareils ne sont pas comptés.
- Croiseur de combat BC-304 (Tau'ri, indice 0,84) : porte-escadrilles : ses appareils ne sont pas comptés.
- Vaisseau-mère Odin (Asgard, indice 0,98) : écart de 2 % seulement.
- Vaisseau-Mère Ori (Ori, indice 0,79) : porte-escadrilles : ses appareils ne sont pas comptés.
- Arche des Prêcheurs (Ori, indice 0,67) : porte-escadrilles : ses appareils ne sont pas comptés.
- Cuirassé de Siège Asuran « Antaeus » (Asurans, indice 0,76) : porte-escadrilles : ses appareils ne sont pas comptés.

## À tester

1. Une partie complète contre l'IA : chaque faction doit avoir un moment où elle domine, et aucune ne doit écraser toutes les autres d'un bout à l'autre.
2. Les prix affichés au chantier correspondent aux tableaux ci-dessus.
3. Dis-moi quelle unité paraît encore trop forte ou trop faible : je corrige la grille ou l'unité.
