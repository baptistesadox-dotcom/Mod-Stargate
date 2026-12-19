# Superporte : le mod Stargate Empire at War (étape 7)

Recherche faite le 17/12/2026, en lisant les pages publiques. **Rien n'a été téléchargé.**

**Statut :** bloqué, en attente de ton accord pour télécharger.

## Le mod

- **Nom :** *Stargate - Empire at War: Pegasus Chronicles*, une conversion totale de *Star Wars: Empire at War – Forces of Corruption*.
- **Équipe :** SGMG (Stargate Modding Group). Son créateur principal sur ModDB est Klon116.
- **Activité :** le mod est toujours vivant. La dernière nouvelle date du 17/12/2025 : retrait de leur lanceur, et nouvelle mise à jour de la bêta ouverte.
- **Où le trouver :**
  - [page ModDB](https://www.moddb.com/mods/stargate-empire-at-war) ;
  - version Steam conseillée par l'équipe : objet n° 1145741406 de l'atelier Steam d'*Empire at War Gold Pack*. La bêta ouverte pèse environ 13,6 Go, d'après un catalogue tiers.
- **Contact de l'équipe :** son site de recrutement est `sgmg2022.stargate-eaw.de`, et ses annonces renvoient à un Discord.

## La superporte dans ce mod

- **Image ModDB :** [« GC Planet - Supergate »](https://www.moddb.com/mods/stargate-empire-at-war/images/gc-planet-supergate), publiée le 24/11/2013. On y voit une superporte géante dans la galaxie ori, assez grande pour laisser passer des vaisseaux de guerre.
- **Mode Vague ori :** la nouvelle [« Ori wave mode (and more)! »](https://www.moddb.com/mods/stargate-empire-at-war/news/ori-wave-mode-and-more), du 30/05/2021, présente une carte où l'invasion ori arrive par une superporte. Le modèle existe donc dans le mod, en espace.
- **Format :** celui d'*Empire at War*, c'est-à-dire des modèles `.ALO` et des textures `.DDS`, rangés dans des archives `.MEG`. La conversion est la même que pour les 28 modèles `sgr_eaw_*` déjà présents dans ton mod : extraction des archives, import dans Blender (greffon ALO), puis export glTF, `meshbuilder` et `fixWinding`.

## Conditions d'utilisation

- **Licence :** les pages ModDB lues n'affichent **aucune licence** ni condition de réutilisation des modèles.
- **Usage local :** il reste dans le cadre que tu as fixé (pas de publication).
- **Autorisation :** si tu veux un jour partager ton mod, il faudra l'accord de l'équipe SGMG. C'est à toi de la contacter, par son Discord ou son site ; je ne contacte personne.

## Ce qu'il faut pour avancer

1. **Ton accord pour télécharger le mod.** Il y a deux voies :
   - **Steam :** s'abonner à l'objet n° 1145741406 (13,6 Go) ;
   - **archive ModDB :** non maintenue depuis le retrait du lanceur.
2. **Ensuite, de mon côté :**
   - repérer la superporte dans les archives ;
   - la convertir ;
   - remplacer le modèle de `ori_orbital_supergate` (aujourd'hui `ori_supergate`, fait par Codex) en gardant ses 17 repères.
3. **Anneaux tournants :** ce n'est possible que si le moteur de Sins II l'accepte pour une structure. Je le vérifierai à ce moment-là.
