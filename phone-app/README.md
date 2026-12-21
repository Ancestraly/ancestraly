# Ancestraly mobile

Ce dossier accueille l’application mobile Ancestraly. Son objectif est de scanner un aliment, d’afficher son rang de S à Z et d’expliquer les critères qui ont conduit à ce classement.

## Android V0.13

Le scanner compare les recettes inconnues aux repères du produit et affiche jusqu’à trois mentions tirées de la fiche. Cette lecture fonctionne hors ligne. Elle ne modifie aucun des 239 repères. Le [rapport V0.13](COUVERTURE-V0.13.md) détaille les 13 classements supplémentaires possibles et les 169 explications sur les fiches encore ouvertes.

Dans **Recherche → Mes fiches → Créer une fiche**, saisir « Yaourt brassé aux myrtilles » puis « Lait entier, myrtilles 8 %, sucre de canne, ferments lactiques ». Le scanner explique la différence avec un yaourt nature et montre les myrtilles et le sucre. Le rang reste ouvert. Pour simuler une autre étiquette, remplacer le nom par « Yaourt nature » et la composition par « Lait entier pasteurisé, ferments lactiques ». Le classement passe à C.

### Repères ajoutés en V0.12

La V0.12 ajoute le pain de mie industriel multicéréales ou aux graines, trois recettes de céréales du petit-déjeuner et deux repères de mélanges d’huiles. Le [rapport V0.12](COUVERTURE-V0.12.md) distingue les résultats sur les 500 produits habituels et les essais de céréales réalisés séparément.

Dans **Recherche → Mes fiches → Créer une fiche**, saisir « Mélange de 3 huiles » et « Huile de colza 45 %, huile de tournesol 35 %, huile d’olive vierge extra 20 %, vitamine D ». La fiche affiche les trois parts et un total de 80 % d’huiles de graines. Le rang reste en attente jusqu’à confirmation du raffinage industriel d’au moins une huile de graines. Modifier la recette en 25 %, 25 %, 50 % annule la confirmation et retire ce choix.

### Repères ajoutés en V0.11

La V0.11 reconnaît quatre nouvelles recettes. Elle distingue les jus à base de concentré, les purs jus multifruits industriels pasteurisés, les jus avec vitamine C ajoutée et les sardines à la tomate simple. La liste des ingrédients prime sur la mention marketing. Une confirmation reste nécessaire quand le procédé manque. Le [rapport V0.11](COUVERTURE-V0.11.md) détaille les résultats sur 500 produits.

Dans **Recherche → Mes fiches → Créer une fiche**, saisir « Raviolis ricotta » et « Farce 60 % (ricotta, épinards, sel), pâte 40 % (semoule de blé dur, œufs 20 %, eau) ». Toucher **Farce** ou **Pâte** pour développer les ingrédients. L’application montre les parts déclarées sans les déduire des sous-ingrédients. Le rang de la recette entière reste en attente.

### Repères ajoutés en V0.10

La V0.10 ajoute cinq repères au scanner et à la recherche hors ligne. Les sardines en conserve à l’huile d’olive sont B. Le pain de mie industriel au blé complet avec sucre et huile de graines est F. Les pâtes simples aux œufs, les pâtes complètes de blé dur et le yaourt nature sans sucre ajouté avec poudre ou protéines de lait sont D.

Pour vérifier la confirmation hors ligne, créer une fiche « Pain de mie complet » avec « Farine complète de blé, eau, sucre de canne, huile de colza, sel, levure ». Le rang apparaît après confirmation de la fabrication industrielle. Ajouter « farine de seigle » suspend le classement. Les [résultats sur 500 produits](COUVERTURE-V0.10.md) détaillent le gain et les limites.

### Lecture des recettes complexes

**Lecture IA** aide à interpréter une recette complexe sur l’appareil. Sur une fiche sans rang ni choix de confirmation, le modèle propose une hypothèse uniquement si elle concorde avec la famille du produit. **Voir les indices** surligne les mots qui la motivent. La suggestion est recalculée après modification des ingrédients. Elle ne modifie ni la composition, ni le rang, ni les recommandations. Les photos et le texte des ingrédients ne sont pas envoyés à un service d’IA.

