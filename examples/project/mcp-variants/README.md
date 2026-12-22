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
| `everything` | stdio | `npx @modelcontextprotocol/server-everything` | Serveur de test qui expose **outils, prompts et ressources** : le moyen d'essayer les prompts MCP (voir plus bas) | Node.js |
| `deepwiki` | http | URL distante | Questions sur la doc de dépôts GitHub publics | aucun |

Ce sont des serveurs de référence maintenus par le projet MCP (`modelcontextprotocol/servers`), sans clé API ni compte.

## Les trois primitives d'un serveur MCP

| Primitive | Piloté par | Méthodes du protocole | Dans Claude Code |
|---|---|---|---|
| **Tools** | le modèle | `tools/list`, `tools/call` | Claude choisit de les appeler ; permissions `mcp__serveur__outil` |
| **Prompts** | l'utilisateur | `prompts/list`, `prompts/get` | commandes slash (voir ci-dessous) |
| **Resources** | l'utilisateur ou l'application | `resources/list`, `resources/read` | référencées avec `@serveur:protocole://chemin` ; en `claude -p`, la mention reste du texte brut |

La colonne « piloté par » est la convention du protocole MCP ; la page MCP de Claude Code ne présente pas les trois primitives sous cette forme.

## Les prompts MCP : des modèles de prompt devenus commandes slash

Un **prompt MCP** est un modèle de prompt publié par le serveur. C'est **vous** qui le déclenchez (un outil, lui, est appelé par Claude) : il guide un
workflow mais n'exécute aucune action par lui-même.

**Mécanisme**
1. À la connexion, Claude Code envoie notamment `prompts/list`. Le serveur répond avec, pour chaque prompt, un `name`, parfois un `title` et une `description`,
   et ses `arguments` (nom, description, `required`).
2. Chaque prompt devient une commande slash.
3. Quand vous la lancez, Claude Code récupère les messages du prompt (`prompts/get`, avec vos arguments) et ils sont **injectés dans la conversation** ;
   Claude agit ensuite à partir de là.

**Comment l'appeler** (d'après la doc officielle) :
- Le menu `/` l'affiche sous la forme `/serveur:prompt (MCP)`.
- Taper `/mcp__serveur__prompt` l'exécute aussi.
- Les arguments se mettent à la suite, séparés par des espaces : `/mcp__github__pr_review 456`, `/mcp__jira__create_issue login-bug high`.
  Ils sont associés aux paramètres déclarés par le prompt, très probablement dans l'ordre (déduction à partir des exemples de la doc).

**Noms** : dans la forme `/mcp__serveur__prompt`, tout caractère du **nom du serveur** hors `A-Z a-z 0-9 _ -` devient `_`. Le **nom du prompt** est gardé tel que le serveur
le déclare (tirets compris). Un serveur nommé `anthropic-skills` n'expose pas ses prompts (nom réservé aux skills synchronisés depuis claude.ai).

**Mise à jour** : un serveur peut signaler un changement avec `list_changed` ; en session interactive Claude Code récupère alors la nouvelle liste, mais avec `-p`
et l'Agent SDK seule la liste des **outils** est rafraîchie, pas celle des prompts.

**À essayer avec `everything`**, qui expose quatre prompts (réponse réelle sauvegardée dans `tests/fixtures/everything-prompts.json`) :

| Commande | Arguments |
|---|---|
| `/mcp__everything__simple-prompt` | aucun |
| `/mcp__everything__args-prompt Paris IDF` | `city` (obligatoire), `state` (facultatif) |
| `/mcp__everything__completable-prompt <department> <name>` | `department` et `name`, tous deux obligatoires |
| `/mcp__everything__resource-prompt <resourceType> <resourceId>` | les deux obligatoires |

Dans Claude, tapez `/` puis `everything` : les prompts apparaissent avec la mention `(MCP)`. Le code qui calcule ces noms et associe les arguments est dans `src/mcp-prompts.ts`.

**Ce que la doc ne dit pas** : si les prompts MCP peuvent être pré-approuvés ou interdits par des règles de permission. Les règles `mcp__serveur__outil` visent les **outils**.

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
