# SGR2 Lore & Balance Overhaul 8.9.19 · Ménage

S'installe par-dessus la 8.9.18 (`Installer_8.9.19.ps1`, jeu fermé). Retour en arrière : `Restaurer_8.9.18.ps1`.

280 fichiers : 221 retirés, 11 corrigés, 48 ajoutés. Le mod perd environ 160 Mo.

**Contrôles**
- **Essai sur une fausse copie du mod :** installation, relance sans effet, retour à la 8.9.18. Tout est conforme (280 sur 280 à chaque étape), et le nom affiché change bien dans les deux sens.
- **Vérificateur :** 0 erreur et 0 avertissement. Les 2 erreurs de la base tok'ra ont disparu avec elle, et les 50 avertissements d'images sont réglés.

**Scripts :** `SGR2_Outils\Paquets\build_8919.js`, `SGR2_Outils\Menage\orphelines.js` et `SGR2_Outils\Menage\agrandir.ps1`.

## 1. PNJ Tok'ra retiré

Ce PNJ était désactivé depuis la 8.9.0 : il n'apparaissait jamais en partie, et sa base plantait le jeu (deux tourelles sur un même repère).

**Fichiers retirés (13)**
- le joueur PNJ `sgr_npc_tokra` ;
- ses 4 récompenses : alliance, raid de Tel'tak, cristal d'occultation, tunnels de cristal ;
- la base secrète : unité, apparence, matériau et modèle ;
- les 2 objets de cristal tok'ra ;
- 2 unités auxiliaires qui ne servaient qu'à lui : `sgr87_aux_goauld_cruiser_horkesh` et `sgr87_aux_goauld_corvette_teltak`.

**Fichiers corrigés**
- **Manifestes :** 11 entrées retirées, dans les manifestes d'unités, d'apparences, d'objets, de joueurs et de récompenses.
- **`special_operation_unit.uniforms` :** l'entrée `sgr_npc_tokra_attack_ships` est retirée.
- **Textes :** 22 clés retirées en anglais et 22 en français (noms, descriptions, offres, conditions et provocations).

**Ce qui reste**
- La recherche tau'ri « Renseignement tok'ra » et la nacelle de capteurs tok'ra sont gardées.
- Le Hor'kesh goa'uld constructible n'est pas touché.

**Contrôle préalable :** avant de retirer un fichier ou un texte, le script vérifie qu'aucun fichier restant ne le cite (le mod, SGR2, M.E.M et le jeu de base).

## 2. Textures orphelines retirées : 208 fichiers, 159,5 Mo

**Méthode :** une texture est retirée seulement si son nom entier n'apparaît dans aucun fichier du mod, de SGR2, de M.E.M ni du jeu de base, modèles 3D binaires compris. La casse est ignorée.

La recherche porte sur le nom entier pour une raison précise. `sgr_hab_tauri_scout_clr`, la nouvelle texture du 8.9.11, contient `tauri_scout_clr`, l'ancienne : avec une simple recherche de texte, l'ancienne passerait pour encore utilisée.

**Les 44 familles retirées :**
- **Anciennes textures tau'ri** remplacées par l'habillage de la 8.9.11, avec 4 textures chacune :
  - Achilles, Concordia, Excalibur, Heracles, Poseidon et Scorpion ;
  - porte-vaisseaux, Demeter, Midas, colonie, constructeur, corvette à rail ;
  - Ares, Hera, Hermes, Nyx, Phoenix, Morpheus, Tempest, Zephyr, éclaireur et Hephaestus.
- **Anciennes textures du BC-304, du BC-305 et de l'X-303,** remplacées par les modèles de la 8.9.9.
- **Anciennes images tau'ri :** images de bulle du F-302, de Midway, de la défense lourde, des mines et des tourelles à missiles.
- **Asurans :** images d'interface jamais branchées.
  - Atlantis (18), araignée réplicante (12), croiseur et croiseur de bataille réplicants ;
  - colonies, destroyer, frégate légère, éclaireur ;
  - textures `replicator_blocks` et Beliskner (EaW).
- **Divers :**
  - l'Orion des Anciens : 12 images d'interface que son apparence ne cite plus, car elle affiche celles de l'Aurora ;
  - Ares de la 8.9.x (`sgr89_ares`) ;
  - la base tok'ra (22).

## 3. Images d'interface

- **48 images ajoutées :** les versions 150 % et 200 % des images de bulle de 24 unités, par agrandissement bicubique de l'image à 100 %.
  - Asurans : cuirassé, Beliskner, corvette, Ha'tak et station réplicants ;
  - Aschen : 6 unités ;
  - Voyageurs : 3 unités ;
  - Tau'ri issus d'Empire at War : 10 unités.
- **2 icônes refaites** à la bonne taille, en réduisant leur version 200 % : l'Adamas asuran (150 %) et le Tantillus sélectionné (150 %).

## 4. Ce qui n'a pas été fait, et pourquoi

- **Textes « foo » et « bar » gardés.** Ce ne sont pas des textes de test, contrairement à ce que le plan supposait. Le jeu de base s'en sert comme noms des deux types d'appareils (`uniforms/strikecraft.uniforms`), et le mod les traduit en « Intercepteurs » et « Bombardiers ». Les retirer aurait remis l'anglais en jeu.
- **Dossiers vides :** il n'y en a aucun, ni dans ton mod ni dans l'atelier.

## À tester

1. **Chargement :** une nouvelle partie se lance sans fenêtre d'erreur.
2. **Écrans des appareils :** les escadrilles s'appellent toujours « Intercepteurs » et « Bombardiers ».
3. **Tau'ri :** les vaisseaux gardent leur habillage, puisque seules les anciennes textures sont parties. Construire un Achilles, un Hermes et un BC-304 suffit pour vérifier.
4. **Asurans, Aschen et Voyageurs :** en interface à 150 % ou 200 %, les images de bulle sont nettes, à la bonne taille.
5. **Tau'ri :** la recherche « Renseignement tok'ra » et la nacelle de capteurs sont toujours là.
