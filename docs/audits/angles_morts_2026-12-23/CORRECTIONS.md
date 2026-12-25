# Suites données à l'audit des angles morts (23/12/2026)

Choix de l'utilisateur, puis ce qui a été fait. Rien n'a encore été essayé en partie.

| Point | Décision | État |
|---|---|---|
| 8 capacités `sgr94_` mal déclarées (A01) | corriger | fait dans `scripts/ajouts_2312/core.cjs` ; deux règles ajoutées à `scripts/audit_complet/check.cjs` |
| Vaisseaux tau'ri trop vifs | tableau accepté | fait, section 12 de `scripts/audit_complet/build.cjs` |
| 9 ajouts jamais lancés par l'IA | en automatique | fait dans `scripts/ajouts_2312` |
| Couleur du joueur sur les coques | refusé | rien de changé, ne pas reproposer |
| Version | 8.10.0 | fait, section 13 de `scripts/audit_complet/build.cjs` |

## Mouvements tau'ri

| Classe | Vitesse | Rotation |
|---|---|---|
| Frégates | 900 | 45°/s |
| Croiseurs | 800 | 38°/s |
| Capitaux, BC-304 et Sun Tzu | 900 | 28°/s |
| Titans | inchangée | 18°/s (Sol : 14°/s) |

L'éclaireur et le Morphée ne changent pas.

## Capacités en automatique

Le joueur peut couper chacune d'elles.

| Capacité | Se lance quand |
|---|---|
| `mind_probe`, `runner_tag`, `kino` | une cible valable est à portée |
| `weir_veil` | coque à moitié détruite et ennemi à moins de 10 500 |
| `niam` | ennemi à moins de 22 000 du laboratoire |
| `conduits` | ennemi à moins de 22 000 |
| `kallana` | un ennemi bombarde la planète |
| `orilla` | un vaisseau réplicateur visé est à moins de 12 000 |
| `hive_jammer` | un BC-304 ennemi capable de téléporter est à moins de 7 600 |

Restent manuelles : appel de Bra'tac, Brouillage des Portes, Erebus, Ver Isca.

## Deux erreurs vues au lancement du jeu (23/12, 11 h 31)

L'audit ne les avait pas trouvées ; le journal du jeu les donne.

| Erreur | Cause | Correction |
|---|---|---|
| 4 étiquettes de vaisseaux jetées (`sgr94_destiny`, `_serial304`, `_hive`, `_orici`) | le moteur en garde 30, il y en avait 34 | les 5 objets concernés utilisent `mem_hero2`, déjà déclarée et sans limite chez ces peuples |
| `sgr94_bratac` : icône de flotte sans coût | unité gratuite sans `virtual_supply_cost` | premier correctif incomplet, voir ci-dessous |

Les deux règles sont dans `scripts/audit_complet/check.cjs`.
À savoir : pour ces 5 objets, le jeu peut afficher « Unité héroïque » comme vaisseau requis.

## Quatre erreurs au deuxième lancement (23/12, 11 h 47)

| Unité ou faction | Message | Correction |
|---|---|---|
| Garde du Tartarus, navette wraith | « can be resurrected » sans `supply_cost` | unités temporaires : la marque `can_ever_be_resurrected` est retirée, elles ne comptent pas dans la flotte |
| Planeurs de Bra'tac | `spawn_units` exige `supply_cost` > 0 | `build.supply_cost: 1` par planeur, donc 5 points de flotte pendant 100 s |
| Tok'ra | deux récompenses au niveau 2 | choix de l'utilisateur : la Base souterraine remplace les Réserves des tunnels (1 200 crédits et 550 cristal). Le jeu n'a que 4 places, réputations 0 à 3 |

Lancement de contrôle par Steam (12 h 02), trois mods actifs : aucune erreur, écran titre atteint. Aucune partie jouée. Règles ajoutées à `scripts/audit_complet/check.cjs`.

## Pas traité

A05 (équilibrage) et A07 (prix identiques, textes sans chiffres) : points mineurs, à voir seulement sur demande.
