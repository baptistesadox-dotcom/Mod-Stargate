# SGR2 Lore & Balance Overhaul 8.9.27 · PNJ : Nation jaffa libre, Aschen hostiles, apparitions

S'installe par-dessus la 8.9.26 (`Installer_8.9.27.ps1`, jeu fermé). Retour en arrière : `Restaurer_8.9.26.ps1`.

13 fichiers. Script : `SGR2_Outils\Paquets\build_8927.js`.

**Contrôles**
- **Essai sur une fausse copie du mod :** conforme (13 sur 13).
- **Vérificateur :** 0 erreur et 0 avertissement.

## 1. Nation jaffa libre (nouveau PNJ de réputation)

Elle est construite sur le modèle de la Curie tollan, comme décidé le 16/12. Les Jaffas libres de Teal'c et Bra'tac combattent avec les modèles goa'uld tels quels :
- **Flotte :** des Ha'tak ;
- **Défenses de départ :** des plateformes à plasma goa'uld ;
- **Raids :** des Ha'tak auxiliaires ;
- **Portrait et icône :** l'image de la série déjà utilisée pour la recherche tau'ri « Alliance jaffa ».

| Niveau de réputation | Récompense |
|---|---|
| 0 | **Serment de Dakara** : trêve de 60 minutes |
| 1 | **Renfort de Ha'tak libres** : un Ha'tak jaffa attaque un puits ennemi choisi |
| 2 | **Ravitaillement des camps rebelles** : 1 500 crédits et 400 de métal |
| 3 | **Conseil de Dakara** : 600 de métal et 600 de cristal |

Textes en français et en anglais. La couleur reprend le groupe des Tollans, comme le font déjà les Voyageurs.

## 2. Aschen hostiles

Dans la génération de galaxie, les Aschen passent de « faction amie » à « **faction ennemie** ». Leurs raids et leurs récompenses ne changent pas.

## 3. Apparitions plus fréquentes, toujours aléatoires

Jusqu'ici, les PNJ Stargate étaient tirés au sort avec les 8 factions mineures du jeu de base (Alutar, Nilari, Aluxians, Pranast, Eivonns, Viturak, Jiskun…). C'est sans doute pour cela que la Croisade ori n'était jamais sortie.

La liste est maintenant **redéfinie** par `overwrite_npc_fillings`, un drapeau que le moteur connaît. Elle contient :
- la milice et les gardiens des planètes ;
- l'Alliance lucienne, qui remplace les pirates ;
- les 8 PNJ Stargate : Aschen, Asurans, Ursini, Tollans, Nakai, Voyageurs, Croisade ori et Jaffas libres.

Le nombre de PNJ par carte reste fixé par la carte, et le choix reste aléatoire.

**À vérifier en priorité au chargement.** Aucun autre mod n'utilise ce drapeau. Je l'ai placé à côté de la liste qu'il remplace. Si une fenêtre d'erreur cite `galaxy_generator`, restaure la 8.9.26 et dis-le-moi.

## À tester

1. **Chargement :** aucune fenêtre d'erreur.
2. **Plusieurs cartes aléatoires :** les PNJ rencontrés sont des PNJ Stargate. Plus d'Alutar ni de Viturak.
3. **Jaffas libres :**
   - leur panneau de réputation s'ouvre ;
   - la trêve et le renfort de Ha'tak fonctionnent.
4. **Aschen :** ils sont hostiles dès le départ.
