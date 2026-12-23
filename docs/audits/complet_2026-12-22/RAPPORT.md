# Audit complet du mod — 22 décembre 2026, soir

Version auditée : `8.9.39`. Le dépôt et la copie installée dans Sins II (2.20.0) étaient identiques à 22 h 13 (12 852 fichiers). **Aucun fichier du mod n'a été modifié.**

Tout vient de la lecture des fichiers, des modèles 3D, des sons, du programme du jeu et de vos journaux de partie. **Rien n'a été testé en jeu.**

## En bref

- **Rien n'empêche le jeu de se charger.** Les erreurs affichées cet après-midi ont disparu, et je n'ai trouvé aucune nouvelle cause de plantage.
- **21 constats : 5 gênants en jeu, 7 moyens, 9 mineurs.**
- **C06 et C07 viennent des changements d'aujourd'hui.** Les autres sont plus anciens.
- **L'IA qui reste sur 1 ou 2 planètes n'est pas un bug** : c'est la règle du niveau « facile » (explication plus bas).

| N° | Gravité | Constat | Nombre | Certitude |
|---|---|---|---|---|
| C01 | Gênant | Zones de sélection et de tir mal placées | 128 unités | Mesuré |
| C02 | Gênant | Croiseurs lourds asurans : 5 emplacements, un seul objet possible | 4 vaisseaux | Données |
| C03 | Gênant | Voix qui saturent, volume doublé à la conversion | 515 voix sur 906 | Mesuré |
| C04 | Gênant | Armes qui tirent depuis le vide | 3 unités, surtout l'Hermès | Mesuré |
| C05 | Gênant | Port commercial tau'ri sans éclairage | 1 modèle | Mesuré, aspect à voir en jeu |
| C06 | Moyen | Une tourelle perdue sur les nouvelles coques asuranes | 4 vaisseaux | Données |
| C07 | Moyen | La page de présentation tau'ri montre 4 défenses retirées | 4 fiches | Données |
| C08 | Moyen | Recherches de ravitaillement : deux chiffres différents | 13 recherches | Données |
| C09 | Moyen | Croiseur wraith avec 2 emplacements et aucun objet | 1 vaisseau | Données |
| C10 | Moyen | Vaisseaux tau'ri sans lueur de moteur | 21 vaisseaux | Données |
| C11 | Moyen | Effets de capacité sans point d'attache | 3 unités | Données |
| C12 | Moyen | Travail non enregistré dans Git | 8 717 fichiers | Constaté |
| C13 | Mineur | L'IA choisit des objets interdits | 17 choix, 8 vaisseaux | Données |
| C14 | Mineur | Structures non pilotables depuis la planète | 3 structures | Données, effet à voir en jeu |
| C15 | Mineur | Cibles de l'IA réglées sur une arme absente | 59 unités | Données |
| C16 | Mineur | Descriptions qui parlent d'un faisceau absent | 2 unités | Données |
| C17 | Mineur | Petites erreurs de texte | une trentaine | Données |
| C18 | Mineur | Coques peu détaillées | surtout Ori et Réplicateurs | Mesuré |
| C19 | Mineur | Réserve d'énergie sans capacité | 3 unités | Données |
| C20 | Mineur | Effets visuels incomplets | 7 effets | Données |
| C21 | Mineur | Restes inutiles | environ 54 Mo | Mesuré |

## Constats gênants en jeu

