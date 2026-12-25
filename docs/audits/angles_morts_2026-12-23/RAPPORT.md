# Audit des zones jamais auditées — 23 décembre 2026

Lecture seule : aucun fichier du mod ni du jeu n'a été modifié. Dépôt et copie du jeu identiques à 11 h 14. Rien n'a été testé en jeu.

| N° | Gravité | Constat | Certitude |
|---|---|---|---|
| A01 | Haute | 8 capacités ajoutées ce matin enfreignent une règle de chargement du jeu | Règles du jeu, à confirmer au lancement |
| A02 | Haute | La couleur du joueur ne se voit presque sur aucune coque | Mesuré |
| A03 | Haute | Les vaisseaux tau'ri bougent comme les Asgard | Données |
| A04 | Moyenne | L'IA ne peut pas bien utiliser les ajouts de ce matin | Données |
| A05 | Moyenne | L'équilibre s'est écarté depuis le 21 décembre | Simulation |
| A06 | Moyenne | Le numéro de version ne change jamais | Constaté |
| A07 | Basse | Prix identiques et textes sans chiffres pour les ajouts | Données |

## A01 — Huit capacités refusées au chargement (probable)

Le jeu n'a pas été lancé depuis leur installation. Deux règles de Sins II sont enfreintes, alors qu'aucune capacité du jeu de base ne le fait.

- « autocast … must define at least one target_definition » : `sgr94_kino`, `sgr94_mind_probe`, `sgr94_niam`, `sgr94_runner_tag`, `sgr94_bratac_call`.
- « watched_buff required with … on_spawned_buff_removed » : `sgr94_anubis_jam`, `sgr94_weir_veil`, `sgr94_conduits`.
- **Correction proposée :** ajouter la cible automatique aux cinq premières, déclarer l'effet surveillé aux trois autres.

## A02 — Couleur du joueur absente

Le jeu peint la couleur du joueur là où le canal rouge du masque de texture est rempli. Les 61 vaisseaux du jeu de base testés en ont tous (environ 11 % de la surface). Dans le mod :

| Faction | Avec couleur | Sans |
|---|---|---|
| Tau'ri | 5 | 23 |
| Anciens | 0 | 21 |
| Asgard | 0 | 20 |
| Anubis | 0 | 16 |
| Ba'al | 0 | 14 |
| Wraith | 4 | 14 |
| Asurans | 1 | 25 |
| Ori | 0 | 16 |

- **Effet :** de près, deux joueurs de la même faction ont des vaisseaux identiques. Seules les icônes les distinguent.
- Les cinq factions de Stargate Races 2 étaient déjà ainsi : c'est peut-être un choix de ses auteurs.
- **Correction proposée :** quelques bandes discrètes à la couleur du joueur, sur un seul vaisseau d'essai d'abord.

## A03 — Mouvements

Valeurs médianes : vitesse / rotation par seconde / durée d'un demi-tour.

| Classe | Jeu de base | Tau'ri | Asgard | Anciens | Ori |
|---|---|---|---|---|---|
| Frégate | 800 / 25° / 11 s | 1 000 / 100° / 3,8 s | 1 000 / 90° / 3,8 s | 750 / 30° / 12 s | 800 / 19,5° / 7 s |
| Croiseur | 720 / 25° / 16,5 s | 1 000 / 100° / 3,8 s | 1 000 / 100° / 3,8 s | 750 / 35° / 13 s | 750 / 35° / 13 s |
| Capital | 700 / 18° / 25 s | 1 250 / 80° / 10,5 s | 1 250 / 80° / 10,5 s | 800 / 19,5° / 24 s | 800 / 19,5° / 24 s |
| Titan | 600 / 15° / 31 s | 575 / 80° / 10,5 s | 750 / 80° / 10,5 s | 575 / 18° / 30 s | 575 / 18° / 30 s |

- 24 vaisseaux tau'ri ont une fiche de mouvement identique à celle d'un vaisseau asgard, sans doute recopiée.
- L'Héphaïstos et le SOL tournent si vite que leur proue balaie plus d'espace par seconde que le plus grand Titan du jeu de base.
- Pour les Asgard, c'est le réglage d'origine de Stargate Races 2. Seul le Ragnarok a été ralenti par le mod (1 250 → 750).
- **Correction proposée (à valider) :** Tau'ri entre le jeu de base et les Asgard.

