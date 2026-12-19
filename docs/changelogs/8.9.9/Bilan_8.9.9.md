# 8.9.9 : faces inversées corrigées sur 25 modèles

**Installée le 15/12/2026 à 21 h 20, pas encore testée en jeu.** Elle s'installe par-dessus la 8.9.8.

## Le défaut

Le jeu ne dessine qu'un côté de chaque triangle, celui que désigne l'ordre de ses sommets. Il l'éclaire ensuite selon ses normales. Dans tous les modèles du jeu et de SGR2, les deux sont d'accord. Dans 25 modèles du mod, ils ne l'étaient pas pour une partie des triangles, ce qui donnait deux symptômes :
- **éclairage inversé** : la face est visible, mais sombre du côté du soleil et claire à l'ombre. C'était le cas de la plupart des imports de Codex, par exemple 70 % de la station ISS ;
- **trous** : la face est tournée vers l'intérieur et n'est pas dessinée. C'est le cas du laboratoire ori corrigé en 8.9.8, et de quelques pièces du Beliskner réplicateur et du satellite canon (voir les images avant / après).

SGR2 et M.E.M n'ont aucun modèle touché.

## Modèles corrigés

- **Coques** :
  - station ISS et B-302 ;
  - satellites tau'ri : canon électromagnétique, bouclier et missiles ;
  - vaisseaux réplicateurs : cuirassé, Beliskner, corvette et Ha'tak ;
  - constructeur tau'ri, hangar orbital tau'ri, cargos Déméter et Midas.
- **Enveloppes de bouclier**, qui étaient presque entièrement à l'envers : vaisseaux et station réplicateurs, araignée, Ha'tak réplicateur, et ISS, AG-3, satellite ARS, Midway et capteur tau'ri, cuirassé aschen.

Le détail par modèle est dans `Detail_par_modele.txt`.

## La méthode

Pour chaque pièce d'un seul tenant :
1. on oriente les triangles de façon cohérente de proche en proche ;
2. on lance des rayons depuis les deux côtés ;
3. le côté d'où les rayons s'échappent vers le vide est l'extérieur.

Les plaques minces visibles des deux côtés sont doublées, et les paires que Codex avait déjà doublées sont gardées. Chaque modèle est ensuite recompilé par l'outil de Stardock, qui régénère aussi sa grille de visée. Les points d'ancrage (armes, hangars, capacités) sont recopiés à l'octet près.

**Contrôle sur des modèles sains** (frégate du jeu, laboratoire Advent, Ha'tak et vaisseau-mère de Sokar de SGR2) : la méthode n'y change rien, ni face ni normale.

## Contrôles faits hors jeu

- **Rendus avant / après** (faces arrière masquées comme en jeu) sur l'ISS, le cuirassé et le Beliskner réplicateurs, le satellite canon et le B-302 :
  - aucune face ne disparaît ;
  - les pièces qui manquaient apparaissent ;
  - plus aucun triangle n'a un ordre contraire à ses normales.
- **Vérificateur** : 0 erreur, mêmes avertissements qu'en 8.9.8.
- **Copie du mod** : installation, relance sans effet, retour à la 8.9.8 identique à l'origine.
- **Installation réelle** : les 26 fichiers sont conformes et le mod affiche [8.9.9]. Un nouveau contrôle de tout le mod installé ne trouve plus aucun modèle touché.

## À regarder en jeu

- La station ISS et les satellites tau'ri : un éclairage cohérent, sans faces noires côté soleil.
- Les vaisseaux réplicateurs : plus de pièces manquantes.
- Un tir sur un bouclier réplicateur ou de satellite : l'impact doit s'afficher.

## Revenir à la 8.9.8 (jeu fermé)

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\SGR2_8.9.9\Restaurer_8.9.8.ps1"
```

Outils : `SGR2_Outils\Modeles_importes\corriger_faces.cjs` (avec `corriger_faces.py`) et `SGR2_Outils\Paquets\build_899.js`.
