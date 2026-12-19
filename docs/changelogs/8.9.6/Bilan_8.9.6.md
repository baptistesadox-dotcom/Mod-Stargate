# SGR2 Lore & Balance Overhaul 8.9.6 : Croisade ori

**Préparée, pas installée.** Elle s'installe par-dessus la 8.9.5, une fois que celle-ci a été vérifiée en jeu. Elle reste à part parce qu'une nouvelle faction PNJ est le genre de changement qui a déjà fait planter le chargement avec les Tok'ra.

## Ce que ça ajoute

La **Croisade ori** remplace le script Lua qui n'a jamais fonctionné. C'est une faction PNJ ennemie, que la génération aléatoire peut tirer comme les Asurans ou les Nakai.

- **Base** : une tête de pont gardée par 3 Inquisiteurs, 7 ou 8 Templiers, 10 à 12 Chevaliers et 8 à 10 Intercepteurs. La défense combine des tours de flamme ori et des stations anciennes (réparation, hangar, porte spatiale).
- **Fléau des Prieurs** (raid « kill_population ») : à partir de 25 à 30 minutes de jeu, la croisade vise une planète peuplée (au moins 50 de population) à 2 sauts au plus. Elle revient ensuite toutes les 10 à 15 minutes.
- **Croisade** (raid « destroy_infrastructure ») : à partir de 35 à 40 minutes, elle attaque une planète voisine qui a au moins 5 structures.
- **Force des raids** : elle augmente avec la cible, de 150 à 900 de ravitaillement. Un seul raid à la fois.
- **Réputation** :
  - « Feindre la conversion » (niveau 0, 4 influence) achète une trêve de 20 minutes.
  - « Dénoncer les hérétiques » (niveau 2, 10 influence) envoie 1 Inquisiteur, 2 Templiers et 3 Chevaliers sur une planète ennemie.
- **Présentation** : portrait d'un Prieur (repris de SGR2), emblème de flamme dorée, panneau de réputation et couleurs ivoire et or.

## Choix faits pour limiter le risque de plantage

- Le fichier est une copie de la faction asurane mineure, qui fonctionne en jeu. Seuls les vaisseaux, les textes, les raids et la présentation changent.
- Il n'utilise que les 4 vaisseaux ori « auxiliaires » prévus pour les PNJ. Ils sont construits comme les vaisseaux réplicateurs que les Asurans PNJ utilisent déjà.
- Aucun chasseur goa'uld, aucune unité jouable et pas la super-porte ori (elle crée une voie de phase, trop risqué).
- La race interne reste celle des Asurans PNJ (« sgr_ancients »).

## Installer (jeu fermé)

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\SGR2_8.9.6\Installer_8.9.6.ps1"
```

Le script refuse de s'installer si la 8.9.5 n'est pas exactement celle attendue, et ne modifie rien dans ce cas.

## À tester en jeu

1. Le mod doit afficher **[8.9.5]** avant l'installation, puis **[8.9.6]** après.
2. Créer une carte aléatoire avec des factions mineures. La croisade est tirée au hasard parmi les factions ennemies. Si elle n'apparaît pas, relancer la génération ou augmenter le nombre de factions mineures.
3. **Chargement** : c'est le point critique. Si le jeu plante avant la première commande, comme avec les Tok'ra, revenir en arrière (voir plus bas) et m'envoyer le journal le plus récent de `%LOCALAPPDATA%\sins2\logs`.
4. Dans la fenêtre des factions mineures, vérifier le nom « Croisade ori », la description, l'icône de flamme, le portrait et le panneau.
5. Vers 25 à 30 minutes, le premier raid doit viser une planète peuplée.
6. Essayer « Feindre la conversion » pour voir si la trêve s'applique.

## Revenir à la 8.9.5 (jeu fermé)

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\SGR2_8.9.6\Restaurer_8.9.5.ps1"
```

## Contrôles faits hors jeu

- Vérificateur lancé sur le mod tel qu'il serait après installation : **0 erreur**.
- Installation puis restauration testées sur une copie : retour identique à la 8.9.5, fichier par fichier.

## Tok'ra : où en est l'enquête

Les Tok'ra sont retirés de la génération depuis la 8.9.2. Le seul rapport de plantage Tok'ra disponible (20 h 20, au chargement) pointe vers le même endroit de sins2.exe (+0x953F1E) que le plantage en cours de partie de 20 h 17, alors que les Tok'ra étaient absents de cette partie. Les deux problèmes ont donc peut-être une cause commune.

Ce qui distingue les Tok'ra des PNJ qui fonctionnent :
- leur chasseur est un chasseur goa'uld (« goauld_interceptor_deathglider ») ;
- ils utilisent des vaisseaux jouables goa'uld (Tel'tak, Horkesh), dont le Horkesh qui dépend d'une recherche goa'uld ;
- ils ont une base « tokra_covert_base » avec hangars. L'erreur « attaque manquante » des journaux du 13/12 est déjà corrigée.

Si la Croisade ori charge sans problème, elle servira de modèle : une variante Tok'ra construite de la même façon, avec des copies de vaisseaux prévues pour les PNJ et sans chasseur goa'uld, permettrait de trancher en un ou deux essais.
