# Ancestraly mobile

Ce dossier accueille l’application mobile Ancestraly. Son objectif est de scanner un aliment, d’afficher son rang et sa note sur 10, et d’expliquer les critères qui ont conduit à ce classement.

## Android 0.2

L’application hybride embarque son interface mobile et ses six exemples dans une WebView Android. Elle démarre directement sur le scanner en portrait. La barre du bas mène à l’historique, au catalogue et aux favoris, et donne accès au barème. Un balayage horizontal change l’aliment présenté. Retour ferme une fiche, revient au scanner ou quitte l’activité depuis l’accueil.

Le paquet `app.ancestraly.mobile` fonctionne hors ligne avec une WebView récente. Il ne demande aucun accès au réseau ou à la caméra. Le scan reste simulé. Les favoris, consultations et brouillons sont locaux à chaque installation.

### Construire l’APK de test

Depuis ce dossier, sous Windows, lancer `python android/build.py`. Le script utilise le SDK Android et le JDK locaux, compile les ressources et l’activité, puis signe et vérifie `android/build/Ancestraly-0.2-debug.apk`. Il vérifie aussi que les fichiers embarqués sont identiques aux sources.

Compilation vérifiée avec le JDK 21, la plateforme android-37.2 et les Build Tools 37.0.0. Les variables JAVA_HOME, ANDROID_HOME, ANDROID_PLATFORM et BUILD_TOOLS_VERSION permettent de préciser les chemins et versions. La clé locale de débogage dans android/build sert uniquement aux essais. Conserver cette clé pour les mises à jour locales. Ne jamais la publier.

## Aperçu mobile sans émulateur

Ouvrir [index.html](index.html) dans un navigateur. Pour utiliser une adresse locale stable, lancer `node serve.cjs` depuis ce dossier, puis ouvrir [Ancestraly](http://127.0.0.1:49177/). Le serveur écoute uniquement sur la boucle locale. Il n’y a aucune dépendance à installer.

1. Sur le miel, ouvrir **Voir l’analyse** puis **Transformation** pour expliquer les 3,5 points sur 4.
2. Comparer les cookies au chocolat noir. Regarder les critères responsables de l’écart.
3. Dans **Explorer**, chercher **boeuf**, ouvrir la fiche et vérifier pourquoi son rang reste en attente.
4. Utiliser le bouton code-barres du champ de recherche pour essayer les quatre codes fictifs.

La démo simule la lecture du code. Les six aliments, justificatifs et points sont des exemples de conception. Les seuils restent provisoires. Aucune caméra, base produits réelle ou connexion à un compte n’est nécessaire.

L’historique, les favoris et les corrections en brouillon restent dans le stockage du navigateur pour cette adresse. Le fichier local et le serveur ne partagent pas nécessairement les mêmes données. Chaque entrée peut être retirée depuis sa liste ou sa fiche.

## Repères

- [Parcours étudiés et vérifications à faire sur téléphone](PARCOURS.md)
- [Manifeste](../MANIFESTE.md)
- [Catalogue de démonstration et calcul](catalogue.js)
- Tests du catalogue avec `node --test catalogue.test.js` dans ce dossier.
