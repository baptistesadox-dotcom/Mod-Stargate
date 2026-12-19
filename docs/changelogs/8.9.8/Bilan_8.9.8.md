# 8.9.8 : l'Alliance lucienne, trois nouveaux modèles 3D, laboratoire ori corrigé

**Installée le 15/12/2026 à 20 h 39, pas encore testée en jeu.** Elle s'installe par-dessus la 8.9.7.

![Aperçu](Apercu_nouveaux_modeles.png)

*Rendu Blender. De gauche à droite : Ha'tak Mark 3, BC-304, Prométhée. En jeu, l'éclairage sera différent.*

## 1. Nouveaux modèles 3D

Ce sont les trois modèles que tu as choisis et téléchargés. Chacun remplace l'ancien modèle **sous le même nom**, donc pour toutes les unités qui l'utilisent.

| Modèle | Auteur, licence | Remplace | Unités concernées | Triangles |
| --- | --- | --- | --- | ---: |
| Ha'tak Mark 3 | Ace_Fighter, CC BY-NC | le Ha'tak de SGR2 | Ha'tak, Ha'tak de garnison, Ha'tak lourd d'Anubis, Ha'tak auxiliaire (sgr87), **Ha'tak lucien** | 8 226 |
| BC-304 | Ace_Fighter, CC BY-NC | les 4 vaisseaux de base BC-304 | **Apollo, Dédale, Odyssée** et **BC-305 George Hammond** (titan) | 60 000 chacun (175 000 à l'origine) |
| Prométhée | smokda24, CC BY | le X-303 | **X-303 Prométhée** | 50 000 |

Ce qui a été fait sur chaque modèle :
- **Orientation et taille** : chaque modèle est tourné comme l'ancien, puis mis à sa longueur et à son centre. Les BC-304 gardent leurs tailles respectives : le Dédale à 78 % du modèle d'origine, l'Odyssée à 89 %, le Hammond au double.
- **Points d'ancrage** (armes, tourelles, capacités, bombardement) : ils sont recopiés de l'ancien modèle, puis posés sur la nouvelle coque.

| Modèle | Points posés | Écart maximal |
| --- | --- | ---: |
| Ha'tak | 14 sur 14 | 16 |
| Apollo, Dédale, Odyssée | 80 sur 80 | 13 |
| Hammond | 193 sur 193 | 72 |
| Prométhée | 32 sur 32 | 36 |

  Le centre, les repères de sélection et les hangars restent à leur place d'origine.
- **Textures** : la couleur, le relief, le métal et les lumières sont réduits à 2048 ou 4096 pixels et compressés au format du jeu. Le relief est converti au format DirectX que le jeu attend.
- **Prométhée** :
  - il est seul : le Dédale, les F-302 et les cadres de hangar qui flottaient autour sont retirés ;
  - l'intérieur (équipage, consoles), invisible de l'extérieur, est retiré aussi ;
  - ses couleurs, qui n'étaient pas des textures, ont été cuites dans une texture.
- **Crédits** : `CREDITS.txt` à la racine du mod cite les deux auteurs, les liens et les licences, comme celles-ci l'exigent.

### Limites

- **BC-305 Hammond** : il devient un très grand BC-304. Son ancienne coque plus large disparaît.
- **Variantes BC-304** : l'Apollo, le Dédale et l'Odyssée ont le même dessin, comme avant, seulement à des tailles différentes.
- **Ha'tak** : il est un peu plus large que l'ancien à longueur égale (rayon 376 au lieu de 344). Le cercle de sélection peut paraître un peu juste.
- **Images d'infobulle** : elles restent celles des anciens modèles.
- **Textures du Prométhée** : sa texture cuite est moins fine que celles des deux autres, car la coque d'origine n'avait que des couleurs unies.
- **Anciennes textures** : celles du BC-304 et du Prométhée ne servent plus (24 Mio). Elles restent dans le mod pour permettre le retour en arrière.

## 2. Laboratoire civil ori corrigé

- **Parties transparentes** : 9 632 triangles sur 17 184 étaient orientés à l'envers, alors que tous les modèles du jeu les orientent dans le même sens. Le jeu ne dessine pas ces faces, d'où l'effet transparent.
  - **Cause** : le compilateur de Stardock (meshbuilder) inverse parfois une partie du modèle, une fois le marbre, une autre fois l'or.
  - **Correction** : une étape ajoutée après la compilation remet chaque triangle dans le bon sens. Elle sert aussi aux trois nouveaux vaisseaux.
- **Lumière jaune trop forte** : la texture « feu de l'Origine » brille partout, avec une émission de 3,4. Sur le centre culturel, ce sont de petits ornements, mais sur le laboratoire ce sont de grandes surfaces.
  - L'or n'a plus qu'une lueur de 0,18.
  - Seul le bandeau central brille encore, à 1,1.

### Même défaut ailleurs dans le mod (non corrigé)

Le contrôle de tous les modèles du mod trouve des triangles à l'envers dans plusieurs imports de Codex :

| Modèles | Part de triangles à l'envers |
| --- | ---: |
| Station ISS | 70 % |
| Satellite canon électromagnétique | 77 % |
| Cuirassé réplicateur | 82 % |
| Beliskner réplicateur | 19 % |
| B-302 | 17 % |
| Satellites bouclier et missiles, corvette et Ha'tak réplicateurs | 3 à 21 % |
| Plusieurs enveloppes de bouclier de Codex | jusqu'à 95 % |

D'autres modèles (Aschen, Voyageurs, Aurora, croiseur réplicateur) ont chaque face en double, une dans chaque sens. C'était voulu : c'est la parade de Codex contre ce défaut. Ils s'affichent correctement.

Ces imports ne sont pas corrigés ici. Le calcul seul ne dit pas si ce sont les faces ou leurs normales qui sont à l'envers, et une erreur ferait disparaître des faces aujourd'hui visibles. Il faut d'abord comparer des rendus avant et après, modèle par modèle.

## 3. L'Alliance lucienne remplace les pirates

Les pirates du jeu de base apparaissent dans les parties SGR (réglage « PNJ pirates » du lobby). Ils deviennent l'**Alliance lucienne** :

| Pirate (jeu de base) | Alliance lucienne | Modèle |
| --- | --- | --- |
| Renégat pirate (frégate légère) | **Tel'tak contrebandier** | Tel'tak de SGR2 |
| Pilleur pirate (bombardier de planètes) | **Al'kesh lucien** | Al'kesh de SGR2 |
| Corsaire pirate (croiseur lourd) | **Ha'tak lucien** | nouveau Ha'tak Mark 3 |
| Galion pirate (vaisseau du chef) | **Vaisseau amiral lucien** | vaisseau-mère de Sokar (SGR2) |
| Base pirate | **Repaire lucien** | station du jeu de base |

- **Faction** : nom, description, emblème (un poignard dans un écu) et panneau de réputation. Le portrait reste celui du chef pirate du jeu de base.
- **Textes** : les provocations à l'arrivée des raids (« {} ! Netan vous salue. Il veut aussi votre naquadah. »), 18 noms de vaisseau amiral, les capacités, les récompenses, les notifications et le réglage du lobby, en anglais et en français.
- **Règles inchangées** : coque, vitesse, capacités, primes, enchères et raids.
- **Armes** : elles deviennent des armes plasma goa'uld, avec des dégâts recalés pour garder ceux des pirates.

| Vaisseau | Dégâts par seconde |
| --- | ---: |
| Tel'tak contrebandier | 63 |
| Al'kesh lucien | 12 (et bombardement) |
| Ha'tak lucien | 185 |
| Vaisseau amiral lucien | 418 |

- **Hangars du repaire** : ses stations de défense gardent les chasseurs du jeu de base.
- **Textes non vérifiés en jeu** : un autre mod publié remplace des textes du jeu de base de la même façon. Si « Pirates ! » s'affiche encore, les modèles, les armes et l'emblème fonctionnent quand même.

## À vérifier en jeu (partie E de la fiche de test)

1. **Modèles** : un Ha'tak, un BC-304 (Dédale, Apollo ou Odyssée) et le Prométhée, de près et de loin. Vérifier :
   - qu'aucune face n'est transparente ;
   - que les textures sont présentes ;
   - que les tirs partent de la coque et que les tourelles du Ha'tak sont posées dessus.
2. **Laboratoire civil ori** : plus de transparence, lueur jaune discrète.
3. **Alliance lucienne** : réglage du lobby, repaire, un raid (vers 15 à 20 minutes), emblème et textes.

## Revenir à la 8.9.7 (jeu fermé)

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\SGR2_8.9.8\Restaurer_8.9.7.ps1"
```

Ce retour remet les pirates du jeu de base, les anciens modèles et le laboratoire du pilote. Après la 8.9.8, le script `Retirer_pilote_3D.ps1` refusera de s'exécuter, car le laboratoire fait maintenant partie de la version : revenir d'abord à la 8.9.7.

## Contrôles faits hors jeu

- **Vérificateur**, 8.9.8 installée : **0 erreur**, et les mêmes avertissements qu'en 8.9.7. La seule remarque nouvelle concerne les anciennes textures inutilisées.
- **Modèles** :
  - chaque modèle compilé a été relu ;
  - tous ses triangles sont dans le bon sens ;
  - tous les points de l'ancien modèle sont présents, à l'octet près pour leur orientation ;
  - une seule matière par modèle, et ses 4 textures existent.
- **Rendus de comparaison** : l'ancien et le nouveau modèle côte à côte, avec leurs points, pour vérifier l'avant, l'arrière et la pose des tourelles.
- **Copie du mod** : installation conforme au manifeste (66 fichiers), relance sans effet, puis retour à la 8.9.7 identique à l'origine.
- **Installation réelle** : les 66 fichiers sont conformes et le mod affiche [8.9.8].

## Outils

- `SGR2_Outils\Paquets\build_898.js` : le paquet.
- `SGR2_Outils\Modeles_importes` : la conversion des modèles téléchargés.
  - `importer.cjs` : script principal ;
  - `convertir.py` : partie Blender ;
  - `apercu.py` : rendus d'aperçu.
- `SGR2_Outils\Modeles_ori\build_pilote.cjs` : le laboratoire.
- `SGR2_Outils\Modeles_ori\meshlib.cjs` : lecture des modèles et remise des triangles dans le bon sens.