Pour essayer hors ligne, ouvrir **Recherche → Mes fiches → Créer une fiche**. Saisir « Raviolis aux épinards » et « Pâte (semoule de blé dur, eau, œufs), farce (fromage, épinards, sel) ». La fiche propose « Pâtes farcies ? » et conserve le rang en attente.

Le [modèle de lecture](recipe-ai.js) est généré par `node tools/train_recipe.cjs`. Les [résultats de la V0.09](COUVERTURE-V0.09.md) distinguent les nouveaux classements, les précisions possibles et les simples suggestions.

### Analyse du produit

**Scanner → Code-barres** ou **Recherche → Mes fiches → Créer une fiche** ouvre une analyse du produit vendu. La fiche indique la famille proposée, la confiance dans la correspondance avec le référentiel et les éléments retenus. Les recettes simples couvrent notamment davantage de formats de pâtes, de conserves de poisson, de pains de mie, d’huiles et de laitages. Les variantes sans règle restent en attente.

- **Confiance forte** indique que les mentions de la fiche permettent au moteur de choisir une règle. La qualité des données saisies reste à vérifier sur l’emballage.
- **Confiance modérée** indique que la lecture de la recette s’appuie aussi sur la catégorie collaborative, par exemple pour la mise en conserve. Le nom, le poisson et le liquide de couverture doivent concorder.
- **À confirmer** invite à préciser un fait, par exemple le traitement du lait ou le type de jus. **Avec ta précision** indique que le rang utilise cette réponse locale et réversible.
- **Confiance indéterminée** laisse le rang ouvert. Aucun pourcentage de certitude n’est calculé.

Le moteur relit les fiches locales avec les règles actuelles. Pour récupérer les nouvelles catégories d’un ancien scan, toucher **Actualiser la fiche**. Les corrections locales écartent les catégories externes de l’analyse. Les alertes sanitaires restent séparées du rang. Voir la [mesure sur 500 produits](COUVERTURE-V0.08.md).

### Catalogue local

**Accueil → Recherche → Ancestraly** ouvre 239 repères dans 13 familles, disponibles sans connexion. On peut rechercher « bœuf », « oeufs » ou « grass fed », croiser famille et rang, puis comparer deux fiches. **À explorer → Tout voir** ouvre directement la base. Les rangs expriment les choix éditoriaux d’Ancestraly.

**Mes fiches** regroupe les produits scannés et les fiches créées sur cet appareil, même sans code-barres. Une fiche est conservée tant qu’elle figure dans l’historique, les favoris ou un brouillon lié. Ajoute-la aux favoris pour la conserver si tu nettoies l’historique. **Démo** isole les quinze lots fictifs. Le filtre **Tous** inclut également les aliments génériques du mode Photo.

La base embarquée décrit des aliments et des recettes. Elle ne contient pas de répertoire de codes-barres de marques. Un scan ouvre d’abord la fiche déjà enregistrée. Pour un code inconnu, la recherche en ligne reste disponible. Un lien vers un repère apparaît uniquement si les caractéristiques retenues par le moteur correspondent exactement à un cas classé.

### Base embarquée

Le [générateur](tools/build_library.cjs) lit le [référentiel V0.1](../referentiel/controle-v0.1.json). Les 255 cas décidés donnent 239 libellés distincts. Les 16 variantes supplémentaires conservent leurs caractéristiques pour la recherche et la correspondance avec les scans. Les 21 cas ouverts restent exclus. Après modification du référentiel, exécuter `node tools/build_library.cjs` puis `node --test` depuis ce dossier. Le test de reproductibilité vérifie le [catalogue embarqué](library.js).

### Scanner et analyse

