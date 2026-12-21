---
name: deploy
description: Déploie l'application vers un environnement.
when_to_use: Quand l'utilisateur demande de mettre en production ou en staging.
argument-hint: "<env> [version]"
arguments: [env, version]
disable-model-invocation: true
allowed-tools: Bash(npm run deploy:*)
model: sonnet
effort: medium
paths: ["src/**", "infra/**"]
license: MIT
---
Déploie sur $env (version $version).
Premier argument brut : $ARGUMENTS[0], aussi $0. Tous : $ARGUMENTS.
Dossier du skill : ${CLAUDE_SKILL_DIR}
