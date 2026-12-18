# Manifeste d’Ancestraly

*Texte fondateur du projet de Lounes · 12 décembre 2026*

[Consulter le référentiel alimentaire V0.1 et ses cas de référence](referentiel/README.md)

Au supermarché, un paquet de biscuits porte un code-barres et une liste d’ingrédients. Au marché, une orange tient dans la main et sa provenance tient parfois en deux mots sur une ardoise. Chez le boucher, on peut demander de quelle ferme vient une entrecôte. Dans les trois cas, la question est la même. **Qu’est-ce que j’achète, que sait-on de cet aliment et sur quoi puis-je m’appuyer pour le choisir ?**

Nous voulons construire Ancestraly pour les gens qui se posent cette question au moment de faire leurs courses. Notre point de départ est personnel. Lounes voulait un outil qu’il aurait envie d’utiliser lui-même pour manger selon une sensibilité ancestrale, avec la liberté de regarder sous le capot. Notre ambition est que chacun puisse lire le résultat en quelques secondes, en examiner les raisons s’il le souhaite et corriger une erreur avec une preuve.

## Ce que veut dire « ancestral »

Nous assumons un point de vue alimentaire. Il part d’un intérêt pour les aliments bruts, notamment les œufs, les poissons, les viandes, les fruits et les tubercules. Il invite à regarder de quoi un aliment est fait, quelles transformations il a subies et ce que nous savons de sa production. Cette sensibilité guide les questions que nous posons. Pour devenir un critère de notation, chacune doit ensuite recevoir une définition assez précise pour que deux personnes puissent appliquer la même règle.

Le **score ancestral** mesurera la compatibilité avec ce référentiel. La question scientifique est distincte. Un aliment peut s’écarter du profil retenu alors que les données disponibles soutiennent sa place dans certaines alimentations. La personne qui scanne des céréales complètes, par exemple, doit pouvoir comprendre à la fois le choix du référentiel et les éléments qui le nuancent. Un désaccord bien étayé mérite une place sur la fiche. Une note de compatibilité ne permet à elle seule aucune conclusion médicale sur la personne qui mange.

## Ce que l’on doit comprendre en un scan

La première lecture tient sur un écran. On y voit **l’aliment identifié, son rang S, A, B, C, D, F ou Z, sa note sur 10, la raison principale et la fiabilité des informations utilisées**. Nous empruntons la tier list à la culture du jeu parce qu’elle se lit vite et se partage facilement. Le vocabulaire peut être direct. La personne qui achète le produit doit pouvoir demander pourquoi il a reçu ce rang et obtenir une réponse précise.

La deuxième lecture explique le calcul. En ouvrant la fiche, on doit pouvoir retrouver les ingrédients ou caractéristiques pris en compte, le poids de chaque critère, les points attribués ou retirés, les sources et la version de la règle. À données, profil et version identiques, le moteur doit rendre le même résultat. Les seuils exacts entre les rangs et les pondérations sont des choix méthodologiques à publier et à éprouver sur des aliments de référence.

La fiabilité des données fait l’objet d’une indication séparée. Une liste d’ingrédients lisible permet de vérifier davantage de choses qu’une photo de l’assiette. Lorsque l’information qui manque pourrait changer le rang, l’application doit pouvoir demander une précision ou laisser la note en suspens. Afficher « huile de cuisson inconnue » est déjà une réponse utile.

## Ce qui se passe quand il n’y a pas de code-barres

Le code-barres est le chemin le plus court vers une fiche de produit emballé. Il faut aussi pouvoir chercher un aliment par son nom. À mesure que les sources le permettront, une photo d’étiquette, la lecture d’une pancarte, une photo de l’aliment ou une description écrite ou vocale pourront aider à l’identifier. Une question ciblée vaut mieux qu’une série de champs à remplir.

| Situation | Ce que l’application devrait pouvoir dire | Ce qui ferait avancer la recherche |
|---|---|---|
| Un paquet de biscuits a changé de recette | La fiche correspond au code scanné, mais les ingrédients photographiés diffèrent de la version enregistrée. | Lire l’étiquette actuelle, vérifier la différence, puis recalculer la note de cette recette. |
| Une entrecôte est vendue à la coupe | La photo suggère un morceau de bœuf. La pancarte peut documenter une origine. Le mode d’élevage reste inconnu tant qu’une source ne le précise pas. | Demander au boucher le producteur ou la référence du lot et rattacher la réponse à sa source et à sa date. |
| Une orange est vendue en vrac | Une fiche générique peut décrire l’orange. Deux cagettes du même magasin peuvent venir de producteurs différents. | Photographier l’étiquette de la cagette pour préciser la variété, l’origine déclarée ou le lot. |

Ce sont des parcours de conception. Ils fixent le niveau d’honnêteté attendu de l’interface et donnent à l’équipe des situations concrètes sur lesquelles la tester.

## Où intervient l’IA

Le moteur public calcule la note. L’agent facultatif aide à identifier un aliment, à lire un emballage, à chercher une source ou à expliquer le résultat. On doit pouvoir lui demander « Pourquoi ces deux yaourts ont-ils des rangs différents ? », « Quel ingrédient a pesé le plus ? » ou « Qu’est-ce qui pourrait faire changer cette conclusion ? ». Sa réponse doit permettre de remonter à la donnée ou à la règle en cause.

