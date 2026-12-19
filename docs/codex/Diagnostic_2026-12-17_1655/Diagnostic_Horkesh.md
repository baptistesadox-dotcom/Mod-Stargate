# Plantages du 17 décembre 2026 — Hor'kesh

Partie Tau'ri, Sins II 2.20.0 (333), Overhaul 8.9.39, SGR2 0.471a, M.E.M 0.225a. Horaires de Paris, soit une heure de plus que les journaux du jeu.

## Constat

| Session | Dernière ligne | Dernier tick lisible | Départ |
|---|---|---:|---|
| 2216 | 16 h 51 min 01 s | 304563 | Nouvelle partie |
| 16780 | 16 h 53 min 18 s | 304303 | Sauvegarde de 16 h 50, tick 300000 |
| 30096 | 16 h 55 min 29 s | 304303 | Même fichier, même tick |

Les trois journaux sont tronqués. Leur dernière ligne précède le plantage et ne permet pas de désigner l'IA wraith ou sa dernière décision comme cause. Les deux reprises progressent d'environ 43 secondes de simulation. Les commandes du joueur diffèrent entre les sessions.

Le seul rapport mémoire conservé pour ces trois sessions est celui de 16 h 55 min 33 s. Son fil 30708 correspond à la simulation du dernier journal. Violation d'accès en lecture `0xC0000005` à l'adresse `0x1F0`, dans `sins2.exe+0x953F1E`. La pile contient les fragments `iser_horkesh`, `Created weapon` et `goauld_capital_carrier_plasma_pd`. Même signature et mêmes fragments dans le rapport du 16 décembre de 17 h 47, archivé dans `SGR2_8.9.15/Diagnostic`. Les rapports locaux des processus 3252, 32552 et 16444 montrent aussi le suffixe de l'arme à l'indice 5.

**Hypothèse principale** — Le jeu plante pendant ou juste après la création d'un Hor'kesh goa'uld. Les traces ne désignent pas avec certitude le champ en cause. L'arme de défense apparaît aussi sur d'autres unités.

## Reprise

Les trois sauvegardes copiées ici se décompressent à la taille prévue. La plus récente est identique à `most_recent.sins2_save` au moment du relevé. Elle contient deux occurrences de `ship/goauld_cruiser_horkesh/` dans les données de l'IA. Ce compteur ne donne pas le nombre de vaisseaux construits.

| Fichier | Heure | Tick | Occurrences |
|---|---|---:|---:|
| auto_roll_1_v2_20_0.sins2_save | 16 h 50 | 300000 | 2 |
| auto_roll_0_v2_20_0.sins2_save | 16 h 40 | 240000 | 0 |
| auto_roll_2_v2_20_0.sins2_save | 16 h 30 | 180000 | 0 |

Conserver celle de 16 h 50 pour valider la correction. Celle de 16 h 40 permet une tentative de reprise antérieure, avec un risque de retrouver le même problème si l'IA commande à nouveau ce croiseur.

## Piste isolée pour Claude

Les six repères distincts ajoutés en 8.9.15 sont présents dans le modèle actuel. Sur 2 509 montages de tourelles recensés dans les définitions du jeu et des trois mods, seuls 21 renseignent aussi `non_turret_muzzle_positions`. Ils se répartissent entre le Hor'kesh (6), le Berserker (8) et l'Assassin mercenaire (7). La frégate `dlc3_herald_missile_frigate` fournit un exemple de tourelle sur un repère `weapon.1` sans ce champ.

Le fichier `Proposition_Horkesh/goauld_cruiser_horkesh.unit` retire uniquement les six champs en question. Comparaison JSON effectuée avec la version installée. Les identifiants, les armes, leurs positions et les statistiques sont conservés. Aucun changement appliqué au mod, aux unités PNJ ou aux sauvegardes. Aucun lancement du jeu.

SHA-256 du fichier source 8.9.39 avant modification de la copie

`adbb0fdf93998e24318f202e7513e58c0b150758d2cabe4cbc9c23c036bf053b`

Si le fichier installé a changé, reporter uniquement les six suppressions dans la nouvelle version. Après intégration, vérifier sur la sauvegarde de 16 h 50 que la simulation dépasse le tick 305000 et que la construction du Hor'kesh aboutit. En cas de récidive, conserver le nouveau rapport avant toute relance et isoler le montage des tourelles avec des variantes fixes propres au Hor'kesh, sans modifier les armes partagées. Le dossier contient des journaux, des sauvegardes et un rapport mémoire privés. Seuls cette note et le fichier de proposition sont utiles pour communiquer la piste.
