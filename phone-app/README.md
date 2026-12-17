# Ancestraly mobile

Ce dossier accueille l’application mobile Ancestraly. Son objectif est de scanner un aliment, d’afficher son rang et sa note sur 10, et d’expliquer les critères qui ont conduit à ce classement.

## Essayer la démo web

Ouvrir [index.html](index.html) dans un navigateur. Pour utiliser une adresse locale stable, lancer `node serve.cjs` depuis ce dossier, puis ouvrir [Ancestraly](http://127.0.0.1:49177/). Le serveur écoute uniquement sur la boucle locale. Il n’y a aucune dépendance à installer.

1. Sur le miel, ouvrir **Voir l’analyse** puis **Transformation** pour expliquer les 3,5 points sur 4.
2. Comparer les cookies au chocolat noir. Regarder les critères responsables de l’écart.
3. Chercher **boeuf**, ouvrir la fiche et vérifier pourquoi son rang reste en attente.
4. Utiliser le bouton code-barres du champ de recherche pour essayer les quatre codes fictifs.

La démo simule la lecture du code. Les six aliments, justificatifs et points sont des exemples de conception. Les seuils restent provisoires. Aucune caméra, base produits réelle ou connexion à un compte n’est nécessaire.

L’historique, les favoris et les corrections en brouillon restent dans le stockage du navigateur pour cette adresse. Le fichier local et le serveur ne partagent pas nécessairement les mêmes données. Chaque entrée peut être retirée depuis sa liste ou sa fiche.

## Repères

- [Parcours étudiés et vérifications à faire sur téléphone](PARCOURS.md)
- [Manifeste](../MANIFESTE.md)
- [Catalogue de démonstration et calcul](catalogue.js)
- Tests du catalogue avec `node --test catalogue.test.js` dans ce dossier.