L’agent doit aussi pouvoir dire qu’un critère est discutable, qu’une étude traite d’une autre question, ou qu’il manque une information sur ce lot. S’il trouve une erreur, il propose une correction documentée. Le moteur pourra ensuite recalculer le résultat à partir de la fiche ou de la règle corrigée. Ainsi, deux utilisateurs n’obtiennent pas des notes différentes parce qu’un modèle a formulé deux réponses différentes.

## Une connaissance ouverte, jusque dans ses corrections

Notre ambition est un produit **entièrement open source**. Cela concerne l’application mobile, le backend, le moteur de notation et ses tests. Nous voulons aussi rendre consultables les pondérations, les instructions des agents qui interviennent dans l’analyse, les versions de la méthode et les raisons de leurs changements. Quelqu’un qui doute d’une note doit pouvoir refaire le calcul, signaler un problème ou proposer une meilleure règle. L’auto-hébergement et des interfaces documentées prolongeraient cette liberté.

Nous commencerons par examiner les données qui existent déjà. Open Food Facts est une piste pour les produits emballés, Ciqual et FoodData Central pour les aliments génériques. Chaque donnée réutilisée doit conserver son attribution, ses conditions de réutilisation et sa date lorsque celle-ci est connue. Le lecteur doit pouvoir reconnaître une étiquette photographiée, une donnée de référence, une déclaration commerciale et une estimation visuelle.

La communauté a un rôle concret. Une personne peut signaler une recette modifiée, un producteur peut documenter une provenance, un contributeur peut reproduire un calcul. Une correction doit garder un lien avec la preuve, faire l’objet d’une vérification adaptée et laisser une trace compréhensible. Les tickets de caisse, photos et coordonnées peuvent contenir des informations personnelles. Seuls les éléments utiles et partageables ont leur place dans une fiche collective.

## L’ambition au-delà du scanner

À terme, nous aimerions relier **aliment, lot, producteur, fournisseur, commerce et justificatif** dans un graphe alimentaire ouvert. Son intérêt apparaît dès le deuxième passage chez un commerçant. Si le fournisseur a changé depuis la dernière visite, la fiche doit dire à quel lot et à quelle date correspond l’ancienne information. Un client suivant pourra enrichir la connaissance commune sans généraliser à toute la boutique ce qui a été vérifié sur une seule pièce de viande.

Des fiches de commerces, une carte, une API et des profils de notation proposés par la communauté sont des prolongements possibles. Pour une boucherie, nous voulons pouvoir distinguer la provenance documentée d’un lot, les pratiques déclarées par le commerçant, une certification vérifiée et un avis client. Un commerce qui communique peu a une traçabilité incomplète dans notre base. Cela ne suffit pas à lui attribuer une mauvaise qualité. Il doit pouvoir répondre et faire rectifier une information datée ou erronée.

## Indépendance et financement

Ancestraly est né d’une envie d’utilité publique et du plaisir de construire un outil ouvert. L’intention non lucrative exprimée à l’origine guide le projet. Sa forme juridique et son financement restent à décider. **Une marque, un commerce ou un financeur ne doit jamais pouvoir acheter une meilleure note**, ni rendre moins visible la justification d’un classement.

Nous voulons que le scan de base, la note et ses raisons restent librement accessibles. Héberger des modèles, servir de nombreuses requêtes ou vérifier des données demande des ressources. Les dons, l’hébergement facultatif d’un agent, l’usage de sa propre clé ou d’un modèle local, et une API professionnelle sont des pistes à évaluer. Aucun tarif n’est arrêté. Si une offre payante voit le jour, l’utilisateur doit pouvoir comprendre ce qu’elle finance et vérifier que le même aliment reçoit le même score.

## Comment nous saurons que le projet sert à quelque chose

Le premier cap est modeste et exigeant. Une personne prend un produit qu’elle achète vraiment, le retrouve, comprend le rang obtenu et sait expliquer avec ses propres mots ce qui l’a déterminé. Sur un produit inconnu, elle comprend ce qui manque. Sur une fiche erronée, elle peut fournir la bonne information et retrouver la correction. Nous voulons observer ces trois situations avec des utilisateurs avant d’étendre le catalogue de fonctionnalités.

Nous regarderons combien de scans aboutissent, combien de résultats sont compris en test, combien de calculs sont reproductibles et combien d’erreurs signalées sont effectivement corrigées. Le retour volontaire de quelqu’un lors de ses prochaines courses nous apprendra davantage sur l’utilité du produit que le nombre de notes générées le jour du lancement.

L’organisation hybride d’Ancestraly sert cette ambition. Lounes porte la vision et arbitre les évolutions du référentiel. La méthodologie documente les critères, l’ingénierie les rend reproductibles, le produit vérifie leur compréhension, le marketing montre ce que l’application sait démontrer et le support fait remonter les cas qui résistent au système. Une mission menée à bien par un agent prouve que l’équipe sait exécuter cette mission. La preuve que le produit mérite d’exister se trouvera, elle, au rayon où quelqu’un s’en sert pour choisir.
