# packages/api : un `CLAUDE.md` de sous-dossier

Les `CLAUDE.md` des **dossiers parents** sont chargés au lancement ; celui d'un **sous-dossier** n'est chargé qu'**à la demande**,
quand Claude travaille sur des fichiers de ce dossier.

Ici `packages/api/CLAUDE.md` ne s'applique donc qu'au travail sur l'API : bon endroit pour des conventions locales
(framework, commandes de test propres au paquet) sans alourdir le `CLAUDE.md` racine.

Conseil : garder chaque fichier sous ~200 lignes.
