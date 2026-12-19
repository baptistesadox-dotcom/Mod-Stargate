# SGR2 Lore & Balance Overhaul 8.9.33 · Recherches passives (Tau'ri, Ori, Asurans)

S'installe par-dessus la 8.9.32 (`Installer_8.9.33.ps1`, jeu fermé). Retour en arrière : `Restaurer_8.9.32.ps1`.

18 fichiers : 11 recherches, la liste de recherches du joueur, le manifeste des recherches, les textes français et anglais, `.mod_meta_data`.

Source : les idées de Codex (`SGR2_Codex\C_Recherches\idees_*.tsv`), tirées de l'encyclopédie Stargate Fusion. Script : `SGR2_Outils\Paquets\build_recherches.js` et `SGR2_Outils\Recherches\` (générateur et tables d'effets).

## Méthode

- **Idées retenues :** onze idées de type « capacité » de Codex qui sont en fait des **bonus passifs**. Elles deviennent des recherches à modificateurs, appliquées à une catégorie d'unités (par exemple « les vaisseaux capitaux » pour un passif prévu sur le seul Prométhée). Ces cas sont marqués « adapté ». La Veille des éclaireurs, une aura, reste impossible.
- **Prix, temps et images :** chaque recherche reprend ceux de son modèle existant, au même palier. Aucune image n'a été téléchargée.
- **Effets :** ils sont fixés à la main dans une table, avec les valeurs de Codex. Quand le moteur ne sait pas viser une unité précise (par exemple « les porte-chasseurs »), l'effet est élargi à la catégorie la plus proche (« les croiseurs »). Ces cas sont marqués « adapté ».
- **Place :** chaque recherche prend la première case libre de son champ et de son palier.
- **Prérequis :** ceux de Codex. Un prérequis écarté est remplacé par les siens, et il n'y a aucun cycle.

## Tau'ri : 4 recherches ajoutées

| Recherche | Champ, palier | Effet | Prérequis |
|---|---|---|---|
| Verrouillage de poursuite F-302 | military armament, 1 | Passif des F-302 intercepteurs, +8 % d'accélération linéaire. | `f302_wings` |
| Isolement des ponts du Prométhée | military engineering, 1 | Restauration du blindage des vaisseaux capitaux (dont le Prométhée) augmentée de 12 %. *(adapté)* | `hull_1` |
| Cycle de reprise des écrans | military energy, 3 | Recharge de la restauration rapide des boucliers des vaisseaux capitaux (dont les BC-304) réduite de 12 %. *(adapté)* | `shields_2` |
| Pont d'envol de renfort | military armament, 4 | Capacité des croiseurs porte-escadrilles (dont le porte-chasseurs) augmentée d'une escadrille. *(adapté)* | `f302_wings_2` |

### Tau'ri : idées écartées (1)

- Veille des éclaireurs (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.

## Ori : 3 recherches ajoutées

| Recherche | Champ, palier | Effet | Prérequis |
|---|---|---|---|
| Virage de Chulak | military armament, 1 | Passif des chasseurs oris, +8 % d'accélération linéaire. | `fighters_ori` |
| Garde du missionnaire | military engineering, 1 | Réparation du blindage des croiseurs (dont les Inquisiteurs) augmentée de 10 %. *(adapté)* | `unlock_inquisitor` |
| Ponts de lancement latéraux | military engineering, 2 | Temps de remplacement des appareils des vaisseaux capitaux (dont le Vaisseau-Mère) réduit de 10 %. *(adapté)* | `unlock_mothership` |

### Ori : idées écartées (0)


## Asurans : 4 recherches ajoutées

| Recherche | Champ, palier | Effet | Prérequis |
|---|---|---|---|
| Ailerons de la sonde de poursuite | military mobilization, 0 | Vitesse de rotation des corvettes (dont la sonde de reconnaissance) augmentée de 8 %. *(adapté)* | `find_npc` |
| Greffe de propulsion en blocs | military engineering, 1 | Accélération des corvettes (dont les corvettes en blocs) augmentée de 8 %. *(adapté)* | `maintenance_blocks` |
| Guidage de proximité des mini-drones | military armament, 1 | Portée des drones augmentée de 6 % (tous les drones, pas seulement ceux des Tantillus). *(adapté)* | `drone_1` |
| Route clandestine de Weir | military mobilization, 3 | Préparation du saut hyperspatial des croiseurs lourds (dont les Aurora) réduite de 10 %. *(adapté)* | `unlock_aurora`, `niam_treaty` |

### Asurans : idées écartées (0)


## À tester

1. Ouvrir l'arbre de recherche de chaque faction concernée : les nouvelles recherches apparaissent sans chevauchement, avec un nom, une image et une description.
2. Rechercher deux ou trois d'entre elles : leur effet s'affiche dans la bulle et s'applique.
3. Signaler une recherche trop forte ou trop faible : les valeurs sont celles proposées par Codex, à équilibrer en jeu.
