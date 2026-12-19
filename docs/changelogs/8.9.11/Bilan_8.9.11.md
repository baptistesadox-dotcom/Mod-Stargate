# Bilan 8.9.11 : nouvelle peau de la flotte tau'ri

16/12/2026. **Paquet prêt, pas installé.** Il s'installe par-dessus la 8.9.9. La 8.9.10 avait été abandonnée et n'a jamais été installée.

Aperçu de toute la flotte : `Apercu_flotte_tauri.png`.

## Ce qui change

Le style validé sur le pilote (Achille et Zéphyr) est appliqué aux **22 maillages tau'ri** :
- capitaux : Achille, Concordia, Excalibur, Héraclès, Poséidon, Scorpion ;
- titan : Héphaïstos ;
- croiseurs : Cerberus, Arès, Héra, Hermès, Nyx, Phénix ;
- frégates et corvette : F-303 Railgun, Morphée, Tempête, Zéphyr, Fenrir ;
- civils : Déméter, Midas, Hestia, Athena.

**Ce qui est conservé :**
- **Formes :** les mêmes triangles, les mêmes points d'accroche des armes, moteurs et hangars (copiés à l'identique), le même rayon.
- **Peau :**
  - gris clair commun à toute la flotte ;
  - grandes plaques et panneaux discrets ;
  - rangées de hublots sur les flancs ;
  - détails peints d'origine gardés sous la nouvelle peau.
- **Couleurs d'origine gardées :**
  - les vraies lumières (moteurs, filets bleus de Nyx, Morphée, Athena) ;
  - les marquages vifs (aérations rouges d'Arès et du Railgun, chevrons jaunes d'Héphaïstos) ;
  - les zones de couleur d'équipe.
- **Matière :** réglée comme les textures d'origine (métal 0,26 effectif, rugosité d'environ 0,6, lueur ×1,3).

**Ne changent pas :** Dédale, Apollo, Odyssée, Hammond (BC-304 importé) et le Prométhée (8.9.8).

## Contenu du paquet (133 fichiers)

| Fichiers | Nombre | Action |
|---|---|---|
| `meshes\tauri_*.mesh` | 22 | remplacés |
| `mesh_materials\tauri_*_0.mesh_material` | 22 | remplacés : ils pointent vers les nouvelles textures |
| `textures\sgr_hab_tauri_*_{clr,nrm,orm,msk}.dds` | 88 | ajoutées |
| `.mod_meta_data` | 1 | le mod affiche [8.9.11] |

**Textures :**
- 2048 px pour les capitaux, le titan et les trois croiseurs à grande surface (Cerberus, Nyx, Phénix) ;
- 1024 px pour les autres, comme avant ;
- 212 Mo ajoutés au total.

Les 88 anciennes textures tau'ri (113 Mo) ne servent plus. Elles restent dans le mod pour que la restauration soit simple.

Le détail par vaisseau (taille, teinte, part de lueur et de couleur d'équipe) est dans `Detail_par_vaisseau.txt`.

## Problèmes trouvés et corrigés en route

- **Héphaïstos** a une lueur uniforme d'environ 34 % sur toute la coque d'origine. Le seuil des « vraies lumières » suit maintenant le niveau de base de chaque masque. Sans cela, le titan restait noir et luisait partout.
- **Les petites textures (1024 px)** donnaient des hublots en gros blocs. Les hublots ont été réduits et moins sont allumés. Les croiseurs à grande surface sont passés en 2048 px.
- **Les marquages peints** (chevrons, aérations rouges, cristaux) disparaissaient sous le gris. Les teintes vives et les points très clairs gardent maintenant leur couleur d'origine.

## Contrôles

- **Recompilation :**
  - 22 vaisseaux sur 22, triangles inchangés ;
  - 47 triangles retournés par meshbuilder remis à l'endroit ;
  - tous les points d'accroche identiques ;
  - rayons inchangés.
- **Vérificateur :** 0 erreur, mêmes avertissements qu'en 8.9.9. Seule nouvelle remarque : les 88 anciennes textures non référencées. Voir `Rapport_verification.md`.
- **Test sur une copie du mod :**
  - l'installation fait 133 opérations ;
  - la relance n'en fait aucune ;
  - le retour à la 8.9.9 est identique à l'origine (empreintes des 6 475 fichiers) ;
  - le nom affiché passe à [8.9.11], puis revient à [8.9.9].
- **Pas encore vérifié en jeu.** Voir la partie F de la fiche de test.

## Installer (jeu fermé)

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\SGR2_8.9.11\Installer_8.9.11.ps1"
```

## Revenir à la 8.9.9 (jeu fermé)

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\SGR2_8.9.11\Restaurer_8.9.9.ps1"
```

## Outils

- `SGR2_Outils\Modeles_importes\habillage.cjs tauri`, avec `habillage.py` et `planche_habillage.ps1` ;
- `SGR2_Outils\Paquets\build_8911.js`.
