# SGR2 Lore & Balance Overhaul 8.9.26 · Vaisseaux héros, pilote tau'ri

S'installe par-dessus la 8.9.25 (`Installer_8.9.26.ps1`, jeu fermé). Retour en arrière : `Restaurer_8.9.25.ps1`.

14 fichiers. Script : `SGR2_Outils\Paquets\build_8926.js`.

**Contrôles**
- **Essai sur une fausse copie du mod :** conforme (14 sur 14).
- **Vérificateur :** 0 erreur et 0 avertissement.

## Ce que fait le pilote (décisions G2 du 16/12, idées de Codex)

- **Dédale et Apollo deviennent des héros uniques.**
  - **Un seul exemplaire par joueur :** chacun reçoit une étiquette propre (`sgr_hero_daedalus`, `sgr_hero_apollo`), déclarée dans `unit_tag.uniforms`, et limitée à 1 dans `unit_limits` du joueur tau'ri. C'est le même mécanisme que pour les titans.
  - **Reconstructible :** la limite compte les vaisseaux en service, donc un héros détruit peut être reconstruit.
  - **Déblocage :** une recherche héroïque, puis la construction au chantier des capitaux.

  | Héros | Recherche | Prérequis |
  |---|---|---|
  | Dédale | **Commandement de Caldwell** (ingénierie militaire, palier 3) | programme BC-304 et échange avec Atlantis |
  | Apollo | **Groupe d'intervention d'Ellis** (armement, palier 3) | programme BC-304 et bombardement Horizon |

  Les recherches prennent l'image de leur vaisseau. La description de chaque héros commence par « Héros unique · ».
- **Un BC-304 générique reste constructible en série :** le « Croiseur de combat BC-304 ». Il a la coque, les armes, le prix et le prérequis du Dédale, mais pas le renforcement de bouclier asgard, qui reste propre au héros.
- **Inchangés :**
  - l'**Odyssée** reste limitée à un exemplaire, plafond partagé avec l'Héraclès (étiquette `mem_supercapital`) ;
  - le **George Hammond** est un titan, donc déjà unique.

## Si le pilote te convient

Les autres héros proposés par Codex suivraient la même méthode :
- **Goa'uld :** vaisseaux amiraux d'Apophis, de Ra et de Sokar, et le titan d'Anubis ;
- **Ba'al :** son titan ;
- **Asgard :** l'O'Neill et le Daniel Jackson ;
- **Wraith :** la ruche de Todd ;
- **Ori :** le vaisseau d'Adria ;
- **Anciens :** l'Orion ;
- **Asurans :** le croiseur d'Oberoth.

Pour chacun, il faut choisir quelle version générique reste constructible en série. Ce choix t'appartient.

## À tester

1. **Chantier des capitaux :** le BC-304 générique se construit en série dès le programme BC-304.
2. **Avant les recherches héroïques :** le Dédale et l'Apollo n'apparaissent qu'une fois leur recherche faite.
3. **Limite :** un seul Dédale et un seul Apollo à la fois. Une fois l'un détruit, il redevient constructible.
4. **Interface :** l'IA tau'ri continue de construire des BC-304, et les noms s'affichent en français.