| Classe tau'ri | Vitesse | Rotation |
|---|---|---|
| Frégate | 1 000 → 900 | 100° → 45° |
| Croiseur | 1 000 → 800 | 100° → 38° |
| Capital | 1 250 → 900 | 80° → 28° |
| Titan | 575 (inchangé) | 80° → 18° |

## A04 — IA et ajouts

- 13 des ajouts à activer sont réglés sur « jamais » en automatique : l'IA ne s'en servira sans doute pas, et le joueur doit cliquer à chaque fois. Dans le jeu de base, 3 capacités sur 276 le sont.
- Aucun objet de vaisseau ajouté n'est dans les choix d'équipement de l'IA, et aucun ajout n'est cité dans les réglages d'IA des huit factions.

## A05 — Équilibre

11 320 parties et combats simulés pour chaque version, mêmes tirages. Marge : environ 3 points en duel, 5 par palier de flotte.

| Faction | Duel 21/12 | Duel 23/12 | Partie à 8, 21/12 | Partie à 8, 23/12 |
|---|---|---|---|---|
| Asurans | 58,9 % | 62,4 % | 5,8 % | 9,5 % |
| Anubis | 53,0 % | 54,9 % | 8,8 % | 8,0 % |
| Ori | 50,5 % | 54,8 % | 3,5 % | 7,8 % |
| Ba'al | 52,0 % | 50,3 % | 7,2 % | 11,8 % |
| Anciens | 49,8 % | 48,7 % | 17,0 % | 15,3 % |
| Wraith | 46,6 % | 46,1 % | 31,0 % | 26,5 % |
| Asgard | 46,0 % | 45,0 % | 18,0 % | 16,8 % |
| Tau'ri | 43,3 % | 38,0 % | 8,8 % | 4,5 % |

- **Tau'ri :** sur très grande carte, ils passent de 75 à 52 %. Leurs gros vaisseaux ont perdu 12 à 19 % de puissance de feu (Scorpion, Hammond, Apollo, Héphaïstos) avec le retrait de rayons.
- **Asurans :** faibles en flotte de croiseurs (9,5 % de combats gagnés), très forts en fin de partie (77 %).
- **Limites :** le simulateur ne tient pas compte des missiles renforcés de ce matin (favorables aux Tau'ri), ni des 31 ajouts, ni des vitesses de saut réelles. Aucun rééquilibrage ne doit partir de ces seuls chiffres.

## A06 — Version, multijoueur, sauvegardes

- Le mod porte le numéro 8.9.39 depuis le 20 décembre alors que des milliers de fichiers ont changé. Deux joueurs « en 8.9.39 » peuvent avoir des fichiers différents : partie impossible ou désynchronisée.
- **Correction proposée :** changer le numéro à chaque installation.
- Non testé : partie à plusieurs, et reprise d'une longue sauvegarde.

## A07 — Finitions des ajouts

- Les 10 modules planétaires coûtent tous 1 600 / 400 / 350 et les 7 objets de vaisseau 1 200 / 250 / 300, sans exotique, quelle que soit leur force.
- Les textes lus (Tartarus, Kallana, Heimdall, Tok'ra, Fosse) n'annoncent ni durée ni recharge.

## Audité, sans défaut

- **Fluidité :** la partie de 176 minutes du 22 décembre a tenu la vitesse réelle pendant 142 minutes en ×1. Les blocages d'image d'environ 1,5 s n'apparaissent qu'en accélérant à ×10. Les images par seconde ne sont pas notées par le jeu.
- **Charge graphique :** 1 500 de ravitaillement représentent 0,5 à 3,1 millions de triangles selon la faction, contre 3 à 5,9 dans le jeu de base. Exception : les Asgard, à 10 (modèles de Stargate Races 2).
- **Mémoire :** environ 6 Go de textures et modèles sur une partie à 9 ou 10 joueurs, contre 5 avec Stargate Races 2 seul en octobre.
- **Escadrilles :** vie, dégâts et vitesse proches du jeu de base. Le croiseur wraith est le plus chargé (22 escadrilles pour 100 de ravitaillement, contre 15 au mieux dans le jeu de base).
- **Sorties de hangar :** les 4 vaisseaux sans point de sortie ont une capacité de zéro escadrille : aucun effet.
- **Caméra et voix :** distances normales, voix Stargate pour toutes les factions.
