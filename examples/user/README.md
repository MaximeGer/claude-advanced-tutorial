# examples/user : votre `~/.claude/`

Simule le dossier personnel, valable pour **tous vos projets** et **jamais dans git**.

| Fichier | Rôle |
|---|---|
| `.claude/settings.json` | Vos préférences : modèle, langue, thème, mode d'édition, permissions personnelles |

D'autres éléments existent au même endroit : `CLAUDE.md` (vos consignes globales), `agents/`, `skills/`, `rules/`, `themes/*.json`,
`keybindings.json`. Voir [`../project/.claude/README.md`](../project/.claude/README.md) pour leurs formats (identiques).

Priorité : c'est la couche la **plus faible** des réglages. `.claude/settings.json` du projet et `settings.local.json` l'emportent sur les
valeurs simples ; les listes de permissions se cumulent avec celles du projet.

Dans cet exemple, `model: opus` est écrasé par le projet (`sonnet`) puis par `settings.local.json` (`opus`), voir `tests/settings.test.ts`.

À noter : `~/.claude.json` (à la racine du home, pas dans le dossier) est écrit par Claude Code lui-même (compte, serveurs MCP de portée
`local`/`user`, état par projet) : ne l'éditez pas à la main sans raison.
`CLAUDE_CONFIG_DIR` permet de déplacer `~/.claude`.
