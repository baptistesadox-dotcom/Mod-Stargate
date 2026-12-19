# SGR2 8.1.6 · Ha’tak et modèles d’Empire at War

Correctif local installé le 13 décembre 2026. **Sept unités modifiées.** La cause la plus plausible sur le Ha’tak est une catégorie de ciblage inconnue du moteur. La disparition du crash reste à confirmer. Cette intervention se limite à l’examen des fichiers, des journaux et des rapports de plantage existants, sans lancer Sins II ni de tests.

## Ce que montre le dernier incident

La session 17904 a chargé la 8.1.5 avec Stargate Races 2 0.471a et M.E.M Framework 0.225a. Le journal enregistre des commandes de construction à 21 h 50 min 18,691 s, 23,672 s et 26,166 s, heure de Paris. À 26,372 s, la flotte asurane comporte deux corvettes et trois croiseurs. Le dernier instantané ne distingue pas les modèles de croiseur. L’ordre ne donne pas le nom de l’unité.

Le rapport mémoire de 21 h 50 min 29 s contient une exception C++ `std::out_of_range`. Cette famille d’erreur peut venir de plusieurs accès à des données absentes. Une partie de la pile d’appels est commune à la session 23988 de la 8.1.3. La séquence diffère du plantage lors de la production de l’Essaim araignée. Aucun élément ne permet d’attribuer l’exception avec certitude à un effet, à une capacité ou à un maillage précis.

## Cinq catégories de ciblage corrigées

Dans les fichiers `.unit`, le champ `ai_attack_target.attack_target_type` indique comment les autres unités classent cette cible. Le fichier du jeu [attack_target_type.uniforms](C:/Program%20Files%20%28x86%29/Steam/steamapps/common/Sins2/uniforms/attack_target_type.uniforms) contient 19 catégories. Les deux dépendances actives n’y ajoutent ni `cruiser` ni `frigate`. Cinq unités importées employaient ces valeurs dans le champ de ciblage. Le classement peut influencer les priorités de l’IA.

| Unité | Avant | Après | Choix retenu |
|---|---|---|---|
| Ha’tak infecté | cruiser | heavy | Même catégorie que le Ha’tak goa’uld de Stargate Races 2 |
| Beliskner infecté | cruiser | heavy | Croiseur lourd de combat |
| Croiseur porte-chasseurs aschen | cruiser | carrier | Transporte deux escadrilles, comme les porte-chasseurs du jeu |
| Frégate générationnelle voyageur | cruiser | heavy | Classée comme croiseur de combat dans le jeu |
| Escorteur nomade voyageur | frigate | light | Escorte légère |

Les classes de construction, filtres d’unité, coûts, dégâts et points de vie restent inchangés. Le Ha’tak conserve son marqueur de carte `pip_type = cruiser`. Cette valeur est cohérente pour l’affichage. La correction de la 8.1.5 concernait les marqueurs des corvettes.

## Deux incohérences distinctes

- **Croiseur de bataille réplicateur.** Les trois sorties de hangar héritées de l’ancien modèle se trouvaient à environ 814, 409 et 409 unités du centre pour une coque de rayon 310. Les trois nouvelles positions suivent les surfaces relevées dans le modèle glTF converti. Les orientations et le nombre de hangars sont conservés. Le rendu des départs et des retours reste à confirmer visuellement.
- **Cuirassé-Blocs.** Son générateur retire explicitement le hangar. Les dix niveaux d’expérience accordaient encore deux à quatre places d’escadrille inutilisables. Ces bonus ont été retirés. Les autres bonus restent en place.

## Périmètre du relevé

Le [registre de conversion](C:/Users/bapti/.gemini/antigravity/brain/5a87536b-56a4-4542-867f-7b83487417f4/scratch/converted_models_meta.json) recense 25 fichiers ALO pour 28 modèles de jeu. Un fichier voyageur a fourni trois échelles et l’araignée deux variantes. Le relevé comprend 9 réplicateurs, 6 unités aschen, 3 voyageuses et 10 tau’ri.

Les correspondances entre unités, apparences, modèles, dimensions, marqueurs, classes de cible, hangars, capacités et matériaux ont été examinées. Les mesures de sommets, triangles et coordonnées UV proviennent du [relevé géométrique antérieur](C:/Users/bapti/Downloads/Audit_SGR2_2026-12-13/Donnees/Modeles.csv). Les tailles des modèles principaux correspondent au registre de conversion. Les 66 matériaux des coques renvoient à 155 textures DDS distinctes, soit 227,9 Mio sur disque. Aucune référence de texture de coque manquante relevée. Les 23 modèles de bouclier importés disposent de leur matériau. La mine tau’ri réutilise un bouclier asgard de SGR2.

Le Ha’tak compte 29 660 triangles, 3 matériaux et 12 textures distinctes. Les deux points prioritaires pour une future optimisation graphique sont le Beliskner à 70 488 triangles et la station d’astrophysique à 23 matériaux pour 56 textures. Ces chiffres ne suffisent pas à expliquer le plantage. Aucun fichier graphique n’a été remplacé.

| Fichier | Contenu |
|---|---|
| [Inventaire des 28 modèles](Inventaire_Empire_at_War.csv) | Source ALO, unité, maillage, géométrie, capacités et décision par modèle |
| [Matériaux](Materiaux_Empire_at_War.csv) | Lien entre coques, matériaux et cartes de texture |
| [Textures](Textures_Empire_at_War.csv) | Dimensions, format, niveaux de détail, taille et unités utilisatrices |

## Installation et conservation

Le dossier [Correctif](Correctif) contient les sept unités, les métadonnées et les deux fichiers de profil mis à jour. Les fichiers précédents sont dans [Sauvegarde_8.1.5](Sauvegarde_8.1.5). Il s’agit de sauvegardes partielles. Le rapport mémoire y est privé. Les fichiers de partie et les dépendances sont restés intacts.

Pour revenir en arrière, jeu fermé, recopier les sept fichiers de `Sauvegarde_8.1.5/SGR2_Lore_Overhaul/entities` dans le dossier `entities` du mod actif, puis restaurer `.mod_meta_data`. Rétablir la version 8.1.5 pour ce mod dans les profils en conservant les éventuels changements ultérieurs.

Les scripts historiques d’import de Gemini restent intacts. En cas de nouvel import, les scripts `apply_step5_aschen.js`, `apply_step6_travelers.js` et `apply_step7_replicators.js` peuvent réintroduire les anciennes valeurs. Lors de la génération, garder les choix de la colonne « Après » dans `targetType`, et conserver `filterType` pour la classe de vaisseau.
