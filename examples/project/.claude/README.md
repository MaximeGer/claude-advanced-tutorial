# .claude/ : le dossier de configuration du projet

Chaque fichier ici a une **portée** (qui le voit) et un **rôle**.

## Les deux fichiers de réglages

| Fichier | Portée | Git | Quand l'utiliser |
|---|---|---|---|
| `settings.json` | Toute l'équipe | oui | Permissions, hooks, variables, plugins communs |
| `settings.local.json` | Vous seul | **non** | Surcharges perso (autre modèle, une variable de debug) |

**Priorité** (forte → faible) : `managed` > `--settings` > `settings.local.json` > `settings.json` projet > `settings.json` utilisateur.
Les listes (`permissions.allow`…) **se cumulent** ; les valeurs simples viennent de la couche la plus forte.
Dans l'exemple, `settings.json` demande `defaultMode: acceptEdits` mais `settings.local.json` le remplace par `default`.

### `settings.json` expliqué

| Clé | Effet |
|---|---|
| `model`, `effortLevel` | Modèle (alias ou ID) et effort : `low`, `medium`, `high`, `xhigh` |
| `permissions.allow` / `ask` / `deny` | Règles `Outil(motif)`. Ordre d'évaluation : **deny > ask > allow** |
| `permissions.defaultMode` | `default`, `acceptEdits`, `plan`, `auto`, `dontAsk`, `bypassPermissions` |
| `permissions.additionalDirectories` | Dossiers supplémentaires accessibles |
| `env` | Variables d'environnement injectées dans les sessions |
| `hooks` | Commandes déclenchées sur des événements (voir [`plugin/`](../../plugin/README.md)) |
| `enabledPlugins` | Plugins activés |
| `attribution` | Texte ajouté aux commits et PR |

Syntaxe des règles : `Bash(npm run test:*)` = commande commençant par `npm run test`, `Read(./src/**)` = glob, `Edit` seul = tout l'outil.
Le fichier est du **JSON strict** : pas de commentaires, pas de virgule finale.

### L'effort : à quoi ça sert, qui gagne

`effortLevel` règle combien de **tokens** Claude dépense : profondeur de réflexion, nombre d'appels d'outils, longueur des réponses. C'est un signal de
comportement, pas un budget strict. Plus c'est haut, plus c'est capable et plus c'est cher (les tokens de réflexion sont facturés comme des tokens de sortie).
Ce n'est pas un réglage obligatoire : à ajuster selon la tâche.

| Niveau | Usage typique (d'après la doc) |
|---|---|
| `low` | Petit changement (renommer une variable) |
| `medium` | Travail courant à portée claire |
| `high` | Corriger un bug dans un code existant |
| `xhigh` | Raisonnement plus profond, plus de tokens |
| `max` | Problèmes difficiles ; à tester avant usage large (risque de trop réfléchir) |

`effortLevel` **n'accepte pas `max`** (réservé à `/effort`, `--effort`, aux agents et skills). `--effort` accepte aussi `ultracode`.

**Priorité, la première règle qui s'applique gagne** (résumé de la doc, à confirmer) :

1. variable d'environnement `CLAUDE_CODE_EFFORT_LEVEL` (valeurs `low`…`max`, `auto`, ou non définie = aucun niveau envoyé)
2. choix de session : `/effort` ou le sélecteur `/model`
3. option `--effort` au lancement (ne persiste pas)
4. réglages enregistrés : `modelSettings` (par modèle) ou `effortLevel`
5. défaut du modèle (les sources de la doc se contredisent sur sa valeur : `medium` ou `high` selon le modèle et la page)

Le champ `effort` d'un skill ou d'un sous-agent s'applique le temps de son exécution ; sa place exacte dans cette liste n'est pas claire dans la doc, mais
`CLAUDE_CODE_EFFORT_LEVEL` l'emporte s'il est défini. `maxEffortLevel` pose un plafond : si plusieurs portées en définissent un, **le plus bas** s'applique.

> **Piège** : dans le fichier de réglages **utilisateur**, Claude Code ignorerait la clé `effortLevel` de premier niveau pour les modèles récents
> (Opus 5.5, Sonnet 5.5, Haiku 5.5, Fable 5.2 et au-delà) : utilisez `modelSettings` ou `/effort`. Notre `effortLevel: "medium"` est dans les
> réglages du **projet**, donc peut-être non concerné, mais ce n'est pas vérifié. Tapez `/effort` pour voir le niveau réellement appliqué.

## Les sous-dossiers

> Pas de README dans ces dossiers : Claude les lirait comme des agents, commandes ou règles. Leur guide est ici.

### `agents/` : sous-agents (`*.md`)
Un fichier = un agent spécialisé auquel Claude peut déléguer. En-tête YAML puis le prompt système en corps.
`name` et `description` sont **requis** ; `description` dit *quand* déléguer. Autres champs : `tools` / `disallowedTools`, `model`
(`sonnet`, `opus`, `haiku`, `fable`, ID complet ou `inherit`), `effort` (jusqu'à `max`), `permissionMode` (dont `manual`), `maxTurns`,
`memory` (`user`/`project`/`local`), `isolation: worktree`, `background`, `skills`, `mcpServers`, `hooks`, `color`…
Exemple : `agents/reviewer.md`. Schéma : `src/schemas/agent.ts`.

### `skills/<nom>/SKILL.md` : skills
Un **dossier par skill**, avec `SKILL.md` dedans (on peut y ajouter des fichiers d'appui). Tous les champs sont facultatifs mais `description`
est ce qui permet à Claude de choisir le skill. Points clés :
- `disable-model-invocation: true` → lancement manuel seulement ; `user-invocable: false` → masqué du menu `/`.
- `allowed-tools` / `disallowed-tools` : outils pendant le skill.
- `context: fork` : exécution dans un sous-agent.
- Variables dans le corps : `$ARGUMENTS`, `$ARGUMENTS[N]`, `$N`, `$nom` (via `arguments`), `${CLAUDE_SKILL_DIR}`…
Exemple : `skills/deploy/SKILL.md` ; `renderSkillArguments` dans `src/schemas/skill.ts` montre la substitution.

### `commands/` : commandes (ancien format)
Un `.md` = une commande slash : `deploy.md` donne `/deploy`. Mêmes champs que les skills **sauf `name` et `paths`**. Toujours pris en charge ;
pour du neuf, préférer les skills. Exemple : `commands/hello.md` → `/hello`.

### `rules/` : règles thématiques (`**/*.md`)
Des consignes découpées par sujet. Un seul champ d'en-tête est lu : `paths` (liste de globs, ou chaîne séparée par des virgules).
Sans `paths` → toujours active. Avec `paths` → seulement quand un fichier correspondant est concerné.
Exemples : `general.md` (toujours), `typescript.md` et `docs.md` (tableau de globs).

> **Préférez toujours le tableau YAML.** Claude Code accepte aussi une chaîne séparée par des virgules, mais l'éditeur de VS Code (Copilot) valide
> `paths` comme « an array of glob patterns » et signale une erreur sur une chaîne. Le tableau fonctionne partout.

## À savoir

- `CLAUDE.md` et les règles **guident** Claude mais n'imposent rien. Pour **bloquer** une action : `permissions.deny` ou un hook.
- Le chemin `~/.claude/` joue le même rôle côté utilisateur (voir [`examples/user`](../../user/README.md)).
