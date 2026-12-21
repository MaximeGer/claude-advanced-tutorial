# examples/project : un dépôt d'équipe

Simule la racine d'un projet versionné avec git. Tout ce qui est ici est **partagé avec l'équipe**, sauf les fichiers `*.local.*`.

## Contenu

| Fichier / dossier | Rôle | Dans git |
|---|---|---|
| `CLAUDE.md` | Consignes pour Claude, partagées | oui |
| `CLAUDE.local.md` | Vos consignes perso sur ce projet | **non** (à mettre dans `.gitignore`) |
| `.mcp.json` | Serveurs MCP d'équipe (version Windows) | oui |
| `mcp-variants/` | Variante Linux/macOS et gabarit à secrets → [guide](mcp-variants/README.md) | oui |
| `.worktreeinclude` | Fichiers ignorés par git à copier dans les worktrees | oui |
| `.claude/` | Réglages, agents, skills, commandes, règles → [guide](.claude/README.md) | en grande partie |
| `docs/` | Cible des imports `@…` de `CLAUDE.md` → [guide](docs/README.md) | oui |
| `packages/api/` | Exemple de `CLAUDE.md` de sous-dossier → [guide](packages/api/README.md) | oui |

## Ordre de chargement au lancement

1. Les `CLAUDE.md` des dossiers parents puis du dossier courant sont **concaténés**, avec `CLAUDE.local.md` à côté.
2. Les imports `@chemin` sont résolus (4 niveaux maximum).
3. Les règles de `.claude/rules/` sans `paths` s'appliquent toujours ; celles avec `paths` quand un fichier correspondant est concerné.
4. Les réglages sont fusionnés par priorité (voir [`.claude/README.md`](.claude/README.md)).

## Essayer

```bash
cd examples/project && claude
```

- `/status` : fichiers de réglages chargés.
- `/memory` : fichiers `CLAUDE.md` chargés.
- `/agents`, `/mcp`, `/hooks` : voir ce que Claude a trouvé.

## Associé au code

`src/memory.ts` (découverte, imports, règles) et ses tests dans `tests/memory.test.ts`.
