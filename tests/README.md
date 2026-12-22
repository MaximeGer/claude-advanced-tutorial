# tests/ : ce que chaque fichier prouve

Lancer : `npm test` (hors ligne, sans clé API).

| Fichier | Sujet |
|---|---|
| `settings.test.ts` | Valeurs de `settings.json`, index des clés, **priorité des couches** |
| `permissions.test.ts` | `deny > ask > allow`, motifs `Outil(motif)` |
| `hooks.test.ts` | 35 événements, 5 types et leurs arguments, codes de sortie |
| `mcp.test.ts` | `.mcp.json`, transports, portées, expansion `${VAR:-défaut}` |
| `agents-skills.test.ts` | Champs d'agents, skills, commandes, styles ; variables `$ARGUMENTS` |
| `memory.test.ts` | `CLAUDE.md`, imports, règles à `paths`, `MEMORY.md`, frontmatter |
| `mcp-prompts.test.ts` | Prompts MCP : réponses `prompts/list` et `prompts/get` réelles, noms de commandes, arguments, primitives |
| `plugin.test.ts` | Manifeste de plugin |
| `cli.test.ts` | Référentiel d'arguments + comparaison à `claude --help` local |
| `examples.test.ts` | Chaque fichier de `examples/` validé par le bon schéma |
| `helpers.ts` | Chemins et lecture des exemples |
| `fixtures/` | Réponses réelles capturées sur un serveur MCP (`everything-prompts.json`) |

## Apprendre en lisant
Les tests utilisent beaucoup `it.each` : chaque ligne d'un tableau est un cas (valeur acceptée ou refusée). Lisez le tableau comme une table de
vérité de ce que la configuration accepte.

## Limite
Ces tests sont **statiques** : ils ne démarrent pas Claude Code. Ils prouvent que les fichiers respectent nos schémas, pas que Claude Code
les interprète exactement ainsi. Voir `examples/README.md` pour essayer en vrai.