![Zone de sélection du BC-304 et armes de l'Hermès](images/zones_et_armes.png)

### C01 — Zones de sélection et de tir mal placées

- **Effet :** cliquer sur un vaisseau au milieu d'une flotte est imprécis, et les missiles visent un coin de la coque. Deux chantiers Ori attrapent les clics jusqu'à 4 fois leur taille autour d'eux.
- **Cause :** à l'import des modèles, le centre et la demi-taille de la zone ont été lus comme un minimum et un maximum (98 fiches). 44 autres fiches gardent les dimensions d'un autre modèle. Dans le jeu de base, ces valeurs correspondent toujours au modèle.
- **Qui :** Tau'ri 40, Ori 34, Asurans 22, Croisade ori 12, Wraith 8, Nakai 6, Anciens 5, Asgard 4. Quelques fiches sont partagées entre factions.
- **Correction proposée :** recopier dans chaque fiche la zone écrite dans le modèle 3D. C'est automatique et vérifiable. Seul point à surveiller : l'espacement autour des chantiers Ori va diminuer.
- **Détail :** `donnees/boites_fausses.csv`

### C02 — Croiseurs lourds asurans presque sans objets

- **Effet :** le Croiseur de Bataille, l'Adamas, l'Aurora et l'Aurora d'Oberoth affichent 5 emplacements, mais seul l'E2PZ industriel peut y aller. Les mêmes coques acceptent 14 à 16 objets chez les Anciens.
- **Cause :** les 13 autres objets de vaisseau asurans n'autorisent pas la catégorie « croiseur lourd » (`mem_superheavy_cruiser`).
- **Correction proposée :** ouvrir à ces 4 coques les objets qui ont du sens (nanites, blindage, boucliers, drones, faisceaux, propulseurs, défense rapprochée). Cela les rend plus fortes : la liste est à valider avec vous.
- **Détail :** `donnees/objets_par_vaisseau.csv`

### C03 — Voix qui saturent

- **Effet :** les voix grésillent et sont environ 5 dB plus fortes que celles du jeu de base.
- **Cause :** 756 voix d'origine sont en stéréo. Le passage en mono a additionné les deux côtés, donc doublé le volume : 515 voix dépassent le maximum. Seuls 115 originaux saturaient déjà.
- **Correction proposée :** refaire la conversion depuis les originaux, encore présents sur votre disque D, avec un volume divisé par deux. Environ 400 voix deviennent propres, les 115 autres restent comme l'original.
- **Détail :** `donnees/voix.csv`

### C04 — Armes qui tirent depuis le vide

- **Hermès :** ses 5 canons sont placés 302 unités au-dessus d'un vaisseau de rayon 143.
- **Satellite de Lagrange des Anciens :** ses 5 armes, dont le gros rayon, partent 98 unités au-dessus de la coque.
- **Station Hadès :** 2 canons lourds sont 97 unités devant la coque.
- Le Legatus a un léger décalage (29 unités), sans gravité.
- **Correction proposée :** reposer ces armes sur la coque.
- **Détail :** `donnees/armes_dans_le_vide.csv`

### C05 — Port commercial tau'ri sans éclairage

- **Effet probable :** la station apparaît noire ou très sombre, quel que soit l'angle.
- **Cause :** les 6 436 points de `tauri_orbital_trade_port.mesh` n'ont aucune direction de surface, donc le jeu ne peut pas l'éclairer. Le bombardier F-302 a le même défaut sur 39 points.
- **Correction proposée :** recalculer ces directions dans le modèle.

## Constats moyens

### C06 — Tourelle perdue sur 4 vaisseaux asurans (aujourd'hui)

- **Effet :** une tourelle à impulsion manque ou tire du mauvais endroit sur l'Aurora, l'Aurora d'Oberoth, l'Adamas et le Mirus asurans. Pas de risque de plantage.
- **Cause :** `scripts/retours_2212/coques_asuranes.cjs` a renommé le point d'attache `child.ancients_turret_pulse_medium_mount_0` en même temps qu'une texture du même nom.
- **Correction proposée :** ne renommer que la texture, puis refaire les 3 modèles.

### C07 — Présentation tau'ri dépassée (aujourd'hui)

- **Effet :** dans l'écran de choix de faction, les Tau'ri montrent encore le champ de mines, la batterie Mark VIII, la tourelle plasma Asgard et le satellite railgun.
- **Correction proposée :** retirer ces 4 lignes de `gui/front_end/faction_picker_pages.manifest`.

### C08 — Deux chiffres pour la même recherche

- **Effet :** l'arbre annonce par exemple 430 de ravitaillement, et le titre de l'infobulle 290. Le chiffre de l'arbre est le bon.
- **Qui :** Tau'ri 5, Asurans 4, Ori 4. En plus, « Dissipation phasique I » des Anciens est titrée « II ».
- **Correction proposée :** aligner les titres. Détail : `donnees/titres_contradictoires.csv`

### C09 — Croiseur Organique E2PZ wraith

- **Effet :** 2 emplacements d'objets, aucun objet compatible.
- **Correction proposée :** lui ajouter la catégorie « croiseur lourd » (6 objets possibles) ou retirer les emplacements.

### C10 — 21 vaisseaux tau'ri sans lueur de moteur

- **Effet :** leurs moteurs restent éteints, alors que les BC-304, BC-305 et X-303 brillent.
- 10 modèles ont déjà des points d'attache pour les moteurs. Les 11 autres sont à équiper.
- **Détail :** `donnees/moteurs_sans_lueur.csv`

### C11 — Effets de capacité sans point d'attache

- L'onde de Dakara, le bombardement du vaisseau d'Apophis et le barrage laser du vaisseau-mère Nakai cherchent un point qui n'existe pas sur le modèle. L'effet manque ou part du mauvais endroit.

### C12 — Rien n'est enregistré dans Git depuis le 21 décembre

- 4 847 fichiers nouveaux, 3 834 modifiés, 36 supprimés. Une fausse manipulation ferait perdre deux jours de travail.
- Un reste de 390 Mo d'une opération interrompue traîne aussi dans `.git` (`tmp_pack_HtQoER`).

## Constats mineurs

- **C13 :** l'IA essaie de poser des objets interdits sur 8 vaisseaux ou bases. Détail : `donnees/choix_ia_incompatibles.csv`
- **C14 :** Midway, la station Hadès et la base stellaire asgard n'ont pas `can_be_controlled_by_selected_planet`, contrairement à tous les ports commerciaux et aux autres bases. Leurs réglages n'apparaissent sans doute pas quand la planète est sélectionnée.
- **C15 :** 59 fiches donnent à l'IA une arme de référence que le vaisseau ne porte plus. Le jeu de base en a 19.
- **C16 :** le Beliskner Infecté et la Forge Orbitale Réplicateur annoncent un tir « au faisceau à 8 400 m ». C'est un canon à blocs.
- **C17 :** la fiche asurane annonce 143 recherches au lieu de 144. 3 textes anglais affichent un nom technique (`sgr86_terms_*`). 24 noms sont plus longs que le plus long du jeu de base et risquent d'être coupés.
- **C18 :** le Vaisseau-Mère ori a une texture de 256 pixels pour un très grand modèle. La Super-Porte, le chantier Titan ori et les deux gros Réplicateurs sont à 512. Détail : `donnees/definition_textures.csv`
- **C19 :** la Citadelle Gaïa, la base stellaire ori et le Templier ori auxiliaire ont une barre d'énergie qui ne sert à rien.
- **C20 :** le bombardement du croiseur de siège asgard n'a pas de rayon visible. 6 effets de chantier et de laboratoire (`sgr86_forge_*`, `sgr86_lab_*`) ont une partie jamais affichée.
- **C21 :** 51 fiches, 16 modèles (48 Mo) et 250 sons ne servent plus. Aucun effet en jeu. Détail : `donnees/entites_inutilisees.csv` et `donnees/fichiers_orphelins.csv`

## Pourquoi l'IA reste sur 1 ou 2 planètes

Au niveau **facile**, le jeu de base limite le nombre de planètes d'une IA à celui du joueur humain le plus faible. Pendant vos essais, vous restiez sur une planète : elles aussi, à une près.

| Partie du 22/12 | Niveau des IA | Vos planètes | Planètes des IA |
|---|---|---|---|
| 16 h 56, 33 min de jeu | Difficile | 2 | 2 à 8 |
| 17 h 38, 50 min de jeu | Facile | 1, puis 3 | 1 à 4 |
| 17 h 56, 73 min de jeu | Facile | 1 | 1 ou 2 |

Les journaux le confirment : le refus « difficulty_cap » apparaît des centaines de fois en facile, jamais en difficile.

Ba'al et Anubis stagnaient aussi en recherche. Leurs laboratoires prennent 2 emplacements au lieu de 1 (choix d'origine de Stargate Races 2), donc une seule planète ne leur suffit pas.

