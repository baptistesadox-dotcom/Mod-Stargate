# 02 · Intégrité moteur, performances et maintenance

## Résolution et contrôles

| Couche | Racine vérifiée | Fichiers inventoriés | JSON valides |
|---|---|---:|---:|
| L1 | `C:/Users/bapti/AppData/Local/sins2/mods/SGR2_Lore_Overhaul` | 8 005 | 3 112 |
| L2 | `C:/Users/bapti/AppData/Local/sins2/mods/modio/5762/mods/4286987` | 7 453 | 2 961 |
| L3 | `C:/Users/bapti/AppData/Local/sins2/mods/modio/5762/mods/4527333` | 60 | 57 |
| L4 | `C:/Program Files (x86)/Steam/steamapps/common/Sins2` | 39 929 | 12 984 |

Le script 01 indexe les fichiers avec extension et les métadonnées cachées, retient la première occurrence par chemin relatif sans distinction de casse, et garde les quatre provenances. Les binaires ne sont pas interprétés comme JSON. Les trois cartes locales sont des ZIP, comme les exemples L4. Le script 05 décompresse en mémoire et vérifie CRC et syntaxe des trois membres JSON par carte. Les fichiers `.entity_manifest` s'additionnent par type et identifiant, les traductions par langue et clé. Pour les modes de départ, le moteur journalise une fusion avec L4. Le contrôle porte sur les entrées de faction SGR des modes de L2, absentes de L4. Les substitutions partielles des `uniforms` sont analysées sur leurs champs explicites. Une fusion récursive universelle serait une supposition injustifiée.

J13108 #106–117 confirme l'activation des trois mods et les fournisseurs dans l'ordre d'enregistrement jeu, MEM, SGR2, Overhaul. Les lignes #122–130 montrent le chargement du français. `player.uniforms.pickable_players` et `gui/front_end/faction_picker_pages.manifest` donnent les huit doctrines. L'identifiant `sgr_goauld_baal` partage la race `sgr_goauld`, d'où l'usage de `faction_definition_id` dans l'analyse.

## Résultats et faux positifs écartés

- 8 456 identifiants distincts dans les manifestes, aucun fichier manquant, aucun doublon de paire type/identifiant. Les 23 définitions physiques hors manifestes se répartissent en 14 L2, 2 L3, 7 L4 et zéro L1. Exemple témoin L4, `trader_heavy_cruiser_intercept.ability`. Un fichier orphelin ne prouve pas une erreur de chargement.
- Seule erreur JSON stricte, L2 `sgr_npc_asuran_base_code_command.ability` #36. Une propriété se trouve dans le tableau de cibles non refermé. La capacité, sa source et son buff sont hors manifeste. Ni le fichier ni ces compagnons ne fondent un diagnostic de crash. Voir `hors_manifeste.csv`, `erreurs_json.csv`.
- Le contrôle lexical des objets relève 15 redéfinitions de propriétés en L2/L3, zéro L1/L4. Le dernier champ écrase le précédent dans la lecture Node. Le comportement précis du parseur du jeu reste ouvert. Le Mirus et le croiseur wraith exposent les capacités concernées. À l'inverse le double `exotic_price` de L2 sur les deux recherches de plasma de Titan est masqué par L1. Voir `cles_en_double.csv` et `usages_doublons.csv`.
- 59 356 liaisons typées contrôlées dans les couches modifiées résolues. Les 16 alertes brutes de L1 s'expliquent par douze noms de tourelles résolus via `child_mesh_alias_bindings.map`, deux sélecteurs `parent_buff` et deux `trigger_event_weapon`. Les mêmes conventions existent en L4. Voir `dlc2_trader_loyalist_super_capital_ship.unit_skin` et les occurrences L4 de `candidats.csv`. Les effets des armes passent par `effects.effect_alias_bindings` du skin. Un effet d'action peut aussi provenir d'une source d'actions. Le rapprochement des montages n'a donné aucun alias manquant sur les étages parcourus. Le fichier des candidats bruts n'est pas le registre des défauts.
- Les types de modificateurs des recherches rencontrés ont un témoin L4. La recherche d'achats et prérequis étrangers dans les coques, composants et capacités à niveaux ne relève rien. Cela ne garantit ni le calcul des valeurs, ni l'acceptation de tous les champs supplémentaires. Aucun schéma exécutable du moteur n'est invoqué.

## Témoins L4 permettant de reproduire les contrôles

