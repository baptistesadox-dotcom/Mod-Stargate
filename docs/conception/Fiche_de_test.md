# Fiche de test SGR2 (8.9.5 → 8.9.11)

Trois parties courtes, une par version, **dans cet ordre**. Installer une version seulement quand la précédente est validée. Si une partie plante, on sait ainsi quelle version en est la cause.

Pour chaque partie, noter les 5 points du bas. Pas besoin de détailler : l'heure d'un plantage me suffit pour retrouver le journal.

## Partie A : cartes tau'ri (8.9.5, déjà installée)

> 16/12/2026 : style non retenu. Le paquet 8.9.12 remet les images d'origine. Cette partie n'est plus à tester.

- **Réglages** : petite carte, toi en Tau'ri contre 1 IA facile, sans factions mineures.
- **Durée** : 15 minutes.
- **À regarder** :
  - les infobulles de recherche et de modules : chaque carte a son image, son pictogramme et son texte français ;
  - repérer les cartes qui ne te plaisent pas (nom de la recherche ou du module).
- **Décision attendue** : le style te plaît-il assez pour l'étendre aux autres factions ?

## Partie B : Croisade ori (8.9.6)

- **Installer** : `SGR2_8.9.6\Installer_8.9.6.ps1`
- **Réglages** : carte moyenne, factions mineures activées, 2 IA (Goa'uld et Wraith), vitesse rapide.
- **Durée** : 35 minutes, le premier raid arrive vers 25 à 30 minutes. Tu peux laisser tourner sans jouer.
- **À regarder** :
  - le chargement, c'est le point critique ;
  - la Croisade ori dans la fenêtre des factions mineures (nom, emblème, portrait) ;
  - le premier raid ;
  - « Feindre la conversion ».
- Si la croisade n'a pas été tirée au sort, relancer la génération de la carte.

## Partie C : artefacts et IA (8.9.7)

- **Installer** : `SGR2_8.9.7\Installer_8.9.7.ps1`
- **Réglages** :
  - carte moyenne, option **Artefacts** au maximum ;
  - 4 IA : Tau'ri, Ori, Asurans et Wraith (ou Asgard) ;
  - toi dans la faction de ton choix.
- **Durée** : 20 minutes.
- **À regarder** :
  - les noms des IA dans la liste des joueurs : « Stargate Command » ou équivalent pour les Tau'ri, plus de noms asgards ;
  - les artefacts découverts en explorant (nom et image Stargate) ;
  - si possible, la composition des flottes IA (nuée chez les Wraith, gros vaisseaux chez les Asgard).

## Partie D, facultative : pilote 3D ori

- **Installer** : `SGR2_Pilote_3D_ori\Installer_pilote_3D.ps1`. Il ne dépend d'aucune version. Pour savoir d'où viendrait un éventuel plantage, l'installer plutôt après la partie C.
- **À regarder** : construire un laboratoire civil ori et dire si le style du modèle te plaît (aperçu dans le dossier du paquet).

## Partie E : Alliance lucienne et nouveaux modèles (8.9.8)

- **Installée** le 15/12/2026.
- **Réglages** : carte moyenne, « PNJ Alliance lucienne » (ancien « PNJ pirates ») à 1 ou plus, 2 IA.
- **Durée** : 25 minutes. Les premiers raids arrivent vers 15 à 20 minutes. Tu peux aussi payer un raid lucien contre une IA.
- **À regarder** :
  - le nom, l'emblème et le panneau de la faction ;
  - le repaire près de l'étoile, avec ses Tel'tak et ses Ha'tak ;
  - un raid : la provocation à l'arrivée, les tirs plasma, le bombardement par les Al'kesh ;
  - les textes : s'il reste « Pirates ! » quelque part, le noter ;
  - les nouveaux modèles : un Ha'tak, un BC-304 (Dédale, Apollo ou Odyssée), le Prométhée et le BC-305 Hammond. Noter toute face transparente ou noire, une texture absente, des tirs qui partent du vide ;
  - le laboratoire civil ori : plus de transparence, lueur jaune discrète.

## Partie F : nouvelle peau de la flotte tau'ri (8.9.11)

- **Installée** le 16/12/2026, avec la 8.9.12, la 8.9.13 et la 8.9.14 (partie G). Les deux parties peuvent se faire dans la même partie de jeu.
- **Réglages** : jouer les Tau'ri, carte petite, 1 IA. Avancer jusqu'à un vaisseau capital (ou lancer une partie avec beaucoup de ressources de départ).
- **Durée** : 15 minutes.
- **À regarder** :
  - une frégate, un croiseur, un vaisseau capital, et si possible le titan Héphaïstos ;
  - la teinte : un gris clair commun à toute la flotte, avec des plaques et des rangées de hublots sur les flancs ;
  - les tirs et les moteurs : ils doivent partir des mêmes endroits qu'avant ;
  - la couleur d'équipe : les bandes de couleur du joueur doivent rester visibles ;
  - de près, une face transparente ou noire, une texture rose ou floue : noter le vaisseau.
- **Les Dédale, Apollo, Odyssée, Hammond et le Prométhée** ne changent pas : ils gardent les modèles importés en 8.9.8.

## Partie G : images de la série dans les arbres de recherche (8.9.12 à 8.9.14)

- **Installée** le 16/12/2026.
- **Réglages** : aucun besoin de jouer longtemps. Lancer une partie, ouvrir l'arbre de recherche, survoler les recherches. Recommencer avec une autre faction : Ori, Goa'uld, Anciens ou Wraith.
- **Durée** : 10 minutes.
- **À regarder** :
  - chez les Tau'ri : plus aucune carte dessinée de la 8.9.5. Les recherches liées à Stargate montrent une capture de la série, par exemple l'entrée de Cheyenne Mountain pour « Bunkers anti-radiations Cheyenne ». Les autres gardent l'image du jeu de base ;
  - l'équipement de planète « Complexe SGC Cheyenne Mountain » montre l'enseigne de Cheyenne Mountain ;
  - dans les autres factions, les recherches listées dans la planche `Recherches_autres_factions_images_serie.png` ;
  - noter toute case vide ou rose, une image floue ou mal cadrée, ou une image qui ne correspond pas à la recherche.

## Les 5 points à noter à chaque partie

1. **Plantage** : oui ou non. Si oui, l'heure et ce qui se passait (chargement, combat, ouverture d'un menu).
2. **Image ou texte manquant** : carré vide ou rose, texte anglais ou clé brute du genre « sgr_artifact.… ». Une capture ou le nom de l'élément.
3. **Ce qui devait arriver** : est-ce arrivé (raid, artefact, nom d'IA) ?
4. **Équilibre** : quelque chose de nettement trop fort ou trop faible.
5. **Ton avis** : ce que tu gardes, ce que tu changerais.

## Revenir en arrière

Chaque paquet a son script `Restaurer_…ps1`, qui remet la version précédente à l'identique (jeu fermé). Les commandes sont dans le `Bilan_…md` de chaque paquet.
