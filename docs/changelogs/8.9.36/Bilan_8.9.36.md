# SGR2 Lore & Balance Overhaul 8.9.36 · Portraits et écrans de chargement

S'installe par-dessus la 8.9.35 (`Installer_8.9.36.ps1`, jeu fermé). Retour en arrière : `Restaurer_8.9.35.ps1`.

460 fichiers, environ 119 Mo :
- 411 images ;
- 31 fiches de portrait ;
- 8 pinceaux d'écran de chargement ;
- la liste des races ;
- 8 joueurs ;
- `.mod_meta_data`.

**Contrôles**
- **Essai sur une fausse copie du mod :** conforme (460 sur 460).
- **Vérificateur :** 0 erreur et 0 avertissement.

**Aperçu :** `SGR2_Ameliorations\Portraits_apercu.png` (les 31 portraits, puis les 8 écrans de chargement).

**Scripts :** `SGR2_Outils\Images_recherches\portraits.ps1` (recadrage, centres des visages dans `portraits_cadrage.tsv`) et `SGR2_Outils\Paquets\build_8936.js`.

## Images

31 captures de la série, tirées des fiches personnages de l'encyclopédie Stargate Fusion et téléchargées avec ton accord du 17/12 (liste : `SGR2_Outils\Images_recherches\portraits_stargate_fusion.tsv`). Ce sont des images MGM : **elles restent dans ton mod local.**

## Portraits de joueur

Chaque portrait est recadré sur le visage, aux formats du jeu :
- minuscule, moyen, grand et salon, chacun à 100, 150 et 200 % ;
- sélection, en 1 168 × 1 458 (agrandi depuis la capture, donc un peu doux).

| Race | Portraits avant | Portraits ajoutés | Total |
|---|---|---|---:|
| Tau'ri | Tauri0 | O'Neill, Hammond, Carter, Landry | 5 |
| Goa'uld (aussi Ba'al) | Goauld0 à 4 | Anubis, Apophis, Ra, Hathor, Ba'al, Yu, Cronos, Nirrti | 13 |
| Asgard | Asgard0 à 2 | Thor, Hermiod, Heimdall, Loki | 7 |
| Anciens | Ancients0 à 2 | Moros (Merlin), Ganos Lal (Morgane), Janus, Helia | 7 |
| Wraith | Wraith0 à 2 | Todd, Michael, la Reine adorée, Kenny | 7 |
| Ori | Ori0 | Adria, le Doci, Tomin | 4 |
| Asurans | 4 images de vaisseaux (remplacées) | Oberoth, Niam, Koracen, Elizabeth Weir | 4 |

**Comment c'est branché.** Les portraits sont déclarés par race dans `uniforms/player_race.uniforms`. Pour en ajouter aux races de SGR2, la liste des races est **redéfinie** (`overwrite_races`) :
- les races du jeu de base (marchands, Advent, Vasari, Hérauts) et de SGR2 sont reprises à l'identique, musique comprise ;
- seules les listes de portraits changent.

## Écrans de chargement

Chaque faction a son personnage, recadré au format 441 × 749 du jeu, à la place du personnage des marchands, des Advent ou des Vasari :

| Faction | Personnage |
|---|---|
| Tau'ri | O'Neill |
| Goa'uld | Anubis |
| Ba'al | Ba'al |
| Asgard | Thor |
| Anciens | Merlin |
| Wraith | Todd |
| Ori | Adria |
| Asurans | Oberoth |

## Incident pendant la préparation

À 13 h 44, la première application de ce paquet à la copie de travail a été coupée net, sans doute par un arrêt du PC. Les 432 fichiers écrits à cet instant sont restés remplis de zéros. Ton mod installé n'a pas été touché.

J'ai vérifié tous les paquets 8.9.18 à 8.9.36 octet par octet : ils sont intacts. J'ai ensuite remis la copie de travail en 8.9.35, puis réappliqué ce paquet.

Contrôles de l'atelier après remise en état :
- les 689 fichiers touchés par les paquets ont l'empreinte attendue ;
- les 6 355 autres fichiers sont identiques à ton mod installé.

## À tester

1. **Chargement :** aucune fenêtre d'erreur. C'est la première fois que la liste des races est redéfinie.
2. **Lobby :** les nouveaux portraits apparaissent dans le choix de portrait de chaque faction, et les races du jeu de base sont toujours là.
3. **Écran de chargement :** chaque faction montre son personnage.
4. **IA et PNJ :** ceux qui utilisent la race des marchands (Tollans, Jaffas libres) se chargent normalement.
