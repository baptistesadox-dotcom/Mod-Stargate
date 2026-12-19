# 05 · Direction artistique, son et interface bilingue

## Visuel et ressources

| Contrôle | Résultat et portée |
|---|---|
| Modèles | 200 meshes L1 distincts par empreinte et 215 autres meshes L2 résolus examinés. Au moins une chaîne correspondant à un matériau connu dans chacun. Ce repérage binaire ne valide pas tous les sous-maillages, normales ou niveaux de détail. |
| Matériaux | 308 définitions L1, 1 112 liaisons de textures testées. Aucune absente. 683 DDS avec en-tête et dimensions lisibles, dont 519 en DX10-98. Les deux grosses textures Ha’tak `sgr_hatak_mk3_clr` et `_nrm` font environ 11,18 Mo chacune. |
| Images | 3 789 PNG L1, 3 784 empreintes. Signature, dimensions, CRC des blocs et fin de flux contrôlés. Les copies identiques n'impliquent pas une confusion sans preuve d'usage. |
| Effets | L1 apporte 60 particules, 12 faisceaux et 97 boucliers. Les traînées peuvent venir de L2 et L4. L'exemple `ancients_drone_exhaust.exhaust_trail_effect` provient de L2 et emploie la texture ancients_drone_trail. Les scripts contrôlent les liaisons directes et les alias des armes selon leur contexte. |
| Charge | `vfx_tauri_nuke_detonation.particle_effect` cumule 41 aux bornes hautes des compteurs d'émetteurs et `sgr85_capture` 39. Ces sommes ne représentent ni le nombre exact de particules simultanées ni le temps GPU. |

**Lecture visuelle sur fichiers.** Les huit `textures/sgr_*_load_screen_character.png` sélectionnés par `gui.load_screen_character_brush` ont une grammaire commune de portrait serré. La silhouette encapuchonnée d'Anubis et le visage de Ba’al offrent la meilleure séparation pour deux variantes du même peuple. Les deux portraits Anciens et Asurans montrent un homme âgé barbu en lumière chaude, différencié par le cadrage et le décor. L'Asgard et le Wraith se distinguent davantage à distance. Ajouter un signe graphique de doctrine sur le cadre serait utile en petit format. Cela relève d'un jugement artistique.

Les vignettes `tauri_bc304_daedalus_hud_picture.png` et `ori_starbase_hud_picture.png` montrent respectivement une coque allongée à nacelles latérales et un anneau clair avec centre lumineux. La silhouette fonctionne mais le blanc du centre ori réduit le détail à petite taille. Le skin `ori_starbase` appelle le mesh du même nom et le shader ship. `mesh_materials/ori_starbase_0.mesh_material` utilise les textures `ori_celestis_marble_*` et une émission de 1,3. L'alpha à l'écran, la luminosité en HDR et les occultations restent à vérifier. Aucune conclusion de transparence 3D à partir de la seule vignette.

## Identité sonore

Les 228 descripteurs L1 aboutissent à un fichier OGG en tenant compte du champ `data` ou du nom implicite. Les 217 OGG locaux ont 217 empreintes, une piste mono et une durée cumulée de 347,04 secondes d'après les pages Ogg/Vorbis. Le test vérifie la continuité des longueurs de pages et le dernier granule. Il ne valide ni le décodage de chaque échantillon, ni la saturation, le niveau perçu ou l'équilibre en bataille.

| Skin | Références de dialogue par préfixe | Effet de saut |
|---|---|---|
| `ancients_destiny` | trader 37 | ancients capital |
| `asgard_titan_thor` | sgr893 33, asgard 16 | asgard titan |
| `asurans_titan_epheus` | vasari 42 | ancients capital |
| `goauld_titan_anubis` | sgr893 22, goauld 22 | tech titan |
| `goauld_titan_baal` | sgr893 15, goauld 18 | tech titan |
| `ori_adria_titan` | advent 42 | ancients capital |
| `tauri_bc304_daedalus` | trader 42 | asgard capital |
| `wraith_titan_superhive` | sgr893 21, wraith 15 | wraith superhive |

