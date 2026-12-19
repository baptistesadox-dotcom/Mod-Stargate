# SGR2 Lore & Balance Overhaul 8.9.25 · Nouvelles recherches (Ori, Asurans)

S'installe par-dessus la 8.9.24 (`Installer_8.9.25.ps1`, jeu fermé). Retour en arrière : `Restaurer_8.9.24.ps1`.

58 fichiers : 52 recherches, la liste de recherches du joueur, le manifeste des recherches, les textes français et anglais, `.mod_meta_data`.

Source : les idées de Codex (`SGR2_Codex\C_Recherches\idees_*.tsv`), tirées de l'encyclopédie Stargate Fusion. Script : `SGR2_Outils\Paquets\build_recherches.js` et `SGR2_Outils\Recherches\` (générateur et tables d'effets).

## Méthode

- **Idées retenues :** seules les idées d'**économie** et de **lore** sont reprises, celles dont l'effet s'exprime avec des modificateurs que le moteur connaît déjà. Les capacités et les déblocages demanderaient de nouvelles aptitudes ou de nouvelles unités : ils sont listés à part.
- **Prix, temps et images :** chaque recherche reprend ceux de son modèle existant, au même palier. Aucune image n'a été téléchargée.
- **Effets :** ils sont fixés à la main dans une table, avec les valeurs de Codex. Quand le moteur ne sait pas viser une unité précise (par exemple « les porte-chasseurs »), l'effet est élargi à la catégorie la plus proche (« les croiseurs »). Ces cas sont marqués « adapté ».
- **Place :** chaque recherche prend la première case libre de son champ et de son palier.
- **Prérequis :** ceux de Codex. Un prérequis écarté est remplacé par les siens, et il n'y a aucun cycle.

## Ori : 26 recherches ajoutées

| Recherche | Champ, palier | Effet | Prérequis |
|---|---|---|---|
| Registres de Ver Isca | civilian annexation, 0 | +5 % de crédits de la piste Commerce sur les mondes terrestres. | — |
| Itinéraires des prédicateurs | civilian policy, 0 | +1 point d'influence maximal. | `find_npc` |
| Étalons de la Cité des dieux | civilian policy, 0 | +5 % de vitesse de recherche civile. | `prior_scriptoria_0` |
| Compagnonnage des fidèles | civilian industry, 0 | +5 % de revenus miniers en métal sur les planètes ferreuses et volcaniques. | — |
| Taille des cristaux de bâton | civilian industry, 0 | +5 % de revenus miniers en cristal sur les colonies désertiques. | `orbital_extraction` |
| Conduits de la nef centrale | military energy, 0 | Antimatière maximale des croiseurs (vaisseaux de soutien) augmentée de 8 %. *(adapté)* | `antimatter_0` |
| Veilleurs des remparts | military armament, 0 | Portée des armes de défense rapprochée augmentée de 5 %. *(adapté)* | `pulse_0` |
| Première lecture publique | civilian policy, 1 | +12 % de vitesse d'assimilation des populations neutres. | `book_of_origin` |
| Détection des assemblées clandestines | civilian policy, 1 | Pénalités de corruption réduites de 12 %. | `first_reading` |
| Maisons de pèlerins de Ver Isca | civilian annexation, 1 | +10 de population maximale sur les mondes terrestres. | `isca_census` |
| Parvis des anneaux | civilian annexation, 1 | +1 emplacement civil sur les colonies désertiques. | `planet_unlock_desert` |
| Guildes des mondes ralliés | civilian industry, 1 | +6 % de métal des extracteurs orbitaux. | `lay_guild` |
| Grues de la vallée de Ver Isca | civilian industry, 2 | Coût des vaisseaux construits dans les chantiers réduit de 4 %. *(adapté)* | `pilgrim_housing`, `unlock_mothership` |
| Enveloppe de Kallana | civilian annexation, 2 | Sur les mondes désertiques, dégâts de bombardement à la population réduits de 12 %. | `planet_unlock_desert` |
| Calcul des trajectoires de Tegalus | military armament, 2 | Vitesse de suivi des armes de défense rapprochée augmentée de 12 %. *(adapté)* | `unlock_flame_spire` |
| Regroupement des familles converties | civilian annexation, 2 | +7 % de croissance sur les colonies océaniques et marécageuses. | `mass_conversion` |
| Comptoirs de Celestis | civilian industry, 2 | +8 % de crédits fournis par les ports commerciaux. | `unlock_trade_port` |
| Tribunal des témoignages | civilian policy, 2 | +10 % de vitesse d'assimilation des populations ennemies. | `resistance_tithe` |
| Récupération des segments de Kallana | civilian industry, 3 | +8 % de cristaux produits par les extracteurs orbitaux. | `kallana_seal` |
| Scellés des plans de chantier | military engineering, 3 | Blindage des structures augmenté de 8 %. *(adapté)* | `isca_cranes` |
| Terrasses fortifiées de Kallana | civilian annexation, 3 | +2 emplacements de structures militaires sur les mondes désertiques. | `kallana_seal` |
| Sceau du monde d'origine | civilian policy, 3 | +8 % de recharge de l'influence et +1 point d'influence maximal. | `testimony` |
| Contre-lecture de l'Arche | civilian policy, 4 | +10 % de résistance culturelle des planètes. | `testimony`, `prior_scriptoria_2` |
| Quartiers du pèlerinage de Celestis | civilian annexation, 4 | +10 % de population maximale sur les mondes océaniques. | `first_reading` |
| Ateliers des nations avancées | civilian industry, 4 | Durée de production des ressources exotiques réduite de 10 %. | `isca_cranes` |
| Serment de sauvegarde du Doci | military armament, 4 | Puissance des capacités des vaisseaux capitaux (dont les Arches des Prêcheurs) augmentée de 10. *(adapté)* | `celestis_mandate`, `unlock_ark` |

