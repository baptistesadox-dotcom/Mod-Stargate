# SGR2 Lore & Balance Overhaul 8.9.38 · Correctif des héros

S'installe par-dessus la 8.9.37 (`Installer_8.9.38.ps1`, jeu fermé). Retour en arrière : `Restaurer_8.9.37.ps1`. 16 fichiers.

## Erreur corrigée

Ton test du 17/12 a fait apparaître des erreurs de chargement : « sgr_hero_jackson not found in unit_tag_uniforms », et de même pour sgr_hero_oneill.

**Cause :** le jeu n'accepte que 30 étiquettes d'unités au total. Celles du jeu de base, de M.E.M et les 3 étiquettes asuranes du mod les occupaient déjà toutes. Les 8 étiquettes de héros des 8.9.26 et 8.9.32 ont donc été rejetées (« Dropped 8 value(s), capacity is 30 »), et la limite d'un exemplaire par héros ne fonctionnait pas.

**Correctif :** j'utilise les étiquettes de héros que M.E.M prévoit et qu'aucune unité n'utilise. La limite étant fixée joueur par joueur, une même étiquette peut servir dans plusieurs factions.

| Faction | 1er héros : `mem_hero3` | 2e héros : `mem_hero4` |
|---|---|---|
| Tau'ri | Dédale | Apollo |
| Goa'uld et Ba'al | Ra | Sokar |
| Asgard | O'Neill | Daniel Jackson |
| Wraith | Ruche de Todd | — |
| Asurans | Aurora d'Oberoth | — |

**Fichiers retouchés :**
- les étiquettes des 8 héros ;
- les limites des 6 joueurs concernés ;
- `unit_tag.uniforms`, qui revient aux 3 étiquettes asuranes.

## Autres lignes du journal (sans gravité)

- **Portraits manquants :** « Missing stock player portrait id 'Tauri0' for race 'sgr_ancients' » vient des portraits enregistrés dans tes réglages pour d'anciennes parties. Le jeu prend un portrait par défaut. Choisis un nouveau portrait dans le salon et l'avertissement disparaît.
- **Advent Exiles :** « corrupt mod meta_data : 4438120 » vient du mod Advent Exiles, téléchargé et non activé. Ce n'est pas le nôtre.

## À tester

1. Plus aucune erreur « Found errors for » au chargement.
2. Un seul Dédale et un seul Apollo à la fois, et de même pour les autres héros.
