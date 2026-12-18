# Ancestraly mobile

Ce dossier accueille l’application mobile Ancestraly. Son objectif est de scanner un aliment, d’afficher son rang et sa note sur 10, et d’expliquer les critères qui ont conduit à ce classement.

## Android 0.6.0

Les notes fictives de cette version utilisent la grille de démonstration. Le [référentiel alimentaire V0.1](../referentiel/README.md) prépare la V0.7 et recense les écarts connus, dont le yaourt nature au lait pasteurisé.

L’application hybride embarque son interface mobile et ses quinze exemples dans une WebView Android. La barre du bas donne accès à cinq onglets.

- **Accueil** propose quatre cartes carrées sous « À découvrir », dans l’ordre Historique, Recos, Classement et Recherche. Recos indique le nombre d’alternatives disponibles. « À découvrir » ouvre la tier list et « À explorer » propose quatre aliments distincts de ceux affichés dans « Vus récemment ». L’aperçu du forum suit ces rubriques.
- **Communauté** permet de proposer un aliment, de corriger une fiche, de documenter une origine ou de proposer une idée. Les brouillons locaux sont modifiables et restent séparés du catalogue. On y retrouve aussi les signalements saisis depuis une fiche. Un lien vers le forum se trouve en bas de page.
- **Scanner**, au centre, lit les codes EAN-8, EAN-13 et UPC-A avec la caméra, sur une image importée ou par saisie. « Photo IA » propose un fruit ou un légume à confirmer. La recherche par nom reste accessible dans les deux modes.
- **Forum** permet de créer une discussion, répondre, voter, enregistrer un fil et filtrer par thème. « Mes thèmes » permet de choisir les sujets du filtre « Suivis ». Les quatre discussions initiales sont fictives.
- **Profil** regroupe le pseudo, les favoris, l’historique, les recos, les discussions personnelles et enregistrées, le barème et le guide.

La cloche en haut à droite ouvre les notifications locales et signale les entrées non lues. Elle inclut les alternatives disponibles après consultation d’un produit. Le forum et les notifications fonctionnent sur cet appareil uniquement, sans publication en ligne ni notification push.

Les recos se limitent aux produits consultés qui ont une alternative mieux notée de la même famille dans la démo. Le classement propose des listes numérotées pour les produits emballés et une tier list pour huit aliments bruts. Chaque lot incomplet est affiché séparément.

### Lecture d’un produit

