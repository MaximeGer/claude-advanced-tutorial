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

## Où placer le fichier

| OS | Chemin |
|---|---|
| Linux, WSL | `/etc/claude-code/managed-settings.json` |
| macOS | `/Library/Application Support/ClaudeCode/managed-settings.json` |
| Windows | `C:\Program Files\ClaudeCode\managed-settings.json` |

Un dossier `managed-settings.d/` à côté est fusionné par ordre alphabétique **après** `managed-settings.json`. Le chemin historique
`C:\ProgramData\ClaudeCode\` n'est plus lu. Source : [managed-settings](https://code.claude.com/docs/en/managed-settings).

## Déclarer des hooks managed

Il n'y a pas de syntaxe spéciale : un hook managed est un hook déclaré sous la clé `hooks` **dans la portée managed**
(`managed-settings.json` ou `managed-settings.d/`), avec la même structure qu'ailleurs (voir [`../plugin/`](../plugin/README.md)).
La doc des hooks le liste comme « Managed policy settings », portée organisation, « admin-controlled ».

```json
{
  "allowManagedHooksOnly": true,
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          { "type": "command", "if": "Bash(rm *)", "command": "/usr/local/libexec/claude-hooks/block-rm.sh" }
        ]
      }
    ]
  }
}
```

Conseil : utiliser un chemin **absolu** pour le script (le répertoire courant varie d'un projet à l'autre). Le chemin ci-dessus est fictif.

### Ce que fait `allowManagedHooksOnly: true`

Le critère est la **portée managed**, pas « le fichier qui porte le booléen » : le booléen n'a d'effet que dans la portée managed, et ce sont
les hooks de cette portée (donc aussi ceux de `managed-settings.d/`) qui continuent de tourner.

| Hook | S'exécute ? |
|---|---|
| Managed (`managed-settings.json`, `managed-settings.d/`) | oui |
| Agent SDK | oui |
| Plugin que le managed force à activer | oui |
| Utilisateur, projet, local | **non** |
| Plugin installé par ailleurs | **non** |
| Déclaré dans l'en-tête d'un agent | **non** |

À savoir :
- `disableAllHooks` placé dans un fichier non managed **ne peut pas** désactiver les hooks managed.
- Défaut `unset` : sans le booléen, les hooks de toutes les portées et des plugins tournent.
- Les plugins issus de sources par commande sont aussi désactivés, sauf si `disableCommandPluginSources` vaut explicitement `false`.
- Le détail de `allowManagedHooksOnly` vient d'un **résumé** de la page de référence des réglages, pas d'un texte verbatim : à confirmer dans
  la [référence](https://code.claude.com/docs/en/settings). Je n'ai pas vérifié si d'autres modes de déploiement managed (politique poussée par un serveur, par exemple) comptent aussi comme « managed ».

> ⚠️ **Piège dans l'exemple de ce dossier** : `managed-settings.json` active `allowManagedHooksOnly` mais ne déclare **aucun** hook managed.
> En vrai, cela bloquerait **tous** les hooks (utilisateur, projet, plugins). C'est voulu pour illustrer la clé, pas comme modèle à copier.

Testé dans `tests/settings.test.ts` (« exemples réels : merge des 4 fichiers »).
