# SGR2 Lore & Balance Overhaul 8.9.24 · Nouvelles recherches (Tau'ri)

S'installe par-dessus la 8.9.23 (`Installer_8.9.24.ps1`, jeu fermé). Retour en arrière : `Restaurer_8.9.23.ps1`.

30 fichiers : 25 recherches, la liste de recherches du joueur, le manifeste des recherches, les textes français et anglais, `.mod_meta_data`.

Source : les idées de Codex (`SGR2_Codex\C_Recherches\idees_*.tsv`), tirées de l'encyclopédie Stargate Fusion. Script : `SGR2_Outils\Paquets\build_recherches.js` et `SGR2_Outils\Recherches\` (générateur et tables d'effets).

## Méthode

- **Idées retenues :** seules les idées d'**économie** et de **lore** sont reprises, celles dont l'effet s'exprime avec des modificateurs que le moteur connaît déjà. Les capacités et les déblocages demanderaient de nouvelles aptitudes ou de nouvelles unités : ils sont listés à part.
- **Prix, temps et images :** chaque recherche reprend ceux de son modèle existant, au même palier. Aucune image n'a été téléchargée.
- **Effets :** ils sont fixés à la main dans une table, avec les valeurs de Codex. Quand le moteur ne sait pas viser une unité précise (par exemple « les porte-chasseurs »), l'effet est élargi à la catégorie la plus proche (« les croiseurs »). Ces cas sont marqués « adapté ».
- **Place :** chaque recherche prend la première case libre de son champ et de son palier.
- **Prérequis :** ceux de Codex. Un prérequis écarté est remplacé par les siens, et il n'y a aucun cycle.

## Tau'ri : 25 recherches ajoutées

| Recherche | Champ, palier | Effet | Prérequis |
|---|---|---|---|
| Reconnaissance par MALP | civilian colonization, 0 | Coût des études planétaires réduit de 10 %. | — |
| Prélèvements atmosphériques | civilian colonization, 0 | +5 % de chances de trouver une ressource exotique lors d'une étude. | `malp_survey` |
| Accréditation des équipes GDO | civilian subspace, 0 | +1 point d'influence maximal et +3 % de diffusion culturelle. | — |
| Collerette de confinement en titane | military engineering, 0 | Blindage des structures augmenté de 6 %. *(adapté)* | — |
| Commandes hybrides du X-301 | military armament, 0 | +4 % de vitesse subluminique aux intercepteurs F-302 uniquement. | — |
| Télémétrie de secours | military logistics, 0 | +8 % de réparation de coque pour les éclaireurs. | — |
| Mandats de négociation SG-9 | civilian subspace, 1 | +7 % de vitesse de recharge de l'influence. | `gdo_clearance` |
| Dépôts de repli du Site Alpha | civilian colonization, 1 | +1 emplacement de module sur les planètes désertiques. | `malp_survey` |
| Effacement des archives sensibles | civilian logistics, 1 | Réduit de 10 % les pénalités de corruption planétaire. | `gdo_clearance` |
| Interprètes des missions du SGC | civilian subspace, 1 | +12 % de vitesse d'assimilation des populations neutres. | `find_npc` |
| Réservoirs de naquadah liquide | military energy, 1 | Antimatière maximale des croiseurs (dont le porte-chasseurs) augmentée de 8 %. *(adapté)* | `antimatter_0` |
| Concessions de fret de la CIS | civilian logistics, 2 | +8 % de crédits fournis par les ports commerciaux. | `ioa_funding_0` |
| Charte d'approvisionnement salish | civilian logistics, 2 | +10 % de métal obtenu par le commerce. | `trinium_mining_1` |
| Dégagement des accès enfouis | civilian colonization, 2 | +1 emplacement de module sur les planètes irradiées. | `malp_survey`, `planet_unlock_irradiated` |
| Qualification médicale ATA | civilian subspace, 2 | +1 emplacement civil sur les mondes glaciaires pour soutenir les équipes qualifiées. | `atlantis_exchange` |
| Convertisseurs de puissance Mark II | military energy, 2 | Régénération d'antimatière des structures augmentée de 10 %. *(adapté)* | `antimatter_1`, `unlock_orbital_repair` |
| Liaison de poursuite air-orbite | military armament, 2 | Vitesse de suivi des armes de défense rapprochée augmentée de 10 %. *(adapté)* | `f302_wings` |
| Alerte DEFCON des garnisons | military logistics, 3 | +1 emplacement militaire sur les mondes terriens. | `v7_orbital_fortifications` |
| Accueil des équipes déplacées | civilian colonization, 3 | +8 % de croissance sur les colonies désertiques et glaciaires. | `sg_garrisons` |
| Manifeste de fret de Midway | civilian logistics, 3 | +10 % de cristaux livrés par les ports commerciaux. | `midway_station` |
| Cartouches énergétiques enrichies | civilian logistics, 3 | Durée de production des ressources exotiques réduite de 8 %. | `unlock_exotic_factory` |
| Interface humaine de la matrice | military energy, 4 | Temps de recharge des capacités des croiseurs (vaisseaux de soutien) réduit de 7 %. *(adapté)* | `asgard_core_t3` |
| Générateurs embarqués miniaturisés | military engineering, 4 | Temps de construction des frégates réduit de 8 %. *(adapté)* | `sgc_yards_2` |
| Synchronisation des convois intergalactiques | military logistics, 4 | Vitesse hyperspatiale des frégates (dont les vaisseaux civils) augmentée de 10 %. *(adapté)* | `hyperspace_between_stars` |
| Habitats des délégations civiles | civilian colonization, 4 | +8 % de population maximale sur les mondes océaniques et terrestres. | `cis_grants` |

### Tau'ri : idées écartées (20)

- Veille des éclaireurs (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Permanence médicale du SGC (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Annexe d'essais de Nellis (deblocage) : nécessite une nouvelle unité, structure ou un nouveau module.
- Retour sous silence radio (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Verrouillage de poursuite F-302 (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Isolement des ponts du Prométhée (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Maison de liaison SG-9 (deblocage) : nécessite une nouvelle unité, structure ou un nouveau module.
- Quais d'évacuation Alpha (deblocage) : nécessite une nouvelle unité, structure ou un nouveau module.
- Fenêtre de décrochage expérimental (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Balise autonome du BC-304 (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Paillasse de microgravité (deblocage) : nécessite une nouvelle unité, structure ou un nouveau module.
- Poste de contrôle du pont (deblocage) : nécessite une nouvelle unité, structure ou un nouveau module.
- Relève des opérateurs polaires (lore) : le moteur ne sait pas limiter un bonus de portée aux plateformes de défense (pas de filtre d'unité sur les modificateurs d'arme).
- Cycle de reprise des écrans (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Relève par téléportation (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Raidisseurs en alliage asgard (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Observatoire du neuvième chevron (deblocage) : nécessite une nouvelle unité, structure ou un nouveau module.
- Masquage de l'escorte (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Pont d'envol de renfort (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Collecteur de décharge d'Icare (deblocage) : nécessite une nouvelle unité, structure ou un nouveau module.

## À tester

1. Ouvrir l'arbre de recherche de chaque faction concernée : les nouvelles recherches apparaissent sans chevauchement, avec un nom, une image et une description.
2. Rechercher deux ou trois d'entre elles : leur effet s'affiche dans la bulle et s'applique.
3. Signaler une recherche trop forte ou trop faible : les valeurs sont celles proposées par Codex, à équilibrer en jeu.
