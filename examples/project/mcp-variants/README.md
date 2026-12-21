# mcp-variants/ : variantes du `.mcp.json`

Claude Code ne lit que `.mcp.json` à la racine du projet. Les fichiers de ce dossier ne sont **jamais chargés** : ce sont des variantes à copier.

| Fichier | À utiliser pour |
|---|---|
| `../.mcp.json` | **Windows** (c'est le fichier actif) : `npx` enveloppé dans `cmd /c` |
| `linux-macos.mcp.json` | Linux, macOS, WSL : `npx` appelé directement. Copiez-le sur `.mcp.json` |
| `template-with-secrets.mcp.json` | Gabarit **fictif** montrant un serveur à jeton (`${VAR}` sans défaut) et un serveur distant avec `headers`. Ne démarre pas tel quel |

## Les serveurs du `.mcp.json` actif

| Nom | Type | Lancé avec | Ce qu'il apporte | Prérequis |
|---|---|---|---|---|
| `memory` | stdio | `npx @modelcontextprotocol/server-memory` | Graphe de connaissances persistant (créer des entités, relations) | Node.js |
| `filesystem` | stdio | `npx @modelcontextprotocol/server-filesystem <dossier>` | Lire/écrire des fichiers dans UN dossier autorisé | Node.js |
| `sequential-thinking` | stdio | `npx @modelcontextprotocol/server-sequential-thinking` | Raisonnement par étapes | Node.js |
| `time` | stdio | `uvx mcp-server-time` | Heure courante et conversion de fuseaux | [uv](https://docs.astral.sh/uv/) |
| `deepwiki` | http | URL distante | Questions sur la doc de dépôts GitHub publics | aucun |

Ce sont des serveurs de référence maintenus par le projet MCP (`modelcontextprotocol/servers`), sans clé API ni compte.

## Ce que chaque champ démontre

- **`command` + `args`** : serveur local (stdio). Avec `cmd /c`, Windows trouve `npx` ; `uvx` n'en a pas besoin.
- **`${MCP_FS_DIR:-.}`** : variable d'environnement **avec valeur par défaut** (ici le dossier courant). Définissez `MCP_FS_DIR` pour viser un autre dossier.
- **`timeout: 60000`** : en millisecondes. Le premier lancement télécharge le paquet, donc plus lent.
- **`alwaysLoad: true`** : charge les outils du serveur dès le départ.
- **`type: "http"` + `url`** : serveur distant. `type` est **obligatoire** dès qu'il y a une `url`.

## Essayer

```bash
cd examples/project && claude
```

Puis `/mcp` : chaque serveur doit apparaître connecté. Demandez par exemple « quelle heure est-il à Tokyo ? » (`time`) ou « retiens que je m'appelle X » (`memory`).

## Si un serveur échoue

- `npx` introuvable ou « connexion fermée » : installez Node.js, puis relancez.
- `uvx` introuvable : installez [uv](https://docs.astral.sh/uv/).
- Sous Linux/macOS : copiez `linux-macos.mcp.json` sur `.mcp.json`, car `cmd` n'y existe pas.
- `deepwiki` : serveur public tiers, non testé depuis notre environnement de développement. Si l'URL a changé, retirez-le.
- Le détail de l'erreur s'obtient avec `claude mcp get <nom>`.
