# SGR2 Lore & Balance Overhaul 8.9.16 · Canons à rail tau'ri moins chargés

S'installe par-dessus la 8.9.15 (`Installer_8.9.16.ps1`, jeu fermé). Retour en arrière : `Restaurer_8.9.15.ps1`.
3 fichiers : les deux armes et `.mod_meta_data`. Essai sur une fausse copie du mod : installation, relance sans effet, retour à la 8.9.15, tout conforme. Vérificateur : 2 erreurs, toujours celles de la base tok'ra, qui ne peut pas apparaître.
Script : `SGR2_Outils\Paquets\build_8916.js`.

## Pourquoi

Ton test du 16/12 au soir : en 8.9.15, les tirs tau'ri étaient « un peu trop violents », au son comme à l'image. Le journal de cette partie ne montre aucune erreur au chargement. La correction de l'Alliance lucienne fonctionne donc.

## Tes choix

| Arme | 8.9.15 | 8.9.16 |
|---|---|---|
| Canon à rail lourd | 9 coups par seconde | 5 coups par seconde, toujours en flux (un toutes les 0,2 s) |
| Défense rapprochée | 9 coups par seconde | 2,5 coups par seconde (3 coups toutes les 1,2 s) |

- **Les dégâts par seconde ne changent pas :** 9,7 pour le canon lourd, 6 pour la défense rapprochée.
- **Le volume reste celui de la 8.9.15 :** la portée du son est de 900 pour les canons et de 450 pour la défense rapprochée.
- **Moins de bruit et moins d'effets :** il y a environ deux fois moins de tirs, d'éclats et d'impacts sur les canons, trois à quatre fois moins sur la défense rapprochée.

## À tester

1. En Tau'ri : le tir reste continu, mais moins chargé. Dis-moi si le volume te convient maintenant que les coups sont moins nombreux.
2. La fluidité dans une grosse bataille.
