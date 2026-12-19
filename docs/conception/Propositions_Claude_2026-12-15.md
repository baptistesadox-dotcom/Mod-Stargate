# SGR2 Lore & Balance Overhaul : pistes d'amélioration

Rédigé par Claude le 15/12/2026, à partir de la version 8.9.3 installée, de SGR2 0.471a et de Sins II 2.20 (build 333).
Ce document complète la feuille de route de Codex (`Feuille_de_route.md`, 69 propositions). Il ne la répète pas. Quand une idée la recoupe, le code Codex est indiqué entre crochets, par exemple [CR01].

Annexes dans le même dossier :
- `Annexe_images_recherches_modules.csv` : chaque recherche et chaque module, avec son image et l'origine de cette image.
- `Annexe_modeles_3D.csv` : 280 vaisseaux et structures, avec leur maillage, sa source et la résolution de leurs textures.

---

## 1. Ce qu'il faut retenir

1. **Les deux crises et le convoi n'ont jamais tourné.** Les trois scripts Lua du mod ne sont pas chargés par le jeu (section 3). Cela répond à la question [CR01] de Codex.
2. **81 % des recherches affichent une image du jeu de base** (Advent, Vasari ou TEC). C'est aussi le cas de 45 % des modules. Il faudrait 356 images différentes pour les remplacer toutes. L'extension Blender déjà installée sait produire ces images à partir des modèles.
3. **Les modèles les plus datés sont ceux des Tau'ri, des Ori, des Asurans et des Wraiths.** Les Goa'uld et les Asgard sont déjà en bon état. Onze structures ori utilisent encore des modèles Advent du jeu de base.
4. **Les modèles gratuits en ligne ne couvrent qu'une partie des besoins.** J'ai trouvé 23 vaisseaux Stargate téléchargeables sur Sketchfab, dont 15 sous licence CC BY. Ils concernent surtout des Goa'uld et des vaisseaux déjà bien texturés. Pour les Ori, les Asurans et la plupart des Tau'ri, qui sont les plus datés, je n'ai rien trouvé d'utilisable.
5. **Plusieurs fonctions récentes du moteur ne sont pas exploitées.** C'est le cas des personnalités d'IA par faction, des artefacts de planète, des pirates (qui pourraient devenir l'Alliance lucienne), de l'animation des pièces de maillage, du temps de recharge passif et de la limite des boucliers en surplus.
6. **Avant toute publication, il faudra régler une question de droits.** Le mod contient 410 sons de SGR1 et 10 entités qui reprennent des modèles « EaW ». Il dépend aussi de ressources de SGR2, dont le ReadMe interdit la reproduction sans permission.

Ordre conseillé : **stabiliser → images → modèles → contenu → IA et équilibrage → ambiance → publication.** Les images viennent tôt parce qu'elles sont très visibles et qu'elles présentent peu de risque de crash : ce sont des PNG et un champ JSON par entrée.

---

## 2. Constats chiffrés

### 2.1 Images des recherches et des modules

Ces chiffres portent sur l'ensemble fusionné de SGR2 et du mod : 996 recherches et 367 modules.

| Champ | Entrées | Image du jeu de base | Image Stargate partagée | Image Stargate unique |
| --- | ---: | ---: | ---: | ---: |
| Recherche, illustration d'infobulle | 936 | **756 (81 %)** | 123 | 57 |
| Recherche, icône | 991 | 787 | 137 | 67 |
| Module, illustration d'infobulle | 339 | **153 (45 %)** | 167 | 19 |
| Module, icône | 367 | 192 | 153 | 22 |

- Les 756 recherches concernées n'utilisent que **258 images différentes**. Les 153 modules en utilisent **98**.
- Images les plus réutilisées : l'usine de starbase TEC (19 fois), le saut de phase TEC (14 fois), le revenu du port commercial (14 fois) et la suppression culturelle Advent (13 fois).
- Images de base par faction (illustrations de recherche distinctes) : Asgard 124, Anciens 115, Goa'uld 97, Wraiths 76, Tau'ri 50, Asurans 47, Ori 43.
- Formats en usage, en PNG avec trois échelles :
  - icône de recherche : 85 × 40, 128 × 60 et 170 × 80 ;
  - illustration d'infobulle : 459 × 216, 689 × 324 et 918 × 432.

### 2.2 Modèles 3D

J'ai analysé 280 unités et structures des sept factions jouables.

- **Source du maillage** : SGR2 pour 141, le mod pour 117 et le jeu de base pour 22.
- **Résolution de la texture de couleur la plus grande** : 512 px pour 29, 1024 px pour 94, 2048 px pour 114 et 4096 px pour 43. C'est un indicateur d'âge, pas un jugement sur la forme du modèle.
- **Vaisseaux hors structures dont la texture fait 1024 px ou moins** :

| Faction | Vaisseaux concernés |
| --- | ---: |
| Tau'ri | **24 sur 30** |
| Ori | **14 sur 18** |
| Wraiths | 11 sur 20 |
| Asurans | 12 sur 25 |
| Anciens | 9 sur 28 |
| Asgard | 2 sur 22 |
| Goa'uld | 2 sur 22 |

- **Capitaux en 1024 px ou moins** : Achille, Excalibur, Poséidon, Scorpion, Concordia, Prométhée, Arche ori, Expurgation, vaisseau du Prieur, croiseur de bataille réplicateur et Antaeus. Le cuirassé réplicateur n'a que 512 px.
- **Autres vaisseaux en 512 px** : F-302, éclaireur et vaisseau colonial tau'ri, chasseur et bombardier ori, drones des Anciens, destroyer wraith, essaim et araignée réplicateurs.
- **Modèles du jeu de base** : 11 structures ori (chantiers, laboratoires, port commercial, plateforme de réparation, inhibiteur et chantier de titan, tous Advent). S'y ajoutent les constructeurs asgard et ori ainsi que les extracteurs de toutes les factions.
- **Imports « EaW »** : le bombardier F-302 et 9 structures tau'ri, dont Midway.
- **Retouches de Codex (8.5 à 8.9)** : 38 entités ont un matériau sgr85 à sgr89. Sur les capitaux tau'ri retouchés, les textures sont restées en 1024 px.

### 2.3 Fonctions du moteur

| Fonction | Jeu de base | SGR2 et mod | Commentaire |
| --- | --- | --- | --- |
| Personnalités d'IA | 7 variantes ARES (boom, rush, turtle, dominate…) | 1 seule (`sgr87_coordination`) | La 2.10.10 et la 2.20 ont ajouté des réglages par personnalité |
| Artefacts de planète | 13 références dans le générateur | Générateur non modifié | Les artefacts restent ceux du jeu de base, Advent et TEC |
| Pirates | Faction et événement Lua | Absents des générateurs SGR | L'événement `pirate_incursion` ne s'active donc jamais |
| Recharge passive (2.01) | 4 fichiers | 0 | |
| Limite des boucliers en surplus (2.10.10) | 4 fichiers | 0 | |
| Animation de pièces de maillage (2.0) | 122 fichiers | 64 | Déjà employée, mais peu |
| Camouflage et détection (2.0) | 95 fichiers | 104 | Déjà bien employés |
| Musique | `music.uniforms` modifiable | Aucune musique propre | |
| Cartes | Éditeur en jeu depuis la v1.55 | 3 scénarios (`sgr87_routes_2/4/6`) | |
| Langues | — | Anglais et français | |

---

## 3. Stabiliser d'abord

### S1 · Installer la 8.9.4
Le correctif est prêt dans `Downloads\SGR2_8.9.4`, avec un script d'installation et un script de restauration testés. Il corrige deux valeurs que le moteur ne connaît pas. **Charge : très faible. Qui : toi ou moi, sur ton accord.**

### S2 · Faire charger les événements Lua, ou s'en passer
**Décision du 15/12/2026 : abandonné.** On laisse tomber les événements scriptés. La Croisade ori (8.9.6) reste une simple faction mineure, tirée au sort comme les autres.

**Constat.** Les 420 démarrages consignés dans `%LOCALAPPDATA%\sins2\logs` indiquent tous « Loading event scripts from 'C:\…\Steam\…\Sins2\scripts' », c'est-à-dire le dossier du jeu. Aucun journal ne mentionne `sgr86_convoy`, `sgr_crisis_ori_crusade` ni `sgr_crisis_replicator_swarm`. Pourtant, le moteur consigne chaque script qu'il charge : `pirate_incursion` et `test_event` apparaissent 807 fois avec « returned false » et 17 fois avec « returned true ». Les scripts sont correctement écrits (ils appellent `require("event_metadata")` et `Get_event_metadata`), mais le jeu ne va jamais les chercher. L'exécutable contient aussi un filtre « not in allowed set ».
**Conséquence.** La Croisade ori, l'Essaim réplicateur et le convoi n'ont jamais tourné. Les propositions [CR02], [CR03] et [CR04] de Codex portent donc sur un contenu que personne n'a encore vu en jeu.
**Deux voies :**
- (a) Demander sur le fil de questions-réponses des moddeurs du forum officiel si un mod peut livrer ses propres événements en 2.20. Copier les scripts dans le dossier du jeu est déconseillé par Stardock, et une mise à jour de Steam les effacerait.
- (b) Réécrire les crises avec des mécaniques de données : opérations spéciales, récompenses de PNJ et buffs de joueur à minuterie. C'est moins souple, mais c'est sûr.

**Charge : M. Qui : moi pour l'analyse et la réécriture, toi pour poser la question sur le forum.**

### S3 · Trancher le cas des Tok'ra
Ils étaient présents dans 7 chargements plantés sur 7 et absents des 18 sessions réussies. Ils ont été retirés du générateur, mais `sgr_npc_tokra_attack_ships` et `sgr_npc_tokra_teltak_raid` subsistent. Il faut soit les supprimer complètement, soit les réintroduire un par un dans une version de test que tu lances. [DI02] dépend de ce choix. **Charge : M.**

### S4 · Valider contre les schémas officiels
Les schémas JSON ont été régénérés en 2.20 (dépôt `StardockCorp/sins2modtools`). Un validateur automatique lancé avant chaque version éviterait que des erreurs comme A1 et A2 reviennent. Il prolonge [ST01]. **Charge : S. Qui : moi.**

---

## 4. Images des modules et des recherches

### Les options et leurs limites

| Option | Rendu | Droits | Verdict |
| --- | --- | --- | --- |
| **A. Rendus Blender des modèles du mod** (extension `sins2-blender-extension`, déjà installée) | Réaliste et cohérent avec le jeu. L'extension produit directement des images de 918 × 432 | Libres pour nos propres modèles. Pour un modèle de SGR2, il faut l'accord de la SGR Mod Team, car leur ReadMe interdit toute reproduction | **Oui** pour les unités, structures et modules qui ont un modèle |
| **B. Cartes composées par script** : fond aux couleurs de la faction, sujet (rendu ou pictogramme) et glyphe | Stylisé et homogène | Aucun problème | **Oui** pour les recherches abstraites (économie, culture, boucliers…) |
| C. Images générées par IA | Peint et rapide | Selon la presse, Stardock a retiré les illustrations IA du jeu en 2026. Nexus Mods impose de le signaler depuis novembre 2026 | Possible en complément, à signaler, mais mal reçu par une partie de la communauté |
| D. Captures de la série | Fidèle | Propriété d'Amazon MGM, aucune diffusion possible | **Non**, sauf pour ta version personnelle |
| E. Captures en jeu prises par toi | Réaliste | Mêmes règles que A | Dépannage |

### I1 · Construire le générateur de cartes de recherche
Le principe est une palette et un cadre par faction :
- Tau'ri : acier et bleu froid ;
- Goa'uld : or et grès ;
- Asgard : blanc et bleu ;
- Anciens : ambre et turquoise ;
- Wraiths : vert organique ;
- Ori : blanc et flamme dorée ;
- Asurans : gris et rouge.

Il faut aussi une quarantaine de thèmes : boucliers, coque, armure, dégâts, portée, réparation, métal, cristal, crédits, culture, commerce, vitesse de recherche, ravitaillement, saut de phase, défenses, chasseurs, capitaux, titans, amélioration planétaire, etc.
Le thème de chaque recherche serait déduit de son identifiant, puis je te donnerais la liste à relire.
Sept factions et une quarantaine de thèmes donnent environ 280 images. Ce serait moins que les 571 couples faction et image actuels, et chaque recherche aurait une image cohérente avec sa faction.
Le script exporte d'abord la plus grande taille, puis les échelles 150 et 100, sous les noms attendus par le jeu. **Charge : M. Qui : moi.**

### I2 · Faire un pilote avec les Tau'ri
Il s'agit de 50 images de recherche et des modules tau'ri. Ce lot servirait à valider le style en jeu avant de produire toutes les images. Tu regardes le résultat dans les menus ; moi, je ne lance pas le jeu. **Charge : S.**

### I3 · Rendre les unités, structures et modules
Pour cela, on utilise l'outil « Render Scene » de l'extension Blender (préréglage d'infobulle à 918 × 432) avec un éclairage et un fond communs. On commence par les 98 images de base des modules et par les structures ori. Pour les modèles de SGR2, il faut d'abord leur accord (voir P2). **Charge : M.**

### I4 · Supprimer les doublons visibles
Les 123 recherches et 167 modules qui partagent une même image Stargate devraient recevoir une variante, par exemple un recadrage ou un pictogramme de rang. **Charge : S.** Ce point recoupe [UI07] et [UI08].

### I5 · Contrôler les images
Ce contrôle automatique vérifie que chaque image référencée existe dans ses trois échelles, avec des dimensions multiples de 4. Il signale aussi les textures que plus rien n'utilise. Il y en a déjà 86, pour 16 Mio. **Charge : S.**

---

## 5. Modèles 3D

### 5.1 Ce qui existe gratuitement

Les données viennent de l'API publique de Sketchfab, consultée le 15/12/2026, avec le filtre « téléchargeable ». Les licences sont celles qu'affiche Sketchfab. Il faudra les revérifier au moment du téléchargement.

| Vaisseau | Auteur | Licence | Faces | Textures | Unité du mod visée | Budget du jeu |
| --- | --- | --- | ---: | :---: | --- | --- |
| Ha'tak | TaurWing | **CC BY** | 30 900 | oui | Ha'tak (croiseur, déjà en 4096 px) | 25 000, à réduire × 1,25 |
| Ha'tak Mark 3 | Ace_Fighter | CC BY-NC | 8 200 | oui | Ha'tak | 25 000, conforme |
| Ha'tak « inspired » | ska-ara | CC BY-NC-SA | 58 200 | oui | Ha'tak | à réduire × 2,3 |
| Al'kesh | wholock | **CC BY** | 2 500 | oui | Al'kesh (corvette, 2048 px) | conforme |
| Al'kesh | ska-ara | CC BY-NC-SA | 23 300 | oui | Al'kesh | à réduire (au plus 12 500, budget d'une frégate) |
| Planeur de la mort (2 modèles) | ska-ara | CC BY-NC-SA | 10 700 à 11 800 | oui | planeur (chasseur) | 2 000, à réduire × 5 |
| Vaisseau-mère d'Anubis | ska-ara | CC BY-NC-SA | 1 020 000 | oui | titan goa'uld | 225 000, à réduire × 4,5 |
| BC-304 | Ace_Fighter | CC BY-NC | 175 000 | oui | Dédale, Apollo, Odyssey (capitaux, déjà en 2048 px) | 75 000, à réduire × 2,3 |
| **Prométhée et Dédale** | smokda24 | **CC BY** | 486 500 | oui | **X-303 Prométhée (1024 px)** et BC-304 | 75 000 chacun, à réduire fortement |
| X-304 | merlincodes | **CC BY** | 4 900 | non | — | conforme, textures à faire |
| Croiseur wraith | tomkranis | **CC BY** | 2 600 | oui | **destroyer (512 px) ou croiseur de bataille (1024 px) wraith** | 25 000, conforme |
| Croiseur wraith (basse définition) | merlincodes | **CC BY** | 2 900 | non | croiseur wraith | conforme, textures à faire |
| Puddle Jumper | rossrobotics | **CC BY** | 9 600 | non | Jumper (chasseur, 1024 px) et Jumper furtif (corvette) | 2 000 pour le chasseur, à réduire × 4,8 |
| Cité-vaisseau Atlantis | merlincodes | **CC BY** | 15 800 | non | Atlantis (titan, déjà en 4096 px) | conforme, textures à faire |
| Cité-vaisseau Atlantis | Ace_Fighter | CC BY-NC | 9 500 | oui | Atlantis | conforme |
| Vaisseaux des Anciens (2 modèles) | merlincodes | **CC BY** | 1 400 à 1 700 | non | petites unités des Anciens | conforme |
| Destinée | vaportrash | CC BY | 3 100 000 | oui | Destinée | inachevé selon son auteur, inutilisable en l'état |

**Introuvables** sous une licence téléchargeable : Aurora, Hive wraith (il n'existe qu'un modèle pour l'impression 3D sur Printables et MakerWorld, sans textures), vaisseaux ori, O'Neill et Beliskner asgard, vaisseaux asurans et F-302. L'Aurora, le Hive et le Superhive sont déjà en 4096 px dans le mod, donc ce manque compte peu. Le vrai manque concerne les créations de fans de SGR2 chez les Tau'ri (Achille, Concordia, Excalibur, Poséidon, Scorpion, Arès, Héra, Hermès, Nyx, Phénix), ainsi que les vaisseaux ori et asurans. Aucun modèle libre ne peut exister pour ces créations.
TurboSquid, CGTrader et Free3D ont bloqué mes lectures automatiques. Je n'ai donc pas pu vérifier leurs conditions. Leurs licences « Royalty Free » interdisent en général de redistribuer les fichiers du modèle, ce que fait précisément un mod. Mieux vaut éviter ces sites, sauf si une page autorise explicitement la redistribution.

Les budgets de triangles viennent de la documentation officielle (`sins2modtools`) : chasseur 2 000, frégate 12 500, croiseur 25 000, capital 75 000, titan 225 000.

### 5.2 Ce que les licences permettent

- **CC BY** : on peut utiliser, modifier et redistribuer le modèle à condition de créditer l'auteur et d'indiquer les modifications.
- **CC BY-NC** : mêmes règles, sans usage commercial. C'est compatible avec un mod gratuit, mais tout ce qui ressemble à une monétisation devient interdit.
- **CC BY-NC-SA** : en plus, le modèle modifié doit être diffusé sous la même licence.
- **Limite commune** : ces licences ne couvrent que le travail du modeleur. Les designs appartiennent à Amazon MGM, comme pour tout le reste du mod. Le projet repose donc sur la tolérance habituelle envers les mods de fans : jamais de vente, et de préférence un `CREDITS.md` qui le rappelle.

### 5.3 Les propositions

#### M1 · Remplacer d'abord ce qui pose un problème de droits
Les 10 entités qui reprennent un modèle « EaW » et les 11 structures ori faites avec des modèles Advent sont les premières à remplacer. Pour les structures, des formes simples et géométriques suffisent souvent : anneaux et surfaces claires pour les Ori, comme le propose [VI04]. Je peux les modéliser par script dans Blender. **Charge : M. Qui : moi pour les modèles, toi pour le test en jeu.**

#### M2 · Remplacer les vaisseaux canoniques tau'ri
**Fait le 15/12/2026 (8.9.8)** : BC-304 d'Ace_Fighter pour l'Apollo, le Dédale, l'Odyssée et le BC-305 ; Prométhée de smokda24 pour le X-303. Liens dans `Liens_modeles_3D.md`, crédits dans `CREDITS.txt` du mod.

Le X-303 Prométhée (1024 px) vient en premier, à partir du modèle CC BY de smokda24. Il faut l'alléger, car il contient les deux vaisseaux pour 486 500 faces. Les trois BC-304 sont déjà en 2048 px : les remplacer par le même modèle, ou par celui d'Ace_Fighter (CC BY-NC), apporte un gain réel mais moins urgent. Pour le F-302 (512 px), aucun modèle libre n'a été trouvé : c'est une forme simple que je peux modéliser. **Charge : M à L.**

#### M3 · Rehausser les modèles wraiths et goa'uld avec les modèles CC BY
**En partie fait le 15/12/2026 (8.9.8)** : Ha'tak Mark 3 d'Ace_Fighter (CC BY-NC) pour tous les Ha'tak. Restent l'Al'kesh et le croiseur wraith.

Les candidats sont le croiseur wraith (tomkranis), l'Al'kesh (wholock) et le Ha'tak (TaurWing). Ces modèles respectent déjà les budgets et sont texturés. **Charge : M.**

#### M4 · Suivre la chaîne de conversion pour chaque modèle
1. Tu télécharges le modèle au format glTF. Il faut un compte Sketchfab, et je ne télécharge rien sans ton accord.
2. Dans Blender 4.2 avec l'extension, on importe l'ancien `.mesh` pour récupérer ses points d'ancrage : armes, hangar, réacteurs, boucliers. Lors de l'audit, les 201 unités vérifiées avaient tous leurs points, et cela doit le rester.
3. On aligne le nouveau modèle à la même échelle, puis on l'allège jusqu'au budget.
4. On cuit les textures en 2048 px (couleur, ORM, normales et masque de couleur d'équipe). Elles doivent être en BC7, en BC5 pour les normales, avec des dimensions multiples de 4.
5. On exporte en `.mesh` et on crée **un nouveau skin**, sans écraser l'ancien, pour pouvoir revenir en arrière en un fichier.
6. Tu testes en jeu.

#### M5 · Retexturer ou modéliser quand aucun modèle gratuit n'existe
**15/12/2026** : pour les créations de fans tau'ri, une refonte sur le dessin du BC-304 est étudiée dans `Etude_refonte_tauri_BC304.md` (prototypes, en attente de ton accord). Les faces inversées des imports de Codex sont corrigées en 8.9.9.

C'est le cas des créations de fans tau'ri (dix capitaux et croiseurs en 1024 px), de sept vaisseaux ori en 1024 px (Arche, Expurgation, vaisseau du Prieur, Champion, Croisé, Templier, Inquisiteur) et des Réplicateurs (Antaeus, croiseur et croiseur de bataille en 1024 px ; cuirassé et satellite de porte en 512 px).
- **Retexture** : passer en 2048 px et refaire les normales. Si le maillage vient de SGR2, il faut **l'accord de la SGR Mod Team** pour diffuser une version modifiée.
- **Réplicateurs** : ils sont faits de blocs. Je peux générer leurs coques par script dans Blender, ce qui ne demande pas de talent de modeleur et donne un résultat fidèle au lore.
- **Autres cas** : faire appel à un modeleur de la communauté.

**Charge : L.**

#### M6 · Animer des pièces de maillage
Le système d'animation de pièces enfants a été introduit avec Harbinger. Exemples : ouverture de la Superporte, anneau ori en rotation, baies de drones des Anciens, portes de hangar du BC-304. Cela concrétise l'« animation d'ouverture si le moteur le permet » de [VI04] : le moteur le permet désormais. **Charge : M par modèle.**

---

## 6. Gameplay et contenu

Ces idées ne figurent pas dans la feuille de route de Codex, sauf mention contraire.

#### J1 · Artefacts Stargate
Le générateur de galaxie du jeu de base propose 13 artefacts Advent et TEC (matrice Exoforce, intensificateur cinétique…). Ni SGR2 ni le mod ne les remplacent. Il suffirait de les remplacer par une liste Stargate, avec le même mécanisme : cache de E2PZ, banque de données des Anciens, Sangraal (contre les Ori), sarcophage, noyau d'ordinateur asgard, fauteuil de commandement, pierres de communication, arme de Dakara (un artefact unique, contre les Réplicateurs). **Charge : M. Risque : faible, car ce sont des données uniquement.**

#### J2 · L'Alliance lucienne à la place des pirates
**Fait le 15/12/2026 : paquet 8.9.8.** Les pirates du jeu de base apparaissent bien dans les parties SGR. Ils prennent les modèles goa'uld de SGR2, des armes plasma recalées et des textes luciens.

Les générateurs de SGR ne contiennent aucune référence aux pirates. Or le jeu de base fournit déjà une faction pirate, des enchères de primes (que l'IA ARES prend désormais en compte) et l'événement Lua `pirate_incursion`. Celui-ci est livré dans le dossier du jeu, donc chargé, mais il ne s'active qu'en présence de pirates. Habiller les pirates en Alliance lucienne (Ha'tak récupérés, Al'kesh, trafic de kassa) ajouterait un ennemi neutre conforme au lore. Cela contournerait aussi le problème S2, puisque l'événement appartient au jeu. **Charge : M.**

#### J3 · Nouvelles factions mineures
Le mod n'a aucun fichier pour la Nation jaffa libre (Dakara), les Nox ou les Furlings (protecteurs, à rapprocher de la diplomatie), les Geniis (Pégase, raids et espionnage), les Unas ou les Hébridiens. Il vaut mieux attendre que S3 soit réglé, puisque les Tok'ra plantent encore. **Charge : L par faction.**

#### J4 · Utiliser les nouveaux réglages du moteur
- **Recharge passive** (2.01) : recharge d'un E2PZ ou d'un noyau asgard, régénération wraith liée au combat.
- **Limite des boucliers en surplus** (2.10.10) : boucliers asgard et des Anciens qui absorbent puis saturent, contre-mesure des Ori.
- **Recherches qui bloquent leurs constructions dépendantes** (2.10.10) : un moyen propre de réaliser l'exclusivité Anubis ou Ba'al [FA01].

**Charge : M.**

#### J5 · Le réseau de portes
Une planète équipée d'un module de porte des étoiles pourrait accorder un bonus de déplacement ou de renfort vers les autres planètes de l'empire qui en ont une. On pourrait aussi imaginer une capacité qui transfère des troupes ou des équipes SG. La faisabilité reste **à étudier** dans les données des sauts de phase. Je ne promets rien tant que je n'ai pas trouvé le champ adéquat. **Charge : M à L.**

#### J6 · Cartes du lore
L'éditeur de cartes intégré au jeu depuis la v1.55 permet de créer des cartes qui ne se limitent pas aux trois scénarios de routes. Exemples :
- la Voie lactée (Terre, Abydos, Chulak, Dakara, Langara, Kheb) ;
- Pégase (Atlantis, Athos, territoire genii) ;
- une carte à deux galaxies reliées par la Superporte ;
- la route de la Destinée.

**Charge : M par carte. Qui : toi dans l'éditeur, moi pour les données de joueurs et les noms.**

---

## 7. IA et équilibrage

#### Q1 · Une personnalité d'IA par faction
Le jeu de base fournit 7 variantes ARES, alors que SGR n'en a qu'une. Exemples de personnalités :
- Wraiths : ruée et essaim ;
- Asgard : défense technologique ;
- Goa'uld : domination ;
- Ori : croisade culturelle ;
- Asurans : expansion et assimilation.

Elles s'appuieraient sur les réglages ajoutés en 2.10.10 (retraite, préparation des titans, doctrine des capitaux) et en 2.20 (politique de marché, part des coques). C'est la façon concrète de réaliser [IA05] et [IA06]. **Charge : M.**

#### Q2 · Revoir les titans après la 2.20
D'après les notes de version, l'IA ARES construit désormais plus de titans. Les coûts et les prérequis des titans SGR (BC-305, Héphaïstos, titans des autres factions) doivent être revérifiés dans ce contexte. Cela prolonge [EQ01]. **Charge : S.**

#### Q3 · Une feuille d'équilibrage générée à chaque version
Ce serait un tableur produit automatiquement à partir des fichiers JSON : dégâts par seconde, points de vie effectifs, coût par point de ravitaillement, temps nécessaire pour détruire chaque type d'armure, et écart par rapport à la médiane du rôle. Cela compléterait le comparateur de Codex [OU01], qui reste une page HTML. **Charge : M. Qui : moi.**

#### Q4 · Un protocole de test court pour toi
Il comporterait trois parties d'escarmouche types (taille de carte, factions, IA), à jouer avec une fiche de 5 points à noter. Il servirait à tester chaque version sans y passer des heures, conformément à ta règle « pas de tests par l'IA ». **Charge : S.**

---

## 8. Ambiance

#### H1 · Musique
**Décision du 15/12/2026 : abandonné.**

Le mod n'a aucune musique propre, alors que `music.uniforms` est modifiable. La bande originale de la série est protégée. Il faudrait donc des morceaux libres de droits (CC0 ou CC BY, à créditer) dans un style orchestral proche, avec une ambiance par faction : thème martial pour les Tau'ri, percussions égyptiennes pour les Goa'uld, chœurs pour les Ori. **Charge : M.**

#### H2 · Sons
Les 410 sons `sgr893_*` viennent de SGR1. Ils posent la même question de droits que P2. [VI06] de Codex couvre déjà leur hiérarchie.

#### H3 · Portraits
Les portraits `Tauri0` et `Ori0` génèrent des avertissements, qui viennent de SGR2. Le mod a son propre dossier `player_portraits` : on peut y ajouter des portraits de dirigeants de faction (O'Neill, Apophis, Thor…), produits selon les options B ou A de la section 4. **Charge : S.**

---

## 9. Publication

#### P1 · Fichier de crédits
Il faut un `CREDITS.md` qui liste chaque modèle sous licence CC, avec son auteur, son lien, sa licence et les modifications apportées. Il doit aussi préciser ce qui vient de SGR2, de SGR1 et de M.E.M. **Charge : S.**

#### P2 · Demander les permissions avant de publier
Le ReadMe de SGR2, ligne 19, interdit de reproduire leurs ressources graphiques ou sonores sans permission. Il faut leur demander l'accord pour les rendus de leurs modèles (option A), pour toute retexture (M5) et pour les sons de SGR1, ou bien remplacer ces éléments. **Qui : toi. Je peux rédiger le message.**

#### P3 · Signaler l'usage de l'IA
Si des images générées par IA ou du contenu produit avec une IA sont publiés, Nexus Mods impose de le signaler depuis le 03/11/2026. Je n'ai pas trouvé la règle de mod.io : elle reste à vérifier avant publication.

#### P4 · Paquet propre
Le paquet ne devrait contenir que les fichiers référencés, sans les 86 textures orphelines, avec les dépendances déclarées pour que mod.io les télécharge automatiquement (depuis la v1.51). Cela prolonge [ST08]. **Charge : S.**

---

## 10. Ordre conseillé

| Étape | Contenu | Ce que tu fais |
| --- | --- | --- |
| 0 | S1, S4, puis S2 et S3 | Installer la 8.9.4 (ou me laisser le faire), poser la question Lua sur le forum, tester les Tok'ra |
| 1 | I1, I2 (pilote tau'ri), I5 | Regarder les images dans les menus |
| 2 | I3, I4 et l'ensemble des images | Contrôle visuel |
| 3 | M1, puis M2 (Prométhée) et M3 | Télécharger les modèles choisis et les tester en jeu |
| 4 | J1, J2, J4, Q1 | Parties de test (Q4) |
| 5 | M2, M5, M6 | Tests et retours |
| 6 | J3, J5, J6, Q2, Q3, H1, H3 | Selon tes envies |
| 7 | P1 à P4 | Contacter la SGR Mod Team, publier |

Ce que je ne fais pas : lancer le jeu, télécharger des fichiers sans ton accord, contacter quelqu'un à ta place.

---

## Sources

- Notes de version 2.20 « ARES Ascendant » (Steam) : https://store.steampowered.com/news/app/1575940/view/677389771217044543
- Notes de version 2.10.10 (SteamDB) : https://steamdb.info/patchnotes/26460932/
- Notes du 22/09/2026, version 2.01 (SteamDB) : https://steamdb.info/patchnotes/25398690/
- Mise à jour « UI Horizons » (Steam) : https://store.steampowered.com/news/app/1575940/view/567032011043111980
- Guide officiel « How to Create a Mod » : https://stardock.atlassian.net/wiki/spaces/SSEFW/pages/2284027951/How+to+Create+a+Mod
- Tutoriel des événements Lua : https://stardock.atlassian.net/wiki/spaces/SSEFW/pages/3170238513/Lua+Event+Tutorial
- Système d'animation de pièces de maillage : https://stardock.atlassian.net/wiki/spaces/SSEFW/pages/3181215745/Child+Mesh+Animation+System+Reference
- Outils officiels (budgets de triangles, formats DDS, MeshBuilder, Peon) : https://github.com/StardockCorp/sins2modtools
- Extension Harbinger (camouflage, corruption, animation) : https://www.gamedeveloper.com/press-release/sins-of-a-solar-empire-ii-harbinger-expansion-arrives-september-3-2026
- Retrait des illustrations IA du jeu (presse) : https://www.ingamenews.com/2026/05/sins-of-solar-empire-2-update-removes.html
- Signalement obligatoire de l'IA sur Nexus Mods : https://www.gamesradar.com/games/nexus-mods-introduces-mandatory-ai-disclosures-and-lets-users-filter-out-machine-generated-mods-we-are-pro-human-creativity/
- API de recherche Sketchfab (requêtes « stargate ship », « daedalus stargate », « wraith cruiser », « goauld », « puddle jumper »…) : https://api.sketchfab.com/v3/search?type=models&downloadable=true
- Ha'tak de TaurWing (CC BY) : https://sketchfab.com/3d-models/hatak-b8134aff08d645d8b72869f69d1989df
- Collection Stargate de BananaToast : https://sketchfab.com/BananaToast/collections/stargate-d594a247115d44fe967bc21f334c0a31
- Hive wraith pour l'impression 3D : https://www.printables.com/model/1002546-wraith-hive-ship-from-stargate
- Page de l'équipe SGR2 sur ModDB : https://www.moddb.com/company/sgr2team
