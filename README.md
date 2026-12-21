# claude-advanced-tutorial

Tous les fichiers de configuration de **Claude Code**, modélisés en TypeScript (schémas Zod) et vérifiés
par des tests, pour comprendre **qui fait quoi**, jusque dans le détail des arguments.

```bash
npm install
npm test          # 326 tests, hors ligne, sans clé API
npm run typecheck
```

## Qui fait quoi

| Fichier | Portée | Dans git | Schéma / logique | Exemple |
|---|---|---|---|---|
| `managed-settings.json` | Organisation | non | `src/schemas/settings.ts` | `examples/managed/` |
| `~/.claude/settings.json` | Vous, tous projets | non | idem | `examples/user/.claude/` |
| `.claude/settings.json` | Équipe | oui | idem | `examples/project/.claude/` |
| `.claude/settings.local.json` | Vous, ce projet | non | idem | idem |
| `CLAUDE.md`, `CLAUDE.local.md`, `.claude/rules/*.md` | Consignes (guident, n'imposent rien) | oui / non | `src/memory.ts`, `src/schemas/rule.ts` | `examples/project/` |
| `.mcp.json` | Serveurs MCP d'équipe | oui | `src/schemas/mcp.ts` | `examples/project/.mcp.json` |
| `.claude/agents/*.md` | Sous-agents | oui | `src/schemas/agent.ts` | `examples/project/.claude/agents/` |
| `.claude/skills/<nom>/SKILL.md` | Skills | oui | `src/schemas/skill.ts` | `examples/project/.claude/skills/` |
| `.claude/commands/*.md` | Commandes (ancien format) | oui | `src/schemas/skill.ts` | idem |
| clé `hooks` / `hooks/hooks.json` | Hooks | oui | `src/schemas/hooks.ts`, `src/hook-runtime.ts` | `examples/plugin/hooks/` |
| `.claude-plugin/plugin.json` | Plugin | oui | `src/schemas/plugin.ts` | `examples/plugin/` |
| `output-styles/*.md` | Styles de réponse | oui | `src/schemas/output-style.ts` | `examples/plugin/output-styles/` |
| `.worktreeinclude` | Fichiers ignorés à copier dans les worktrees | oui | — | `examples/project/` |
| arguments `claude --…` et variables d'env | Ligne de commande | — | `src/reference/` | — |

## Guides par dossier

Chaque dossier a son `README.md` : [`examples/`](examples/README.md), [`examples/project/.claude/`](examples/project/.claude/README.md), [`examples/plugin/`](examples/plugin/README.md), [`src/`](src/README.md), [`tests/`](tests/README.md)…
Commencez par `examples/README.md`.

## Ce que les tests démontrent

- **Priorité** : `managed > --settings > settings.local.json > settings.json projet > settings.json utilisateur`.
  Les listes (`permissions.allow`…) se cumulent, les valeurs simples viennent de la couche la plus forte
  (`tests/settings.test.ts`).
- **Permissions** : `deny` > `ask` > `allow` > mode par défaut (`tests/permissions.test.ts`).
- **Hooks** : les 35 événements, les 5 types (`command`, `http`, `mcp_tool`, `prompt`, `agent`) avec leurs arguments
  propres, les codes de sortie 0 / 2 / autre (`tests/hooks.test.ts`).
- **MCP** : `type` obligatoire avec `url`, expansion `${VAR}` et `${VAR:-défaut}` (`tests/mcp.test.ts`).
- **Sous-agents / skills** : chaque champ, chaque valeur d'énumération, champs inconnus refusés
  (`tests/agents-skills.test.ts`).
- **Mémoire** : fichiers parents concaténés, imports `@chemin` limités à 4 niveaux, règles à `paths`
  (`tests/memory.test.ts`).
- **CLI** : le référentiel d'arguments est comparé à `claude --help` s'il est installé (`tests/cli.test.ts`).
- **Exemples** : chaque fichier de `examples/` est validé automatiquement par le bon schéma (`tests/examples.test.ts`).

## Limites à connaître

- La source est la page « Claude Code : fichiers de configuration » ; la référence officielle fait foi
  ([settings](https://code.claude.com/docs/en/settings), [hooks](https://code.claude.com/docs/en/hooks),
  [CLI](https://code.claude.com/docs/en/cli-reference)).
- Seules les clés les plus utiles de `settings.json` sont typées ; les autres clés de l'index sont reconnues
  (`findUnknownSettingsKeys`) mais pas validées en valeur.
- Le moteur de permissions et la fusion sont des **modèles simplifiés** (le doc évoque « quelques exceptions » au cumul des listes).
- `BLOCKING_EVENTS` (événements où le code 2 bloque) est une hypothèse à confirmer dans la référence Hooks.
- Les tests sont statiques : rien ne lance réellement `claude -p`.
