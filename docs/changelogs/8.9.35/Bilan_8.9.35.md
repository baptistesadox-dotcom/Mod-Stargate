# SGR2 Lore & Balance Overhaul 8.9.35 · Atlantis : plus chère et plus puissante

S'installe par-dessus la 8.9.34 (`Installer_8.9.35.ps1`, jeu fermé). Retour en arrière : `Restaurer_8.9.34.ps1`.

4 fichiers. Script : `SGR2_Outils\Paquets\build_8935.js`.

**Contrôles**
- **Essai sur une fausse copie du mod :** conforme (4 sur 4).
- **Vérificateur :** 0 erreur et 0 avertissement.

## Ta demande

La 8.9.30 avait baissé le prix d'Atlantis, trop faible pour son coût. Tu préfères l'inverse : un prix en hausse, comme les autres titans, et plus de puissance pour compenser.

## Ce qui change

| | Origine (avant la 8.9.30) | 8.9.30 | **8.9.35** |
|---|---|---|---|
| Prix (crédits · métal · cristal) | 16 500 · 5 500 · 4 400 | 12 375 · 4 125 · 3 300 | **20 625 · 6 875 · 5 500** (+25 %, comme tous les titans) |
| Vie au niveau 1 (coque + armure + boucliers) | 37 570 | 39 070 | **75 140** (×2, à tous les niveaux) |
| Dégâts des 18 lanceurs de drones | 58 par salve | 58 | **107 par salve** (×1,85) |
| Dégâts par seconde | 190 | 190 | **350** |
| Temps de construction | 430 s | 559 s | 559 s (+30 %, comme tous les titans) |
| Indice de combat | 0,60 | — | **0,92**, au milieu de la fourchette d'un titan en phase forte (0,80 à 1,04) |

**Une arme propre à Atlantis.** Ses drones utilisent désormais leur propre arme, `ancients_titan_atlantis_drone`, copie des drones des Anciens avec des dégâts relevés. L'arme d'origine est partagée par 19 autres unités (Aurora, croiseurs, base stellaire, Hammond…), qui ne changent donc pas.

Atlantis devient le titan le plus solide du jeu avec Héphaïstos, en accord avec la fin de partie forte des Anciens.

## À tester

1. **Chantier des titans :** le prix affiché est de 20 625 crédits, 6 875 de métal et 5 500 de cristal.
2. **En combat :** les drones d'Atlantis frappent plus fort que ceux d'une Aurora.
