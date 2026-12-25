# Ori : textures du mod Stargate Races 1, Vaisseau-Mere et structures

Etat au 24/12/2026 : tout est installe (14 vaisseaux, 13 structures). Pas encore vu en partie.

Dossier de travail : `sgr1/` (fichiers `Ori*` extraits de `Downloads/StargateRaces-r1.09.10.zip`), `g/` (maillages lus par `vers_bin.cjs`), a cote de `outil/` et `kit/`.

- `outil/convertir.py -- <sortie> pierre <vaisseau>,...` : textures d'origine (2048 a 4096) vers clr, orm, msk, nrm. 5 a 20 s par vaisseau.
- `outil/vaisseau_mere.py -- <stl> <textures> <sortie> 4096 95000` : allege le STL ori et lui reporte les couleurs du Delivrance. 60 s.
- `kit/essai.py -- <dossier> <structure>` puis `kit/habiller.py -- <forme.blend> <sortie> 2048|4096` puis `kit/rendre.py` : structures (`structures.py` : seminaire, fonderie, bastion).

Pose : `pose/textures.py` et `pose/vaisseaux.cjs` (vaisseaux du mod 1), `pose/coque.py` puis `pose/structures.cjs <racine> <export> coeurs.json` (structures, Purificateur, Sanctuaire), `boucliers/build.cjs --write`, vignettes (`vues.py`, `vig.ps1`, `vig2.ps1`), puis `pose/controle.cjs <mod>` : les controles habituels ne voient ni une texture ni une matiere manquante.

Finesse : troisieme argument de `habiller.py` (1 = comme les vaisseaux ; fonderie et creuset 1.35, orici 2.8, extracteur .8). Lumiere centrale : `pose/coeur.cjs`, points `flair.coeur_N`. Eclat general : `emissive_factor` des matieres (1).

Attention a l'espace disque : un export 4096 demande des fichiers temporaires de 64 Mo ; disque plein = textures manquantes.

Canaux du mod 1 : `cl` couleur ; `da` R brillance, G et B lumieres, A reflets ; `nm` R masque de la coque claire, G relief Y, B ombres de creux, A relief X (deja en convention DirectX) ; `il` lumiere interieure, sur la SECONDE grille de texture (l'ancienne conversion l'avait lue sur la premiere, d'ou les anneaux blancs).

Correspondance : CapLight = ori_inquisitor, CapSupport = ori_ark, CapSiege = ori_capital_expurgation, CapColony = ori_prior_ship, Champion, FrigateCarrier = ori_cruiser_crusader, FrigateLight = ori_frigate_knight et ori_scout, FrigateLongRange = ori_cruiser_templar, Fighter, Sovereign = ori_adria_titan, Deliverance = ori_capital_deliverance (coque differente dans le mod, meme vaisseau).

Droits : le mod 1 interdit de reutiliser ses fichiers sans l'accord de dolynick. Usage prive ; accord obligatoire avant toute publication. Auteur du STL inconnu.