### Ori : idées écartées (19)

- Cortège de guérison (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Halte des pèlerins (deblocage) : nécessite une nouvelle unité, structure ou un nouveau module.
- Bénédiction du bâton (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Virage de Chulak (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Garde du missionnaire (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Entrepôt à anneaux (deblocage) : nécessite une nouvelle unité, structure ou un nouveau module.
- Veille orbitale de Rand (deblocage) : nécessite une nouvelle unité, structure ou un nouveau module.
- Rotation des desservants (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Ponts de lancement latéraux (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Injonction du Prêcheur (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Maison des miracles (deblocage) : nécessite une nouvelle unité, structure ou un nouveau module.
- Dérivation de la nef centrale (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Silence de l'assemblée (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Écran de Chulak (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Chapitre des Prêcheurs (deblocage) : nécessite une nouvelle unité, structure ou un nouveau module.
- Mouillage de la colonne de croisade (deblocage) : nécessite une nouvelle unité, structure ou un nouveau module.
- Reflet du pendentif de Celestis (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Pilotage par la pensée (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Sanctuaire de la promesse d'Ascension (deblocage) : nécessite une nouvelle unité, structure ou un nouveau module.

## Asurans : 26 recherches ajoutées

| Recherche | Champ, palier | Effet | Prérequis |
|---|---|---|---|
| Retour automatique des sondes | civilian annexation, 0 | Durée des études planétaires réduite de 10 %. | `find_npc` |
| Signature des gisements de neutronium | civilian industry, 0 | +5 % de chances de ressource exotique lors d'une étude. | `orbital_extraction` |
| Catalogue des formes humanoïdes | civilian policy, 0 | +5 % de vitesse de recherche civile. | `quantum_research_0` |
| Branchements souterrains de secours | military energy, 1 | Antimatière maximale des structures (dont les plateformes de réparation) augmentée de 8 %. *(adapté)* | `antimatter_0`, `unlock_orbital_repair` |
| Pièces de rechange interchangeables | military engineering, 0 | +8 % de restauration de coque des corvettes en blocs. | `block_armor_0` |
| Conduits vers les trieuses de cristal | civilian industry, 0 | Revenus miniers en cristal augmentés de 5 % (toutes planètes, le moteur ne distingue pas les lunes). *(adapté)* | `orbital_extraction` |
| Pourparlers avec les dissidents de Niam | civilian policy, 1 | +10 % de vitesse d'assimilation des populations neutres. | `nanite_templates` |
| Quatre ponts de la cité lacustre | civilian annexation, 1 | +1 emplacement civil sur les mondes océaniques. | `planet_unlock_oceanic` |
| Acheminement instantané du minerai | civilian industry, 1 | +6 % de revenus des extracteurs orbitaux de métal. | `commerce_0` |
| Galeries de distribution profondes | civilian annexation, 1 | +1 emplacement de module sur les planètes ferreuses. | `subducts` |
| Mémoire des ordres exécutés | military mobilization, 1 | Temps de recharge des capacités des croiseurs (vaisseaux de soutien) réduit de 5 %. *(adapté)* | `cap_level_0` |
| Point de restauration du cœur | civilian policy, 2 | Pénalités de corruption planétaire réduites de 12 %. | `synthetic_cadre` |
| Contrôle d'intégrité des ordres | military energy, 2 | Temps de recharge des capacités des vaisseaux capitaux (dont les croiseurs de bataille) réduit de 6 %. *(adapté)* | `subspace_hacking` |
| Répartition de charge entre E2PZ | civilian industry, 2 | +8 % de cristaux livrés par les ports commerciaux. | `subterranean_loop` |
| Quartiers sur les rives du lac | civilian annexation, 2 | +8 % de population maximale sur les mondes océaniques. | `four_bridges` |
| Cargaisons des croiseurs de soutien | civilian industry, 2 | +8 % de métal obtenu par le commerce. | `unlock_trade_port` |
| Refuge forestier de Weir | civilian annexation, 3 | +9 % de croissance sur les mondes terrestres et marécageux. | `niam_treaty` |
| Matrices des doubles organiques | civilian industry, 3 | Temps de construction des frégates (dont les frégates d'ensemencement) réduit de 6 %. *(adapté)* | `nanite_templates`, `niam_treaty` |
| Plateformes de lancement au sol | civilian annexation, 3 | +2 emplacements militaires sur les mondes de type cité. | `surface_garrisons` |
| Inventaire des éléments démontables | military engineering, 3 | +10 % de restauration du blindage des structures orbitales. | `unlock_antaeus` |
| Arbitrage du code de base | civilian policy, 3 | +7 % de vitesse de recherche militaire. | `wraith_patch` |
| Réserve d'E2PZ pour les raffineries | civilian industry, 4 | Réduit de 9 % la durée de production des ressources exotiques. | `industrial_zpm` |
| Anneau extérieur de la métropole | civilian annexation, 4 | +1 emplacement de module sur les planètes de type cité. | `data_allotments` |
| Expériences d'Ascension de Niam | civilian policy, 4 | +10 % de résistance culturelle planétaire. | `weir_refuge` |
| Dôme des districts périphériques | military energy, 4 | Régénération des boucliers des bases stellaires (dont les bases Gaïa) augmentée de 10 %. *(adapté)* | `subducts`, `shields_3` |
| File prioritaire des drones d'escorte | military armament, 4 | Délai entre deux tirs des drones réduit de 7 % (tous les drones, pas seulement ceux des Tantillus). *(adapté)* | `drone_2` |

### Asurans : idées écartées (19)

- Ailerons de la sonde de poursuite (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Impulsion incapacitante (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Observatoire de l'évolution organique (deblocage) : nécessite une nouvelle unité, structure ou un nouveau module.
- Greffe de propulsion en blocs (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Émetteur déporté du Mirus (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Guidage de proximité des mini-drones (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Table d'assemblage des corps (deblocage) : nécessite une nouvelle unité, structure ou un nouveau module.
- Ralliement sur traceur (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Leurre de transmission visuelle (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Démontage de secours de l'Antaeus (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Répartiteur de potentiel zéro (deblocage) : nécessite une nouvelle unité, structure ou un nouveau module.
- Route clandestine de Weir (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Relève de l'alimentation du satellite (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Écho holographique du Mirus (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Tour miroir du cœur (deblocage) : nécessite une nouvelle unité, structure ou un nouveau module.
- Cale des coques Aurore (deblocage) : nécessite une nouvelle unité, structure ou un nouveau module.
- Protocole de fusion de Fran (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Corridor de ralliement d'Oberoth (capacite) : nécessite une nouvelle capacité (fichier d'aptitude, effets, interface), hors données de recherche.
- Quartier orbital détachable (deblocage) : nécessite une nouvelle unité, structure ou un nouveau module.

## À tester

1. Ouvrir l'arbre de recherche de chaque faction concernée : les nouvelles recherches apparaissent sans chevauchement, avec un nom, une image et une description.
2. Rechercher deux ou trois d'entre elles : leur effet s'affiche dans la bulle et s'applique.
3. Signaler une recherche trop forte ou trop faible : les valeurs sont celles proposées par Codex, à équilibrer en jeu.
