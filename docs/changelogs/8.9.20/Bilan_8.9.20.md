# SGR2 Lore & Balance Overhaul 8.9.20 · Équilibrage, paquet 1 sur 5 (proposition)

S'installe par-dessus la 8.9.19 (`Installer_8.9.20.ps1`, jeu fermé). Retour en arrière : `Restaurer_8.9.19.ps1`.

21 fichiers : 6 joueurs, 14 unités et `.mod_meta_data`.

**Contrôles**
- **Essai sur une fausse copie du mod :** installation, relance sans effet, retour à la 8.9.19. Tout est conforme (21 sur 21 à chaque étape).
- **Vérificateur :** 0 erreur et 0 avertissement.

**À lire avec :** `SGR2_Ameliorations\Grille_cible_equilibrage.md`. Ce paquet applique cette grille aux corvettes et aux frégates. **Il suppose que tu valides la grille.** Si tu la changes, je reconstruis le paquet.

**Script :** `SGR2_Outils\Paquets\build_8920.js` ; le détail des calculs est dans `journal_construction.txt`.

## 1. Ressources de départ : 4 500 crédits, 950 métal, 850 cristal partout

C'est ta décision du 16/12.

| Faction | Avant | Après |
|---|---|---|
| Goa'uld, Ba'al, Anciens, Ori, Asurans | 1 000 · 400 · 250 | 4 500 · 950 · 850 |
| Wraith | 4 500 · 1 050 · 750 | 4 500 · 950 · 850 |
| Tau'ri, Asgard | 4 500 · 950 · 850 | inchangé |

## 2. Prix des corvettes et des frégates

**Règle :** seul le prix change, jamais la vie ni les armes. Les trois ressources bougent dans la même proportion, arrondies à 5. Le nouveau prix ramène l'indice de combat juste à l'intérieur de la fourchette de la faction, au bord le plus proche : c'est le plus petit changement qui suffit.

| Faction | Unité | Prix avant | Prix après | Indice avant → après | Cible |
|---|---|---|---|---|---|
| Tau'ri | Corvette d'assaut Morphée | 380 · 95 · 45 | 480 · 120 · 55 | 1,24 → 0,99 | 0,75 à 1,00 |
| Tau'ri | Frégate Missiles Tempête | 760 · 190 · 110 | 845 · 210 · 120 | 1,09 → 0,98 | 0,75 à 1,00 |
| Tau'ri | Frégate de siège Zéphyr | 820 · 215 · 120 | 765 · 200 · 110 | 0,72 → 0,77 | 0,75 à 1,00 |
| Goa'uld et Ba'al | Al'kesh | 525 · 70 · 35 | 445 · 60 · 30 | 0,86 → 1,01 | 1,00 à 1,30 |
| Asgard | Frégate Valkyrie | 350 · 50 · 10 | 470 · 65 · 15 | 1,31 → 0,97 | 0,75 à 1,00 |
| Asgard | Gardien Hermod | 800 · 100 · 110 | 1 145 · 145 · 155 | 1,40 → 0,98 | 0,75 à 1,00 |
| Asgard | Frégate Gungnir | 400 · 75 · 60 | 500 · 95 · 75 | 1,23 → 0,98 | 0,75 à 1,00 |
| Wraith | Corvette Chasseur | 180 · 25 · 10 | 245 · 35 · 15 | 1,73 → 1,25 | 1,00 à 1,30 |
| Wraith | Frégate Maraudeur | 300 · 60 · 0 | 340 · 70 · 0 | 1,44 → 1,26 | 1,00 à 1,30 |
| Wraith | Frégate d'attaque rapide Scourge | 680 · 175 · 110 | 525 · 135 · 85 | 0,79 → 1,02 | 1,00 à 1,30 |
| Asurans | Frégate légère | 1 100 · 150 · 50 | 1 000 · 135 · 45 | 0,79 → 0,87 | 0,85 à 1,15 |
| Asurans | Destroyer | 1 975 · 200 · 175 | 1 405 · 145 · 125 | 0,62 → 0,86 | 0,85 à 1,15 |
| Asurans | Essaim araignée | 320 · 110 · 45 | 395 · 135 · 55 | 1,40 → 1,14 | 0,85 à 1,15 |
| Asurans | Corvette-blocs réplicateur | 460 · 160 · 75 | 640 · 220 · 105 | 1,57 → 1,13 | 0,85 à 1,15 |

## 3. Non touchées, à ta décision

| Unité | Indice | Pourquoi je n'ai pas touché |
|---|---:|---|
| Frégate Atum (Goa'uld et Ba'al) | 0,65 | 4 capacités (cristaux de contrôle, infiltration, purification, crainte des dieux) que l'indice ne voit pas. C'est une frégate de soutien, pas de ligne. |
| Destroyer Dirou (Anciens) | 0,64 | 2 capacités (brouillage des armes, charge IEM). |
| Puddle Jumper furtif (Anciens) | 0,37 | 435 PV pour 900 de coût : il vit de son camouflage. Diviser son prix par deux ne réglerait rien ; il faudrait décider de son rôle. |
| Corvette Sanctificatrice ori | 1,17 | dépasse la fourchette de 2 % seulement. |

## 4. Note de méthode

Les médianes qui servent de référence à l'indice sont figées sur la 8.9.19, dans `SGR2_Ameliorations\Equilibrage_reference.json`. Sans cela, chaque correction de prix déplaçait la médiane et donc la cible : une unité non touchée, le Corsaire Atropos des Anciens, sortait de sa fourchette.

## À tester

1. **Début de partie :** chaque faction démarre avec 4 500 crédits, 950 de métal et 850 de cristal. L'IA goa'uld, ori, asurane et ancienne devrait sortir plus vite ses premiers vaisseaux.
2. **Premiers combats de frégates :**
   - les Wraith et les Goa'uld prennent l'avantage, puisque c'est leur phase forte ;
   - les Asgard et les Tau'ri ne doivent plus dominer le début.
3. **Prix affichés :** ceux du chantier correspondent au tableau ci-dessus.
4. **Suite :** dis-moi si une faction paraît écrasée ou intouchable dans les 20 premières minutes. Le paquet 2, les croiseurs, attend ton retour.
