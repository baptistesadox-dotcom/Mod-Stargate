# SGR2 Lore & Balance Overhaul 8.9.7 : artefacts Stargate et IA par faction

**Préparée, pas installée.** Elle s'installe **après la 8.9.6**. Le script refuse de s'installer sur une 8.9.5 et ne modifie rien dans ce cas.

## 1. Artefacts Stargate

Les artefacts sont les objets cachés sur certaines planètes de la carte et découverts en explorant. Le jeu de base en a 12, avec des noms de science-fiction générique.

- **Les 12 artefacts du jeu de base prennent un nom et une histoire Stargate.** Leurs effets ne changent pas : ils sont déjà équilibrés par les développeurs.
- **Deux artefacts nouveaux** s'ajoutent : le **Sangraal** et le **Marteau de Thor**.
- **Images** : quand SGR2 avait déjà une image qui convient, l'artefact la reprend. Sinon il garde l'image du jeu de base. Aucune image n'a été créée, puisque le style des cartes attend ton avis.

| Artefact (avant) | Devient | Effet (inchangé sauf les nouveaux) | Image |
| --- | --- | --- | --- |
| Data Archive | Archives d'Héliopolis | Recherche accélérée dans tout l'empire | Banque de données (SGR2) |
| Manifest Dominion | Arche de Vérité | Culture qui se diffuse plus vite | Jeu de base |
| Matter Synthesizer | Fabricateur moléculaire des Anciens | Vaisseaux et structures 15 % moins chers | Jeu de base |
| Relativistic Factories | Champ de dilatation temporelle | Construction plus rapide | Jeu de base |
| Tachyon Comms Relay | Pierres de communication des Anciens | +200 de logistique maximale | Jeu de base |
| Universal Terrarium | Terraformeur gadmeer | Population maximale et croissance en hausse | Jeu de base |
| Exoforce Matrix | Interface d'esprit des Anciens | Capacités rechargées 2 fois plus vite, antimatière en hausse | Fauteuil d'interface neurale (SGR2) |
| Power Core Relic | Cache d'E2PZ | Antimatière des unités du puits en hausse | E2PZ (SGR2) |
| Kinetic Intensifier | Fauteuil de l'avant-poste antarctique | Portée et dégâts en hausse dans le puits | Fauteuil de contrôle (SGR2) |
| Resilient Metalloids | Sarcophage goa'uld | Blindage renforcé, réparations plus rapides | Jeu de base |
| Weapon Symbiote | Réserve de drones des Anciens | Cadence de tir en hausse | Drone des Anciens (SGR2) |
| Mass Negation Core | Amortisseurs inertiels asgards | Vaisseaux proches plus rapides | Jeu de base |
| *nouveau* | **Sangraal** (vaisseau amiral, titan) | **+40 % de dégâts** pour toutes les armes du vaisseau | Image libérée par l'Exoforce Matrix |
| *nouveau* | **Marteau de Thor** (planète) | **+3 000 points de structure**, réparation +50 % | Sentinelle asgarde (SGR2) |

