# SGR2 Lore & Balance Overhaul 8.9.37 · Plus de puissance plutôt qu'une baisse de prix

S'installe par-dessus la 8.9.36 (`Installer_8.9.37.ps1`, jeu fermé). Retour en arrière : `Restaurer_8.9.36.ps1`.

126 fichiers : 34 unités, 90 copies d'armes, le manifeste des armes, `.mod_meta_data`. Script : `SGR2_Outils\Paquets\build_8937.js`.

## Ta demande

Faire comme pour Atlantis (8.9.35) avec toutes les unités dont l'équilibrage avait baissé le prix : on garde le prix d'origine et on leur donne plus de puissance pour compenser.

## Règle

- **Prix :** celui d'origine, d'avant l'équilibrage.
- **Puissance :** si l'équilibrage avait multiplié le prix par k, la vie (coque, armure, boucliers, à tous les niveaux) et les dégâts sont multipliés par 1/k. L'indice de combat reste donc celui que visait la grille.
- **Armes :** chaque unité reçoit sa propre copie de ses armes (nom `<arme>__<unité>`). Les armes d'origine sont partagées avec d'autres unités, qui ne changent pas. Le bombardement planétaire n'est pas touché.

| Paquet d'origine | Unité | Prix rétabli (au lieu de) | Vie et dégâts |
|---|---|---|---|
| 8.9.20 | Destroyer Asuran | 1975 · 200 · 175 (au lieu de 1405 · 145 · 125) | ×1,40 |
| 8.9.20 | Frégate Légère Asuran | 1100 · 150 · 50 (au lieu de 1000 · 135 · 45) | ×1,10 |
| 8.9.20 | Al'kesh | 525 · 70 · 35 (au lieu de 445 · 60 · 30) | ×1,18 |
| 8.9.20 | Frégate de Siège Zéphyr | 820 · 215 · 120 (au lieu de 765 · 200 · 110) | ×1,08 |
| 8.9.20 | Frégate d'Attaque Rapide Scourge | 680 · 175 · 110 (au lieu de 525 · 135 · 85) | ×1,30 |
| 8.9.28 | Croiseur Tantillus | 1925 · 325 · 275 (au lieu de 1460 · 245 · 210) | ×1,32 |
| 8.9.28 | Restaurateur Eir | 850 · 120 · 150 (au lieu de 715 · 100 · 125) | ×1,19 |
| 8.9.28 | Croiseur Émissaire Forseti | 1350 · 250 · 280 (au lieu de 1180 · 220 · 245) | ×1,14 |
| 8.9.28 | Croiseur de Fortification Freyr | 1780 · 360 · 380 (au lieu de 1675 · 340 · 360) | ×1,06 |
| 8.9.28 | Dévoreur Jotunn | 900 · 175 · 150 (au lieu de 770 · 150 · 130) | ×1,16 |
| 8.9.28 | Illusionniste Loki | 800 · 80 · 110 (au lieu de 665 · 65 · 90) | ×1,21 |
| 8.9.28 | Croiseur Lourd Adamas Asuran | 8075 · 1350 · 900 (au lieu de 6965 · 1165 · 775) | ×1,16 |
| 8.9.28 | Escorteur Tantillus Asuran | 1925 · 325 · 275 (au lieu de 1155 · 195 · 165) | ×1,67 |
| 8.9.28 | Satellite Porte Spatiale Asuran | 1050 · 240 · 320 (au lieu de 935 · 215 · 285) | ×1,12 |
| 8.9.28 | Croiseur Jan'tak | 900 · 175 · 150 (au lieu de 730 · 140 · 120) | ×1,24 |
| 8.9.28 | Vaisseau Horde Wraith | 2500 · 400 · 500 (au lieu de 2180 · 350 · 435) | ×1,15 |
| 8.9.28 | Cuirassé Flèche Wraith | 3000 · 750 · 500 (au lieu de 2440 · 610 · 405) | ×1,23 |
| 8.9.28 | Croiseur de soutien Maréchal Wraith | 1000 · 200 · 200 (au lieu de 865 · 175 · 175) | ×1,15 |
| 8.9.28 | Croiseur Brise-Esprit Wraith | 900 · 125 · 225 (au lieu de 695 · 95 · 175) | ×1,29 |
| 8.9.28 | Croiseur Lourd d'Assaut Warmonger | 1480 · 360 · 220 (au lieu de 1275 · 310 · 190) | ×1,16 |
| 8.9.29 | Juggernaut Invictus | 13450 · 4475 · 3350 (au lieu de 9625 · 3205 · 2400) | ×1,40 |
| 8.9.29 | Porte-vaisseaux Aeolus | 10075 · 3575 · 2025 (au lieu de 7210 · 2560 · 1450) | ×1,40 |
| 8.9.29 | Corvette Episcor | 5400 · 1825 · 1300 (au lieu de 4500 · 1520 · 1085) | ×1,20 |
| 8.9.29 | Cuirassé Ultionis | 11200 · 3925 · 2700 (au lieu de 7795 · 2730 · 1880) | ×1,44 |
| 8.9.29 | Revenant Imperium | 10075 · 3350 · 2250 (au lieu de 6620 · 2200 · 1480) | ×1,52 |
| 8.9.29 | Vaisseau-mère Beliskner | 3750 · 1100 · 1075 (au lieu de 3455 · 1015 · 990) | ×1,09 |
| 8.9.29 | O'Neill Classe « Thor » Mk II | 9400 · 2150 · 2000 (au lieu de 6360 · 1455 · 1355) | ×1,48 |
| 8.9.29 | Cuirassé O'Neill | 8250 · 1650 · 1650 (au lieu de 7685 · 1535 · 1535) | ×1,07 |
| 8.9.29 | Dreadnought Tyr | 5400 · 1300 · 1400 (au lieu de 4975 · 1200 · 1290) | ×1,08 |
| 8.9.29 | Cuirassé de Commandement Asuran | 13450 · 4475 · 3350 (au lieu de 9895 · 3290 · 2465) | ×1,36 |
| 8.9.29 | Vaisseau-Mère d'Assimilation | 5400 · 1825 · 1300 (au lieu de 5090 · 1720 · 1225) | ×1,06 |
| 8.9.31 | Défense ionique | 750 · 125 · 125 (au lieu de 670 · 110 · 110) | ×1,13 |
| 8.9.31 | Batterie Défensive Lourde Asuran | 1150 · 340 · 300 (au lieu de 1015 · 300 · 265) | ×1,13 |
| 8.9.31 | Défense à plasma Goa'uld | 750 · 150 · 125 (au lieu de 450 · 90 · 75) | ×1,67 |

Le croiseur Tantillus asuran gardait déjà un bonus de vie de 30 % (8.9.28). Il s'ajoute.

## À tester

1. Les prix affichés au chantier sont revenus à ceux d'avant l'équilibrage.
2. Ces unités tiennent et frappent nettement mieux qu'avant, sans que les autres unités qui partageaient leurs armes ne changent.
