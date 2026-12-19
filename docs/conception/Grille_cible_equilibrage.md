# Grille cible d'équilibrage · PROPOSITION à valider

Calculée le 17/12/2026 sur la copie de travail, version 8.9.37 : le mod installé plus les paquets préparés. Les valeurs sont celles de départ, sans recherches, objets ni capacités.

**Rien n'est modifié dans le mod tant que tu n'as pas validé cette grille.** Le tableau complet, unité par unité, est dans l'onglet « Équilibrage » de la page de suivi (`SGR2_Suivi\Suivi_SGR2.html`), triable et filtrable.

## 1. Méthode

- **Coût pondéré** = crédits + 2 × métal + 3 × cristal. Le métal et le cristal sont plus rares que les crédits, d'où leur poids.
- **PV** = coque + armure + boucliers. **Dégâts/s** = somme des armes (dégâts ÷ délai entre deux tirs), défense rapprochée comprise, bombardement planétaire à part.
- **Indice de combat** = racine(PV × dégâts/s) ÷ coût pondéré, rapporté à la médiane des unités de combat de la même catégorie. 1 = la médiane ; 1,30 = 30 % de puissance en plus pour le même prix. Les médianes sont figées sur la 8.9.19 (`SGR2_Ameliorations\Equilibrage_reference.json`) : la cible ne bouge pas quand on corrige des prix.
  - Pourquoi ce produit : dans un combat, ce qui compte est la vie multipliée par les dégâts. Un vaisseau deux fois plus solide et deux fois moins dangereux vaut à peu près pareil.
  - Ce que l'indice ne voit pas : les capacités, la portée, la pénétration face à l'armure, les escadrilles embarquées (signalées à part), les bonus de recherche. Il sert à repérer les écarts, pas à les trancher seul.
- **Unités comparées :** vaisseaux de combat et structures armées. Les éclaireurs, colonisateurs et structures économiques sont listés à part (§ 7).

## 2. Moments forts (à valider)

Repris du plan du 16/12. Chaque catégorie est rattachée à une phase de la partie : corvettes et frégates au début, croiseurs et structures au milieu, capitaux et titans à la fin.

| Faction | Début | Milieu | Fin |
|---|---|---|---|
| Tau'ri | faible | normale | forte |
| Goa'uld | forte | normale | faible |
| Ba'al | forte | forte | faible |
| Asgard | faible | forte | forte |
| Anciens | faible | normale | forte |
| Wraith | forte | forte | faible |
| Ori | normale | forte | normale |
| Asurans | normale | forte | normale |

**Fourchettes de l'indice :**

| Phase | Fourchette | Sens |
|---|---|---|
| forte | 1,00 à 1,30 | la faction domine cette phase |
| normale | 0,85 à 1,15 | dans la moyenne |
| faible | 0,75 à 1,00 | la faction paie sa force ailleurs |

Une faction forte au début est faible à la fin, et inversement : l'équité se fait sur la partie entière.

**Titans :** depuis la 8.9.30, tous les titans coûtent 25 % de plus (décision du 16/12). Leurs fourchettes sont abaissées d'autant : 0,80 à 1,04 en phase forte, 0,68 à 0,92 en phase normale, 0,60 à 0,80 en phase faible.

## 3. Repères par catégorie (unités de combat)

| Catégorie | Unités | Coût pondéré médian | Ravit. médian | PV par coût (quart bas · médiane · quart haut) | Dégâts/s pour 100 de coût (idem) |
|---|---:|---:|---:|---|---|
| Corvette | 8 | 770 | 7 | 2,27 · 2,43 · 2,53 | 2,86 · 3,23 · 3,61 |
| Frégate | 17 | 1 400 | 14 | 2,35 · 2,74 · 3,16 | 1,86 · 2,52 · 3,46 |
| Croiseur | 54 | 3 065 | 28 | 1,99 · 2,44 · 2,78 | 1,93 · 2,27 · 2,98 |
| Capital | 43 | 12 400 | 100 | 1,12 · 1,19 · 1,49 | 1,50 · 1,73 · 1,84 |
| Titan | 9 | 48 695 | 250 | 0,41 · 0,79 · 0,86 | 0,75 · 0,85 · 1,81 |
| Structure | 34 | 2 810 | 0 | 2,55 · 2,98 · 3,85 | 2,09 · 4,06 · 6,61 |

## 4. Où en est chaque faction aujourd'hui