**Pour vos essais :** mettez les IA en « moyen » ou plus. Je peux aussi lever cette limite dans le mod.

## Vérifié, rien à signaler

- Chargement : fichiers lisibles, environ 150 règles du jeu rejouées, aucune erreur restante, manifestes complets.
- Tourelles : aucune tourelle sans modèle déclaré (la cause des plantages Nakai).
- Recherches : arbres, prérequis et 513 bonus, tous avec une cible.
- Capacités : 183 capacités à rangs, coûts en énergie, textes comparés aux vraies valeurs (683 textes, aucun faux chiffre).
- Objets : 347 armes débloquées par un objet, toutes accessibles.
- Contenu : aucun vaisseau, objet ou recherche de Stargate Races 2 perdu par accident.
- Les 3 cartes du mod, les départs de partie, les textes français et anglais, les textures, les séquences de destruction.
- Tirs multiples des Ori et des Asurans : corrigés ce soir à 21 h 53, avec votre accord.

Vos choix déjà validés (emplacements wraith, vaisseaux des Anciens, images et pictogrammes de Stargate Races 2, clonage asgard, boucliers goa'uld) ne sont pas comptés comme des défauts.

## Ordre conseillé

| Lot | Constats | Ce que cela change |
|---|---|---|
| 1 | C01, C04, C05, C06, C07, C08, C16, C17 | Corrections techniques, sans effet voulu sur l'équilibrage |
| 2 | C03, C10, C11, C20 | Son et effets visuels, à écouter et à regarder |
| 3 | C02, C09, C13, C14 | Objets et réglages, à décider avec vous |
| 4 | C12, C21 | Enregistrement dans Git et nettoyage |

Les scripts de contrôle sont dans `scripts/` (mode d'emploi : `scripts/LISEZMOI.md`).