Le paquet `app.ancestraly.mobile` demande la caméra à l’activation. Les images sont décodées par [ZXing](https://github.com/zxing-js/library) 0.23.0 dans la WebView. Le lecteur vidéo attend deux détections consécutives du même numéro. Le sélecteur système permet de choisir une photo sans donner accès à toute la galerie. La caméra s’arrête à la fermeture de l’écran, lors d’une pause ou dès qu’une fiche s’ouvre.

Seul le code validé est utilisé pour interroger [Open Food Facts](https://world.openfoodfacts.org/data) via HTTPS, avec un identifiant de l’application. Les images restent sur l’appareil. Les données produit proviennent de la communauté Open Food Facts (ODbL). Le cache SQLite Android conserve au plus 200 réponses. Après 24 heures, une nouvelle lecture tente une actualisation. « Actualiser la fiche » la force. En cas d’échec, une fiche enregistrée reste consultable. L’historique, les favoris et les corrections utilisent des copies locales des champs utiles, séparées des exemples. Un code absent de la base permet de proposer un brouillon local.

Les fiches réelles restent sans note tant que les critères du barème ne sont pas documentés. Les quinze exemples et leurs sept codes fictifs restent séparés du catalogue externe. La lecture de texte sur les étiquettes reste à venir.

### Photo IA

Dans **Scanner → Photo IA**, centrer un seul fruit ou légume, puis choisir **Activer la caméra → Photographier** ou **Galerie**. Les images importées sont limitées à 20 Mio. Le traitement utilise le carré central de la photo redimensionné en 224 × 224 pixels. L’application n’enregistre aucune photo. L’APK contient les poids du modèle et fonctionne hors ligne pour ce parcours.

Le moteur propose au plus un aliment parmi les 22 entrées de [vision.js](vision.js). Il compare les 1 000 classes du modèle, y compris les objets non alimentaires. La première doit être prise en charge, atteindre 0,45 après softmax et dépasser la deuxième d’au moins 0,20. Ces seuils expérimentaux ne mesurent pas la fiabilité en conditions réelles. En cas de doute, réessayer ou choisir **Par nom**.

Seule la fiche consultée rejoint l’historique. Confirmer une pomme ou la chercher par nom ouvre la même fiche générique. Une variété, la provenance, la composition et la note ne se déduisent pas de cette image. Les exemples notés restent distincts. **Documenter l’origine** crée un brouillon local.

#### Origine et reproduction du modèle

- [MobileNet V2 1.0, ImageNet 224](https://tfhub.dev/google/imagenet/mobilenet_v2_100_224/classification/2) de Google et [indices ImageNet](https://github.com/tensorflow/tfjs-models/blob/master/mobilenet/src/imagenet_classes.ts). La version embarquée quantifie localement les tenseurs de 2 048 valeurs ou plus en uint8. Les autres restent en float32.
- [TensorFlow.js 4.22.0](https://github.com/tensorflow/tfjs/tree/tfjs-v4.22.0) s’exécute dans un worker dédié, lancé à la demande puis arrêté à la sortie du scanner. Voir [Apache 2.0](LICENSE-TF).
- Pour régénérer les fichiers, placer dans `android/build/` le `model.json` et les quatre fichiers `group1-shard{1…4}of4.bin` du modèle ci-dessus, en ajoutant `?tfjs-format=file` à chaque URL de fichier. Y placer aussi [tf.js](https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js) et [tf-license](https://raw.githubusercontent.com/tensorflow/tfjs/tfjs-v4.22.0/LICENSE). Lancer `python android/prepare_vision.py` avec Python 3.10+ et NumPy. Le script vérifie les empreintes du modèle et du moteur. Cette étape est facultative pour compiler l’APK.

Le fichier `zxing.js` est le fichier `package/umd/index.min.js` non modifié du paquet npm `@zxing/library@0.23.0` ([licence](LICENSE-ZXING)). L’intégrité SHA-512 de l’archive vérifiée à l’import est `6fkkoFwP8CHxl6ugnPsj74PLJgX2iRv5zczGAyt5OBzQgxFhuhF0NCEc4t4OvSr8xAv2MRLlI0Iu9ZGDZQ2urA==`.

### Construire l’APK de test

Depuis ce dossier, sous Windows, lancer `python android/build.py`. Le script utilise le SDK Android et le JDK locaux, compile les ressources et l’activité, puis signe et vérifie `android/build/Ancestraly-0.6.0-debug.apk`. Il vérifie aussi que les fichiers embarqués sont identiques aux sources.

Compilation vérifiée avec le JDK 21, la plateforme android-37.2 et les Build Tools 37.0.0. Les variables JAVA_HOME, ANDROID_HOME, ANDROID_PLATFORM et BUILD_TOOLS_VERSION permettent de préciser les chemins et versions. La clé locale de débogage dans android/build sert uniquement aux essais. Conserver cette clé pour les mises à jour locales. Ne jamais la publier.

## Aperçu mobile sans émulateur

Pour comparer les couleurs sur le serveur local, ouvrir [terre cuite](http://127.0.0.1:49177/#accueil/braise), [orange brûlé](http://127.0.0.1:49177/#accueil/ocre) ou [vert](http://127.0.0.1:49177/#accueil/vert). Les aperçus ne modifient ni les notes ni le thème par défaut de l’APK.

Lancer `node serve.cjs` depuis ce dossier avec Node 20 ou supérieur, puis ouvrir [Ancestraly](http://127.0.0.1:49177/#scanner). Le serveur écoute uniquement sur la boucle locale et garde les réponses en mémoire. La consultation externe nécessite ce serveur ou l’APK. Le navigateur doit autoriser la caméra pour la vidéo.

1. Dans **Scanner**, saisir `3017620422003` ou importer une image de ce code. Vérifier la fiche et ses ingrédients, puis rescanner pour tester le cache.
2. Dans **Classement**, choisir **Biscuits** et ouvrir les cookies. Dans **Recos**, comparer avec les sablés.
3. Dans **Recherche**, chercher **boeuf**, ouvrir la fiche et vérifier pourquoi son rang reste en attente.
4. Tester le refus de caméra, la saisie erronée, le mode hors connexion et la reprise de la caméra après une pause.

L’historique, les favoris et les corrections en brouillon restent dans le stockage du navigateur pour cette adresse. Le fichier local et le serveur ne partagent pas nécessairement les mêmes données. Chaque entrée peut être retirée depuis sa liste ou sa fiche.

## Repères

- [Parcours étudiés et vérifications à faire sur téléphone](PARCOURS.md)
- [Manifeste](../MANIFESTE.md)
- [Catalogue de démonstration et calcul](catalogue.js)
- Tests du catalogue, du forum local et des notifications avec `node --test catalogue.test.js community.test.js scanner.test.js vision.test.js` dans ce dossier.
