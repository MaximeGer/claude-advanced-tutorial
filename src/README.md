# src/ : la logique

| Fichier | Rôle |
|---|---|
| `merge.ts` | Fusion des réglages par priorité, listes cumulées |
| `permissions.ts` | Évaluation `deny > ask > allow`, motifs Bash (`*`, `:*`), commandes composées, grant/refus d'un skill (modèle simplifié) |
| `memory.ts` | Découverte des `CLAUDE.md`, imports `@`, règles à `paths`, limite de `MEMORY.md` |
| `hook-runtime.ts` | Interprétation des codes de sortie des hooks |
| `frontmatter.ts` | Lecture de l'en-tête YAML des `.md` |
| `mcp-prompts.ts` | Noms des commandes de prompts MCP (`/mcp__serveur__prompt`), normalisation, association des arguments |
| `cli-args.ts` | Reconnaissance des arguments `claude --…` |
| `schemas/` | Un schéma Zod par type de fichier → [guide](schemas/README.md) |
| `reference/` | Données de référence (clés, événements, arguments) → [guide](reference/README.md) |
| `index.ts` | Point d'entrée : tout est réexporté |

Ce sont des **modèles pédagogiques** : ils reproduisent ce que dit la documentation, pas le code interne de Claude Code.
Quand un détail n'est pas dans la source, le commentaire du code le dit (par ex. `BLOCKING_EVENTS`).
