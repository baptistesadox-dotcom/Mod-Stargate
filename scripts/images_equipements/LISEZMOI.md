# Vraies images des équipements

`choix.json` : image choisie par l'utilisateur pour chaque équipement, avec son cadrage et son origine. `sources/` : images d'origine, au nom de l'équipement.

- `node build.cjs --apercu <dossier>` : découpe sans rien changer dans le mod.
- `node build.cjs --write` : écrit les images et relie les équipements (`tooltip_picture`, `hud_icon`, `tooltip_icon`). À relancer après les autres `build.cjs`.
- Un équipement dont l'image a été changée dans l'Encyclopédie n'est jamais touché.
- Grande image : 918x432, 689x324, 459x216. Icône : 170x80, 128x60, 85x40.
- Champs facultatifs : `zoom` (image à bordure), `gamma` (icône trop sombre), `capacite` (bouton d'action propre à l'équipement, à accorder aussi).
- `gardes.json` : équipements dont l’utilisateur a voulu garder l’image d’avant.
- Auteurs des photos réelles : dans `CREDITS.txt` du mod.
- `reponses/` : réponses de l’utilisateur (24/12/2026) et correspondance avec les équipements et l’origine des images.
