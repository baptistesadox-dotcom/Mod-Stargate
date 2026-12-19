# SGR2 Lore & Balance Overhaul 8.9.32 · Vaisseaux héros des autres factions

S'installe par-dessus la 8.9.31 (`Installer_8.9.32.ps1`, jeu fermé). Retour en arrière : `Restaurer_8.9.31.ps1`.

26 fichiers. Script : `SGR2_Outils\Paquets\build_8932.js`.

**Contrôles**
- **Essai sur une fausse copie du mod :** conforme (26 sur 26).
- **Vérificateur :** 0 erreur et 0 avertissement.

## Méthode

C'est celle du pilote 8.9.26 :
- **Limite :** chaque héros reçoit sa propre étiquette, déclarée dans `unit_tag.uniforms`, et limitée à 1 par joueur.
- **Déblocage :** une recherche héroïque, tirée des idées de Codex.
- **Reconstruction :** un héros détruit peut être reconstruit.
- **Versions génériques :** ce sont les classes déjà constructibles en série. Le choix t'appartient : dis-moi si tu en veux d'autres.

| Faction | Héros | Recherche héroïque | Prérequis | Version générique en série |
|---|---|---|---|---|
| Goa'uld et Ba'al | Vaisseau-mère de Ra | Audience à bord du Khéops (palier 2) | Ha'tak | Ha'tak |
| Goa'uld et Ba'al | Vaisseau-mère de Sokar | Cour infernale de Delmak (palier 3) | Jan'tak | Ha'tak |
| Asgard | O'Neill | Mission du prototype O'Neill (palier 3) | O'Neill | O'Neill Mk II |
| Asgard | Daniel Jackson | Laboratoire itinérant de Thor (palier 4) | Daniel Jackson | les autres capitaux asgards |
| Wraith | **Ruche de Todd** (nouvelle) | Pacte de la ruche de Todd (palier 3) | ruche de bataille | ruche de bataille |
| Asurans | **Aurora d'Oberoth** (nouvelle) | Délégation d'Oberoth (palier 4) | directive d'Oberoth et Aurora | Aurora asurane |

**Deux nouveaux héros :** la ruche de Todd et l'Aurora d'Oberoth sont des copies de la ruche de bataille et de l'Aurora asurane. Ils ont 15 % de vie en plus, leur propre nom et leur propre description. L'Aurora d'Oberoth porte la peau asurane du pilote 8.9.22.

**Descriptions :** celle des vaisseaux nommés existants commence par « Héros unique · » en français. En anglais, ces textes viennent de SGR2 et restent inchangés.

**Inchangés :**
- Apophis (plafond partagé des supercapitaux) ;
- Anubis, Ba'al et Adria, qui sont des titans, donc déjà uniques ;
- l'Orion des Anciens, déjà limité à 2.

**Pas encore fait :** la capacité signature et le portrait propres à chaque héros, prévus au plan. Il faudrait de nouvelles aptitudes et des images de personnages.

## À tester

1. Pour chaque héros : rien avant sa recherche ; un seul exemplaire ensuite ; reconstructible après sa destruction.
2. Les Goa'uld et Ba'al ont chacun leur propre Ra et leur propre Sokar.
3. La ruche de Todd et l'Aurora d'Oberoth apparaissent au chantier, avec leur nom.
