# src/schemas/ : un schéma par type de fichier

| Schéma | Valide | Strict ? |
|---|---|---|
| `settings.ts` | `settings.json` (clés courantes typées, le reste toléré) | non : `passthrough` |
| `hooks.ts` | clé `hooks` et `hooks/hooks.json` | oui |
| `mcp.ts` | `.mcp.json` (+ expansion `${VAR}`) | oui |
| `agent.ts` | en-tête d'un sous-agent | oui |
| `skill.ts` | en-tête d'un skill ou d'une commande | oui |
| `rule.ts` | en-tête d'une règle (`paths`) | non |
| `plugin.ts` | `.claude-plugin/plugin.json` | oui |
| `output-style.ts` | en-tête d'un style de réponse | oui |

« Strict » = un champ inconnu est refusé, ce qui attrape les fautes de frappe (`tool` au lieu de `tools`). Pour `settings.json`, utilisez
plutôt `findUnknownSettingsKeys` qui compare avec l'index officiel.

## Lire un schéma pour apprendre
Chaque champ y est déclaré avec son type et ses valeurs possibles : ouvrez `agent.ts` ou `hooks.ts`, c'est la liste exacte des arguments
supportés. Ajouter un champ = l'ajouter au schéma **et** écrire un test dans `tests/`.
