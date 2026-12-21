# examples/plugin : un plugin distribuable

Un plugin regroupe skills, agents, hooks, serveurs MCP, styles… pour les partager. Le seul fichier obligatoire est le manifeste.

```
plugin/
├── .claude-plugin/plugin.json   ← manifeste (seul `name` est obligatoire)
├── hooks/hooks.json             ← hooks du plugin
└── output-styles/terse.md       ← style de réponse
```

> Pas de README dans `.claude-plugin/`, `hooks/` ou `output-styles/` : ce guide est ici pour ne pas être pris pour du contenu de plugin.

## `.claude-plugin/plugin.json`
- **Métadonnées** : `name` (kebab-case, requis), `displayName`, `version`, `description`, `author`, `homepage`, `repository`, `license`, `keywords`, `defaultEnabled`…
- **Composants** : `skills`, `commands`, `agents`, `hooks`, `mcpServers`, `lspServers`, `outputStyles`, `workflows`… (chemins ou définitions).
- **Dossiers par défaut** (pas besoin de les déclarer) : `skills/`, `commands/`, `agents/`, `hooks/hooks.json`, `.mcp.json`, `.lsp.json`, `output-styles/`, `workflows/`, `themes/`, `monitors/monitors.json`, `bin/`.

## `hooks/hooks.json` : les 5 types de hooks
Racine `{ "hooks": { "<Événement>": [ { "matcher": "…", "hooks": [ … ] } ] } }`.

| Type | Arguments propres | Exemple ici |
|---|---|---|
| `command` | `command`, `args`, `async`, `asyncRewake`, `shell`, `onFailure` | `PostToolUse` → `prettier --write` |
| `http` | `url`, `headers`, `allowedEnvVars`, `onFailure` | `UserPromptSubmit` → journalisation |
| `mcp_tool` | `server`, `tool`, `input`, `onFailure` | `SubagentStop` |
| `prompt` | `prompt`, `model` | `Stop` → vérification par un modèle |
| `agent` | `prompt`, `model` (expérimental) | — |

> **Piège `command` + `args`** : avec `args`, la commande est lancée directement comme un exécutable, **sans shell**. Une commande intégrée au shell
> (`echo`, `cd`, `dir`…) donne alors « Executable not found in $PATH » (typique sous Windows). Pour une commande shell, mettez tout dans `command`
> (`"command": "echo bonjour"`) et omettez `args`. Réservez `args` à un vrai exécutable (`prettier`, `node`, un script…).

Champs communs : `if`, `timeout`, `statusMessage`, `once` (skills seulement).
**Codes de sortie** d'un hook `command` : `0` succès ; `2` bloque (sur les événements qui le permettent) ; autre = erreur non bloquante.
35 événements existent (`SessionStart`, `PreToolUse`, `Stop`…) : liste complète dans `src/reference/hook-events.ts`.

## `output-styles/*.md`
Champs : `name`, `description`, `keep-coding-instructions`, `force-for-plugin`. Le corps est le texte de style.

## Tester
`tests/hooks.test.ts` et `tests/plugin.test.ts`. Pour essayer en vrai : `claude --plugin-dir examples/plugin`.
