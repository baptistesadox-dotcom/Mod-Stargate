# SGR2 Lore & Balance Overhaul 8.9.5

Installée le 15/12/2026 à 11 h 31. Le gestionnaire de mods doit afficher « Overhaul [8.9.5] ». Le jeu n'a pas été lancé pendant la préparation.

## Contenu

**Images tau'ri (pilote)**
- 104 recherches et 38 modules tau'ri ont une illustration et une icône neuves.
- Ce sont 852 images (142 cartes, 3 échelles d'interface chacune), dessinées par le générateur `SGR2_Outils\Cartes`.
- Les 8 recherches qui avaient déjà une vraie image (BC-305, port commercial, hangar, inhibiteur, etc.) n'ont pas changé.
- Les modules Odyssée ZPM et Avant-poste d'Antarctique gardent aussi leur image SGR2.
- Planches de contrôle : `SGR2_Outils\Cartes\sortie\Planche_illustrations.png` et `Planche_icones.png`.

**14 corrections trouvées par le vérificateur**
- 6 capacités (Destinée, ori, asuranes) appelaient un son d'impact qui n'existe pas. Elles utilisent maintenant le son générique déjà employé ailleurs dans le mod.
- Constructeur asgard : nom d'image d'infobulle erroné, hérité de SGR2.
- Asgard : un son de réplique avait un point en trop (« asgard_thor_notatmoment. »).
- Voyageurs (PNJ) : leur panneau de réputation n'existait pas. Ils utilisent maintenant celui des Aschen, comme les Tollans et les Ursini.
- Wraith Scourge : faute de frappe dans un son d'entrée en hyperespace (« wratih »).
- Écran de choix de faction asurane : image de planète introuvable.
- Étiquettes diplomatiques inventées, remplacées par des valeurs du jeu : Ori → « zealot », Asurans → « xenophobe », Tau'ri → « diplomatic ».

**Nettoyage**
- Les 3 scripts Lua (convoi, croisade ori, essaim réplicateur) sont retirés. Le jeu 2.20 ne charge pas les scripts d'événements d'un mod, donc ils n'ont jamais fonctionné. La croisade ori revient sous forme de faction PNJ dans la 8.9.6.

## À tester en jeu

1. Vérifier que le mod affiche **[8.9.5]**, dans l'ordre Overhaul, SGR2, M.E.M.
2. Lancer une partie avec les **Tau'ri**. Dans l'écran de recherche, les cartes doivent avoir un fond bleu nuit, une porte des étoiles en filigrane et un pictogramme orange et bleu.
3. Passer la souris sur quelques recherches et sur un module de planète ou de base stellaire, pour vérifier l'illustration en grand.
4. Si possible, refaire la même vérification avec l'échelle d'interface à 150 % ou 200 %.
5. Jouer une dizaine de minutes normalement.
6. Facultatif : charger `SGR2_8.9.2\Diagnostic_20261214_2017\Avant_crash_201644.sins2_save` et laisser tourner 1 à 2 minutes, pour voir si le crash de 20 h 17 se reproduit encore.

Dis-moi les images qui te paraissent trop sombres, peu lisibles ou mal choisies. Le générateur refait les 142 cartes en 15 secondes.

## En cas de problème

Jeu fermé, lancer :

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\SGR2_8.9.5\Restaurer_8.9.4.ps1"
```

Ce script remet exactement la 8.9.4 : il contrôle chaque fichier par empreinte, retire les images et remet les fichiers d'origine.

## Contrôles faits hors jeu

- Vérificateur `SGR2_Outils\Verifier_SGR2.js` : 14 erreurs avant, **0 erreur** après.
- Les 50 avertissements restants sont des images sans version 150/200 % (PNJ aschen, voyageurs, réplicateurs, imports EaW) : ils ne bloquent rien.
- L'installation, la réinstallation, la restauration et le refus en cas de fichier modifié ont été testés sur une copie avant d'installer pour de vrai.
