# examples/managed : politique d'organisation

`managed-settings.json` est le niveau de réglage **le plus fort** : ni le projet ni l'utilisateur ne peuvent le contourner.
À utiliser par une équipe IT pour imposer des règles (interdire `curl`, restreindre les hooks, fixer le modèle…).

Dans l'exemple :

| Clé | Effet |
|---|---|
| `permissions.deny` | Interdit `Bash(curl:*)` et la lecture de `.env`, partout |
| `permissions.disableBypassPermissionsMode` | Empêche le mode `bypassPermissions` |
| `allowManagedHooksOnly` | N'autorise que les hooks définis en managed |
| `model` | Impose `sonnet` |

Certaines clés (`allowManagedHooksOnly`, `allowManagedMcpServersOnly`, `forceLoginMethod`…) n'ont de sens que dans ce fichier.

> L'emplacement système exact dépend de l'OS. Le doc source donne ceux de `CLAUDE.md` (`/etc/claude-code/` sous Linux/WSL,
> `/Library/Application Support/ClaudeCode/` sous macOS, `C:\Program Files\ClaudeCode\` sous Windows). Pour `managed-settings.json`,
> vérifiez dans la [documentation officielle](https://code.claude.com/docs/en/settings) avant de déployer.

Testé dans `tests/settings.test.ts` (« exemples réels : merge des 4 fichiers »).
