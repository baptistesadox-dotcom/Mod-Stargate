# SGR2 Lore & Balance Overhaul 8.1.5

Correctif local du 13 décembre 2026. Installé après fermeture du jeu. Aucun test lancé par l’assistant pour cette version.

## Deux incidents sur la version 8.1.4

| Heure de Paris | Journal | Observations |
|---|---|---|
| 21 h 40 | `sins2_log_20888.txt` | Le jeu initialise les Aschen au siège 10. Leur flotte de départ prévoit cinq à sept exemplaires de `npc_aschen_corvette`. Le journal s’interrompt à l’initialisation, au tick zéro. Le rapport mémoire de cette session n’est plus disponible. |
| 21 h 42 | `sins2_log_31752.txt` | Le joueur confirme avoir commandé l’Essaim araignée. L’ordre `build_unit` apparaît à 21 h 42 min 13,310 s. La vitesse est ×10. La durée nominale de 16 secondes correspond à une sortie vers 21 h 42 min 14,910 s. Le rapport mémoire est horodaté à 21 h 42 min 15 s et indique `std::out_of_range`. |

Le rapport du second incident et celui de 19 h 01 partagent une partie de la pile d’appels. Les indications disponibles orientent vers le traitement des marqueurs de carte. Le dernier message de l’IA ne donne pas la cause du crash. La concordance des horaires et des données rend cette piste prioritaire, sans prouver que les deux incidents ont la même origine.

## Modification

Le champ d’interface `user_interface.pip_type` passe de `corvette` à `strikecraft` dans les trois fichiers suivants. Les onze corvettes relevées dans le jeu de base et les neuf de Stargate Races 2 utilisent déjà cette valeur d’affichage.

- `entities/asurans_replicator_swarm.unit` — Essaim araignée
- `entities/asurans_replicator_corvette.unit` — Corvette-Blocs
- `entities/npc_aschen_corvette.unit` — corvette aschen

Les trois unités conservent leur classe de construction, leurs statistiques et leurs capacités. La version est mise à jour dans les métadonnées, le profil actif et la liste Stargate Lore. Aucune sauvegarde de partie n’a été modifiée.

## Fichiers

[Correctif partiel](Correctif) et [fichiers remplacés](Sauvegarde_8.1.4). Ces deux répertoires contiennent uniquement les fichiers concernés. Pour revenir en arrière, jeu fermé, recopier les trois unités et le fichier `.mod_meta_data` de la sauvegarde dans le mod actif. Remettre la version 8.1.4 pour ce mod dans les deux fichiers de profil si nécessaire. Conserver les changements de profil effectués entre-temps. Le fichier mémoire privé reste dans la sauvegarde locale.
