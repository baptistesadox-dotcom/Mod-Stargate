# Corrections de l'audit gameplay et interface

Chaque série applique des modifications validées une à une. Seul `mod/SGR2_Lore_Overhaul` est modifié.

```
node scripts/audit_fixes/run.cjs serie1            # montre ce qui changerait
node scripts/audit_fixes/run.cjs serie1 --ecrire   # écrit, avec sauvegarde dans %TEMP%
node scripts/audit_fixes/controler.cjs             # vérificateur et liens
node scripts/audit_fixes/installer.cjs serie1      # copie dans le jeu, s'il est fermé
```

Relancer une série déjà appliquée ne change rien : elle doit afficher « 0 fichiers ».

**À relancer après les autres scripts.** `scripts/ship_abilities/build.cjs`, `scripts/research_effects/build.cjs` et `scripts/tauri_rework/build.cjs` peuvent réécrire certaines fiches. Après eux, relancer les séries 1 à 9 dans l'ordre.

| Série | Contenu |
|---|---|
| 1 | IA (laboratoires, ravitaillement), départs rapide et basique |
| 2 | Capacités à 5 rangs, Dédale, contraintes d'objets, armes asuranes |
| 3 | Coûts des usines à Titans, prérequis, victoire asgard, clonage wraith |
| 4 | Ravitaillement, culture, raids, récompenses d'alliance |
| 5 | Objets et renforts des Jaffa libres et de la Tok'ra, chasseurs des PNJ |
| 6 | Fiches de peuples, textes, groupes de construction, icônes de carte |
| 7 | Silhouettes, peuples mineurs, emblèmes des peuples jouables |
| 8 | Images des vaisseaux tau'ri, asurans, ori et mineurs, coque du Vaisseau-Mère ori |
| 9 | Grand format des 16 portraits d'origine |

## Refaire les images

Les séries 7 à 9 lisent les images dans le dossier indiqué par `SGR_IMAGES`. Sans cette variable, elles ne revoient que les fiches et laissent les images en place.

1. `rendus/travaux.mjs <liste.json> <unités…>` prépare la liste des modèles. `rendus/angles.cjs` donne les angles des vaisseaux jumeaux, à ajouter dans la liste (`az`, `el`).
2. `blender -b -P rendus/rendre.py -- <liste.json> <rendus>` photographie les modèles avec les matériaux du jeu.
3. `rendus/composer.mjs <rendus> <SGR_IMAGES>/unites` fabrique les images d'interface aux trois échelles (même dossier copié dans `silhouettes` pour la série 7).
4. `rendus/emblemes.mjs`, puis `rendus/peuples.mjs` (vers `peuples`), `rendus/factions.mjs` (vers `factions`) et `rendus/portraits.mjs` (vers `portraits`). Ces quatre scripts utilisent Edge.
5. `rendus/comparer.mjs` et `rendus/silhouettes.mjs` font les planches avant / après.

`retirer_orphelines.cjs` a sorti du mod 138 images que rien n'utilisait. Leur copie est dans `docs/audits/gameplay_ui_2026-12-22/images_retirees`.
