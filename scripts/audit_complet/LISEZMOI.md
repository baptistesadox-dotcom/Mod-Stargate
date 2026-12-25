# Corrections de l'audit complet (23/12/2026)

À lancer **en dernier**. Ordre complet : `ship_abilities` → `tauri_rework` → `retours_2212` → `research_trees` → `research_effects` → `audit_complet` → `ajouts_2312` → `retours_2312` → `tools/encyclopedie/rejouer.cjs` (choix faits par l'utilisateur dans l'Encyclopédie, toujours en dernier) → installation (`retours_2212/installer.cjs --write`).

1. `modeles.cjs [--write]` : modèles 3D (tourelles asuranes, canons, éclairage, points de moteur). Écrit `points.json`.
2. `build.cjs [--write]` : fiches, textes et effets. Lit `points.json`.
3. `check.cjs [--jeu]` : contrôle du dépôt, ou de la copie du jeu.

- `voix.py` (dans Blender) : refait les voix stéréo depuis les originaux du disque D. `encode_eaw_audio.mjs` recréerait l'ancien défaut : ne plus l'utiliser pour les voix.
- `moteurs.json` : position et diamètre des tuyères relevés sur les modèles.
- `mesh.cjs` : lecture et écriture des `.mesh`.

Un nouveau modèle ou une nouvelle structure : relancer `build.cjs`, qui recalcule la zone de sélection et le rayon de construction.
