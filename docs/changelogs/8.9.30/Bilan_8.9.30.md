# SGR2 Lore & Balance Overhaul 8.9.30 · Équilibrage : titans

S'installe par-dessus la 8.9.29 (`Installer_8.9.30.ps1`, jeu fermé). Retour en arrière : `Restaurer_8.9.29.ps1`.

10 fichiers. Script : `SGR2_Outils\Paquets\build_equilibrage.js`. Grille : `SGR2_Ameliorations\Grille_cible_equilibrage.md` (médianes figées sur la 8.9.19).

## Règles

- **Correction par le prix,** jusqu'au bord le plus proche de la fourchette de la faction. Les trois ressources bougent dans la même proportion, arrondies à 5, avec un facteur compris entre 0,6 et 1,6.
- **Au-delà de ces bornes,** la vie (coque, armure, boucliers, à tous les niveaux) complète la correction, entre 0,7 et 1,3. L'indice suit la racine de la vie : réduire la vie de 20 % le baisse d'environ 10 %.
- **Unité partagée par deux factions** (Goa'uld et Ba'al) : elle prend l'intersection de leurs fourchettes.
- **Sans correction :** les écarts de moins de 5 %, les porte-escadrilles jugés trop faibles (leurs appareils ne sont pas comptés), les super-armes, les stations uniques et les héros uniques.
- **Titans (décision A2) :** après correction, ils coûtent tous 25 % de plus et se construisent 30 % plus lentement. Leur indice se lit donc avant cette hausse générale.

**Atlantis : revue en 8.9.35 à ta demande.** Son prix n'est plus baissé mais augmenté de 25 %, avec vie ×2 et dégâts des drones ×1,85 en compensation.

## Titans : 9 unités corrigées

| Faction | Unité | Prix avant | Prix après | Vie | Indice avant → après | Cible |
|---|---|---|---|---|---|---|
| Anciens | Cité-vaisseau Atlantis | 16500 · 5500 · 4400 | 12375 · 4125 · 3300 | ×1,04 | 0,60 → 1,02 | 1,00 à 1,30 (+25 % de prix et +30 % de temps de construction ensuite) |
| Asgard | Colosse Ragnarok | 15000 · 4000 · 5000 | 18750 · 5000 · 6250 | — | 1,11 → 1,11 | 1,00 à 1,30 (+25 % de prix et +30 % de temps de construction ensuite) |
| Asurans | Titan Asuran « Epheus » | 15200 · 3900 · 3900 | 19000 · 4875 · 4875 | — | 0,88 → 0,88 | 0,85 à 1,15 (+25 % de prix et +30 % de temps de construction ensuite) |
| Ba'al | Vaisseau-mère de Ba'al | 13500 · 3800 · 2800 | 27000 · 7600 · 5600 | ×0,82 | 1,73 → 0,98 | 0,75 à 1,00 (+25 % de prix et +30 % de temps de construction ensuite) |
| Goa'uld | Vaisseau-mère d'Anubis | 13500 · 3800 · 2800 | 27000 · 7600 · 5600 | ×0,78 | 1,77 → 0,98 | 0,75 à 1,00 (+25 % de prix et +30 % de temps de construction ensuite) |
| Ori | Vaisseau d'Adria (Croisade Suprême) | 16500 · 3400 · 4800 | 20625 · 4250 · 6000 | — | 0,86 → 0,86 | 0,85 à 1,15 (+25 % de prix et +30 % de temps de construction ensuite) |
| Tau'ri | BC-305 « George Hammond » | 14800 · 3400 · 3100 | 18500 · 4250 · 3875 | — | 0,94 → 0,94 | 1,00 à 1,30 (+25 % de prix et +30 % de temps de construction ensuite) |
| Tau'ri | Héphaïstos | 14800 · 2850 · 2150 | 26740 · 5150 · 3885 | — | 1,85 → 1,28 | 1,00 à 1,30 (+25 % de prix et +30 % de temps de construction ensuite) |
| Wraith | Super-Ruche Wraith | 19200 · 5800 · 3800 | 24000 · 7250 · 4750 | — | 1,00 → 1,00 | 0,75 à 1,00 (+25 % de prix et +30 % de temps de construction ensuite) |

**Non corrigées :**

- BC-305 « George Hammond » (Tau'ri, indice 0,94) : porte-escadrilles : ses appareils ne sont pas comptés (seule la hausse générale des titans s'applique).

## À tester

1. Une partie complète contre l'IA : chaque faction doit avoir un moment où elle domine, et aucune ne doit écraser toutes les autres d'un bout à l'autre.
2. Les prix affichés au chantier correspondent aux tableaux ci-dessus.
3. Dis-moi quelle unité paraît encore trop forte ou trop faible : je corrige la grille ou l'unité.
