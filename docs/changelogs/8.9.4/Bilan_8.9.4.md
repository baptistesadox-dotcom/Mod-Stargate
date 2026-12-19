# SGR2 Lore & Balance Overhaul 8.9.4

Correctif minimal préparé le 15/12/2026 à partir de la 8.9.3 installée. Il ne contient que les deux corrections de données invalides relevées pendant l'audit ([Audit_Claude_Codex_SGR2_8.9.3.md](../Audit_Claude_Codex_SGR2_8.9.3.md)). Aucun contenu, aucun équilibrage volontaire, aucune texture ni aucun son n'ont changé.

**État : préparé, pas encore installé.** Le jeu n'a pas été lancé.

## Ce qui change (19 lignes dans 8 fichiers)

### 1. Formation de chasseurs inexistante (3 fichiers)

La ligne `"launch_destination_formation": "strikecraft_squadron"` est supprimée de la section `strikecraft` de :
- `asurans_replicator_spider.unit` (araignée réplicatrice) ;
- `npc_aschen_fighter.unit` (chasseur aschen) ;
- `npc_aschen_battledrone.unit` (drone de combat aschen).

Ni le jeu de base ni SGR2 n'utilisent ce champ dans une fiche de chasseur, et la formation `strikecraft_squadron` n'existe nulle part. La position de décollage reste définie par `launch_destination_formation_offset`, comme pour tous les autres chasseurs.

### 2. Type de dégâts invalide (4 fichiers, 5 occurrences)

`"damage_affect_type": "hull_and_armor"` devient `"hull_and_armor_only"` dans :
- `ancients_item_planet_antarctica_outpost_on_self.buff` (avant-poste d'Antarctique) ;
- `asgard_item_tactical_teleport_strike.ability` (frappe par téléportation asgard) ;
- `sgr_ability_arg_disruptor.ability` (disrupteur ARG, 2 fois) ;
- `tauri_ability_nuke_teleport.ability` (téléportation de bombe nucléaire tau'ri).

`hull_and_armor` n'est pas une valeur reconnue par Sins II. Les valeurs valides sont `hull_and_armor_only`, `hull_and_armor_and_shields`, `hull_only`, `armor_only` et `shields_only`. Le nom d'origine visait clairement la coque et le blindage.
**Effet possible en jeu** : si le moteur appliquait jusqu'ici une valeur par défaut qui touchait aussi les boucliers, ces quatre capacités ne les toucheront plus. Si elles te paraissent plus faibles contre les boucliers, c'est l'effet de cette correction. Pour retrouver ce comportement, utilise `hull_and_armor_and_shields`.

### 3. Numéro de version

`.mod_meta_data` passe en 8.9.4. Le script d'installation met aussi à jour le nom affiché dans ta liste de mods actifs.

## Installer

1. Ferme Sins II.
2. Clic droit sur `Installer_8.9.4.ps1`, puis « Exécuter avec PowerShell ». Tu peux aussi lancer cette commande :
   `powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\SGR2_8.9.4\Installer_8.9.4.ps1"`
3. Le résultat s'inscrit dans `Installation.txt`.

Le script refuse de s'exécuter si le jeu est ouvert ou si un des 8 fichiers installés ne correspond pas exactement à la 8.9.3. Dans ce cas, il ne modifie rien.

**Pour revenir en arrière**, lance `Restaurer_8.9.3.ps1` de la même façon. Il remet les 8 fichiers d'origine (conservés dans `Originaux_8.9.3`) et le nom affiché.

Les deux scripts ont été testés sur une copie factice du mod : installation, relance, restauration exacte et refus sur un fichier différent.

## Que tester, dans cet ordre

1. **Lancement** : le gestionnaire de mods doit afficher 8.9.4. C'est aussi le premier lancement des changements de la 8.9.3 (Tok'ra retirés, sons de SGR 1, Délivrance Mk II).
2. **La sauvegarde d'avant le crash** : charge `Downloads\SGR2_8.9.2\Diagnostic_20261214_2017\Avant_crash_201644.sins2_save` et laisse tourner au moins 3 minutes au premier plan. Elle a été faite 23 secondes avant le crash de 20 h 17.
   - Pas de crash : bon signe, mais pas une preuve. Refais l'essai 2 fois.
   - Crash : note l'heure. Les nouveaux journaux et rapports permettront de comparer.
3. **Une partie avec les Aschen et des Réplicateurs**, pour voir décoller les chasseurs aschen et les araignées depuis leurs porteurs.

Remarque : charger avec la 8.9.4 une sauvegarde faite en 8.9.2 est un essai valable. Pour jouer normalement, une nouvelle partie reste recommandée.

## Contenu du dossier

| Élément | Rôle |
|---|---|
| `Fichiers_8.9.4\` | Les 8 fichiers corrigés |
| `Originaux_8.9.3\` | Les 8 fichiers d'origine, identiques au mod installé au 15/12 à 08 h 30 |
| `Installer_8.9.4.ps1` | Installation contrôlée |
| `Restaurer_8.9.3.ps1` | Retour à la 8.9.3 |
