# Référentiel alimentaire Ancestraly · V0.1

**18 décembre 2026 · Édition de travail pour préparer la V0.7**

Le rang indique à quel point l’aliment vendu correspond aux préférences d’Ancestraly. La question au rayon est simple. Qu’est-ce que j’achète, qu’est-ce qui explique son rang et quelle information pourrait le changer ?

[Manifeste](../MANIFESTE.md) · [Cas de contrôle pour le futur moteur](controle-v0.1.json) · [Précautions et sources](#precautions)

## Les 36 décisions de référence

Les neuf premiers repères figurent ci-dessous. Les [16 rangs des poissons et fruits de mer](#poissons) et les [11 rangs des œufs](#oeufs) complètent cette liste.

| Rang | Produit de référence | Ce qui fait la différence |
|---|---|---|
| **S** | Côte de bœuf brute, animal nourri à l’herbe | Élevage de qualité documenté |
| **A** | Côte de bœuf brute, ration mixte herbe et céréales | Même qualité d’élevage que le cas S |
| **A** | Fromage au lait cru | Repère pour un fromage nature |
| **B** | Bœuf brut issu d’un élevage intensif | Viande nature, mode d’élevage connu |
| **B** | Poulet brut issu d’un élevage industriel | Viande nature, sans panure ni préparation |
| **B** | Fromage au lait pasteurisé | Comparaison à type de fromage équivalent |
| **C** | Yaourt nature au lait pasteurisé | Lait et ferments, sans sucre ajouté |
| **D** | Pâtes de blé simples | Semoule de blé dur et eau suffisent pour ce cas |
| **F** | Kinder Bueno classique | Repère de confiserie fortement transformée |

**Décision de méthode.** Ces exemples fixent les rangs à retrouver lors de la conception du barème. Les notes sur 10, les seuils et les pondérations restent ouverts. En particulier, la répartition 35/25/20/20 évoquée au départ reste une hypothèse. Les lettres indiquent un ordre de préférence. Elles ne quantifient ni un bénéfice sanitaire ni un risque.

## Comment lire une fiche

1. **Identifier ce qui est vendu.** Partir de la famille et de la recette. Un fruit entier, un jus et un soda à l’orange appellent trois analyses différentes. Une photo seule peut aider à reconnaître le fruit.
2. **Relever les faits.** Distinguer nature de l’aliment, procédés déjà appliqués, ingrédients ajoutés et conditions de production. Conserver la source, sa date et le lot ou la recette concernés. La composition et la transformation peuvent décrire un même fait. Éviter de le pénaliser deux fois.
3. **Appliquer la préférence.** Le profil privilégie les aliments bruts, les produits animaux de qualité, les fruits et les tubercules. Il défavorise céréales, graines et transformations, notamment la pasteurisation. L’effet précis dépend du produit. Le bien-être animal compte indépendamment de la ration.
4. **Tester l’incertitude.** Si une donnée manquante peut changer le rang, suspendre la note et poser une question ciblée. Une inconnue ne vaut jamais zéro. Si les faits sont connus mais que la règle reste à décider, afficher « méthode à préciser ».
5. **Expliquer la décision.** Afficher la raison principale, ce qui ferait changer le rang, la version de la règle et la fiabilité des données. Distinguer l’étiquette du lot, une déclaration commerciale, une fiche générique et une inférence visuelle.
6. **Séparer la préparation domestique.** Une pomme de terre achetée entière conserve son rang quel que soit le choix de cuisson à la maison. Des frites déjà préparées contiennent éventuellement une huile dès l’achat. Les conseils de préparation et de sécurité gardent leur propre encart.

### Exemple au comptoir

> **Côte de bœuf · Rang en attente**
>
> L’élevage est documenté. La ration reste inconnue.
>
> **À demander au boucher** — L’animal était-il nourri à l’herbe ou recevait-il aussi des céréales ?
>
> À conditions comparables, une ration à l’herbe correspond à S et une ration mixte à A.

Une mention de pâturage renseigne sur l’accès à l’extérieur. Elle ne suffit pas pour déduire la ration sur toute la vie. Une mention « grass-fed » seule laisse ouvertes les conditions d’élevage. Pour les exemples de bœuf S et A, la qualité de l’élevage est une hypothèse du cas de référence. Les justificatifs admissibles restent à définir.

## Revue des 14 thèmes

Les 13 familles et le thème transversal des procédés rassemblent 79 cas. **Décidé** reprend les arbitrages du fondateur. **Accord de principe** indique une orientation à confirmer par aliment. **Proposé** indique une piste à discuter. Seuls les rangs décidés servent à calibrer le calcul. **Donnée manquante** appelle une preuve sur le produit. **À trancher** demande une décision sur la méthode. Les **contrôles** vérifient l’effet d’un changement isolé.

[1. Viandes et abats](#viandes) · [2. Poissons et fruits de mer](#poissons) · [3. Œufs](#oeufs) · [4. Produits laitiers](#laitages) · [5. Fruits](#fruits) · [6. Tubercules et racines féculentes](#tubercules) · [7. Légumes](#legumes) · [8. Céréales et produits céréaliers](#cereales) · [9. Légumineuses](#legumineuses) · [10. Graines et oléagineux](#graines) · [11. Matières grasses](#matieres-grasses) · [12. Sucres, miel et confiseries](#sucres) · [13. Boissons](#boissons) · [14. Additifs et transformations](#procedes)

<a id="viandes"></a>

### 1. Viandes et abats

Privilégier la pièce brute et documenter séparément ce que mange l’animal et ses conditions de vie. Pour un ruminant, distinguer la ration sur la durée de la seule finition à l’herbe.

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Côte de bœuf brute, animal nourri à l’herbe, élevage de qualité documenté | S | **Décidé** | La pièce brute, la ration à l’herbe et les conditions d’élevage réunissent les critères recherchés. |
| Même côte de bœuf, même qualité documentée, ration mixte herbe et céréales | A | **Décidé** | Seule la ration change. Elle fait perdre un rang. |
| Bœuf brut issu d’un élevage intensif | B | **Décidé** | Le mode d’élevage limite le rang de cette pièce nature. |
| Poulet brut issu d’un élevage industriel | B | **Décidé** | Le B concerne la viande nature. Une préparation panée demande sa propre analyse. |
| Côte de bœuf brute, alimentation de l’animal inconnue | — | Donnée manquante | Pour un élevage de qualité documenté, demander la ration afin de départager S et A. Une absence d’information ne justifie jamais B par défaut. |
| Côte avec mention « grass-fed » seule, conditions de vie inconnues | — | Donnée manquante | Rechercher un justificatif sur les conditions de vie. L’alimentation renseigne un seul volet. |
| Foie de bœuf brut, ration à l’herbe et élevage documentés | S | Accord de principe | Confirmer les mêmes critères que pour la côte. |
| Cœur et autres abats de qualité | S | Accord de principe | Préciser les espèces et les conditions d’élevage. |
| Agneau élevé à l’herbe | S | Accord de principe | Préciser les preuves sur la ration et les conditions de vie. |
| Gibier sauvage | S | Accord de principe | Définir les critères de provenance. |
| Poulet fermier plein air | A | Accord de principe | Vérifier les conditions d’accès à l’extérieur. |
| Porc plein air | A | Accord de principe | Préciser les critères de qualité d’élevage. |
| Nuggets industriels | F | Accord de principe | Examiner la recette et les procédés de fabrication. |
| Bœuf nourri à l’herbe, atteintes au bien-être documentées | — | À trancher | Le critère éthique s’oppose au S. Définir la gravité et le plafond de rang avant de noter. |

**Question ouverte** — Quel niveau de preuve faut-il pour distinguer herbe toute la vie, finition à l’herbe et ration mixte ?

<a id="poissons"></a>

### 2. Poissons et fruits de mer

Identifier l’espèce, la provenance, la pêche ou l’élevage et les ingrédients ajoutés. Traiter le milieu de production et le traitement après capture séparément.

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Sardines sauvages | S | **Décidé** | Entières ou en filets, sans ajout. |
| Maquereau sauvage | S | **Décidé** | Vérifier la pêche et la recette. |
| Saumon sauvage | S | **Décidé** | La provenance sauvage doit être documentée. |
| Huîtres | S | **Décidé** | Référence nature, sans préparation ajoutée. |
| Moules | S | **Décidé** | Les moules en sauce demandent une analyse de la recette. |
| Cabillaud sauvage | A | **Décidé** | Le rang dépend de l’espèce même à mode de production comparable. |
| Crevettes sauvages | A | **Décidé** | Confirmer la pêche sur la fiche du lot. |
| Thon sauvage | A | **Décidé** | Repère pour le thon nature avant mise en conserve. |
| Saumon d’élevage de qualité | A | **Décidé** | Exiger des éléments sur les conditions d’élevage. |
| Saumon d’élevage industriel | B | **Décidé** | Le mode de production est identifié. |
| Crevettes d’élevage industriel | B | **Décidé** | La surgélation seule ne modifie pas ce B. |
| Sardines en conserve au naturel | B | **Décidé** | Le procédé de conservation fait partie du produit vendu. |
| Thon en conserve au naturel | B | **Décidé** | Vérifier le liquide de couverture. |
| Sardines en conserve à l’huile de tournesol | C | **Décidé** | L’huile de tournesol fait perdre un rang par rapport à la conserve au naturel. |
| Poisson pané industriel | D | **Décidé** | Le rang porte sur le produit pané complet. |
| Surimi industriel | F | **Décidé** | Repère pour cette préparation industrielle à base de poisson. |
| Même sardine sauvage, fraîche ou surgelée sans ajout | S → S | Contrôle | Conserver le rang lorsque seul le froid change. |
| Saumon nature, mode de production inconnu | — | Donnée manquante | Vérifier la pêche ou l’élevage puis, si nécessaire, les conditions d’élevage. |

**Surgélation sans ajout.** À produit et composition identiques, le rang reste inchangé. Si le produit est déjà pané, la surgélation conserve le D du poisson pané industriel. La mise en conserve et l’ajout d’huile suivent leurs propres règles.

<a id="oeufs"></a>

### 3. Œufs

Distinguer l’œuf en coquille des préparations à base d’œuf. Vérifier l’accès à l’extérieur, les conditions de vie et le producteur quand le rang en dépend.

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Œufs de poules au pâturage, alimentation diversifiée | S | **Décidé** | Vérifier le pâturage et la diversité de la ration. |
| Œufs fermiers de qualité documentée | S | **Décidé** | Relier les preuves de qualité au lot. |
| Œufs bio | A | **Décidé** | Le bio seul donne A. |
| Œufs plein air | A | **Décidé** | La mention plein air suffit pour A. |
| Œufs de poules élevées au sol en bâtiment | B | **Décidé** | Le mode au sol en bâtiment reste B. |
| Œufs de poules élevées en cage | C | **Décidé** | Le mode en cage fait perdre un rang par rapport au sol en bâtiment. |
| Œufs de caille de qualité | S | **Décidé** | Vérifier la qualité pour ce lot de caille. |
| Œufs de canard de qualité | S | **Décidé** | Vérifier la qualité pour ce lot de canard. |
| Œufs entiers liquides pasteurisés | C | **Décidé** | Appliquer le repère du produit liquide pasteurisé. |
| Blancs d’œufs liquides pasteurisés | C | **Décidé** | La séparation du blanc conserve ici le même rang. |
| Œufs en poudre | D | **Décidé** | Le produit déshydraté a son propre repère. |
| Œufs de poule en coquille, mode d’élevage inconnu | — | Donnée manquante | Vérifier le mode d’élevage avant de donner un rang. |

**Du A au S.** Pour les œufs de poule en coquille, le bio ou le plein air seuls donnent A. Pour atteindre S, documenter le pâturage avec une alimentation diversifiée ou la qualité de l’élevage fermier.

<a id="laitages"></a>

### 4. Produits laitiers

Commencer par le type de produit, puis lire le traitement du lait. Pour un fromage, distinguer le traitement du lait de la cuisson de la pâte. Pour le yaourt nature, le repère porte sur le lait pasteurisé utilisé dans la recette.

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Fromage nature au lait cru | A | **Décidé** | Repère laitier pour le lait cru. Conserver l’information sanitaire sur la fiche. |
| Fromage nature comparable au lait pasteurisé | B | **Décidé** | À fromage comparable, le traitement du lait fait perdre un rang. |
| Yaourt nature au lait pasteurisé, lait et ferments | C | **Décidé** | Le yaourt nature a son propre repère, même avec une recette courte. |
| Fromage nature, traitement du lait absent de la fiche | — | Donnée manquante | Demander une photo de la mention sur le lait. Une mention « pâte cuite » ne tranche pas ce point. |
| Fromage au lait thermisé | — | À trancher | Traitement connu, rang à décider. Éviter de le classer automatiquement comme cru ou pasteurisé. |
| Yaourt aux fruits avec sucre et amidon ajoutés | D | Proposé | Comparer cette recette au yaourt nature C. Le fruit ne neutralise pas les autres ajouts. |

**Question ouverte** — Où placer les fromages au lait thermisé et les yaourts au lait cru ?

<a id="fruits"></a>

### 5. Fruits

Favoriser le fruit entier. Distinguer une découpe, un séchage sans ajout, une extraction de jus et une boisson sucrée. Les pépins naturellement présents ne reclassent pas le fruit dans la famille des graines.

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Orange entière, lot identifié | A | Proposé | Retenir le fruit entier comme référence de départ. |
| Même orange pelée et découpée, sans ajout | A | Proposé | Tester la neutralité d’une découpe. |
| Banane entière, lot identifié | A | Proposé | Comparer deux fruits entiers sans présumer une hiérarchie entre espèces. |

**Question ouverte** — Quels fruits entiers méritent S et quelle différence faire entre fruit entier, purée et jus ?

<a id="tubercules"></a>

### 6. Tubercules et racines féculentes

Favoriser les aliments entiers. Ranger ici la patate douce par usage culinaire. Distinguer le produit vendu nature d’une préparation déjà frite ou reformulée.

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Patate douce entière | A | Proposé | Aliment entier du groupe privilégié. La préparation à la maison reste hors calcul. |
| Pomme de terre entière | A | Proposé | Même hypothèse de départ pour le tubercule vendu nature. |
| Frites industrielles préfrites dans une huile de graines | D | Proposé | L’huile et la préfriture sont déjà présentes à l’achat. |

**Question ouverte** — Une découpe sans ajout doit-elle changer le rang ? La surgélation seule est neutre.

<a id="legumes"></a>

### 7. Légumes

Examiner les légumes par sous-famille. La préférence pour les fruits et tubercules ne donne à elle seule aucun rang aux légumes-feuilles.

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Carotte entière simplement brossée | B | Proposé | Tester le rang d’une racine entière hors du groupe des féculents. |
| Épinards frais en feuilles | — | À trancher | Aucune décision spécifique sur les feuilles. |

**Question ouverte** — Faut-il distinguer légumes-racines, feuilles et légumes-fruits dans le profil ?

<a id="cereales"></a>

### 8. Céréales et produits céréaliers

La base céréalière éloigne du profil, même avec une liste d’ingrédients courte. Examiner ensuite raffinage, fermentation et formulation. Les pâtes sont évaluées telles qu’achetées.

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Pâtes de blé simples, semoule de blé dur et eau | D | **Décidé** | Le blé comme base suffit pour ce cas, même sans autre ingrédient. |
| Pâtes de blé en plat préparé avec sauce | — | À trancher | Évaluer la recette complète avant de fixer un déclassement supplémentaire. |
| Pâtes de riz, riz et eau | — | À trancher | Le cas validé pour le blé ne tranche pas celui du riz. |
| Pain au levain, farine de blé, eau et sel | C | Proposé | Tester si la fermentation justifie un écart avec les pâtes de blé. |

**Question ouverte** — Le riz blanc, le blé complet et le pain au levain suivent-ils la même règle que les pâtes ?

<a id="legumineuses"></a>

### 9. Légumineuses

Étudier les légumineuses séparément des céréales. Distinguer le grain, la préparation fermentée et l’isolat protéique.

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Lentilles sèches entières | C | Proposé | Tester le poids de la famille sur une référence à ingrédient unique. |
| Pâtes de lentilles, 100 % farine de lentilles | — | À trancher | La forme du produit ne suffit pas pour appliquer le D des pâtes de blé. |

**Question ouverte** — Les légumineuses entières relèvent-elles pour toi de la règle défavorable aux graines ?

<a id="graines"></a>

### 10. Graines et oléagineux

Distinguer les graines consommées comme aliment principal, les fruits à coque et les graines en petite quantité dans une recette. Étudier l’huile extraite avec les matières grasses.

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Graines de tournesol nature | D | Proposé | La préférence défavorable aux graines porte ici sur l’aliment principal. |
| Amandes entières sans ajout | — | À trancher | Déterminer si la règle des graines doit couvrir les fruits à coque. |

**Question ouverte** — Veux-tu traiter les amandes et les noix comme les graines de tournesol ?

<a id="matieres-grasses"></a>

### 11. Matières grasses

Identifier la matière première, l’extraction, le raffinage et les mélanges. Examiner séparément graisses animales, huiles de fruits et huiles de graines.

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Beurre doux de crème pasteurisée | B | Proposé | Tester le cas du beurre indépendamment des deux repères fromagers. |
| Huile d’olive vierge extra | B | Proposé | Tester séparément une huile issue de la pulpe du fruit. |
| Huile de tournesol raffinée | D | Proposé | Cumule une origine graine et un raffinage. Leur poids relatif reste ouvert. |

**Question ouverte** — Comment départager beurre, ghee, suif et huile d’olive vierge ?

<a id="sucres"></a>

### 12. Sucres, miel et confiseries

Séparer le miel, les sucres isolés et les confiseries composées. Le cas d’une marque sert de comparaison sur une recette donnée. Une nouvelle recette doit être réexaminée.

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Kinder Bueno classique, cas de référence | F | **Décidé** | La [recette française du fabricant](https://www.kinder.com/fr/fr/kinder-bueno) associe notamment chocolat au lait, sucre, huile de palme, farine de blé et lait en poudre. Vérifier la recette du marché et du lot concernés. |
| Miel brut sans ajout, origine documentée | A | Proposé | Tester la différence entre le produit de la ruche et le sucre isolé. |
| Sucre blanc raffiné | D | Proposé | Tester le degré de transformation d’un ingrédient unique. |

**Question ouverte** — Le miel brut mérite-t-il A ou S et quel effet attribuer au chauffage ?

<a id="boissons"></a>

### 13. Boissons

Distinguer l’eau, le jus à ingrédient unique et la boisson reformulée. Une boisson lactée reste d’abord un laitage si le lait définit sa recette.

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Eau nature sans ajout | — | À trancher | Décider si cette catégorie entre dans le périmètre du classement. |
| Jus d’orange pressé, sans ajout | B | Proposé | Mesurer l’écart avec l’orange entière A proposée. |
| Soda sucré aromatisé | F | Proposé | Tester une boisson fortement formulée en regard de la confiserie F. |

**Question ouverte** — Faut-il afficher une note sur l’eau ou réserver le classement aux aliments et boissons composées ?

<a id="procedes"></a>

### 14. Additifs et transformations

**Règle validée pour toutes les familles.** La surgélation sans ajout conserve le rang du produit avant surgélation. Elle ne modifie ni les données manquantes ni la fiabilité des informations.

Axe transversal applicable aux treize familles. Relever la fonction des ingrédients et chaque opération vérifiable. Une même opération ne doit peser qu’une fois, même si plusieurs mentions la décrivent.

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Même côte de bœuf achetée, cuisson domestique différente | Identique | Contrôle | Conserver le rang à l’achat. Traiter les conseils de préparation et de sécurité séparément. |
| Fromage au lait cru remplacé par le même type au lait pasteurisé | A → B | Contrôle | Appliquer la différence une seule fois. La recette seule ne justifie aucune seconde pénalité. |
| Un même additif indiqué par son nom ou par son numéro E | Identique | Contrôle | Normaliser les synonymes pour éviter une différence artificielle de rang. |
| Fiche en ligne et emballage du lot contradictoires sur le traitement du lait | — | Donnée manquante | Vérifier la date, la recette et le lot avant de choisir la source applicable. |

**Question ouverte** — Quels procédés sont neutres, lesquels déclassent, et lesquels limitent le meilleur rang possible ?

<a id="precautions"></a>

## Précautions et sources

**Brut décrit l’état du produit à l’achat.** Un rang élevé ne recommande jamais de le manger cru. Le rang, la fiabilité des données et la sécurité sanitaire occupent trois champs distincts sur la fiche. Une précaution pertinente doit rester visible quel que soit le rang.

- **Fromage au lait cru classé A.** L’[Anses sur les fromages au lait cru](https://www.anses.fr/fr/actualite/fromage-lait-cru-nouvelles-pistes-eviter-intoxications) recommande aux jeunes enfants, aux femmes enceintes, aux personnes immunodéprimées et aux personnes de plus de 65 ans d’éviter ces fromages, à l’exception des fromages à pâte pressée cuite. La [pasteurisation du lait réduit les risques microbiologiques](https://www.cdc.gov/food-safety/foods/raw-milk.html). La préférence donnée au cru relève de la doctrine Ancestraly.
- **Pâtes de blé classées D.** Cette préférence coexiste avec la [recommandation de l’OMS sur les céréales complètes](https://www.who.int/fr/news-room/fact-sheets/detail/healthy-diet). Le rang ne permet aucune conclusion médicale sur le blé ou sur une personne qui en consomme.
- **Bien-être animal.** L’[Anses sur les critères d’évaluation](https://www.anses.fr/fr/actualite/bien-etre-animaux-quels-criteres-scientifiques-construire-etiquetage-produits) insiste sur les observations réalisées sur les animaux. Documenter les conditions de vie et les indicateurs disponibles en plus de la ration.
- **Inspiration éditoriale.** [Dav Natur](https://www.youtube.com/@dav_natur) et [la vidéo discutée](https://www.youtube.com/watch?v=5TEVK9eNkOM) ont alimenté la réflexion du fondateur. Les rangs et arbitrages appartiennent à Ancestraly. Les sources sanitaires ci-dessus étayent les précautions, sans valider le classement.

## Passage de la démo à la V0.7

| Cas du [catalogue fictif de la V0.6](../phone-app/catalogue.js) | Comportement actuel | Cible ou question |
|---|---|---|
| Yaourt nature au lait pasteurisé | B, 7,5/10 | C. Définir les points du futur barème avant de publier une note chiffrée. |
| Yaourt aux fruits | C, 5/10 | D proposé. Vérifier la recommandation entre les deux yaourts après arbitrage. |
| Entrecôte sans mode d’élevage | Rang en attente | Conserver l’attente. Distinguer une information absente d’un élevage de mauvaise qualité documenté. |
| Orange Navel de démonstration | S, 9,5/10 | A proposé pour une orange entière de référence. Préciser ce qui permettrait S. |
| Œuf fermier de démonstration | S, 10/10 | Le registre mentionne le pâturage. Vérifier la diversité de la ration ou la qualité de l’élevage fermier avant de reprendre le S. |
| Saumon frais de démonstration | A, 8/10 | Vérifier les conditions d’élevage avant de retenir A ou B. La fraîcheur seule ne tranche pas. |

La V0.1 est un cahier de référence. Les tests de la démo continuent de décrire la V0.6. Pour la V0.7, rejouer les cas de contrôle à partir de leurs caractéristiques, en masquant le rang attendu. Le calcul doit reproduire les 36 décisions, suspendre les cas incomplets et conserver les résultats lors d’une variation de cuisson domestique ou d’une surgélation sans ajout. Les identifiants des cas, noms de marque et codes-barres ne doivent servir ni de pondération ni de raccourci de notation.

### Historique des arbitrages

**V0.1 · 18 décembre 2026.** Le yaourt nature au lait pasteurisé passe de l’hypothèse B à C. Les fromages au lait cru et au lait pasteurisé ont deux repères distincts, A et B. La ration mixte à qualité d’élevage égale fixe A, un rang sous le bœuf à l’herbe. Les pâtes de blé simples sont D dès la recette semoule et eau. Cette décision remplace la fourchette C ou D envisagée au départ.

**V0.1 · Revue des viandes.** Le fondateur fixe le bœuf intensif et le poulet industriel à B pour les viandes brutes. Ces décisions remplacent les propositions initiales C et D respectivement. Les autres suggestions de cette revue restent à confirmer individuellement.

**V0.1 · Revue des poissons et fruits de mer.** Le fondateur valide les 16 rangs et la neutralité de la surgélation sans ajout. La sardine sauvage nature passe de la proposition A à S, la conserve au naturel vaut B et la conserve à l’huile de tournesol C.

**V0.1 · Revue des œufs.** Le fondateur valide onze rangs. Les œufs de poules élevées en cage passent de la proposition B à C. Les œufs au sol en bâtiment restent B. La mention plein air suffit désormais à attribuer A pour les œufs de poule en coquille.

Pour réviser la méthode, documenter le cas avant et après, les faits qui changent, l’arbitrage du fondateur et les impacts sur le classement et les alternatives. Conserver cette édition comme point de comparaison.
