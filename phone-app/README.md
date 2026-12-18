# Ancestraly mobile

Ce dossier accueille l’application mobile Ancestraly. Son objectif est de scanner un aliment, d’afficher son rang et sa note sur 10, et d’expliquer les critères qui ont conduit à ce classement.

## Android 0.4.3

L’application hybride embarque son interface mobile et ses quinze exemples dans une WebView Android. La barre du bas donne accès à cinq onglets.

- **Accueil** propose quatre cartes carrées sous « À découvrir », dans l’ordre Historique, Recos, Classement et Recherche. Recos indique le nombre d’alternatives disponibles. « À découvrir » ouvre la tier list et « À explorer » propose quatre aliments distincts de ceux affichés dans « Vus récemment ». L’aperçu du forum suit ces rubriques.
- **Communauté** permet de proposer un aliment, de corriger une fiche, de documenter une origine ou de proposer une idée. Les brouillons locaux sont modifiables et restent séparés du catalogue. On y retrouve aussi les signalements saisis depuis une fiche. Un lien vers le forum se trouve en bas de page.
- **Scanner**, au centre, permet de balayer les exemples horizontalement et de consulter leur analyse.
- **Forum** permet de créer une discussion, répondre, voter, enregistrer un fil et filtrer par thème. « Mes thèmes » permet de choisir les sujets du filtre « Suivis ». Les quatre discussions initiales sont fictives.
- **Profil** regroupe le pseudo, les favoris, l’historique, les recos, les discussions personnelles et enregistrées, le barème et le guide.

La cloche en haut à droite ouvre les notifications locales et signale les entrées non lues. Elle inclut les alternatives disponibles après consultation d’un produit. Le forum et les notifications fonctionnent sur cet appareil uniquement, sans publication en ligne ni notification push.

Les recos se limitent aux produits consultés qui ont une alternative mieux notée de la même famille dans la démo. Le classement propose des listes numérotées pour les produits emballés et une tier list pour huit aliments bruts. Chaque lot incomplet est affiché séparément.

Le paquet `app.ancestraly.mobile` fonctionne hors ligne avec une WebView récente. Il ne demande aucun accès au réseau ou à la caméra. Le scan reste simulé. Les favoris, consultations et brouillons sont locaux à chaque installation.

### Construire l’APK de test

Depuis ce dossier, sous Windows, lancer `python android/build.py`. Le script utilise le SDK Android et le JDK locaux, compile les ressources et l’activité, puis signe et vérifie `android/build/Ancestraly-0.4.3-debug.apk`. Il vérifie aussi que les fichiers embarqués sont identiques aux sources.

Compilation vérifiée avec le JDK 21, la plateforme android-37.2 et les Build Tools 37.0.0. Les variables JAVA_HOME, ANDROID_HOME, ANDROID_PLATFORM et BUILD_TOOLS_VERSION permettent de préciser les chemins et versions. La clé locale de débogage dans android/build sert uniquement aux essais. Conserver cette clé pour les mises à jour locales. Ne jamais la publier.

## Aperçu mobile sans émulateur

Pour comparer les couleurs sur le serveur local, ouvrir [terre cuite](http://127.0.0.1:49177/#accueil/braise), [orange brûlé](http://127.0.0.1:49177/#accueil/ocre) ou [vert](http://127.0.0.1:49177/#accueil/vert). Les aperçus ne modifient ni les notes ni le thème par défaut de l’APK.

Ouvrir [index.html](index.html) dans un navigateur. Pour utiliser une adresse locale stable, lancer `node serve.cjs` depuis ce dossier, puis ouvrir [Ancestraly](http://127.0.0.1:49177/). Le serveur écoute uniquement sur la boucle locale. Il n’y a aucune dépendance à installer.

1. Dans **Scanner**, sur le miel, ouvrir **Voir l’analyse** puis **Transformation** pour expliquer les 3,5 points sur 4.
2. Dans **Classement**, choisir **Biscuits** et ouvrir les cookies. Dans **Recos**, comparer avec les sablés.
3. Dans **Recherche**, chercher **boeuf**, ouvrir la fiche et vérifier pourquoi son rang reste en attente.
4. Utiliser le bouton code-barres du champ de recherche pour essayer les sept codes fictifs.

La démo simule la lecture du code. Les quinze aliments, justificatifs et points sont des exemples de conception. Les seuils restent provisoires. Aucune caméra, base produits réelle ou connexion à un compte n’est nécessaire.

L’historique, les favoris et les corrections en brouillon restent dans le stockage du navigateur pour cette adresse. Le fichier local et le serveur ne partagent pas nécessairement les mêmes données. Chaque entrée peut être retirée depuis sa liste ou sa fiche.

## Repères

- [Parcours étudiés et vérifications à faire sur téléphone](PARCOURS.md)
- [Manifeste](../MANIFESTE.md)
- [Catalogue de démonstration et calcul](catalogue.js)
- Tests du catalogue, du forum local et des notifications avec `node --test catalogue.test.js community.test.js` dans ce dossier.
