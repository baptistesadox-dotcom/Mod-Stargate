# SGR2 Lore & Balance Overhaul 8.9.22 · Pilote de peau asurane

S'installe par-dessus la 8.9.21 (`Installer_8.9.22.ps1`, jeu fermé). Retour en arrière : `Restaurer_8.9.21.ps1`.

15 fichiers : 2 modèles, 2 matières, 8 textures, 2 apparences et `.mod_meta_data`, soit 37 Mo.

**Contrôles**
- **Essai sur une fausse copie du mod :** conforme (15 sur 15).
- **Vérificateur :** 0 erreur et 0 avertissement.

**Aperçu :** `SGR2_Ameliorations\Pilote_peau_asurans.png`, l'avant et l'après de chaque vaisseau, plus un gros plan de l'Aurora.

**Ce pilote attend ton accord sur le style.** Si le style te plaît, j'étends la peau aux 9 autres vaisseaux asurans qui empruntent un modèle des Anciens :
- éclaireur, frégate de colonie, destroyer ;
- Mirus, Tantillus ;
- croiseur de bataille, Adamas ;
- vaisseau de colonie (Destiny), cuirassé (Invictus).

## Ce que fait le pilote

Il porte sur deux vaisseaux : l'**Aurora asurane**, la classe que les Asurans emploient dans la série, et la **frégate légère asurane**. Ils ne partagent plus les modèles des Anciens : ils ont leur propre copie, avec une peau générée par script, la même méthode que l'habillage tau'ri de la 8.9.11.

**Ce qui change**
- **Coque :** gris acier très sombre, en plaques et jointures, avec un métal plus brillant que celui des Tau'ri.
- **Lumières :** les vraies lumières du modèle d'origine passent au rouge, tout comme les zones bleues des Anciens (le dôme de passerelle de l'Aurora, par exemple). Leur lueur garde le rouge, quelle que soit la couleur du joueur.
- **Hublots :** les rangées de hublots sur les flancs sont rouges.
- **Rouille :** les zones brunes de la texture de l'Aurora rejoignent la coque.

**Ce qui ne change pas**
- La forme, les repères (59 pour l'Aurora, 20 pour la frégate) et le nombre de triangles sont identiques.
- Les Anciens gardent leurs modèles d'origine.
- Les deux tourelles de l'Aurora gardent leur peau d'origine.

## Outils

- `SGR2_Outils\Modeles_importes\habillage_asurans.cjs`
- `habillage.py`, qui accepte maintenant une palette (coque, hublots, teinte des lumières). Sans palette, il se comporte exactement comme pour les Tau'ri.
- `SGR2_Outils\Paquets\build_8922.js`

## À tester

1. Construis une Aurora et une frégate légère asuranes, de près et de loin.
2. La coque est sombre sans être un trou noir, et les lumières rouges se voient.
3. Il n'y a pas de couleur du joueur sur ces deux vaisseaux, comme sur les modèles des Anciens d'origine : leur masque n'en prévoit pas. Dis-moi si tu en veux une, par exemple sur les bandes rouges.
