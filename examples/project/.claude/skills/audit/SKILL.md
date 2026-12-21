---
name: audit
description: Audite le code en lecture seule, sans rien modifier ni publier.
allowed-tools:
  - Read
  - Grep
  - Glob
  - Bash(git log *)
  - Bash(git diff *)
disallowed-tools:
  - Edit
  - Write
  - Bash(git push *)
  - Bash(rm *)
---
Analyse le code demandé et liste les problèmes trouvés, sans jamais modifier un fichier.
