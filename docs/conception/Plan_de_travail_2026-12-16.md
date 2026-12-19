# SGR2 Lore & Balance Overhaul : plan de travail

16/12/2026, mod en version 8.9.14. Ce plan reprend les pistes que tu as gardées de l'audit du jour (`Audit_et_evolutions_2026-12-16.md`) et les décisions prises ensemble. Les codes (T3, E1, V3…) sont ceux de l'audit.

Repères :
- **Charge** : S (une heure ou moins), M (une demi-journée), L (plusieurs jours).
- **Qui** : toi, moi (Claude) ou Codex.
- Chaque paquet garde son script de restauration, son contrôle par le vérificateur et son bilan. Rien n'est installé sans ta demande, et toujours jeu fermé.

---

## 1. En bref

| # | Étape | Qui | Charge |
|---|---|---|---|
| 0 | Session de test des versions 8.9.8 à 8.9.14, puis lecture des journaux | toi, puis moi | S |
| 0 bis | Paquet 8.9.15 : correctifs du test du 16/12 (plantage du Hor'kesh, erreurs de chargement lucianiennes) | moi | S |
| — | En parallèle, dès maintenant : outil de suivi, descriptions des unités, idées de recherches | Codex | M à L |
| 0 ter | Paquet 8.9.16 : canons à rail tau'ri moins chargés (5 coups par seconde) | moi | S |
| 0 quater | Paquet 8.9.17 : Prométhée, grilles et fenêtres bouchées, réacteurs lumineux | moi | S |
| 0 quinquies | Paquet 8.9.18 : Prométhée, retouches des réacteurs et des faces | moi | S |
| 1 | Paquet 8.9.19 : ménage, retrait du PNJ Tok'ra, images manquantes (tâches programmées, voir Travail_programme\Journal.md) | moi | S |
| 2 | Outil de suivi relu et branché, onglet Équilibrage, grille cible | Codex, puis moi | M |
| 3 | Équilibrage par étapes : cinq paquets, un test entre chaque | moi, puis toi | L |
| 4 | Visuels : structures ori, peau asurane, extracteurs, superporte | moi | L |
| 5 | Contenu : nouvelles recherches, vaisseaux héros, portraits et écrans | moi | L |
| 6 | PNJ : Nation jaffa libre, Aschen hostiles, apparitions | moi | M |
| 7 | Descriptions des unités intégrées | Codex, puis moi | M |

Pendant que tu testes une étape d'équilibrage, je prépare les planches d'aperçu des visuels, sans rien installer.

---

## 2. Décisions prises le 16/12

| Sujet | Décision |
|---|---|
| Outil de suivi | Page HTML locale, hors ligne, régénérée à chaque paquet. Vues par élément du jeu et par faction, plus un onglet Équilibrage. |
| Tests | Tu testes 8.9.8 à 8.9.14 avant le prochain paquet. |
| Images manquantes (T4) | Agrandissement des images existantes. |
| Ressources de départ (E1) | Toutes les factions à 4 500 crédits, 950 métal, 850 cristal. |
| Philosophie d'équilibrage | Équité sur une partie entière, avec un moment fort différent pour chaque faction. |
| Adversaire visé | L'IA en solo : chaque faction doit être bien jouée par l'IA. |
| Ampleur | Barème commun par catégorie, un paquet par catégorie, un test entre chaque. |
| Titans (A2) | Plus chers et plus tardifs. |
| Arbres de recherche (E4) | Rattraper SGR2 : environ 45 recherches de plus pour les Tau'ri, les Ori et les Asurans. Tous types. Idées tirées de l'encyclopédie Stargate Fusion. |
| Structures ori (V3) | Style du pilote validé. On fait les neuf autres modèles. |
| Asurans (V4) | Métal sombre, lueurs rouges. Pilote sur deux vaisseaux d'abord. |
| Extracteurs (V7) | Nouveaux modèles simples, dans le style de chaque faction. |
| Superporte | Modèle du mod Stargate Empire at War. Je cherche le lien, tu valides avant tout téléchargement. |
| Portraits (V6) | 3 à 4 par faction. |
| Héros (G2) | Les vaisseaux nommés deviennent uniques. Une version générique de leur classe reste constructible en série. Déblocage par une recherche, puis construction au chantier. Reconstructible s'il est détruit. |
| Tok'ra (G4) | Annulé. Les fichiers du PNJ sont retirés. La recherche et la nacelle tau'ri restent. |
| Nation jaffa libre | PNJ de réputation, avec les vaisseaux goa'uld tels quels. |
| Aschen | Ils deviennent un PNJ hostile. |
| Apparition des PNJ | Plus fréquente, toujours au hasard. |
| Descriptions (X2) | Informations de rôle sur l'unité, par exemple « vaisseau lourdement armé, capable de tenir une position seul ». Pas de citation de lore. |
| Codex | Outil de suivi, descriptions, idées de recherches. Il écrit à part, je relis et j'emballe. |

---

## 3. Le détail, étape par étape

### Étape 0 · Ta session de test (toi, S)

- Elle suit la fiche de test, parties E, F et G (versions 8.9.8 à 8.9.14).
- Ce qui compte le plus :
  - le chargement sans plantage ;
  - la nouvelle peau des vaisseaux tau'ri ;
  - les images de recherche des huit factions ;
  - l'Alliance lucienne.
- Ensuite, je lis les journaux (A1) : plantages, erreurs, et ce que l'IA construit (titans, capacités, raids luciens).
- En cas de plantage, chaque paquet a son script de retour arrière : on remonte version par version.

### En parallèle · Les trois tâches de Codex (Codex, dès maintenant)

Aucune ne touche au mod : Codex peut commencer avant ta session de test. Les consignes complètes sont dans `SGR2_Ameliorations\Codex\` :
- **A · Outil de suivi** : `Brief_A_Outil_de_suivi.md` ;
- **B · Descriptions des unités** : `Brief_B_Descriptions_unites.md` ;
- **C · Idées de recherches** : `Brief_C_Idees_recherches.md`.

Pour chaque tâche :
- tu colles le contenu du fichier dans Codex ;
- Codex écrit uniquement dans `Downloads\SGR2_Codex\` ;
- quand il a fini, tu me le dis : je relis, je corrige et j'intègre.

Si l'utilisation de Codex s'épuise en route, chaque consigne prévoit des livraisons partielles, faction par faction.

### Étape 0 bis · Paquet 8.9.15, correctifs du test (fait le 16/12 au soir)

Voir `Downloads\SGR2_8.9.15\Bilan_8.9.15.md`. Plantage à la création du Hor'kesh (le même que depuis la 8.9.0), erreurs de chargement de l'Alliance lucienne. Coques transparentes du BC-304 et du Prométhée : faces à l'envers des modèles Sketchfab, corrigées dans le même paquet après la capture d'écran.

### Étape 0 ter · Paquet 8.9.16, canons à rail tau'ri (fait le 16/12 au soir)

Voir `Downloads\SGR2_8.9.16\Bilan_8.9.16.md`. En 8.9.15 les canons tau'ri passaient en flux continu avec le son TEC ; jugé trop violent, ramené à 5 coups par seconde.

### Étape 0 quater · Paquet 8.9.17, Prométhée (préparé le 16/12 au soir)

Voir `Downloads\SGR2_8.9.17\Bilan_8.9.17.md`. Doublure intérieure sombre (fentes des grilles et fenêtres), tuyères lumineuses, flamme de réacteur.

### Étape 0 quinquies · Paquet 8.9.18, Prométhée (préparé le 16/12 au soir)

Voir `Downloads\SGR2_8.9.18\Bilan_8.9.18.md`. À partir de l'étape 1, le travail est fait par des tâches programmées : `SGR2_Ameliorations\Travail_programme\Journal.md`.

### Étape 1 · Paquet 8.9.19, le ménage (moi, S)

- **T3 · Nettoyage :**
  - 186 textures orphelines (153 Mo), dont les 88 anciennes textures tau'ri ;
  - les clés de texte de test `foo` et `bar` ;
  - les sous-dossiers vides.
- **Tok'ra :**
  - je retire les fichiers du PNJ désactivé (joueur PNJ, récompenses, base secrète, objets) et leurs textes ;
  - je vérifie d'abord qu'aucun autre fichier ne les cite ;
  - la recherche tau'ri « Échange de renseignement Tok'ra » et la nacelle de capteurs restent.
- **T4 · Images manquantes :**
  - variantes 150 % et 200 % des images de bulle de 25 unités, par agrandissement ;
  - icônes de mauvaise taille redimensionnées.
- **Contrôle :** vérificateur à 0 erreur et 0 avertissement d'image.

### Étape 2 · Outil de suivi et tableau d'équilibrage (Codex, puis moi, M)

- Je relis l'outil de Codex et je le branche sur mes paquets : il se régénère à chaque nouvelle version.
- J'ajoute l'onglet **Équilibrage**. Pour chaque unité, il montre :
  - coût, ravitaillement, points de vie, blindage, boucliers, dégâts par seconde et portée ;
  - l'écart à la grille cible de sa catégorie.
- Je te soumets deux choses à valider :
  - la **grille cible** par catégorie : fourchettes de coût, de résistance et de dégâts ;
  - les **moments forts** de chaque faction, proposés ci-dessous.

Moments forts proposés, à valider :

| Faction | Moment fort | Pourquoi |
|---|---|---|
| Goa'uld | début | Ha'tak nombreux et bon marché, Jaffa en masse |
| Ba'al | début et milieu | clones et ruse : nombreux et rapides |
| Wraith | début et milieu | essaims de chasseurs, régénération |
| Ori | milieu | Croisade, Prieurs, propagation de la foi |
| Asurans | milieu | réplication : la flotte grossit vite |
| Asgard | milieu et fin | peu de vaisseaux, chers et très puissants |
| Tau'ri | fin | technologies asgard et anciennes récupérées |
| Anciens | fin | faibles au départ, puis drones et E2PZ |

### Étape 3 · Équilibrage par étapes (moi, puis tes tests, L)

Un paquet par catégorie, et une partie de test entre chaque :

| Paquet | Contenu | Signaux de l'audit à traiter |
|---|---|---|
| 1 | Ressources de départ, frégates et corvettes | Départ : toutes les factions à 4 500 / 950 / 850 (les Wraith passent de 1 050 / 750 à 950 / 850). Corvettes asurans et wraith : 2 à 5 fois plus de dégâts par unité de coût que les autres. |
| 2 | Croiseurs | Ceux des Anciens et des Asurans coûtent 2 à 3 fois plus que les autres et pèsent 75 de ravitaillement. |
| 3 | Capitaux | Ceux des Tau'ri ont 2,1 points de vie par unité de coût, contre 1,1 à 1,7 ailleurs. |
| 4 | Titans | Plus chers et débloqués plus tard (A2). Le titan goa'uld fait 1,5 fois plus de dégâts par coût que le suivant ; celui des Anciens très peu ; celui des Wraith est le plus fragile. |
| 5 | Structures et défenses | Selon le tableau d'équilibrage. |

À chaque étape :
- je vérifie que les modèles de flotte de l'IA restent cohérents avec les nouveaux coûts ;
- je lis ses journaux après ton test.

### Étape 4 · Visuels (moi, L)

Pour chaque chantier : une planche d'aperçu, ton accord, puis le paquet.

- **V3 · Structures ori (M).** Neuf modèles pour dix structures, dans le style du laboratoire civil :
  - chantiers de frégates, de capitaux, exotique et de titans ;
  - laboratoire militaire, plateforme de réparation, port commercial, inhibiteur de saut ;
  - extracteurs de métal et de cristal, qui partagent un modèle.
  - Repéré au passage, hors de ta liste : les vaisseaux constructeurs ori et asgard utilisent eux aussi le modèle Advent. Je peux les ajouter si tu veux.
- **V4 · Peau asurane (M).** Métal sombre, lueurs rouges, avec l'outil d'habillage des Tau'ri. Pilote sur deux vaisseaux, puis les onze.
- **V7 · Extracteurs (M).** Nouveaux modèles simples :
  - une pyramide pour les Goa'uld (Ba'al utilise les mêmes) ;
  - des lignes lisses pour les Asgard ;
  - des cristaux pour les Anciens.
  - Ceux des Ori sont dans V3.
- **Superporte ori (M à L) :**
  - je cherche le mod Stargate Empire at War qui contient la superporte et je te propose le lien. Rien n'est téléchargé sans ton accord ;
  - le modèle appartient à une autre équipe, comme les 28 modèles Empire at War déjà dans le mod : il reste dans ton mod local, sans publication ;
  - pour les anneaux qui tournent, je vérifie d'abord que le moteur sait animer une pièce de modèle. Sinon, la superporte reste fixe.

### Étape 5 · Contenu (moi, L)

- **E4 · Nouvelles recherches (L) :**
  - point de départ : la liste d'idées de Codex (tâche C), que tu valides ;
  - environ 45 recherches de plus par faction : Tau'ri (118 aujourd'hui), Ori (112) et Asurans (111), pour arriver vers 160 chacune ;
  - tous types : technologies du lore, capacités de vaisseaux, économie et planètes, déblocage d'unités ;
  - images de la série depuis Stargate Fusion, comme en 8.9.13 ;
  - un paquet par faction.
- **G2 · Vaisseaux héros (M à L) :**
  - un seul exemplaire, une capacité signature et un portrait ;
  - débloqué par une recherche, construit au chantier de capitaux, reconstructible s'il est détruit ;
  - les vaisseaux nommés qui existent déjà deviennent ces héros, et une version générique de leur classe reste constructible en série ;
  - je mets à jour les modèles de flotte de l'IA pour qu'elle garde des classes constructibles en série.

  Liste à valider au début de l'étape :

  | Faction | Existe déjà, devient unique | À créer |
  |---|---|---|
  | Tau'ri | Dédale, Apollo, Odyssée | Hammond |
  | Goa'uld | vaisseaux d'Apophis, de Ra et de Sokar, titan d'Anubis | — |
  | Ba'al | titan de Ba'al | — |
  | Asgard | O'Neill, Daniel Jackson | — |
  | Wraith | — | ruche de Todd |
  | Ori | — | vaisseau d'Adria |
  | Anciens | — | Orion |
  | Asurans | — | croiseur d'Oberoth |

  Pour les titans d'Anubis et de Ba'al, je vérifie s'ils sont déjà limités à un exemplaire par les règles du jeu.
- **V6 · Portraits et écrans (M) :**
  - 3 à 4 portraits par faction, soit une trentaine ;
  - une scène par faction pour l'écran de choix ;
  - des écrans de chargement ;
  - images de la série depuis Stargate Fusion, usage local ;
  - les portraits remplacent `Tauri0` et `Ori0`, qui génèrent des avertissements.

### Étape 6 · PNJ (moi, M)

Un paquet à part : un nouveau PNJ a déjà fait planter le chargement (Tok'ra, 8.9.3).

- **Nation jaffa libre :**
  - PNJ de réputation, construit sur le modèle des Tollan, qui fonctionne ;
  - on gagne sa faveur par des missions et des dons ;
  - en échange : vaisseaux jaffa à louer (modèles goa'uld tels quels), troupes, bonus contre les Goa'uld et les Ori.
- **Aschen :** ils passent du côté des PNJ hostiles, comme les Nakai et la Croisade ori.
- **Apparition :** chances plus élevées pour tous les PNJ Stargate, toujours au hasard.

### Étape 7 · Descriptions des unités (Codex, puis moi, M)

- Codex propose une description de rôle pour chaque unité (tâche B). Exemple : « Vaisseau lourdement armé, capable de tenir une position seul. Lent, il craint les bombardiers. »
- Tu valides d'abord un échantillon (les Tau'ri).
- Je les intègre après l'équilibrage, pour que les rôles collent aux chiffres finaux, et j'ajoute celles des héros.

---

## 4. Points techniques à vérifier avant chaque chantier

| Sujet | Ce que je vérifie | Si ça ne marche pas |
|---|---|---|
| Anneaux de la superporte | Le moteur sait-il animer une pièce d'un modèle ? | Superporte fixe |
| Héros à un exemplaire | Le champ qui limite une unité à un exemplaire | Coût très élevé et ravitaillement lourd |
| Nation jaffa | Un PNJ de réputation peut-il donner des bonus contre une faction précise ? | Bonus de combat généraux |
| Aschen hostiles | Passer un PNJ ami en hostile sans plantage au chargement | On en parle avant de toucher à autre chose |
| Ressources de départ | Le salon de partie utilise-t-il les valeurs propres à chaque faction ? | On compense par les revenus |
| 45 recherches de plus | L'écran de recherche a-t-il la place, par domaine et par palier ? | Répartition sur les domaines les moins remplis |
| Portraits | Nombre et format des portraits par faction | — |

---

## 5. Ce qui reste écarté pour l'instant

Ces pistes de l'audit n'ont pas été retenues. Elles restent décrites dans l'audit si tu veux y revenir :
- **Technique :** T2 (traque du plantage `0x953F1E`, sauf s'il revient pendant tes tests), T5 (surveillance des mises à jour de SGR2), T6 (mods mod.io inutiles).
- **Visuels :**
  - V1 (images de bulle du Ha'tak, des BC-304 et du Prométhée, qui montrent encore les anciens modèles) ;
  - V2 (autres peaux), V5 (peau de l'Alliance lucienne), V8 (modèles encore à trouver) ;
  - autres animations (cristaux ori, hangars wraith).
- **Gameplay :**
  - G1 (mécaniques de faction), G3 (réseau de Portes), G4 (Tok'ra, annulé) ;
  - autres puissances mineures (Geniis, Nox, Furlings…) ;
  - G6 (cartes du lore), G7 (scénarios), G8 (artefacts), G9 (diplomatie).
- **Divers :** X3 (noms), X4 (version anglaise), H1 (sons), O1 à O4 (Git, archivage, outillage), P1 et P2 (publication).

---

## 6. Ce qui t'attend, toi

- Coller les trois consignes dans Codex (A, B et C), quand tu veux.
- Ta session de test.
- Valider au fil de l'eau :
  - la grille cible et les moments forts ;
  - les planches d'aperçu (Ori, Asurans, extracteurs, superporte) ;
  - le lien du mod Empire at War, avant téléchargement ;
  - la liste des recherches proposée par Codex ;
  - la liste des héros ;
  - un échantillon des descriptions.

## 7. Ce que je ne fais pas

- Lancer le jeu.
- Télécharger un fichier sans ton accord.
- Installer sans ta demande.
- Contacter quelqu'un à ta place.

Les images de la série et les modèles d'autres équipes restent dans ton mod local.
