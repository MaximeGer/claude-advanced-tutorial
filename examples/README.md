# examples/

Des fichiers de configuration **réels et valides**, un dossier par « point de vue » :

| Dossier | Il simule | Lire d'abord |
|---|---|---|
| [`project/`](project/README.md) | Un dépôt d'équipe : `.claude/`, `CLAUDE.md`, `.mcp.json` | le plus complet |
| [`user/`](user/README.md) | Votre dossier personnel `~/.claude/` | préférences perso |
| [`managed/`](managed/README.md) | La politique imposée par une organisation | niveau le plus fort |
| [`plugin/`](plugin/README.md) | Un plugin distribuable | hooks, styles, manifeste |

## Important : ces fichiers ne sont PAS lus par défaut

Claude Code ne charge que la configuration du dossier **où vous lancez `claude`** (et de ses parents), plus `~/.claude/`.
Ici, la racine du dépôt n'a ni `.claude/` ni `CLAUDE.md` : tout `examples/` est donc ignoré tant que vous n'y allez pas.

```bash
cd examples/project && claude
```

Puis tapez `/status` pour voir quels fichiers sont chargés.

## Comment ils sont vérifiés

`tests/examples.test.ts` associe chaque fichier au schéma de `src/schemas/` d'après son emplacement et le valide.
Si vous modifiez un exemple, lancez `npm test` : un champ inconnu ou une valeur invalide fait échouer le test.

## Pièges à connaître

- **Pas de README dans un dossier lu par Claude** : un `.md` dans `.claude/agents/`, `.claude/commands/`, `.claude/rules/` ou
  `output-styles/` serait interprété comme un agent, une commande, une règle ou un style. Les guides de ces dossiers sont donc
  dans le README du dossier parent.
- Le `.mcp.json` de `project/` utilise de vrais serveurs de référence (version Windows, `cmd /c`). Voir `project/mcp-variants/README.md` pour la version
  Linux/macOS et les prérequis (Node.js, uv).
- Le gabarit `mcp-variants/template-with-secrets.mcp.json` est lui volontairement fictif (jeton, domaine inventé) : il montre la forme, il ne démarre pas.
