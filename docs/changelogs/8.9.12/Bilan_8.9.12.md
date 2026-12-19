# Bilan 8.9.12 : retour aux images d'origine des recherches tau'ri

16/12/2026. **Paquet prêt, pas installé.** Il s'installe **après la 8.9.11** (nouvelle peau de la flotte), elle aussi pas encore installée.

## Ce qui change

Les cartes générées en 8.9.5 sont retirées. Tout redevient comme avant :

- **142 fiches** (104 recherches et 38 équipements tau'ri) reprennent exactement leur version 8.9.4. La 8.9.5 n'avait changé que leurs trois champs d'image, ce que le script de construction a vérifié fiche par fiche.
- **852 images** `sgr_card_*` (115 Mo) sont supprimées du mod. Elles sont gardées dans `Originaux_8.9.11` pour la restauration.
- `.mod_meta_data` : le mod affiche [8.9.12].

Les recherches retrouvent les images du jeu de base (marchands, Vasari) ou de Stargate Races 2. Les vraies photos des recherches liées à Stargate viendront dans un paquet suivant, après ton accord sur la liste (`SGR2_Ameliorations\Images_recherches_Stargate.md`).

## Contrôles

- **Vérificateur** (8.9.11 puis 8.9.12 appliquées virtuellement) :
  - 0 erreur ;
  - mêmes avertissements qu'en 8.9.11 ;
  - plus aucune référence aux images retirées ;
  - 9 images d'origine redeviennent utilisées.
- **Test sur une copie du mod** :
  - la 8.9.11 s'installe (133 opérations), puis la 8.9.12 (995 opérations) ;
  - une relance ne fait rien ;
  - il ne reste aucune image `sgr_card_*` ;
  - le nom affiché passe à [8.9.12] ;
  - la restauration ramène la 8.9.11, puis la 8.9.9, à l'identique (empreintes de tous les fichiers).

## Installer (jeu fermé, 8.9.11 d'abord)

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\SGR2_8.9.11\Installer_8.9.11.ps1"
```

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\SGR2_8.9.12\Installer_8.9.12.ps1"
```

## Revenir à la 8.9.11 (jeu fermé)

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\SGR2_8.9.12\Restaurer_8.9.11.ps1"
```

Outil : `SGR2_Outils\Paquets\build_8912.js`.