Le décompte porte sur les emplacements du premier étage, avec répétitions, sans préjuger de la fréquence de lecture. Dans les skins parcourus depuis les unités L1, 1 523 emplacements portent le préfixe vasari, 1 293 trader et 575 advent. `voix.csv` donne le chemin exact et la provenance. Le premier retour de sélection du Dédale renvoie au jeu via `trader_battle_capital_ship_selected_neutral_0`. Le départ en hyperespace asgard est cohérent avec la technologie que la fiche terrienne revendique. Une réplique de commandement réutilisée sur un héros est plus perceptible qu'un souffle de moteur commun. Prioriser sélection, apparition, perte et ordre d'attaque pour les quatre héros à voix génériques. Vérifier la répartition des variantes à l'écoute.

## Traductions et lecture tactique

4 856 clés françaises L1 dont 2 703 ont l'anglais local, 2 105 celui de SGR2 et 48 celui de MEM. Sur les clés contrôlées rattachées aux trois couches de mods, aucune chaîne identique FR/EN de plus de 45 caractères ni clé explicitement référencée absente dans une des deux langues. Les 549 lignes de repli anglais du corpus renvoient à des fichiers du jeu de base. J13108 signale notamment `tooltip.owner_fleet_label` dans `gui/unit_tooltip.gui`. La complétude d'un dictionnaire ne vérifie ni toutes les substitutions au formatage ni leur valeur en jeu.

| Fiche | Chiffre de sélection FR et EN | Donnée du joueur avant bonus | Technologies annoncées / inscrites |
|---|---:|---:|---|
| Anciens | 1 800 | 2 200 | — / 186 |
| Asgard | 1 750 | 2 000 | — / 178 |
| Asurans | 2 000 | 1 850 | 142 / 143 |
| Ori | 1 650 | 1 750 | 141 / 143 |
| Tau’ri | 1 900 | 1 800 | 149 / 151 |

Les titres des recherches fournissent une preuve plus directe que les accroches. Dans `plafonds.csv`, les Asurans annoncent 320/640/1100/1550/2000 pour 300/600/1020/1450/1850, les Ori 240/480/820/1180/1550 pour 330/480/840/1280/1750 et les Tau’ri 290/580/980/1450/1900 pour 290/560/950/1400/1800. Treize écarts sur quinze **dans chaque langue**. Distinguer palier brut et bonus conditionnels, puis tirer ces chiffres de la même source si la chaîne de création le permet.

Les descriptions du Ragnarok et d'Adria donnent 23 400 et 21 500 de bouclier pour 19 200 et 19 460 au niveau initial. Ni 23 400 ni 21 500 ne figurent exactement dans leurs dix niveaux de santé bruts. Un bonus ou un arrondi est possible. L'Epheus et Adria annoncent 8 et 10 escadrilles, valeurs qui existent dans `base_max_squadron_capacity`. L'ajout explicite de six dans `levels.levels[0]` motive le contrôle de l'interface avant de qualifier ces textes d'erronés. Voir `descriptions.csv`.

**Repérage dans les arbres.** Les Ori utilisent 87 icônes différentes pour 143 sujets, les Asurans 88/143, les Tau’ri 110/151, les Anciens 173/186. Chez les Ori `advent_upgrade_plasma_weapon_damage_2_research_subject_hud_icon` apparaît six fois. Distinguer dès la miniature les branches économiques, d'arme et de doctrine. Les 77 sujets anciens sans champ description ne sont pas 77 erreurs de traduction. L4 compte 353 sujets sans ce champ sur 960 et peut présenter les effets calculés.

**Terminologie et format.** 62 valeurs françaises L1 emploient « Supply ». Préférer « ravitaillement », « délai de récupération » pour CD, une graphie stable de Goa’uld et Tau’ri et une première occurrence développée de l'E2PZ. Les 14 valeurs de plus de 390 caractères, dont `PlayerRaceDescription.wraith` à 487, sont à tester à plusieurs échelles. Les sept alertes de capacité du rendu texte et les 63 replis de portraits sont établis mais leur cause exacte n'est pas isolée. Les 63 apparaissent hors de la fenêtre de simulation active. J13108 #30100 substitue l'indice zéro à `Ancients0` pour `sgr_tauri`. Reproduire le changement de faction avant de retoucher les portraits.

