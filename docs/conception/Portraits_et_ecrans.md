# Portraits et écrans de chargement (V6) · en attente de ton accord

Tout est prêt, sauf le téléchargement des images. **Rien n'a été téléchargé.**

## Ce qui manque aujourd'hui

- **Portraits :** les portraits de joueur sont déclarés par race (`player_race.uniforms`). SGR2 en donne 3 aux Anciens, aux Asgard et aux Wraith, 5 aux Goa'uld et un seul aux Tau'ri et aux Ori (`Tauri0`, `Ori0`, qui produisent les avertissements). Les 4 portraits asurans de Codex sont des images de vaisseaux.
- **Écrans de chargement :** les 8 factions utilisent le personnage de chargement des marchands ou des Advent du jeu de base.

## Proposition

### Images

31 images de la série, tirées des fiches de l'encyclopédie Stargate Fusion : l'image principale de chaque fiche, 1 280 × 720, environ 5 Mo au total. Ce sont des captures MGM, comme les images de recherche : **elles restent dans ton mod local**, ne sont ni publiées ni envoyées à qui que ce soit.

| Faction | Portraits | Écran de chargement |
|---|---|---|
| Tau'ri | Jack O'Neill, George Hammond, Samantha Carter, Hank Landry | O'Neill |
| Goa'uld | Anubis, Apophis, Ra, Hathor | Anubis |
| Ba'al | Ba'al, Yu, Cronos, Nirrti | Ba'al |
| Asgard | Thor, Hermiod, Heimdall, Loki | Thor |
| Anciens | Moros (Merlin), Ganos Lal (Morgane), Janus, Helia | Merlin |
| Wraith | Todd, Michael, la Reine adorée, Kenny | Todd |
| Ori | Adria, le Doci, Tomin (aucune fiche de Prieur avec image) | Adria |
| Asurans | Oberoth, Niam, Koracen, Elizabeth Weir | Oberoth |

La liste complète, avec l'adresse de chaque fiche et de chaque image, est dans `SGR2_Outils\Images_recherches\portraits_stargate_fusion.tsv`.

### Intégration prévue

- **Portraits :** recadrage centré sur le visage, aux 5 formats du jeu :
  - minuscule : 48 × 60 ;
  - moyen : 175 × 219 ;
  - grand : 265 × 331 ;
  - salon : 150 × 75 ;
  - sélection : 1 168 × 1 458 (agrandi deux fois, donc un peu doux).
- **Portraits de faction :** les portraits rejoignent ceux de leur race. Les 4 images de vaisseaux asuranes sont remplacées par les personnages, et `Tauri0` et `Ori0` restent.
- **Mécanisme :** la liste des races du mod est redéfinie (`overwrite_races`) à partir de celle de SGR2, pour ne rien perdre.
- **Écrans de chargement :** un personnage par faction, recadré au format 441 × 749 du jeu, avec un pinceau d'interface propre à chaque faction.
- **Paquet :** comme les autres, avec essai sur une fausse copie et vérificateur, et l'installation reste à ta demande.
