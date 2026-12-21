# src/reference/ : les listes de référence

| Fichier | Contenu |
|---|---|
| `settings-keys.ts` | Index des clés de `settings.json` par thème (modèle, permissions, sandbox, MCP, interface…) |
| `settings-files.ts` | Couches de réglages et leur priorité, modes de permission, niveaux d'effort |
| `hook-events.ts` | Les 35 événements de hooks, les 5 types, `BLOCKING_EVENTS` |
| `cli-flags.ts` | Arguments `claude --…` par catégorie, alias courts, commandes |
| `env-vars.ts` | Principales variables d'environnement |

Ces listes viennent de la doc source et **vieillissent** : Claude Code évolue vite. `tests/cli.test.ts` les compare à `claude --help`
quand le binaire est installé : c'est le moyen le plus simple de repérer une dérive.
