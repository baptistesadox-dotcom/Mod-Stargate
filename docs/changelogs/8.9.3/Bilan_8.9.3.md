# SGR2 Lore & Balance Overhaul 8.9.3

Version locale installée le 14 décembre 2026 à 20 h 42, dossier finalisé le 15 décembre. Le profil actif charge la 8.9.3, Stargate Races 2 0.471a puis M.E.M Framework 0.225a pour Sins II 2.20.0.

## Tok’ra et stabilité

Les Tok’ra sont retirés de la génération aléatoire du mod et des factions mineures avec réputation. Sur les cartes du mod qui les imposaient, les Ursini prennent leur place dans *Le Carrefour de verre* (4 joueurs) et les Aschen dans *La Couronne des exilés* (6 joueurs). Les définitions et les équipements tok’ra restent disponibles pour les références existantes.

Commencer une nouvelle partie pour appliquer le nouveau tirage. Les sauvegardes existantes n’ont pas été modifiées. La désactivation vise les plantages au chargement observés avec les Tok’ra. [Le diagnostic précédent](../SGR2_8.9.2/Diagnostic_20261214_2017/Diagnostic.md) décrit également un crash en cours de partie sans eux. La cause de celui-ci reste ouverte. Les factions mineures d’origine peuvent encore apparaître sur certaines cartes.

## Vaisseau-Mère Mk II « Délivrance »

Le Délivrance devient un capital de fin de partie. Le Vaisseau-Mère classique reste moins coûteux, plus rapide et disponible plus tôt. Le Mk II conserve les deux rayons de l’ancien Délivrance et les sépare visuellement. Son maillage d’origine a été agrandi et ses plaques dorées le distinguent du modèle standard. La silhouette générale reste apparentée aux autres vaisseaux-mères.

La recherche **Délivrance • Vaisseau-Mère Mk II** se trouve en ingénierie militaire, au dernier palier. Elle nécessite **Arche des Prêcheurs** et **Faisceaux Consacrés d’Origine III**. La corvette et le satellite restent accessibles par la recherche antérieure. Le Mk II se construit séparément au chantier des vaisseaux capitaux.

| Valeur de base | Vaisseau-Mère | Ancien Délivrance | Mk II |
|---|---:|---:|---:|
| Ravitaillement | 175 | 125 | 225 |
| Crédits | 9 600 | 6 600 | 12 800 |
| Métal | 1 650 | 1 050 | 2 350 |
| Cristal | 2 300 | 1 120 | 3 050 |
| Construction en secondes | 185 | 132 | 250 |
| Vitesse | 800 | 800 | 710 |
| Coque au niveau 1 | 6 800 | 7 800 | 9 000 |
| Blindage au niveau 1 | 3 400 | 4 200 | 4 700 |
| Boucliers au niveau 1 | 11 500 | 14 200 | 16 800 |
| Escadrons | 4 | 4 | 6 |
| Rayons principaux | 1 | 2 | 2 |

Valeurs avant bonus, hors ressources exotiques. Le Mk II demande aussi trois exotiques offensifs, deux défensifs et un ultime. Ses coûts et sa vitesse constituent un premier réglage d’équilibrage.

## Son et effets visuels

Les ressources viennent de la copie locale de *StargateRaces r1.09* pour Rebellion. Certaines pistes existaient déjà dans SGR 2. Les chiffres ci-dessous comptent les fichiers affectés dans cette version.

- 179 répliques réparties sur 56 fiches de vaisseaux et structures asgards, goa’uld et wraiths. Les autres voix existantes sont conservées lorsque SGR 1 ne fournit pas de correspondance.
- 26 sons de tir associés à 95 fiches. Les Oris utilisent notamment leurs sons de départ de rayon. Les Wraiths distinguent les tirs légers, lourds et ceux du titan.
- 13 textures de SGR 1 adaptées à 27 effets visuels au format Sins II. Les particules utilisent les définitions du second jeu.

[Écouter les 205 pistes](Sonotheque.html) · [Affectations audio](Sons.json) · [Ressources visuelles](Visuels.json)

La sonothèque fonctionne avec le dossier Candidat à côté de la page. L’écoute dans un navigateur ne reproduit pas l’atténuation ni les effets de distance du moteur.

## Fichiers et limites

[Archive standard](SGR2_8.9.3_Candidat.zip) · [Installation](Installation.txt) · [Sauvegarde 8.9.2](Sauvegarde_8.9.2/) · [Variantes](Variantes/Guide.md) · [Travaux à venir](A_faire.md)

Les illustrations des modules et la revue individuelle de tous les modèles 3D sont consignées pour plus tard. Aucun lancement du jeu, test de partie ou essai audio n’a été effectué par l’assistant. Le rendu, le mixage, l’équilibrage et la stabilité restent à confirmer en jeu.
