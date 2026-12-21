# docs/ : cible des imports `@`

`CLAUDE.md` écrit `@docs/style.md` : Claude Code insère alors ce fichier dans sa mémoire. Les imports sont **récursifs, jusqu'à 4 niveaux**.

Chaîne de cet exemple :

```
CLAUDE.md → @docs/style.md → @deep.md → @deeper.md   (Fin de chaîne)
```

- Le chemin d'un import est relatif au fichier qui l'écrit.
- Un import circulaire est ignoré (pas de boucle), un fichier manquant donne du vide dans notre implémentation de test.
- Au-delà de 4 niveaux, l'import n'est plus suivi.

Testé dans `tests/memory.test.ts` (« imports @chemin »).