Indice médian de la faction par catégorie (nombre d'unités entre parenthèses). En gras : hors de la fourchette proposée.

| Faction | Corvette | Frégate | Croiseur | Capital | Titan | Structure |
|---|---:|---:|---:|---:|---:|---:|
| Tau'ri | — | 0,91 (4) | 1,07 (6) | 1,28 (11) | 0,89 (2) | 0,99 (10) |
| Goa'uld | 1,00 (2) | **0,65 (1)** | 1,08 (6) | 0,98 (4) | 0,78 (1) | 1,13 (2) |
| Ba'al | 1,00 (2) | **0,65 (1)** | 1,08 (4) | 0,98 (4) | 0,79 (1) | 1,13 (2) |
| Asgard | — | 0,98 (3) | 1,02 (7) | 1,02 (7) | 0,89 (1) | 1,28 (3) |
| Anciens | **0,37 (1)** | 0,82 (2) | 1,08 (8) | 1,02 (7) | 0,92 (1) | 0,98 (5) |
| Wraith | 1,25 (1) | 1,14 (2) | 1,02 (9) | 0,89 (1) | 0,80 (1) | 1,21 (2) |
| Ori | — | 1,09 (2) | 1,04 (4) | **0,82 (4)** | 0,69 (1) | 1,00 (4) |
| Asurans | 1,13 (2) | 0,87 (2) | 1,02 (11) | 0,87 (5) | 0,70 (1) | **0,86 (6)** |

## 5. Ressources de départ

Décision du 16/12 : **4 500 crédits, 950 de métal et 850 de cristal pour toutes les factions jouables.**

| Faction | Aujourd'hui | Après le paquet 1 |
|---|---|---|
| Tau'ri | 4 500 · 950 · 850 | 4 500 · 950 · 850 |
| Goa'uld | 4 500 · 950 · 850 | 4 500 · 950 · 850 |
| Ba'al | 4 500 · 950 · 850 | 4 500 · 950 · 850 |
| Asgard | 4 500 · 950 · 850 | 4 500 · 950 · 850 |
| Anciens | 4 500 · 950 · 850 | 4 500 · 950 · 850 |
| Wraith | 4 500 · 950 · 850 | 4 500 · 950 · 850 |
| Ori | 4 500 · 950 · 850 | 4 500 · 950 · 850 |
| Asurans | 4 500 · 950 · 850 | 4 500 · 950 · 850 |

## 6. Unités hors fourchette et corrections proposées

**Règle :** on corrige d'abord le prix, qui garde le caractère de l'unité. Le nouveau prix ramène l'indice au bord le plus proche de sa fourchette, donc le plus petit changement possible. Les trois ressources bougent dans la même proportion.

**Exceptions :**
- au-delà de ×0,6 ou ×1,6, il vaut mieux revoir la vie ou les dégâts : c'est noté « à revoir » ;
- un porte-escadrilles jugé trop faible n'est pas corrigé, car ses appareils ne sont pas comptés.

### Corvette : 1 hors fourchette sur 8

| Faction | Unité | Coût pondéré | PV | Dégâts/s | Indice | Cible | Correction proposée |
|---|---|---:|---:|---:|---:|---|---|
| Anciens | Puddle Jumper furtif | 900 | 435 | 18,00 | 0,37 | 0,75 à 1,00 | à revoir : prix ×0,49 serait excessif |

### Frégate : 4 hors fourchette sur 17

| Faction | Unité | Coût pondéré | PV | Dégâts/s | Indice | Cible | Correction proposée |
|---|---|---:|---:|---:|---:|---|---|
| Anciens | Destroyer Dirou | 2 900 | 6 830 | 42,10 | 0,64 | 0,75 à 1,00 | prix ×0,85 (1 685 · 171 · 149) |
| Ba'al | Frégate Atum | 1 400 | 3 835 | 18,00 | 0,65 | 1,00 à 1,30 | prix ×0,65 (488 · 65 · 98) |
| Goa'uld | Frégate Atum | 1 400 | 3 835 | 18,00 | 0,65 | 1,00 à 1,30 | prix ×0,65 (488 · 65 · 98) |
| Ori | Corvette Sanctificatrice Ori | 995 | 2 790 | 40,60 | 1,17 | 0,85 à 1,15 | prix ×1,02 (499 · 112 · 97) |

### Croiseur : 7 hors fourchette sur 54

| Faction | Unité | Coût pondéré | PV | Dégâts/s | Indice | Cible | Correction proposée |
|---|---|---:|---:|---:|---:|---|---|
| Asurans | Beliskner Infecté (Réplicateurs) | 7 480 | 20 800 | 129,70 | 0,98 | 1,00 à 1,30 | prix ×0,98 (3 038 · 1 029 · 745) |
| Asurans | Aurora Asuran (Série Industrielle) | 11 750 | 20 412 | 311,90 | 0,96 | 1,00 à 1,30 | non corrigé (escadrilles) |
| Asurans | Escorteur Tantillus Asuran | 3 400 | 16 519 | 29,80 | 0,92 | 1,00 à 1,30 | prix ×0,92 (1 771 · 299 · 253) |
| Ori | Croiseur Lourd Champion Ori | 6 410 | 12 750 | 153,20 | 0,97 | 1,00 à 1,30 | non corrigé (escadrilles) |
| Ori | Croiseur Porte-Chasseurs Croisé Ori | 3 750 | 7 950 | 67,20 | 0,87 | 1,00 à 1,30 | non corrigé (escadrilles) |
| Wraith | Croiseur Organique E2PZ | 4 320 | 9 200 | 96,00 | 0,97 | 1,00 à 1,30 | non corrigé (escadrilles) |
| Wraith | Croiseur d'Infiltration Harbinger | 2 110 | 3 700 | 57,00 | 0,97 | 1,00 à 1,30 | prix ×0,97 (989 · 223 · 204) |

### Capital : 10 hors fourchette sur 43

| Faction | Unité | Coût pondéré | PV | Dégâts/s | Indice | Cible | Correction proposée |
|---|---|---:|---:|---:|---:|---|---|
| Asgard | Vaisseau-mère Odin | 6 075 | 8 180 | 92,70 | 0,98 | 1,00 à 1,30 | prix ×0,98 (1 960 · 711 · 858) |
| Asurans | Cuirassé de Siège Asuran « Antaeus » | 10 600 | 12 400 | 111,50 | 0,76 | 0,85 à 1,15 | non corrigé (escadrilles) |
| Ori | Vaisseau-Mère Ori | 19 800 | 21 700 | 240,20 | 0,79 | 0,85 à 1,15 | non corrigé (escadrilles) |
| Ori | Arche des Prêcheurs | 23 100 | 23 800 | 212,50 | 0,67 | 0,85 à 1,15 | non corrigé (escadrilles) |
| Tau'ri | BC-304 Apollo | 6 820 | 17 300 | 223,80 | 1,98 | 1,00 à 1,30 | prix ×1,52 (5 940 · 1 036 · 792) |
| Tau'ri | Poséidon | 7 280 | 16 600 | 116,00 | 1,31 | 1,00 à 1,30 | prix ×1,01 (4 132 · 726 · 584) |
| Tau'ri | X-303 Prométhée | 6 040 | 8 200 | 92,00 | 0,99 | 1,00 à 1,30 | non corrigé (escadrilles) |
| Tau'ri | BC-304 Dédale | 9 630 | 10 700 | 128,20 | 0,84 | 1,00 à 1,30 | non corrigé (escadrilles) |
| Tau'ri | Croiseur de combat BC-304 | 9 630 | 10 700 | 128,20 | 0,84 | 1,00 à 1,30 | non corrigé (escadrilles) |
| Tau'ri | BC-304 Odyssée | 18 350 | 17 100 | 243,50 | 0,76 | 1,00 à 1,30 | non corrigé (escadrilles) |

### Titan : 1 hors fourchette sur 9

Rappel de la décision du 16/12 : tous les titans deviennent plus chers et plus tardifs. Les corrections ci-dessous sont relatives entre titans ; la hausse générale et le déblocage plus tardif seront fixés au paquet 4.

| Faction | Unité | Coût pondéré | PV | Dégâts/s | Indice | Cible | Correction proposée |
|---|---|---:|---:|---:|---:|---|---|
| Tau'ri | BC-305 « George Hammond » | 38 625 | 33 100 | 305,10 | 0,75 | 0,80 à 1,04 | non corrigé (escadrilles) |

### Structure : 15 hors fourchette sur 34

| Faction | Unité | Coût pondéré | PV | Dégâts/s | Indice | Cible | Correction proposée |
|---|---|---:|---:|---:|---:|---|---|
| Anciens | Baie de défense à hangars | 1 850 | 5 000 | 67,50 | 0,82 | 0,85 à 1,15 | non corrigé (escadrilles) |
| Anciens | Relais Orbital Super-arme de Dakara | 15 300 | 28 200 | 30,70 | 0,16 | 0,85 à 1,15 | à revoir : prix ×0,19 serait excessif |
| Asgard | Sentinelle planétaire | 4 500 | 29 480 | 440,30 | 2,09 | 1,00 à 1,30 | à revoir : prix ×1,61 serait excessif |
| Asurans | Forge Orbitale Réplicateur | 4 090 | 33 500 | 129,70 | 1,33 | 1,00 à 1,30 | prix ×1,02 (1 688 · 696 · 368) |
| Asurans | Citadelle Orbitale Gaïa (Base Stellaire) | 8 800 | 29 200 | 183,80 | 0,69 | 1,00 à 1,30 | non corrigé (escadrilles) |
| Asurans | Bastion Hangar d'Araignées | 1 850 | 5 000 | 32,00 | 0,56 | 1,00 à 1,30 | non corrigé (escadrilles) |
| Asurans | Hangar Lourd à Nanites Asuran | 3 480 | 12 800 | 32,00 | 0,48 | 1,00 à 1,30 | non corrigé (escadrilles) |
| Goa'uld | Base stellaire Sommet | 7 065 | 13 713 | 800,00 | 1,22 | 0,85 à 1,15 | prix ×1,06 (3 395 · 992 · 705) |
| Ori | Citadelle de la Croisade Ori (Base Stellaire) | 8 800 | 31 500 | 316,00 | 0,94 | 1,00 à 1,30 | non corrigé (escadrilles) |
| Ori | Bastion Hangar de Chasseurs Ori | 1 850 | 5 000 | 25,60 | 0,50 | 1,00 à 1,30 | non corrigé (escadrilles) |
| Tau'ri | Champ de Mines Orbital au Naquadah | 675 | 2 050 | 44,60 | 1,17 | 0,85 à 1,15 | prix ×1,02 (326 · 97 · 56) |
| Tau'ri | Plateforme Hangar F-302 SGC | 1 850 | 5 000 | 24,00 | 0,49 | 0,85 à 1,15 | non corrigé (escadrilles) |
| Tau'ri | Station Pont de Mi-Chemin (Midway) | 8 240 | 11 400 | 157,90 | 0,43 | 0,85 à 1,15 | à revoir : prix ×0,51 serait excessif |
| Tau'ri | Station Orbitale SGC Hadès | 11 200 | 24 700 | 104,20 | 0,37 | 0,85 à 1,15 | non corrigé (escadrilles) |
| Tau'ri | Super-Canon Orbital Horizon | 14 100 | 24 200 | 24,00 | 0,14 | 0,85 à 1,15 | à revoir : prix ×0,16 serait excessif |

## 7. Unités sans combat (pour mémoire)

| Faction | Unité | Rôle | Crédits · métal · cristal | Ravit. |
|---|---|---|---|---:|
| Tau'ri | Éclaireur SGC Fenrir | Exploration | 280 · 65 · 40 | 5 |
| Tau'ri | Vaisseau Colonial SGC Hestia | Colonisation | 450 · 110 · 70 | 7 |
| Tau'ri | Vaisseau Logistique & Raffinerie Déméter | Colonisation | 620 · 160 · 95 | 10 |
| Goa'uld | Éclaireur Goa'uld | Exploration | 150 · 0 · 0 | 2 |
| Goa'uld | Vaisseau de conquête | Colonisation | 900 · 150 · 50 | 18 |
| Ba'al | Éclaireur Goa'uld | Exploration | 150 · 0 · 0 | 2 |
| Ba'al | Vaisseau de conquête | Colonisation | 900 · 150 · 50 | 18 |
| Asgard | Sonde galactique | Exploration | 60 · 0 · 20 | 2 |
| Asgard | Vaisseau-semeur | Colonisation | 700 · 125 · 75 | 8 |
| Anciens | Vaisseau Genesis | Colonisation | 600 · 150 · 150 | 6 |
| Anciens | Sonde des Anciens | Exploration | 80 · 0 · 0 | 1 |
| Wraith | Éclaireur Wraith | Exploration | 100 · 0 · 0 | 1 |
| Wraith | Frégate Profanateur Wraith | Siège | 625 · 75 · 100 | 7 |
| Wraith | Vaisseau-Ruche Wraith | Colonisation | 5 500 · 1 450 · 900 | 95 |
| Ori | Éclaireur de la Croisade | Exploration | 320 · 65 · 80 | 5 |
| Ori | Missionnaire de l’Origine | Colonisation | 850 · 140 · 220 | 12 |
| Ori | Vaisseau de Prêcheur | Colonisation | 850 · 140 · 220 | 12 |
| Asurans | Sonde de Reconnaissance Asuran | Exploration | 80 · 0 · 0 | 1 |
| Asurans | Frégate d'Ensemencement Asuran | Colonisation | 600 · 150 · 150 | 6 |

## 8. Suite proposée

Cinq paquets, un test en partie entre chacun :

1. ressources de départ, corvettes et frégates ;
2. croiseurs ;
3. capitaux ;
4. titans, plus chers et plus tardifs (décision du 16/12) ;
5. structures.

Le tableau et cette grille sont recalculés après chaque paquet : `node SGR2_Outils\Suivi\equilibrage_calcul.js`, puis `node SGR2_Outils\Suivi\equilibrage_grille.js`.
