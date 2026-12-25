# Ajouts Stargate choisis le 23/12/2026

31 ajouts (choix : `Documents/Mod-Stargate/Choix-ajouts-Stargate-2026-12-23.md`), tous préfixés `sgr94_`.

- `build.cjs [--write]` : génère les fichiers dans le dépôt. Une relance ne réécrit rien. Installer ensuite avec `retours_2212/installer.cjs --write`.
- `refs.cjs` : valeurs, filtres, effets, textes et images manquants ; unités envoyées en hyperespace sans moteur.
- `schema.cjs <dossier>` : validation par les schémas officiels (dossier contenant les schémas et `ajv`).
- `core.cjs`, `service.cjs` : briques communes. Un module par groupe de factions.

Règles suivies : `spawn_units` arrive toujours en hyperespace ; création sur place par `create_unit` ; filtre par modèle avec `has_definition` ; 5 branches au plus par `composite_or`.