Les noms se distinguent volontairement des objets déjà présents dans SGR2 (par exemple l'E2PZ ou le Fauteuil de contrôle des Anciens) pour éviter de les confondre.

Le Sangraal reste en dessous de la Réserve de drones, qui double la cadence de tir. Le Marteau de Thor se place entre deux objets planétaires du jeu de base, qui donnent +2 000 et +5 000 points de structure.

## 2. IA : chaque faction joue selon son caractère

Le jeu ne permet pas d'attribuer une « personnalité » d'IA à une faction : la personnalité est tirée au hasard pour toutes les IA. Ce qu'on peut régler par faction, c'est la **composition de flotte** et l'**ordre des priorités**. Codex avait déjà réglé les recherches et les priorités ; j'ai ajouté la composition de flotte et accentué quelques priorités.

| Faction | Caractère | Composition de flotte | Priorités modifiées |
| --- | --- | --- | --- |
| Tau'ri | Croiseurs et porte-chasseurs | Deux tiers de croiseurs et porte-chasseurs, un tiers d'anti-chasseurs | aucune |
| Ori | Croisade culturelle | Templiers (siège) bien plus présents | Centres culturels plus tôt (7 → 5) |
| Asurans | Expansion par réplication | Essaims de corvettes réplicateurs, puis vaisseaux lourds | Exploration et extraction plus tôt (6 → 4, 5 → 4) |
| Goa'uld | Domination par les Ha'tak | Ha'tak en tête, Al'kesh ensuite | Flotte de début de partie plus tôt (3 → 2) |
| Wraith | Nuée | Vaisseaux légers et corvettes en masse | Flotte de début de partie plus tôt (3 → 2) |
| Asgard | Défense technologique | Vaisseaux lourds et longue portée, pas de corvettes de combat | Défenses plus tôt (6 → 4, 3 → 2) |
| Anciens | Peu de vaisseaux, très puissants | Croiseurs de soutien, peu de corvettes | aucune |

(Plus le chiffre est petit, plus la priorité est haute.)

**Noms des dirigeants IA corrigés** :
- l'IA Tau'ri prenait des noms asgards (« Aesir », « Vanir »…), elle reprend ceux de SGR2 (« Stargate Command »…) ;
- l'IA Ori prenait des noms d'Anciens, elle reprend ceux de SGR2 (« Les Véritables », « Croisés »…) ;
- l'IA asurane prenait aussi des noms d'Anciens, elle a maintenant les siens (« Conseil d'Oberoth », « Disciples de Niam »…).

## Installer (jeu fermé, la 8.9.6 déjà installée)

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\SGR2_8.9.7\Installer_8.9.7.ps1"
```

## À tester en jeu

1. Le mod doit afficher **[8.9.7]**.
2. Créer une carte aléatoire avec l'option **Artefacts** au maximum. Le jeu limite ce nombre aux artefacts disponibles, qui passent de 12 à 14.
3. Explorer des planètes : la notification « Artefact découvert » doit montrer les nouveaux noms et images.
4. Mettre au moins une IA tau'ri, ori et asurane : leurs noms doivent correspondre à leur faction.
5. Regarder les flottes IA vers 20 minutes : Wraith en nuée de petits vaisseaux, Goa'uld en Ha'tak, Asgard en gros vaisseaux.

## Si quelque chose ne va pas

- **Le Sangraal ou le Marteau de Thor n'apparaissent jamais** : la liste des artefacts du jeu est peut-être pleine. Le journal contient alors « No available space to merge uniform values ». Ça ne plante pas, les 12 autres fonctionnent.
- **Le jeu refuse un réglage d'IA** : le journal contient « Found errors for sgr_… .player ». Envoie-moi la ligne, je corrige.
- **Plantage** : revenir en arrière (ci-dessous) et m'envoyer l'heure du plantage, je lis les journaux.

## Revenir à la 8.9.6 (jeu fermé)

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\SGR2_8.9.7\Restaurer_8.9.6.ps1"
```

## Contrôles faits hors jeu

- Vérificateur lancé sur le mod tel qu'il serait après les deux installations (8.9.6 puis 8.9.7) : **0 erreur**, mêmes 50 avertissements d'images qu'avant. Les nouvelles remarques ne concernent que la composition de flotte, que le moteur reconnaît.
- Sur une copie du mod :
  - la 8.9.7 refuse de s'installer directement sur la 8.9.5 et ne modifie rien ;
  - installation 8.9.6 puis 8.9.7 : les 30 fichiers sont conformes ;
  - une relance de l'installation ne change rien ;
  - retour 8.9.6 puis 8.9.5 : fichiers identiques à l'origine, un par un.
- Les fichiers du jeu de base repris (artefacts et leurs bonus) ne changent que par leurs noms et images. Tout le reste est copié tel quel.

## Fichiers (30)

- 12 artefacts du jeu de base et 4 bonus affichés sur les unités, repris avec nom et image Stargate.
- 2 artefacts nouveaux.
- Les 7 factions jouables (réglages d'IA).
- Liste des objets, liste des artefacts de la carte, textes anglais et français (38 textes chacun) et numéro de version.
