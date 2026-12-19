# Guide d'utilisation du Simulateur d'Équilibrage SGR2

Ce simulateur lit directement vos 4 couches de fichiers Sins II (`SGR2_Lore_Overhaul` > `SGR2` > `M.E.M` > `Sins II`) à chaque lancement : toute modification faite dans `SGR2_Lore_Overhaul` est immédiatement prise en compte sans rien reconfigurer.

## Fichiers du simulateur

- [data_loader.mjs](file:///C:/Users/bapti/Downloads/SGR2_Audit_Gemini/simulator/data_loader.mjs) : chargeur 4 couches (unités, armes, capacités, recherches, arbres de paliers, planètes, exotiques, composants, limites d'unités).
- [combat_engine.mjs](file:///C:/Users/bapti/Downloads/SGR2_Audit_Gemini/simulator/combat_engine.mjs) : moteur de bataille tactique à 1 seconde par tick (armure exacte Sins II, contournement bouclier des drones, rafales, PD mixte anti-missiles/anti-chasseurs/anti-vaisseaux, hangars et temps de reconstruction d'escadrilles, capacités actives avec antimatière et cooldown, XP des capitaux/Titans, retraite hyperspatiale et inhibiteurs).
- [match_engine.mjs](file:///C:/Users/bapti/Downloads/SGR2_Audit_Gemini/simulator/match_engine.mjs) : moteur de partie complète (0 à 90 min, cartes 1v1 symétriques ou FFA 8 joueurs, économie planétaire, marchés PNJ, raids pirates, construction de labos/chantiers/exotiques/bases stellaires, 5 doctrines IA, bombardement orbital) + arène tactique pure à ravitaillement égal.
- [worker.mjs](file:///C:/Users/bapti/Downloads/SGR2_Audit_Gemini/simulator/worker.mjs) & [run_tournament.mjs](file:///C:/Users/bapti/Downloads/SGR2_Audit_Gemini/simulator/run_tournament.mjs) : lanceur multi-cœurs (`worker_threads`).
- [analyze_results.mjs](file:///C:/Users/bapti/Downloads/SGR2_Audit_Gemini/simulator/analyze_results.mjs) : affichage détaillé de la matrice 8×8, des phases de jeu, des doctrines, des coûts/ravitaillement et des anomalies.

## Commandes utiles (PowerShell)

### 1. Campagne complète par défaut (5 440 simulations en ~20 s)
```powershell
node "C:\Users\bapti\Downloads\SGR2_Audit_Gemini\simulator\run_tournament.mjs"
```

### 2. Afficher l'analyse détaillée après une campagne
```powershell
node "C:\Users\bapti\Downloads\SGR2_Audit_Gemini\simulator\analyze_results.mjs"
```

### 3. Tester rapidement un seul duel de factions (ex. Anciens vs Ori, 500 parties)
```powershell
node "C:\Users\bapti\Downloads\SGR2_Audit_Gemini\simulator\run_tournament.mjs" --matchup sgr_ancients,sgr_ori --matches1v1 500 --arena 100
```

### 4. Campagne massive (10 000+ parties)
```powershell
node "C:\Users\bapti\Downloads\SGR2_Audit_Gemini\simulator\run_tournament.mjs" --matches1v1 250 --ffa 1000 --arena 50
```

### 5. Options disponibles
| Option | Description | Valeur par défaut |
|---|---|---|
| `--matches1v1 N` | Nombre de parties 1v1 par paire (× 28 paires) | `100` (2 800 parties) |
| `--ffa N` | Nombre de parties FFA à 8 joueurs | `400` |
| `--arena N` | Duels tactiques par paire et par palier T1–T4 (× 112) | `20` (2 240 duels) |
| `--threads N` | Nombre de cœurs/threads utilisés | `20` |
| `--seed N` | Graine PRNG (pour comparer deux versions à cartes identiques !) | `20260401` |
| `--matchup fA,fB` | Isoler une seule paire (ex. `sgr_tauri,sgr_asgard`) | toutes |
| `--no-markets` | Désactiver l'équilibrage par les marchés PNJ | activé |
| `--no-raids` | Désactiver les raids pirates périodiques | activé |
| `--out chemin.json` | Fichier JSON de sortie | `simulation_results.json` |
