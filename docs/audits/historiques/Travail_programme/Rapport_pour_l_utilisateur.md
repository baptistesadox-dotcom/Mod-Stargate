# Rapport du travail sur la file · 17/12/2026

Les tâches programmées de la nuit se sont arrêtées dès leur première commande, sur une demande d'autorisation. Toute la file a donc été déroulée le 17/12 au matin, dans la session principale, de 07 h 10 à 08 h 00.

**Tout est installé dans ton mod depuis le 17/12 à 15 h 13 (8.9.37).** Les 20 paquets sont appliqués, dans l'ordre, à la copie de travail `Downloads\SGR2_Atelier`.

**Contrôles de chaque paquet :**
- l'essai d'installation, de relance et de restauration sur une fausse copie est conforme ;
- le vérificateur donne 0 erreur et 0 avertissement.

## 1. Paquets prêts, dans l'ordre d'installation

Chacun s'installe par-dessus le précédent avec son `Installer_<version>.ps1`, jeu fermé. Chacun a son script de retour en arrière.

| Version | Contenu | À valider avant ? |
|---|---|---|
| 8.9.18 | Prométhée : réacteurs moins éblouissants, jupes de tuyère pleines | aperçu `Promethee_8.9.18_apercu.png` |
| 8.9.19 | Ménage : PNJ Tok'ra retiré, 208 textures inutilisées (160 Mo), 48 images d'interface ajoutées, 2 refaites | non |
| 8.9.20 | Équilibrage, paquet 1 : départ à 4 500 · 950 · 850 partout, prix de 14 corvettes et frégates | **oui** : la grille d'équilibrage |
| 8.9.21 | Les 9 structures ori restantes, au style du laboratoire civil | planche `Structures_ori_apercu.png` |
| 8.9.22 | Pilote de peau asurane : Aurora et frégate légère en métal sombre et lueurs rouges | planche `Pilote_peau_asurans.png` |
| 8.9.23 | Extracteurs neufs : pyramide goa'uld (et Ba'al), soucoupe asgard, flèche ancienne | planche `Extracteurs_apercu.png` |
| 8.9.24 | 25 nouvelles recherches tau'ri (idées de Codex) | non |
| 8.9.25 | 26 nouvelles recherches ori et 26 asuranes (idées de Codex) | non |
| 8.9.26 | Héros, pilote tau'ri : Dédale et Apollo uniques, BC-304 générique en série | la méthode |
| 8.9.27 | PNJ : Nation jaffa libre, Aschen hostiles, tirage limité aux PNJ Stargate | non |
| 8.9.28 | Équilibrage, paquet 2 : prix de 24 croiseurs | la grille |
| 8.9.29 | Équilibrage, paquet 3 : prix de 22 vaisseaux capitaux | la grille |
| 8.9.30 | Équilibrage, paquet 4 : titans (corrections relatives, puis tous +25 % de prix et +30 % de temps de construction) | la grille |
| 8.9.31 | Équilibrage, paquet 5 : prix de 7 structures (bases stellaires, défenses) | la grille |
| 8.9.32 | Héros des autres factions : Ra, Sokar, O'Neill, Daniel Jackson uniques ; nouvelles ruche de Todd et Aurora d'Oberoth | la liste des versions génériques |
| 8.9.33 | 11 recherches passives (idées « capacité » de Codex exprimables en données) | non |
| 8.9.34 | Images d'interface (bulle, panneau, icône) des 9 structures ori et des 3 extracteurs | non |
| 8.9.35 | Atlantis : prix relevé de 25 % (au lieu de baissé), vie ×2, drones plus puissants | non |
| 8.9.36 | Portraits (31 personnages de la série) et écrans de chargement (un personnage par faction) | aperçu `Portraits_apercu.png` |
| 8.9.37 | Les 34 autres unités dont l'équilibrage avait baissé le prix : prix d'origine rétabli, vie et dégâts augmentés d'autant | non |

