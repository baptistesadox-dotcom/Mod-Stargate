# Scorpion d'apres le STL « 404 prototype wth guns »

1. `simplifier.py -- <stl> s1.blend`, puis `reduire.py -- s1.blend 95000 s2.blend <dossier vues> haut` : 370 000 -> 95 000 triangles.
2. `habiller.py -- s2.blend <dossier cuit> 4096 deplie.blend` : matieres par zone (`zones.py`), textures. 100 s la premiere fois, puis 35 s pour changer une couleur. Controle : `mesure orm` doit donner environ 0.7 au premier chiffre (ombres), sinon la coque sort noire en jeu.
3. `jeu.cjs jeu.json`, puis `../exporter.py`, `../vignettes.py` et `vignettes.ps1` (variante a trois points orange).
4. `../poser.cjs scorpion <export> <mod>`, puis `completer.cjs <racine du projet>`, puis `../../boucliers/build.cjs --write`.

Auteur du STL inconnu : usage prive, a crediter avant toute publication.