**Photo** reconnaît désormais quatre familles supplémentaires en local. L’utilisateur confirme la famille puis peut choisir parmi 20 profils du référentiel. La photo ne permet de déduire ni l’élevage, ni l’espèce exacte, ni le traitement du lait. Une nouvelle photo commence sans précision, même après l’enregistrement d’un profil en favori.

La V0.05 explique la recette et propose des alternatives à partir de l’historique local. Les rangs restent ceux du référentiel V0.1. Les indications par ingrédient décrivent les préférences d’Ancestraly. Elles ne s’additionnent pas. Les précautions sanitaires restent visibles sur la fiche et dans le comparateur, quel que soit le rang. Voir les [précautions et leurs sources](../referentiel/README.md#precautions).

Les listes courtes reconnues incluent désormais le skyr nature, le fromage blanc nature, le beurre de crème pasteurisée, plusieurs compotes de fruit seul, des tubercules, des pâtes de lentilles, des légumineuses, des graines, des fruits à coque, des purées, des sucres et des sirops. La liste doit correspondre à un cas connu. La lecture française des étiquettes reste partielle.

L’application lit les ingrédients d’une photo en français. La caméra Photo s’ouvre en plein écran et la capture correspond au cadrage visible. Le mode Code-barres conserve son viseur compact. Le numéro interne Android passe à 25.

**Recette complète.** Le scanner compare les ingrédients et les proportions aux deux recettes de pâte à tartiner, à la gaufrette enrobée et au pain de mie de référence. Une marque, un code ou une garniture ne suffisent pas. Une variation peut laisser le classement en attente.

**Fabrication à confirmer.** Pour les chips, les confiseries, le chocolat blanc, les yaourts aux fruits, le surimi, le poisson pané et certaines variantes de pain de mie, vérifier ce que dit le paquet avant de confirmer. Une confirmation reste locale et réversible. L’analyse peut aussi afficher un plafond sans donner de rang définitif. Les mentions d’additifs non arbitrés peuvent suspendre le calcul.

Le [moteur local](grading.js) applique le [référentiel V0.1](../referentiel/README.md) aux caractéristiques du produit. Le calcul ignore marques et codes-barres. La V0.01 remplace les anciennes notes fictives sur 10 par sept rangs de préférence, S, A, B, C, D, F et Z. Le symbole « ? » indique une donnée manquante ou une règle encore ouverte. Les avertissements sanitaires restent indépendants du classement.

L’application hybride embarque son interface mobile, ses repères et ses quinze exemples dans une WebView Android. La barre du bas donne accès à cinq onglets.

- **Accueil** propose quatre cartes carrées sous « À découvrir », dans l’ordre Historique, Recos, Classement et Recherche. Recos indique le nombre d’alternatives disponibles. « À découvrir » ouvre la tier list et « À explorer » propose quatre aliments distincts de ceux affichés dans « Vus récemment ». L’aperçu du forum suit ces rubriques.
- **Communauté** permet de proposer un aliment, de corriger une fiche, de documenter une origine ou de proposer une idée. Les brouillons locaux sont modifiables et restent séparés du catalogue. On y retrouve aussi les signalements saisis depuis une fiche. Un lien vers le forum se trouve en bas de page.
- **Scanner**, au centre, lit les codes EAN-8, EAN-13 et UPC-A avec la caméra, sur une image importée ou par saisie. « Photo » propose un aliment à confirmer ou lit une liste d’ingrédients en français.
- **Forum** permet de créer une discussion, répondre, voter, enregistrer un fil et filtrer par thème. « Mes thèmes » permet de choisir les sujets du filtre « Suivis ». Les quatre discussions initiales sont fictives.
- **Profil** regroupe le pseudo, les favoris, l’historique, les recos, les discussions personnelles et enregistrées, le barème et le guide.

La cloche en haut à droite ouvre les notifications locales et signale les entrées non lues. Elle inclut les alternatives disponibles après consultation d’un produit. Le forum et les notifications fonctionnent sur cet appareil uniquement, sans publication en ligne ni notification push.

**Recos** privilégie un produit de même type déjà consulté et strictement mieux classé. À défaut, dix idées d’achat génériques couvrent certains usages, par exemple un accompagnement ou une pâte à tartiner. Leurs rangs sont recalculés à partir des cas de contrôle. Une idée n’atteste ni disponibilité en rayon ni compatibilité avec des allergies. Une fiche en attente ne déclenche aucune suggestion. Les exemples de démo ne sont comparés qu’entre eux.

« Mes produits scannés » regroupe les fiches personnelles et Open Food Facts enregistrées, classées par rang. Les exemples emballés et la tier list de huit aliments bruts restent distincts. Chaque lot incomplet est affiché séparément.

### Lecture d’un produit

Le paquet `app.ancestraly.mobile` demande la caméra à l’activation. Les images sont décodées par [ZXing](https://github.com/zxing-js/library) 0.23.0 dans la WebView. Le lecteur vidéo attend deux détections consécutives du même numéro. Le sélecteur système permet de choisir une photo sans donner accès à toute la galerie. La caméra s’arrête à la fermeture de l’écran, lors d’une pause ou dès qu’une fiche s’ouvre.

En l’absence d’une fiche locale ou lors d’une actualisation, l’application interroge [Open Food Facts](https://world.openfoodfacts.org/data) avec le code validé et un identifiant d’application via HTTPS. Elle télécharge la photo de face si elle est disponible. La caméra et les photos importées restent locales. Les données proviennent des contributeurs Open Food Facts (ODbL), les visuels sont sous [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Le scanner vérifie le domaine, le chemin et le code du produit. Android garde les photos en mémoire dans la limite de 3 Mio. Hors connexion, la fiche reste lisible même si la photo manque.

Le cache SQLite Android conserve au plus 200 réponses. Le délai de 24 heures concerne uniquement ce cache secondaire. Un nouveau scan d’un produit déjà dans « Mes fiches » rouvre la copie locale. « Actualiser la fiche » force une requête. En cas d’échec, une fiche enregistrée reste consultable. L’historique, les favoris et les corrections utilisent des copies locales des champs utiles, séparées des exemples. Un code absent ou un échec réseau permet de créer une fiche personnelle. Le brouillon de contribution reste une action distincte.

**Compléter ou modifier** permet de saisir le nom, la marque, le format et les ingrédients. Chaque modification relance l’analyse. Une actualisation conserve les champs modifiés et récupère les autres. Pour annuler, ouvrir **Modifier → Rétablir la fiche Open Food Facts** après réception d’une fiche publique. Les saisies sont privées et suivent la fiche locale. La retirer de l’historique, des favoris et des brouillons liés supprime aussi les saisies.

[ingredients.js](ingredients.js) lit le texte disponible, garde les sous-ingrédients groupés et distingue les traces. Il indique les procédés reconnus et cite les mentions associées. Ce lexique partiel français et anglais ne garantit ni l’exhaustivité des allergènes ni celle des procédés. La liste originale reste consultable.

### Du scan au rang

1. [scanner.js](scanner.js) vérifie le code et normalise la fiche Open Food Facts. Les sept codes de démonstration restent réservés aux lots fictifs.
2. [food-facts.js](food-facts.js) reconnaît certaines formulations françaises explicites, notamment pour les pâtes simples, les laitages, les huiles, les chocolats et certaines boissons. La couverture des étiquettes est plus étroite que celle des cas structurés. Une recette ambiguë, modifiée ou inconnue reste en attente.
3. [catalogue.js](catalogue.js) envoie les faits seuls au moteur et recalcule le rang à la lecture, y compris dans l’historique, les favoris et les comparaisons. Une précision facultative peut renseigner la bouteille d’une eau, l’écrémage d’un yaourt au lait cru, le traitement d’un fromage, le procédé d’un jus ou le degré d’hydrogénation d’une matière grasse. La réponse est locale, réversible et retirée au changement de version ou de contenu de la fiche.
4. La fiche donne le rang, ses raisons ou la question en suspens, les indices disponibles et la source. Vérifier la recette sur l’emballage. Le texte issu de la photo doit être relu avant validation.

Les 276 cas du référentiel servent aux tests. L’APK embarque les caractéristiques des cas décidés sans les rangs ni les résultats attendus. Les quinze exemples utilisent le même moteur. Les lots fictifs de miel et d’œufs précisent désormais la production artisanale et la diversité de la ration. Les biscuits sans repère et les viandes ou poissons insuffisamment documentés restent en attente.

### Photo · Lecture des ingrédients

1. **Scanner → Photo** ouvre un parcours sans code-barres. Choisir la caméra ou la galerie, cadrer la liste à plat et éviter les reflets. Une photo importée peut peser jusqu’à 20 Mio.
2. L’application choisit le premier lecteur selon le contraste des lignes. En l’absence de résultat concluant, elle essaie l’autre lecteur. Une composition reconnue ouvre directement la relecture. Si un aliment a été proposé, toucher **Lire les ingrédients sur cette photo** pour réutiliser l’image. Pour recadrer, choisir **Tout cadrer**, glisser sur la zone des ingrédients, puis toucher **Lire les ingrédients**.
3. Vérifier la liste proposée, les quantités, les allergènes et les traces en regardant le paquet. **Texte complet détecté** donne accès à la transcription brute de la zone. La lecture peut omettre des lignes ou confondre des chiffres, surtout en cas de flou, de colonnes ou de reflet. Elle ne permet jamais d’exclure un allergène.
4. Corriger le texte et toucher **Utiliser ce texte**, puis renseigner le nom du produit. Seul **Enregistrer et analyser** écrit dans l’historique. La photo n’est ni envoyée ni enregistrée par Ancestraly.
5. Pour compléter une fiche déjà scannée, passer par **Modifier** ou **Compléter → Lire une étiquette**. Les autres champs sont conservés. Une fiche sans code reste personnelle, sans consultation d’Open Food Facts.

Le [lecteur](label-reader.js) réduit la photo à 4 mégapixels au plus. Un [worker dédié](ocr-worker.js) reçoit uniquement les pixels de la zone choisie en niveaux de gris. Le moteur et les poids français sont embarqués, chargés à la demande sans service distant et libérés après la lecture. [L’extraction du bloc](label-text.js) privilégie le français, conserve les traces du bloc et signale les limites incertaines. Aucun texte n’est transmis au calcul avant validation. La saisie manuelle reste disponible en cas d’échec.

#### Ressources OCR

Les fichiers suivants sont fournis sans modification, renommés pour le serveur local et la WebView. [Licence Apache 2.0](LICENSE-TESSERACT).

| Fichier | Origine | SHA-256 |
|---|---|---|
| `tesseract.js` | [tesseract.js-core 6.0.0](https://registry.npmjs.org/tesseract.js-core/-/tesseract.js-core-6.0.0.tgz), `package/tesseract-core-lstm.js` | `48a3ee8e00924cb8c7f0cc0d099b1318fea120af56b3ee8fb3a70dd2311806c2` |
| `ocr.bin` | Même archive, `package/tesseract-core-lstm.wasm` | `220e2e87551edccb85519796a170469f8ab2a8055216789e3b8b1ada18b7bc2b` |
| `fra.bin` | [tessdata_fast 4.1.0, fra.traineddata](https://github.com/tesseract-ocr/tessdata_fast/blob/4.1.0/fra.traineddata) | `ced037562e8c80c13122dece28dd477d399af80911a28791a66a63ac1e3445ca` |

### Photo · Reconnaissance d’un aliment

Dans **Scanner → Photo**, centrer un seul aliment, puis choisir **Activer la caméra → Photographier** ou **Galerie**. Les images importées sont limitées à 20 Mio. La reconnaissance d’un aliment utilise le carré central de la photo redimensionné en 224 × 224 pixels. L’application n’enregistre aucune photo. L’APK contient les poids du modèle et fonctionne hors ligne pour ce parcours.

Pour les 22 végétaux de [vision.js](vision.js), la première des 1 000 classes ImageNet doit être prise en charge, atteindre 0,45 après softmax et dépasser la deuxième d’au moins 0,20. Sinon, une couche entraînée sur les mêmes caractéristiques visuelles propose une famille ou s’abstient. Un résultat proche entre viande et poisson présente deux choix. En cas d’erreur, utiliser **Corriger par nom**.

| Famille | Profils disponibles | Précisions à vérifier |
|---|---:|---|
| Viande | 4 | Type de viande, élevage, ration selon le morceau |
| Poisson | 6 | Espèce, origine et éventuellement élevage |
| Œuf | 6 | Œuf de poule en coquille, mode d’élevage |
| Fromage | 4 | Traitement du lait ou fromage fondu industriel |

Sans élément vérifiable, laisser le rang en attente. L’historique et les favoris distinguent les profils confirmés. Deux réponses identiques pour une famille partagent une fiche. Les brouillons restent attachés à leur fiche initiale.

#### Évaluation locale du moteur V0.06

Sur 24 vignettes de contrôle, le moteur a donné 17 suggestions uniques correctes, 2 doubles choix contenant la bonne famille, 4 abstentions et 1 confusion poisson → viande. Les 6 œufs, 5 viandes, 4 fromages et seulement 2 poissons ont reçu une réponse unique correcte. Sur 12 autres images, aucune des quatre nouvelles familles n’a été proposée. Le lecteur végétal a proposé du brocoli pour un plat composé. Ces essais portent sur le modèle [avec des photos publiques sélectionnées](tools/photos.json), hors lecture de texte. Ce petit échantillon ne mesure pas la performance de la caméra d’un téléphone.

La couche linéaire utilise 1 280 caractéristiques normalisées de MobileNet et un histogramme RVB de 512 cases. L’ajustement par régression ridge utilise 149 photos (29 viandes, 23 poissons, 23 œufs, 25 fromages et 49 autres). Les 36 photos de contrôle sont séparées. La cinquième classe sert au rejet. Le meilleur score doit atteindre 0,42 avec 0,16 d’écart, sauf hésitation viande/poisson. Ces scores ne sont pas des probabilités.

Le [manifeste](tools/photos.json) conserve les identifiants Wikimedia Commons, auteurs, licences, liens et empreintes des vignettes. Les images ne sont pas incluses dans le dépôt ni dans l’APK. Pour reproduire l’entraînement, placer les 185 vignettes référencées dans un dossier de travail sous le nom `<id>.jpg`. Utiliser Python, Pillow, NumPy et Node.js puis exécuter `python tools/train_photo.py <dossier>`. Le script vérifie les empreintes, régénère `userDefinedMetadata.animalHead` de `vision.json` et exécute les 36 contrôles. Cette étape est facultative pour construire l’application.

Seule la fiche consultée rejoint l’historique. Confirmer une pomme ouvre la fiche générique et donne accès au repère correspondant. Pour un végétal, le rang éventuel concerne l’aliment entier et nature confirmé. La provenance, la variété et la maturité ne sont pas déduites de l’image. **Documenter l’origine** crée un brouillon local.

#### Origine et reproduction du modèle

- [MobileNet V2 1.0, ImageNet 224](https://tfhub.dev/google/imagenet/mobilenet_v2_100_224/classification/2) de Google et [indices ImageNet](https://github.com/tensorflow/tfjs-models/blob/master/mobilenet/src/imagenet_classes.ts). La version embarquée quantifie localement les tenseurs de 2 048 valeurs ou plus en uint8. Les autres restent en float32.
- [TensorFlow.js 4.22.0](https://github.com/tensorflow/tfjs/tree/tfjs-v4.22.0) s’exécute dans un worker dédié, lancé à la demande puis arrêté à la sortie du scanner. Voir [Apache 2.0](LICENSE-TF).
- Pour régénérer les fichiers, placer dans `android/build/` le `model.json` et les quatre fichiers `group1-shard{1…4}of4.bin` du modèle ci-dessus, en ajoutant `?tfjs-format=file` à chaque URL de fichier. Y placer aussi [tf.js](https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js) et [tf-license](https://raw.githubusercontent.com/tensorflow/tfjs/tfjs-v4.22.0/LICENSE). Lancer `python android/prepare_vision.py` avec Python 3.10+ et NumPy. Le script vérifie les empreintes du modèle et du moteur. Cette étape est facultative pour compiler l’APK.

Le fichier `zxing.js` est le fichier `package/umd/index.min.js` non modifié du paquet npm `@zxing/library@0.23.0` ([licence](LICENSE-ZXING)). L’intégrité SHA-512 de l’archive vérifiée à l’import est `6fkkoFwP8CHxl6ugnPsj74PLJgX2iRv5zczGAyt5OBzQgxFhuhF0NCEc4t4OvSr8xAv2MRLlI0Iu9ZGDZQ2urA==`.

### Construire l’APK de test

Depuis ce dossier, sous Windows, lancer `python android/build.py`. Le script utilise le SDK Android et le JDK locaux, compile les ressources et l’activité, puis signe et vérifie `android/build/Ancestraly-0.13-debug.apk`. Il vérifie aussi que les fichiers embarqués sont identiques aux sources.

Compilation vérifiée avec le JDK 21, la plateforme android-37.2 et les Build Tools 37.0.0. Les variables JAVA_HOME, ANDROID_HOME, ANDROID_PLATFORM et BUILD_TOOLS_VERSION permettent de préciser les chemins et versions. La clé locale de débogage dans android/build sert uniquement aux essais. Conserver cette clé pour les mises à jour locales. Ne jamais la publier.

## Aperçu mobile sans émulateur

Le thème par défaut de l’APK et de l’aperçu est le [rouge terre cuite](http://127.0.0.1:49177/#accueil/braise). Les variantes [orange brûlé](http://127.0.0.1:49177/#accueil/ocre) et [vert](http://127.0.0.1:49177/#accueil/vert) restent disponibles pour comparaison. Les couleurs des rangs restent identiques.

Lancer `node serve.cjs` depuis ce dossier avec Node 20 ou supérieur, puis ouvrir [Ancestraly](http://127.0.0.1:49177/#scanner). Le serveur écoute uniquement sur la boucle locale et garde les réponses en mémoire. La consultation externe nécessite ce serveur ou l’APK. Le navigateur doit autoriser la caméra pour la vidéo.

1. Dans **Scanner → Saisir un code**, essayer le pain de mie `3228857000852` (11 ingrédients, F), les spaghetti `8076800195057` (D), la gaufrette `80052760` (F) et la pâte à tartiner `3017620422003` (F avec la recette à 6,6 % de lait en poudre et lactosérum). Le biscuit fourré `8000500310427` reste en attente. Les réponses externes peuvent évoluer.
2. Dans **Classement → Mes produits scannés**, comparer les fiches. Pour tester **Recos**, consulter le yaourt aux fruits de démonstration (D) et le comparer au yaourt nature (C).
3. Dans **Recherche**, chercher **boeuf**, ouvrir la fiche et vérifier pourquoi son rang reste en attente.
4. Tester le refus de caméra, la saisie erronée, le mode hors connexion et la reprise de la caméra après une pause.

L’historique, les favoris et les corrections en brouillon restent dans le stockage du navigateur pour cette adresse. Le fichier local et le serveur ne partagent pas nécessairement les mêmes données. Chaque entrée peut être retirée depuis sa liste ou sa fiche.

## Repères

- [Parcours étudiés et vérifications à faire sur téléphone](PARCOURS.md)
- [Manifeste](../MANIFESTE.md)
- [Catalogue et analyse des fiches](catalogue.js)
- Depuis ce dossier, lancer `node --test` pour vérifier le référentiel complet, l’extraction, le classement, le scanner, la vision et les parcours locaux.