Les bilans sont dans `Downloads\SGR2_<version>\Bilan_<version>.md`, et les planches dans `Downloads\SGR2_Ameliorations\`.

**Installation partielle :** tu peux t'arrêter à n'importe quel paquet. En revanche, l'ordre ne se saute pas : chaque installateur vérifie que les fichiers sont dans l'état du paquet précédent, et refuse sinon sans rien modifier.

## 2. Ce qui attend ta décision

1. **Grille d'équilibrage :** `SGR2_Ameliorations\Grille_cible_equilibrage.md`. Elle fixe les moments forts de chaque faction et les fourchettes de l'indice de combat. Les 5 paquets d'équilibrage en découlent : 8.9.20 (départ, corvettes, frégates), puis 8.9.28 à 8.9.31 (croiseurs, capitaux, titans, structures), faits à ta demande sans attendre de test entre eux. Le tableau complet est dans l'onglet « Équilibrage » de `SGR2_Suivi\Suivi_SGR2.html`.
2. **Trois unités laissées hors grille :** la frégate Atum (goa'uld et ba'al), le destroyer Dirou (anciens) et le Puddle Jumper. Leurs capacités pèsent plus que leurs chiffres (bilan 8.9.20, § 3).
3. **Peau asurane :** si le style te plaît, je l'étends aux 9 autres vaisseaux asurans qui empruntent un modèle des Anciens.
4. **Héros :** ils sont faits pour toutes les factions (8.9.26 et 8.9.32). Il te reste à valider les versions génériques gardées en série (bilan 8.9.32). La capacité signature et le portrait de chaque héros demandent encore de nouvelles aptitudes et des images.
5. **Descriptions des unités tau'ri de Codex :** `SGR2_Codex\B_Descriptions\descriptions_tauri.tsv`, 51 fiches au style « Rôle · phrase ». Elles ne sont pas encore dans le mod. Si leur style te convient, Codex ou moi faisons les sept autres factions. Codex signale aussi des points à revoir :
   - l'infobulle de l'Odyssée ;
   - le Morphée, classé frégate malgré son nom de corvette ;
   - Héphaïstos, très solide pour son prix. La grille d'équilibrage le confirme : il est 85 % au-dessus de la médiane des titans.

## 3. Bloqué


**Superporte :** le modèle existe dans le mod *Stargate - Empire at War: Pegasus Chronicles*, de l'équipe SGMG. Il faut ton accord pour télécharger ce mod (environ 13,6 Go sur Steam). La page ModDB n'affiche aucune licence. Détails : `SGR2_Ameliorations\Superporte_Empire_at_War.md`.

## 4. À tester en jeu, par ordre de priorité

1. **Chargement d'une nouvelle partie,** sans fenêtre d'erreur. C'est surtout la 8.9.27 qui est à surveiller : la liste de PNJ est redéfinie par un drapeau que personne d'autre n'utilise.
2. **Le début de partie** avec les nouvelles ressources de départ et les prix des frégates (8.9.20) : signale toute faction écrasée ou intouchable dans les 20 premières minutes.
3. **Les nouveaux modèles,** de près et de loin, avec les lueurs :
   - le Prométhée (8.9.18) ;
   - les structures ori (8.9.21) ;
   - l'Aurora et la frégate asuranes (8.9.22) ;
   - les extracteurs (8.9.23).
4. **Les arbres de recherche** tau'ri, ori et asurans (8.9.24, 8.9.25) : pas de chevauchement, des noms en français, des effets qui s'appliquent.
5. **Les héros tau'ri** (8.9.26) : un seul Dédale et un seul Apollo à la fois, et le BC-304 générique en série.
6. **Les PNJ** (8.9.27) : la Nation jaffa libre et son panneau de réputation, et des Aschen hostiles.

Le détail de chaque test est dans la section « À tester » de chaque bilan.

## 5. Nouveaux outils

Tous dans `Downloads\SGR2_Outils\` :

| Outil | Rôle |
|---|---|
| `Paquets\Essai_fausse_copie.ps1` | essai automatique d'un paquet sur une fausse copie du mod |
| `Menage\orphelines.js` | textures inutilisées, recherche par nom entier, modèles 3D compris |
| `Menage\agrandir.ps1` | variantes 150 % et 200 % des images d'interface |
| `Suivi\equilibrage_calcul.js` et `Suivi\equilibrage_grille.js` | tableau d'équilibrage et grille cible |
| `Modeles_ori\structures_ori.cjs`, `extracteurs.cjs`, `textures_proc.cjs` | modèles et textures générés par script |
| `Modeles_ori\render_generique.py` et `planche.ps1` | aperçus |
| `Modeles_importes\habillage_asurans.cjs` | habillage avec palette de faction |
| `Recherches\` et `Paquets\build_recherches.js` | recherches générées à partir des idées de Codex |