| Question | Fichier et chemin interne | Décision |
|---|---|---|
| Salve graphique | `advent_antiarmor_corvette_plasma.weapon`, dégâts 30, délai 8, `effects.burst_pattern` | Indice de 3,75 par montage, aucun multiplicateur visuel |
| Salve à la racine | `advent_battle_psionic_capital_ship_missile.weapon`, dégâts 320, délai 16, 8 entrées | Référence 20 et sensibilité 160. Le JSON ne tranche pas à lui seul la répartition des dégâts |
| Torpilles | Même arme, `firing.torpedo_firing_definition` | Sonde de la définition imbriquée et du champ direct de tir |
| Niveaux | `advent_battle_capital_ship.unit`, `levels.levels[0].unit_modifiers`, `health.levels` et `physics.max_linear_speed` | Séparer le niveau de santé et les ajouts de capacité |
| Intention IA | `advent_defense_cruiser.unit.player_ai`, ratio 40, poids 0,25 | Les deux paramètres existent. Le sens arithmétique précis du ratio reste indéterminé |
| Départs | `trader_loyalist.player` et `vasari_loyalist.player`, `normal_start_mode.start_mode` | Séparer formations, hyperespace et valeurs du mode |
| Recherche | `trader_loyalist.player.research.research_domains.military.research_tiers` | 1/3/6/10/15 points, qui ne sont des nombres de labos qu'à rendement unitaire |
| FX et sons | `advent_antiarmor_corvette.unit_skin`, `skin_stages[0].effects.effect_alias_bindings` | Résoudre la cible avant la recherche de fichier |

Dans L4, 42 armes à torpilles sur 51 ont une salve à la racine, neuf n’en ont pas et aucune n’utilise une salve dans les effets. Parmi les 26 armes à torpilles L1, 16 ont une salve à la racine, deux aucune et huit, toutes terriennes, ne la donnent que dans les effets. Les cinq motifs à deux temps incluent tauri_missile_mark9.weapon. C’est une différence de représentation à contrôler au test P5. Elle ne démontre ni dégâts doublés ni pertes de tirs.

## Fragilité des mises à jour

L1 prend la priorité sur 929 chemins de L2, 6 de L3 et 45 de L4. Ces comptages par paire incluent les textes et listes à fusion. Le risque majeur est `uniforms/player_ai.uniforms`, 92 propriétés de tête comme en L4 et 22 blocs différents. Les remplacements globaux peuvent influencer des joueurs étrangers à la sélection. `uniforms/galaxy_generator.uniforms` modifie explicitement les remplissages PNJ. Les 7 fichiers `uniforms` locaux méritent une comparaison par chemin à chaque mise à jour. Voir `masquages.csv` et `ia_ecarts.csv`.

Les métadonnées L1 donnent `target_game_version` sous forme de chaîne 2.20.0 et les deux dépendances donnent le nombre 1.5. Le moteur annonce 0.0.0 pour les trois dans J13108 #106–116 puis affiche ses avertissements. La propriété de version Windows de `sins2.exe` donne 2.20.0.0. Le champ d'affichage est donc ambigu, les journaux prouvent que le chargement se poursuit. Le jeu de base ne contient pas de modèle de métadonnées de mod permettant de prescrire un autre format avec certitude.

## Charge, avertissements et stabilité

- 14 messages de repli du pool d'unités vers new/delete, capacité initiale signalée à zéro. 23 intervalles de rendu supérieurs à une seconde, dont J13108 #709, 2,276 s à proximité du démarrage #695. Ce ne sont ni des mesures de FPS en combat, ni une preuve de fuite. La Super-Ruche peut représenter 96 appareils et Adria 136 dans le scénario de capacité maximale de 03_combat. Le test doit isoler le nombre d'objets, les particules et le zoom.
- 1 335 tentatives de positionnement de sous-emplacements sans position valide, 247 alertes de bonus planétaires et 20 dépassements d'itérations de correction de voies. Ce sont des événements du générateur. Aucune preuve qu'ils correspondent à autant de planètes cassées, à un défaut de navigation persistant ou aux refus de places civiles de l'IA. Les avertissements de génération et de budget d'orbite sont distincts.
- L'analyse de la pile retenue ne trouve aucune signature explicite parmi erreur fatale, exception non gérée, violation d'accès, échec d'assertion ou dump de crash en anglais. Six fichiers ne montrent pas la fin réseau habituelle, dont le journal borné 33724. Les reprises 16780/30096 au même instant justifient un test de sauvegarde. Impossible de déterminer si la fermeture était manuelle, brutale ou liée au jeu.
- Les erreurs de métadonnées 4275624, 4438120 et 4634408 et l'archive rbf_alpha_001.zip concernent des éléments tiers découverts. Ils ne figurent pas dans la pile activée. Les messages de réglages et du service mod.io ne désignent pas l'Overhaul. Détails et lignes dans `log_moteur.csv`.


