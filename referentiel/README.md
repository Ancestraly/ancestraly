# Référentiel alimentaire Ancestraly · V0.1

**20 décembre 2026 · Édition de travail utilisée par la V0.13**

Le rang indique à quel point l’aliment vendu correspond aux préférences d’Ancestraly. La question au rayon est simple. Qu’est-ce que j’achète, qu’est-ce qui explique son rang et quelle information pourrait le changer ?

[Manifeste](../MANIFESTE.md) · [Cas de contrôle du moteur](controle-v0.1.json) · [Précautions et sources](#precautions)

## Les 239 décisions de référence

**Échelle de préférence Ancestraly, du rang le plus élevé au plus bas**

S → A → B → C → D → F → Z

Le tableau reprend les neuf premiers repères. Les sections [poissons et fruits de mer](#poissons), [œufs](#oeufs), [produits laitiers](#laitages), [fruits](#fruits), [tubercules](#tubercules), [autres végétaux](#legumes), [légumineuses](#legumineuses), [graines, fruits à coque et pseudo-céréales](#graines), [matières grasses](#matieres-grasses), [sucres, miel et confiseries](#sucres) et [boissons](#boissons) détaillent les arbitrages par famille. Les trois laitages du tableau sont inclus dans les 24 rangs laitiers.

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

Les 13 familles et le thème transversal des procédés rassemblent 290 cas. **Décidé** reprend les arbitrages du fondateur. **Accord de principe** indique une orientation à confirmer par aliment. **Proposé** indique une piste à discuter. Seuls les rangs décidés servent à calibrer le calcul. **Donnée manquante** appelle une preuve sur le produit. **À trancher** demande une décision sur la méthode. Les **contrôles** vérifient l’effet d’un changement isolé.

[1. Viandes et abats](#viandes) · [2. Poissons et fruits de mer](#poissons) · [3. Œufs](#oeufs) · [4. Produits laitiers](#laitages) · [5. Fruits](#fruits) · [6. Tubercules et racines féculentes](#tubercules) · [7. Parties consommées et familles botaniques](#legumes) · [8. Céréales et produits céréaliers](#cereales) · [9. Légumineuses](#legumineuses) · [10. Graines, fruits à coque et pseudo-céréales](#graines) · [11. Matières grasses](#matieres-grasses) · [12. Sucres, miel et confiseries](#sucres) · [13. Boissons](#boissons) · [14. Additifs et transformations](#procedes)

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
| Sardines en conserve à l’huile d’olive | B | **Décidé** | Avec ou sans sel. Vérifier la conserve et écarter les recettes en sauce, marinées ou à plusieurs huiles. |
| Sardines en conserve à la sauce tomate simple | C | **Décidé** | Tomate avec ou sans huile de tournesol. Eau, sel, vinaigre et épices sont inclus dans ce repère. Tout sucre, arôme ou autre ajout change la recette. |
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
| Lait cru entier grass-fed | S | **Décidé** | Le S demande une ration à l’herbe documentée. |
| Lait cru entier classique | A | **Décidé** | Repère du lait cru entier classique. |
| Lait entier pasteurisé | B | **Décidé** | À teneur en matière grasse comparable, ce lait précède le lait UHT. |
| Lait entier UHT | C | **Décidé** | Le traitement UHT fait perdre un rang par rapport au lait entier pasteurisé. |
| Lait écrémé UHT | D | **Décidé** | À traitement UHT identique, l’écrémage fait perdre un rang. |
| Kéfir au lait cru | A | **Décidé** | Vérifier le traitement du lait avant fermentation. |
| Yaourt nature au lait cru entier | A | **Décidé** | Le A exige la conservation de toute la matière grasse du lait. |
| Yaourt nature au lait cru demi-écrémé | B | **Décidé** | La matière grasse a été partiellement retirée. |
| Yaourt nature au lait cru écrémé | C | **Décidé** | Le lait est écrémé. |
| Yaourt nature au lait cru, écrémage inconnu | — | Donnée manquante | Chercher la mention entier, demi-écrémé ou écrémé. Suspendre le rang si la fiche ne permet pas de trancher. |
| Yaourt nature sans sucre ajouté avec lait en poudre ou protéines de lait ajoutées | D | **Décidé** | Distinguer l’ajout explicite de la simple mention des protéines dans le tableau nutritionnel. |
| Yaourt nature au lait pasteurisé, lait et ferments | C | **Décidé** | Ce repère reste distinct du lait entier pasteurisé B. |
| Yaourt industriel aux fruits avec sucre ajouté | D | **Décidé** | Évaluer la recette vendue avec le sucre ajouté. |
| Skyr nature | C | **Décidé** | Repère pour la recette nature. |
| Fromage blanc nature | C | **Décidé** | Le fromage blanc nature possède son propre repère. |
| Fromage nature au lait cru | A | **Décidé** | Conserver les précautions sanitaires sur la fiche. |
| Fromage au lait thermisé | B | **Décidé** | Traitement distinct de la pasteurisation, même rang pour ce cas. |
| Fromage nature comparable au lait pasteurisé | B | **Décidé** | À fromage comparable, le traitement du lait fait perdre un rang par rapport au cru. |
| Fromage nature, traitement du lait absent de la fiche | — | Donnée manquante | Demander une photo de la mention sur le lait. Une mention « pâte cuite » ne tranche pas ce point. |
| Fromage fondu industriel | D | **Décidé** | Distinguer ce produit du fromage fondu à la maison. |
| Beurre cru grass-fed | S | **Décidé** | Vérifier la crème crue et la ration à l’herbe. |
| Beurre cru classique | A | **Décidé** | Repère du beurre de crème crue classique. |
| Beurre de crème pasteurisée | B | **Décidé** | Le traitement concerne la crème avant barattage. |
| Crème fraîche au lait cru | A | **Décidé** | Vérifier la mention de lait cru. |
| Ghee traditionnel | B | **Décidé** | La clarification fait partie de sa fabrication. Son usage en cuisine reste hors du calcul. |
| Dessert lacté ultra-transformé | F | **Décidé** | Vérifier la formulation du dessert avant d’appliquer ce repère. |

**Yaourt au lait cru.** Vérifier séparément le traitement du lait et la conservation de sa matière grasse. La mention « nature » seule ne prouve ni l’un ni l’autre. La gradation A, B, C selon l’écrémage concerne ici uniquement les yaourts nature au lait cru.

**Ghee traditionnel.** Le rang B reste identique à froid et à chaud. La fiche peut indiquer « adapté à la cuisson à feu vif ». Lors de la clarification, l’eau s’évapore et les solides du lait sont retirés. Cela permet de chauffer le ghee davantage que le beurre ordinaire avant qu’il brûle. [Explication culinaire de l’école Escoffier](https://www.escoffier.edu/blog/culinary-arts/cooking-with-ghee/).

<a id="fruits"></a>

### 5. Fruits

Favoriser le fruit entier. Distinguer une découpe, un séchage sans ajout, une extraction de jus et une boisson sucrée. Les pépins naturellement présents ne reclassent pas le fruit dans la famille des graines.

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Mangue | S | **Décidé** | Fruit entier. |
| Papaye | S | **Décidé** | Fruit entier. |
| Banane mûre | S | **Décidé** | Le repère concerne la banane mûre. |
| Orange entière | S | **Décidé** | Le jus pressé suit un autre repère. |
| Mandarine | S | **Décidé** | Fruit entier. |
| Pastèque | S | **Décidé** | Fruit entier. |
| Melon | S | **Décidé** | Fruit entier. |
| Ananas | S | **Décidé** | Distinguer l’ananas au sirop. |
| Noix de coco fraîche | S | **Décidé** | La noix de coco fraîche a son propre repère. |
| Raisin | A | **Décidé** | Distinguer les raisins secs. |
| Pomme | A | **Décidé** | La cuisson domestique ne change pas le rang de la pomme achetée entière. |
| Poire | A | **Décidé** | Fruit entier. |
| Pêche ou nectarine | A | **Décidé** | Même rang pour les deux fruits. |
| Fraise, framboise ou myrtille | A | **Décidé** | Le rang reste A si le fruit est surgelé sans ajout. |
| Kiwi | A | **Décidé** | Les pépins présents naturellement restent dans le fruit. |
| Cerise | A | **Décidé** | Fruit entier. |
| Figue fraîche | A | **Décidé** | Distinguer la figue séchée. |
| Avocat | A | **Décidé** | Le fruit vaut A et [son huile vierge](#matieres-grasses) vaut B. |
| Dattes entières | A | **Décidé** | Un séchage déclaré pose la question du chevauchement avec les fruits séchés. |
| Citron entier | — | À trancher | Rang en discussion. Une préférence gustative ne suffit pas à établir un risque sanitaire. |
| Fruits séchés sans ajout | B | **Décidé** | Séchage sans sucre ni autre ingrédient ajouté. |
| Jus fraîchement pressé | B | **Décidé** | Exemple de référence, une orange pressée sans ajout. |
| Compote sans sucre ajouté | C | **Décidé** | La cuisson et la réduction en purée ont déjà eu lieu à l’achat. |
| Pur jus industriel pasteurisé | C | **Décidé** | Distinguer le jus fraîchement pressé de la version pasteurisée. |
| Pur jus multifruit industriel pasteurisé sans ajout | C | **Décidé** | Confirmer le procédé s’il manque. Les mélanges avec purée ou légumes sont à examiner séparément. |
| Jus simple ou multifruit avec vitamine C comme seul ajout | D | **Décidé** | La vitamine C doit être déclarée dans les ingrédients. Une teneur nutritionnelle ne suffit pas. |
| Jus reconstitué à partir de concentré sans sucre ajouté | F | **Décidé** | Exiger la mention de reconstitution ou de jus à base de concentré. Les autres ajouts et le concentré vendu seul restent à part. |
| Fruits au sirop | D | **Décidé** | Vérifier le liquide de couverture. |
| Nectar industriel sucré | D | **Décidé** | Distinguer le nectar sucré du pur jus. |
| Orange pelée et découpée sans ajout | — | À trancher | Distinguer le retrait de l’écorce de la découpe des quartiers avant la vente. |
| Datte entière vendue séchée sans ajout | — | À trancher | Départager le repère des dattes entières A et celui des fruits séchés B. |

**Citron et acidité.** L’exposition fréquente des dents aux boissons acides, notamment les jus d’agrumes, peut favoriser l’érosion de l’émail. L’usage d’un peu de citron pendant un repas et le fait de siroter du jus toute la journée exposent les dents différemment. Cette précaution concerne la fréquence et la durée du contact. Elle ne justifie pas à elle seule une pénalité sur le fruit entier. [American Dental Association, érosion dentaire](https://www.ada.org/resources/ada-library/oral-health-topics/dental-erosion).

**Maturité.** Le S de la banane est fixé pour le fruit mûr. Les autres degrés de maturité restent à évaluer.

<a id="tubercules"></a>

### 6. Tubercules et racines féculentes

Favoriser les aliments entiers. Ranger ici la patate douce par usage culinaire. Distinguer le produit vendu nature d’une préparation déjà frite ou reformulée.

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Patate douce entière | A | **Décidé** | Même rang de référence que la pomme de terre nature. |
| Igname entière | A | **Décidé** | Le rang porte sur le produit à l’achat. |
| Pomme de terre entière | A | **Décidé** | La préparation à la maison reste hors calcul. |
| Manioc entier | A | **Décidé** | Évaluer séparément les préparations à base de manioc. |
| Taro entier | A | **Décidé** | Repère pour le tubercule vendu nature. |
| Topinambour entier | B | **Décidé** | Un rang sous les cinq références entières classées A. |
| Pommes de terre surgelées nature | A | **Décidé** | À composition identique, la surgélation seule conserve le A. |
| Purée industrielle 100 % pomme de terre | C | **Décidé** | Le produit est vendu en purée, même avec un seul ingrédient. |
| Purée déshydratée en flocons | D | **Décidé** | La déshydratation distingue les flocons de la purée prête à consommer. |
| Frites industrielles préfrites dans une huile de graines | D | **Décidé** | La préfriture et l’huile sont déjà présentes à l’achat. |
| Chips industrielles classiques | D | **Décidé** | Tranches de pomme de terre. |
| Chips reconstituées type Pringles | F | **Décidé** | Vérifier la reconstitution de la base sur la recette, indépendamment de la marque. |

**En V0.1, le meilleur rang de cette famille est A.** Le classement à l’achat ne donne aucune consigne de consommation à cru. La découpe seule reste à étudier.

<a id="legumes"></a>

### 7. Parties consommées et familles botaniques

« Légume » désigne un usage en cuisine. Les [cas de contrôle](controle-v0.1.json) distinguent la famille botanique, la partie consommée et la préparation. Le rang attendu reste séparé de ces caractéristiques.

Une famille ne détermine pas le rang. Chez les Cucurbitacées, le melon et la pastèque sont S, le concombre et la courgette A. Chez les Solanacées, la tomate mûre et la pomme de terre sont A, le poivron et l’aubergine C. La pomme de terre est un tubercule, les trois autres sont des fruits. Voir les [familles botaniques de l’université de Californie](https://ucanr.edu/sites/default/files/2025-03/vegetable_gardening_handbook_for_beginners.pdf#page=16).

Les **Brassicacées**, aussi appelées **crucifères**, comprennent le radis C et les choux D. Le chou blanc et la choucroute nature restent tous deux D. La lactofermentation est enregistrée séparément. Ces rangs expriment les préférences du profil et ne mesurent aucun risque sanitaire.

| Cas | Rang | État | Partie consommée | Famille botanique |
|---|:---:|---|---|---|
| Concombre | A | **Décidé** | Fruit | Cucurbitacées |
| Courgette | A | **Décidé** | Fruit | Cucurbitacées |
| Courges, dont potiron et butternut | A | **Décidé** | Fruit | Cucurbitacées |
| Tomate mûre | A | **Décidé** | Fruit | Solanacées |
| Poivron | C | **Décidé** | Fruit | Solanacées |
| Aubergine | C | **Décidé** | Fruit | Solanacées |
| Carotte | A | **Décidé** | Racine de réserve | Apiacées |
| Betterave rouge | B | **Décidé** | Racine et base de la tige épaissies | Amaranthacées |
| Radis | C | **Décidé** | Racine et base de la tige épaissies | Brassicacées |
| Oignon | D | **Décidé** | Bulbe | Amaryllidacées |
| Ail | D | **Décidé** | Bulbe composé de gousses | Amaryllidacées |
| Asperge | D | **Décidé** | Jeune pousse, appelée turion | Asparagacées |
| Poireau | D | **Décidé** | Gaines des feuilles emboîtées et feuilles vertes | Amaryllidacées |
| Laitue | D | **Décidé** | Feuilles | Astéracées |
| Épinards | D | **Décidé** | Feuilles | Amaranthacées |
| Blettes | D | **Décidé** | Feuilles et pétioles, les côtes | Amaranthacées |
| Chou kale | D | **Décidé** | Feuilles | Brassicacées |
| Chou blanc ou rouge | D | **Décidé** | Feuilles serrées en pomme | Brassicacées |
| Choux de Bruxelles | D | **Décidé** | Bourgeons latéraux feuillés | Brassicacées |
| Brocoli | D | **Décidé** | Boutons floraux et tiges | Brassicacées |
| Chou-fleur | D | **Décidé** | Inflorescence immature compacte | Brassicacées |
| Choucroute nature | D | **Décidé** | Feuilles de chou | Brassicacées |

Les descriptions botaniques s’appuient sur les ressources suivantes — [fruits en botanique, université de Géorgie](https://fieldreport.caes.uga.edu/news/when-is-a-vegetable-really-a-fruit/), [familles, université de Californie](https://ucanr.edu/sites/CEStanislausCo/files/319672.pdf#page=11), [organes végétatifs, Oregon State University](https://extension.oregonstate.edu/catalog/em-9904-vegetative-plant-parts) et [parties comestibles, université du Minnesota](https://open.lib.umn.edu/horticulture/open/download?type=print_pdf#page=53).

<a id="cereales"></a>

### 8. Céréales et produits céréaliers

Le profil distingue la céréale, la forme vendue et le procédé. Le riz blanc et le pain traditionnel au levain se situent en C dans cette grille de travail. Cette préférence ne s’étend pas automatiquement aux pâtes de riz ni à tous les produits fermentés. Les pâtes simples de blé dur, classiques, complètes ou aux œufs, partagent le rang D. Les sauces, les farces et les mélanges de céréales nécessitent un examen séparé. Pour les pâtes farcies, présenter les proportions déclarées de pâte et de farce sans calculer un rang à partir des composants.

| Cas | Rang | État | Forme ou critère à vérifier |
|---|:---:|---|---|
| Riz blanc | C | Accord de principe | Grain raffiné. |
| Riz basmati blanc | C | Accord de principe | Même traitement que pour les autres riz blancs. |
| Riz complet | D | Accord de principe | Grain complet. |
| Riz sauvage | D | Accord de principe | Grain entier. |
| Blé | D | Accord de principe | Grain entier. |
| Avoine | D | Accord de principe | Grain entier. |
| Orge | D | Accord de principe | Grain entier. |
| Seigle | D | Accord de principe | Grain entier. |
| Épeautre | D | Accord de principe | Grain entier. |
| Millet | D | Accord de principe | Grain entier. |
| Maïs | D | Accord de principe | Grain. |
| Flocons d’avoine nature | D | **Décidé** | Avoine seule, sans sucre, miel ni autre ingrédient ajouté. |
| Pain traditionnel au levain | C | Accord de principe | Vérifier le mode de fermentation et la recette. |
| Baguette traditionnelle à la levure | D | Accord de principe | Distinguer le procédé de celui du pain au levain. |
| Pain complet | D | Accord de principe | La combinaison farine complète et levain reste à examiner. |
| Pain de mie industriel multicéréales ou aux graines à base de blé | F | **Décidé** | Exiger sucre et huile de graines. Confirmer la fabrication industrielle si elle manque. La mention de traces ne suffit pas pour compter des graines. |
| Pain de mie industriel au blé complet avec sucre et huile de graines | F | **Décidé** | La farine complète de blé peut être associée à de la farine de blé ordinaire. Confirmer la fabrication industrielle en cas de doute. |
| Pain de mie industriel au blé avec sucre et huile de graines | F | **Décidé** | [Recette témoin](https://world.openfoodfacts.org/product/3228857000852) avec farine de blé, sucre et huile de colza. Les autres pains restent à examiner séparément. |
| Pâtes de blé simples, semoule de blé dur et eau | D | **Décidé** | Le blé comme base suffit pour ce cas, même sans autre ingrédient. |
| Pâtes complètes | D | **Décidé** | Semoule complète de blé dur, avec ou sans eau. |
| Pâtes simples aux œufs | D | **Décidé** | Semoule de blé dur et œufs incorporés. Les traces éventuelles ne comptent pas comme ingrédient. |
| Pâtes de riz, riz et eau | D | Accord de principe | Farine de riz et eau. |
| Semoule et couscous de blé | D | Accord de principe | Produit nature vendu sans accompagnement. |
| Galettes de riz soufflé | D | Accord de principe | Grain soufflé. |
| Corn flakes sucrés | F | **Décidé** | Le sucre ajouté doit figurer dans la liste des ingrédients. |
| Céréales chocolatées industrielles sucrées | F | **Décidé** | Base céréalière, chocolat ou cacao et sucre. La variante avec lécithines (E322) comme seul émulsifiant est aussi F. Cet arbitrage se limite à cette recette. |
| Pâtes de blé en plat préparé avec sauce | — | À trancher | Évaluer la recette complète avant de fixer un déclassement supplémentaire. |

Le quinoa, le sarrasin et l’amarante figurent dans la [grille des pseudo-céréales](#graines).

<a id="legumineuses"></a>

### 9. Légumineuses

Les [Fabacées](https://nutritionsource.hsph.harvard.edu/legumes-pulses/) comprennent notamment les pois, les haricots, le soja et l’arachide. Distinguer la partie consommée et sa préparation. Le rang des steaks végétaux porte sur la formulation ultra-transformée, quelle que soit la famille botanique des ingrédients.

| Cas | Rang | État | Partie consommée et préparation |
|---|:---:|---|---|
| Haricots verts | C | **Décidé** | Gousse immature. |
| Pois mange-tout | C | **Décidé** | Gousse immature. |
| Petits pois | C | **Décidé** | Graines immatures. |
| Lentilles vertes | D | **Décidé** | Graines. |
| Lentilles corail | D | **Décidé** | Graines, décorticage. |
| Pois chiches | D | **Décidé** | Graines. |
| Haricots rouges | D | **Décidé** | Graines. |
| Haricots blancs | D | **Décidé** | Graines. |
| Haricots noirs | D | **Décidé** | Graines. |
| Fèves | D | **Décidé** | Graines. |
| Cacahuètes | D | **Décidé** | Graines. |
| Soja | D | **Décidé** | Graines. |
| Edamame | D | **Décidé** | Graines immatures. |
| Tofu | D | **Décidé** | Graines, coagulation du lait de soja. |
| Tempeh | C | **Décidé** | Graines, fermentation en grains. |
| Miso traditionnel | C | **Décidé** | Graines, fermentation en pâte. |
| Houmous traditionnel | D | **Décidé** | Graines, purée avec sésame. |
| Beurre de cacahuète 100 % | D | **Décidé** | Graines, broyage sans ajout. |
| Pâtes de lentilles, 100 % farine de lentilles | D | **Décidé** | Graines, farine façonnée en pâtes. |
| Protéines de soja texturées | F | **Décidé** | Graines, texturation des protéines. |
| Steaks végétaux ultra-transformés | F | **Décidé** | Recette ultra-transformée à vérifier sur la fiche du produit. |

**Cas à distinguer.** Les petits pois sont C et l’edamame D, bien que les deux soient des graines immatures. Le tempeh et le miso traditionnel sont C. Le tofu reste D. Ces rangs spécifiques ne créent aucun bonus automatique pour toute graine immature ou toute fermentation.

<a id="graines"></a>

### 10. Graines, fruits à coque et pseudo-céréales

Ces groupes sont culinaires. Le rang s’applique au produit désigné. Une graine consommée seule, l’huile qu’on en extrait et une recette contenant quelques graines sont trois cas distincts. La chair de courge reste A et ses graines sont D. La noix de coco fraîche reste classée avec les fruits et la cacahuète avec les légumineuses.

| Cas | Rang | État | Groupe et préparation |
|---|:---:|---|---|
| Graines de tournesol nature | D | **Décidé** | Graines · nature |
| Graines de courge | D | **Décidé** | Graines · nature |
| Graines de chia | D | **Décidé** | Graines · nature |
| Graines de lin | D | **Décidé** | Graines · nature |
| Graines de sésame | D | **Décidé** | Graines · nature |
| Graines de chanvre | D | **Décidé** | Graines · nature |
| Tahini, purée de sésame | D | **Décidé** | Graines · purée |
| Noix de macadamia | B | **Décidé** | Fruits à coque · nature |
| Châtaignes | B | **Décidé** | Fruits à coque · nature |
| Noisettes | C | **Décidé** | Fruits à coque · nature |
| Noix de Grenoble | C | **Décidé** | Fruits à coque · nature |
| Noix de pécan | C | **Décidé** | Fruits à coque · nature |
| Noix du Brésil | C | **Décidé** | Fruits à coque · nature |
| Pistaches | C | **Décidé** | Fruits à coque · nature |
| Amandes entières sans ajout | D | **Décidé** | Fruits à coque · nature |
| Noix de cajou | D | **Décidé** | Fruits à coque · nature |
| Pignons de pin | D | **Décidé** | Fruits à coque · nature |
| Purée d’amandes | D | **Décidé** | Fruits à coque · purée |
| Quinoa | D | **Décidé** | Pseudo-céréales · nature |
| Sarrasin | D | **Décidé** | Pseudo-céréales · nature |
| Amarante | D | **Décidé** | Pseudo-céréales · nature |

Dans cette édition, la macadamia et la châtaigne ont le meilleur rang du groupe, B. Le sésame et l’amande gardent chacun leur D lorsqu’ils sont réduits en purée sans ajout. Examiner toute recette enrichie séparément.

<a id="matieres-grasses"></a>

### 11. Matières grasses

**Une huile de graines raffinée industriellement est classée directement F.** Vérifier le procédé sur l’étiquette ou la fiche du fabricant. Si seul le nom de la graine est connu, suspendre le classement. La présence d’une huile dans une recette ne transfère pas automatiquement son rang au produit fini. Les sardines à l’huile de tournesol restent C et les frites industrielles préfrites dans une huile de graines restent D.

#### Graisses animales

Les [produits laitiers](#laitages) couvrent déjà le beurre cru grass-fed (S), le beurre cru classique (A), le beurre pasteurisé (B) et le ghee traditionnel (B).

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Graisse de bœuf grass-fed (suif) | S | **Décidé** | Alimentation à l’herbe documentée. |
| Moelle osseuse de bœuf grass-fed | S | **Décidé** | Même condition sur l’alimentation que pour le suif S. |
| Graisse de bœuf classique (suif) | A | **Décidé** | Repère classique, sans revendication grass-fed. |
| Graisse d’agneau | A | **Décidé** | Graisse seule, sans mélange. |
| Graisse de canard | B | **Décidé** | Graisse seule, sans mélange. |
| Graisse d’oie | B | **Décidé** | Graisse seule, sans mélange. |
| Graisse de poulet | C | **Décidé** | Graisse seule, sans mélange. |
| Saindoux de porc élevé en plein air | B | **Décidé** | Élevage en plein air documenté. |
| Saindoux industriel raffiné | C | **Décidé** | Repère spécifique au saindoux. |

#### Huiles issues de la pulpe des fruits

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Huile d’olive vierge extra | B | **Décidé** | Qualité indiquée sur la fiche du produit. |
| Huile de coco vierge | B | **Décidé** | Qualité indiquée sur la fiche du produit. |
| Huile d’avocat vierge | B | **Décidé** | Qualité indiquée sur la fiche du produit. |
| Huile de palme rouge non raffinée | C | **Décidé** | Qualité indiquée sur la fiche du produit. |
| Huile d’olive raffinée | C | **Décidé** | Huile issue de la pulpe du fruit. |
| Huile de coco raffinée | C | **Décidé** | Huile issue de la pulpe du fruit. |
| Huile de palme raffinée | D | **Décidé** | Huile issue de la pulpe du fruit. |

#### Mélanges d’huiles en bouteille

La décision concerne les mélanges vendus seuls. Les vitamines ajoutées seules laissent le rang inchangé. Les huiles aromatisées, les autres ajouts et les listes incomplètes demandent un examen distinct. Le procédé doit concerner une huile de graines. La mention « désodorisée » ou « raffinée » seule ne prouve pas le raffinage industriel.

| Cas | Rang | État | Critère à vérifier |
|---|:---:|---|---|
| Plus de 50 % d’huiles de graines dont au moins une raffinée industriellement | F | **Décidé** | Additionner les parts des huiles de graines déclarées, même si aucune ne dépasse 50 % seule. Exactement 50 % ne suffit pas. |
| Mélange exclusif d’huiles de graines non raffinées | D | **Décidé** | Vérifier le procédé de toutes les huiles. La présence d’une huile de fruit exclut ce repère. |

#### Huiles de graines et autres oléagineux

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Huile de macadamia vierge | C | **Décidé** | L’huile vierge se distingue de la noix entière, classée B. |
| Huile de noix non raffinée | D | **Décidé** | Huile seule, sans raffinage. |
| Huile de lin non raffinée | D | **Décidé** | Huile seule, sans raffinage. |
| Huile de sésame non raffinée | D | **Décidé** | Huile seule, sans raffinage. |
| Huile de colza non raffinée | D | **Décidé** | Huile seule, sans raffinage. |
| Huile de tournesol non raffinée | D | **Décidé** | Huile seule, sans raffinage. |
| Huile d’arachide non raffinée | D | **Décidé** | Huile seule, sans raffinage. |
| Huile de soja non raffinée | D | **Décidé** | Huile seule, sans raffinage. |
| Huile de maïs non raffinée | D | **Décidé** | Huile seule, sans raffinage. |
| Huile de pépins de raisin non raffinée | D | **Décidé** | Huile seule, sans raffinage. |
| Huile de coton non raffinée | D | **Décidé** | Huile seule, sans raffinage. |
| Huiles de graines raffinées industriellement | F | **Décidé** | Raffinage industriel établi pour l’huile vendue seule. |
| Huile de tournesol, raffinage inconnu | — | Donnée manquante | Demander la fiche du fabricant ou une mention précise du procédé. |

#### Autres matières grasses industrielles

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Margarine industrielle | F | **Décidé** | Margarine vendue comme telle. |
| Mélange industriel de matières grasses à tartiner | F | **Décidé** | Le rang porte sur le mélange fini. |
| Graisse partiellement hydrogénée | Z | **Décidé** | Hydrogénation partielle explicitement indiquée. |
| Graisse hydrogénée, degré inconnu | — | Donnée manquante | Vérifier si l’hydrogénation est partielle ou totale. |
| Graisse totalement hydrogénée | — | À trancher | Le Z validé concerne uniquement l’hydrogénation partielle. |

**Repère nutritionnel distinct.** Les rangs expriment les préférences d’Ancestraly. [Santé publique France recommande de privilégier les huiles de colza, de noix et d’olive](https://www.mangerbouger.fr/l-essentiel/les-recommandations-sur-l-alimentation-l-activite-physique-et-la-sedentarite/aller-vers/aller-vers-l-huile-de-colza-de-noix-et-d-olive). Cette recommandation générale ne distingue pas ici les procédés de raffinage.

<a id="sucres"></a>

### 12. Sucres, miel et confiseries

#### Miels

Le traitement thermique considéré est celui effectué avant la vente. La mention « artisanal » seule ne permet pas de déduire que le miel est cru. Conserver la [précaution concernant les nourrissons](#precautions) pour tous les miels.

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Miel brut en rayon | S | **Décidé** | Miel présenté dans ses alvéoles. |
| Miel brut artisanal non chauffé | S | **Décidé** | Absence de chauffage documentée. |
| Miel artisanal chauffé | B | **Décidé** | Chauffage déjà réalisé avant la vente. |
| Miel artisanal, chauffage inconnu | — | Donnée manquante | Vérifier le procédé auprès du producteur avant de choisir entre S et B. |
| Miel industriel pasteurisé | C | **Décidé** | Production industrielle et pasteurisation documentées. |

#### Sucres et sirops

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Sirop d’érable pur | B | **Décidé** | Sirop pur, sans autre sucre ajouté. |
| Sucre de canne complet | C | **Décidé** | La mention « complet » distingue ce cas du sucre roux. |
| Sucre de coco | C | **Décidé** | Rang propre au sucre extrait. |
| Sirop d’agave | D | **Décidé** | Sirop vendu seul. |
| Sucre roux | D | **Décidé** | La couleur seule ne suffit pas à identifier un sucre complet. |
| Sucre blanc raffiné | D | **Décidé** | Sucre isolé et raffiné. |
| Sirop de glucose-fructose | F | **Décidé** | Rang du sirop seul. |

#### Chocolats et confiseries

**Les trois tablettes de chocolat noir restent en D**, quelle que soit la teneur en cacao testée. Les recettes de marque servent de points de comparaison. Vérifier la composition du lot et du marché concernés avant de reprendre un rang.

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Chocolat noir 100 % | D | **Décidé** | Même à 100 % de cacao, le chocolat reste D. |
| Chocolat noir 85 % | D | **Décidé** | Même rang que la tablette à 100 %. |
| Chocolat noir 70 % | D | **Décidé** | Même rang que la tablette à 100 %. |
| Chocolat au lait classique | D | **Décidé** | Tablette simple, sans fourrage. |
| Chocolat blanc industriel | F | **Décidé** | Repère spécifique au blanc industriel. |
| Nutella classique, cas de référence | F | **Décidé** | La [recette française du fabricant](https://www.nutella.com/fr/fr/produits/nutella) associe notamment sucre, huile de palme, noisettes, lait en poudre et cacao. |
| Pâte à tartiner avec lait en poudre à 6,6 % et lactosérum | F | **Décidé** | [Variante observée](https://world.openfoodfacts.org/product/3017620422003) avec sucre, huile de palme, noisettes à 13 %, cacao maigre à 7,4 %, lécithines et vanilline. |
| Kinder Bueno classique, cas de référence | F | **Décidé** | La [recette française du fabricant](https://www.kinder.com/fr/fr/kinder-bueno) associe notamment chocolat au lait, sucre, huile de palme, farine de blé et lait en poudre. Vérifier la recette du marché et du lot concernés. |
| Bonbons industriels | F | **Décidé** | Le passage en Z est une piste à réexaminer. Le rang validé reste F. |
| Barres chocolatées industrielles | F | **Décidé** | Barres de confiserie, à distinguer des tablettes simples. |

<a id="boissons"></a>

### 13. Boissons

Distinguer l’eau, le jus à ingrédient unique et la boisson reformulée. Une boisson lactée reste d’abord un laitage si le lait définit sa recette. Les rangs des jus simples, multifruits, reconstitués ou enrichis de vitamine C et du nectar industriel sucré figurent dans la [grille des fruits](#fruits).

#### Eaux

Pour une eau potable nature, vérifier d’abord le conditionnement initial. En bouteille, le matériau détermine le rang, même pour une eau de source. Hors bouteille, distinguer les eaux naturellement gazeuses des eaux plates. Pour l’eau du réseau, vérifier la filtration domestique. Un rang ne permet jamais de conclure qu’une eau est potable.

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Eau potable du robinet sans filtration domestique | C | **Décidé** | Le C concerne l’eau telle qu’elle sort du réseau, sans filtre ajouté par le consommateur. |
| Eau potable du robinet filtrée à domicile | B | **Décidé** | Filtration domestique confirmée. |
| Eau potable du robinet, filtration domestique inconnue | — | Donnée manquante | Demander si un filtre a été utilisé à domicile. |
| Eau de source potable hors bouteille | S | **Décidé** | Eau plate, conditionnement vérifié. |
| Eau minérale naturelle potable hors bouteille | S | **Décidé** | Eau plate, conditionnement vérifié. |
| Eau naturellement gazeuse potable hors bouteille | A | **Décidé** | Repère spécifique à l’effervescence naturelle. |
| Eau en bouteille de verre | A | **Décidé** | Bouteille d’origine en verre. |
| Eau en bouteille de plastique | B | **Décidé** | Bouteille d’origine en plastique. |
| Eau en bouteille, matériau inconnu | — | Donnée manquante | Vérifier le matériau de la bouteille avant de choisir le rang. |
| Eau de source, conditionnement inconnu | — | Donnée manquante | Vérifier si l’eau a été embouteillée. |

#### Thés et autres boissons

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Thé vert nature | D | **Décidé** | Thé seul, sans sucre ni lait. |
| Thé noir nature | D | **Décidé** | Thé seul, sans sucre ni lait. |
| Matcha nature | D | **Décidé** | Thé seul, sans sucre ni lait. |
| Soda sucré aromatisé | F | Proposé | Tester une boisson fortement formulée en regard de la confiserie F. |

#### Boissons alcoolisées

**Les boissons alcoolisées sont classées Z**, un rang sous F. Le classement vaut pour la boisson finie. Une version sans alcool doit être évaluée selon sa propre recette.

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Bière avec alcool | Z | **Décidé** | Bière alcoolisée. |
| Vin avec alcool | Z | **Décidé** | La couleur du vin ne modifie pas ce rang. |
| Champagne avec alcool | Z | **Décidé** | Le même rang s’applique aux vins effervescents alcoolisés. |
| Spiritueux avec alcool | Z | **Décidé** | Spiritueux vendus comme boissons. |
| Cocktail alcoolisé industriel | Z | **Décidé** | Le rang Z s’applique même si la recette comporte déjà un ingrédient F. |
| Bière sans alcool | — | À trancher | Évaluer la recette séparément. |

<a id="procedes"></a>

### 14. Additifs et transformations

Ces règles s’appliquent aux treize familles. Elles décrivent le produit à l’achat. Conserver les rangs déjà arbitrés pour une recette précise. Compter chaque opération une seule fois, même si plusieurs mentions la décrivent. Les [cas de contrôle](controle-v0.1.json) distinguent les règles transversales des rangs individuels.

#### Partie consommée et préparation

Distinguer **découpe** et **épluchage**. Relever l’aliment, la partie retirée, ce qui reste et le moment de l’opération. Couper un tubercule en morceaux avec sa peau et le peler entier produisent deux cas différents. Aucun effet universel sur le rang n’est validé. Un geste à la maison relève des conseils de préparation et laisse le rang à l’achat inchangé.

#### Effets validés

- La **surgélation sans ajout** et le **sel ajouté** conservent le rang à caractéristiques égales. La surgélation ne complète aucune donnée manquante. Isoler les autres opérations éventuelles, par exemple la préfriture ou la salaison.
- Les **épices naturelles** entraînent une pénalité légère. La **pasteurisation** pèse fortement et le **traitement UHT** très fortement dans la préférence Ancestraly. Leur poids exact reste à calibrer. Pour le lait entier classique, les repères restent A cru, B pasteurisé et C UHT. Appliquer un seul traitement thermique pour ce comparatif. Voir les [précautions sanitaires](#precautions).
- La **mise en conserve** fait perdre un à deux rangs. Les sardines au naturel et le thon au naturel restent B. Si aucun cas comparable ne départage les deux valeurs, garder la fourchette ouverte.
- Le **sucre ajouté** fait perdre un rang à recette de base comparable. Ne pas le déduire de la seule teneur totale en sucres. Le nectar industriel sucré reste D, sucre déjà pris en compte.
- **Plafond D** pour la friture industrielle ou un arôme artificiel. **Plafond F** pour la reconstitution industrielle, un colorant artificiel, un édulcorant artificiel ou le sirop de glucose-fructose. Un plafond fixe le meilleur rang possible. Si plusieurs plafonds s’appliquent, retenir le plus strict. Un produit déjà classé plus bas conserve son rang. Les chips classiques restent D, les reconstituées F et un cocktail alcoolisé reste Z.
- Les **conservateurs et émulsifiants** se jugent substance par substance. Rapprocher nom et numéro E. Si la substance est inconnue, demander sa désignation. Si elle est identifiée mais sans règle applicable, signaler le besoin d’un arbitrage.

Un plafond seul ne suffit pas à attribuer un rang. Aucun cumul automatique vers Z n’est validé pour un produit F avec sucre ajouté. Une règle incertaine qui pourrait changer le résultat suspend le calcul.

#### Conditionnement, séchage et traitement des matières grasses

- **Mise sous vide seule** — rang inchangé. Le retrait de l’air avant fermeture de l’emballage ne renseigne ni sur la cuisson ni sur la qualité de l’élevage. Évaluer séparément toute autre transformation. [Définition de l’USDA](https://ask.fsis.usda.gov/article/What-is-vacuum-packaging).
- **Séchage naturel à l’air ou au soleil** — rang inchangé ou perte d’un rang selon l’aliment. Les fruits séchés sans ajout restent B, sans seconde pénalité. Pour la datte entière séchée, le choix entre A et B reste ouvert. [Séchage solaire selon la FAO](https://www.fao.org/4/x5403e/x5403e0c.htm).
- **Raffinage** — effet fortement négatif. Appliquer les [rangs spécifiques](#matieres-grasses) une seule fois. L’huile d’olive raffinée reste C, celle de palme raffinée D et les huiles de graines raffinées industriellement F. [Procédés décrits par la FAO](https://www.fao.org/4/x5043e/x5043E03.htm).
- **Hydrogénation partielle** — rang Z pour la matière grasse quand le caractère partiel est attesté. La seule mention « hydrogénée » demande une vérification. Le raffinage seul ne déclenche jamais cette règle. [Fiche de l’OMS sur les acides gras trans](https://www.who.int/fr/news-room/fact-sheets/detail/trans-fat).

#### Points encore ouverts

- **Recettes composées** — l’effet d’une matière grasse partiellement hydrogénée sur le rang de la recette entière reste à préciser. Ne pas déduire sa présence du nom du produit.
- **Fermentation traditionnelle** — conserver les repères déjà décidés par aliment. L’effet général reste ouvert.

#### Cas à vérifier

| Cas | Rang | État | Justification ou information à obtenir |
|---|:---:|---|---|
| Pomme de terre vendue découpée avec peau, sans ajout | — | À trancher | Isoler la découpe seule. La peau est conservée. |
| Pomme de terre vendue entière et pelée, sans ajout | — | À trancher | Distinguer la réduction des glycoalcaloïdes et le choix du rang. |
| Tomate mûre vendue fraîche, entière et pelée, sans ajout | — | À trancher | Comparer avec le fruit mûr entier. Aucune mise en conserve. |
| Même côte de bœuf achetée, cuisson domestique différente | Identique | Contrôle | Conserver le rang à l’achat. Traiter les conseils de préparation et de sécurité séparément. |
| Fromage au lait cru remplacé par le même type au lait pasteurisé | A → B | Contrôle | Appliquer la différence une seule fois. La recette seule ne justifie aucune seconde pénalité. |
| Un même additif indiqué par son nom ou par son numéro E | Identique | Contrôle | Normaliser les synonymes pour éviter une différence artificielle de rang. |
| Fiche en ligne et emballage du lot contradictoires sur le traitement du lait | — | Donnée manquante | Vérifier la date, la recette et le lot avant de choisir la source applicable. |

**À calibrer** — Selon l’aliment, quel effet retenir dans les fourchettes de la conserve et du séchage naturel ? Comment traduire les pénalités qualitatives en rangs sur des produits sans repère ?

<a id="precautions"></a>

## Précautions et sources

**Brut décrit l’état du produit à l’achat.** Un rang élevé ne recommande jamais de le manger cru. Le rang, la fiabilité des données et la sécurité sanitaire occupent trois champs distincts sur la fiche. Une précaution pertinente doit rester visible quel que soit le rang.

- **Pommes de terre.** L’[EFSA, 2020](https://www.efsa.europa.eu/fr/news/glycoalkaloids-potatoes-public-health-risks-assessed) rapporte une réduction de 25 à 75 % des glycoalcaloïdes par épluchage. Cela inclut notamment l’α-solanine et l’α-chaconine. La réduction varie et ne garantit pas la sécurité du tubercule. Le [BfR](https://www.bfr.bund.de/en/service/frequently-asked-questions/topic/frequently-asked-questions-about-solanine-glycoalkaloids-in-potatoes/) déconseille de consommer les pommes de terre vertes ou fortement germées.
- **Tomate et oxalates.** La [revue de 2023 sur les oxalates alimentaires](https://www.mdpi.com/2304-8158/12/17/3201) donne des teneurs pour la tomate crue. Ces données ne permettent pas d’isoler l’effet de l’épluchage. Ne pas appliquer aux oxalates le pourcentage mesuré sur les glycoalcaloïdes de la pomme de terre.
- **Miel.** L’[Anses déconseille de donner du miel avant un an](https://www.anses.fr/fr/article/pas-de-miel-les-enfants-de-moins-dun-an) en raison du risque de botulisme infantile. Afficher cette précaution quel que soit le rang du miel.
- **Lait cru et produits laitiers.** Les rangs élevés de cette grille traduisent une préférence. Le lait cru peut contenir des agents pathogènes, même dans un élevage de qualité. Les [CDC recommandent le lait et les produits laitiers pasteurisés](https://www.cdc.gov/food-safety/foods/raw-milk.html). Maintenir cet avertissement sur les fiches concernées.
- **Fromage au lait cru classé A.** L’[Anses sur les fromages au lait cru](https://www.anses.fr/fr/actualite/fromage-lait-cru-nouvelles-pistes-eviter-intoxications) recommande aux jeunes enfants, aux femmes enceintes, aux personnes immunodéprimées et aux personnes de plus de 65 ans d’éviter ces fromages, à l’exception des fromages à pâte pressée cuite.
- **Pâtes de blé classées D.** Cette préférence coexiste avec la [recommandation de l’OMS sur les céréales complètes](https://www.who.int/fr/news-room/fact-sheets/detail/healthy-diet). Le rang ne permet aucune conclusion médicale sur le blé ou sur une personne qui en consomme.
- **Bien-être animal.** L’[Anses sur les critères d’évaluation](https://www.anses.fr/fr/actualite/bien-etre-animaux-quels-criteres-scientifiques-construire-etiquetage-produits) insiste sur les observations réalisées sur les animaux. Documenter les conditions de vie et les indicateurs disponibles en plus de la ration.
- **Inspiration éditoriale.** [Dav Natur](https://www.youtube.com/@dav_natur) et [la vidéo discutée](https://www.youtube.com/watch?v=5TEVK9eNkOM) ont alimenté la réflexion du fondateur. Les rangs et arbitrages appartiennent à Ancestraly. Les sources sanitaires ci-dessus étayent les précautions, sans valider le classement.

## Passage des anciennes notes aux rangs de la V0.01

L’[application mobile](../phone-app/README.md) calcule les rangs sans note sur 10. Les [tests du moteur](../phone-app/grading.test.js) lui transmettent uniquement les caractéristiques de chaque produit, puis comparent séparément rangs, états et données manquantes aux 276 cas du référentiel. Les 239 décisions comprennent des repères communs à plusieurs cas. Les identifiants, marques et codes-barres restent hors du calcul.

| Exemples fictifs | Ancienne démo | V0.01 |
|---|---|---|
| Yaourt nature au lait pasteurisé | B | C |
| Yaourt aux fruits industriel sucré | C | D |
| Entrecôte sans mode d’élevage | En attente | En attente |
| Orange Navel entière | S | S |
| Avocat Hass entier | B | A |
| Carotte nature | S | A |
| Amandes nature | B | D |
| Œuf fermier au pâturage | S | S avec ration diversifiée explicitée dans le lot fictif |
| Saumon frais d’élevage | A | En attente des conditions d’élevage |

L’[extraction](../phone-app/food-facts.js) reconnaît une partie des formulations des fiches externes. La validation sur les cas structurés laisse à vérifier la capacité à reconnaître chaque recette sur les emballages réels.

### Historique des arbitrages

**V0.1 · 18 décembre 2026.** Le yaourt nature au lait pasteurisé passe de l’hypothèse B à C. Les fromages au lait cru et au lait pasteurisé ont deux repères distincts, A et B. La ration mixte à qualité d’élevage égale fixe A, un rang sous le bœuf à l’herbe. Les pâtes de blé simples sont D dès la recette semoule et eau. Cette décision remplace la fourchette C ou D envisagée au départ.

**V0.1 · Revue des viandes.** Le fondateur fixe le bœuf intensif et le poulet industriel à B pour les viandes brutes. Ces décisions remplacent les propositions initiales C et D respectivement. Les autres suggestions de cette revue restent à confirmer individuellement.

**V0.1 · Revue des poissons et fruits de mer.** Le fondateur valide les 16 rangs et la neutralité de la surgélation sans ajout. La sardine sauvage nature passe de la proposition A à S, la conserve au naturel vaut B et la conserve à l’huile de tournesol C.

**V0.1 · Revue des œufs.** Le fondateur valide onze rangs. Les œufs de poules élevées en cage passent de la proposition B à C. Les œufs au sol en bâtiment restent B. La mention plein air suffit désormais à attribuer A pour les œufs de poule en coquille.

**V0.1 · Revue des produits laitiers.** Le lait entier pasteurisé passe de C proposé à B et le lait entier UHT de D proposé à C. Le yaourt nature au lait cru conserve A uniquement en version entière. Les versions demi-écrémée et écrémée valent B et C. Le ghee traditionnel reste B quel que soit son usage. Les 23 rangs laitiers comprennent les trois repères initiaux.

**V0.1 · Revue des fruits.** Les 25 repères validés comprennent l’orange entière et la banane mûre en S, ainsi que la compote sans sucre ajouté en C. Le citron entier reste à trancher. Les rangs partagés entre plusieurs fruits comptent chacun pour une décision.

**V0.1 · Revue des tubercules.** Le fondateur retient A pour la patate douce et l’igname au lieu du S proposé. Les dix autres rangs sont confirmés. Aucun tubercule de cette édition ne reçoit S.

**V0.1 · Revue des autres végétaux.** Le fondateur valide 22 repères. Le poivron et l’aubergine passent de B à C. L’oignon, l’ail et l’asperge passent de B à D. Le poireau, la laitue et la choucroute nature passent de C à D. Les autres rangs proposés sont confirmés.

**V0.1 · Revue des céréales.** Accord de principe sur les 22 nouveaux repères. Les pâtes de blé simples conservent le D déjà décidé. Pour les pâtes de riz, le D indicatif reste hors du calcul tant que la règle reste provisoire.

**V0.1 · Revue des légumineuses.** Les 21 rangs sont retenus, dont cinq C, quatorze D et deux F. Les pâtes de lentilles rejoignent les lentilles vertes et corail en D. Les pâtes de riz restent en discussion dans la section céréales.

**V0.1 · Graines, fruits à coque et pseudo-céréales.** Les 21 repères sont retenus, dont deux B, cinq C et quatorze D. Les rangs expriment une préférence de classement et ne constituent pas une conclusion clinique.

**V0.1 · Revue des matières grasses.** Les 31 nouveaux repères complètent les quatre rangs déjà validés pour les beurres et le ghee. L’huile d’olive vierge extra vaut B. Le raffinage industriel attesté suffit à classer une huile de graines en F. Dix comparaisons isolent le raffinage et un cas sans indication de procédé reste en attente.

**V0.1 · Sucres, miel et confiseries.** Les 19 nouveaux rangs complètent le cas du Kinder Bueno, déjà classé F. Le fondateur retient D pour les chocolats noirs à 100 %, 85 % et 70 % et pour le chocolat au lait classique. Le chocolat blanc industriel reste F. Le miel brut en rayon et le miel artisanal non chauffé sont classés S.

**V0.1 · Première revue des boissons.** L’eau potable du robinet sans filtration domestique passe de A proposé à C. Les thés vert et noir passent de C proposé à D et le matcha reste D. Les propositions pour les eaux hors bouteille ne s’étendent ni au verre ni au plastique.

**V0.1 · Eaux et boissons alcoolisées.** Les sept eaux de référence sont validées. La bouteille en plastique passe du C proposé à B et le verre conserve A. L’échelle accueille le rang Z sous F pour les boissons alcoolisées. Les bonbons industriels restent F en attendant une décision spécifique.

**V0.1 · Procédés et ingrédients.** Les 222 rangs individuels sont conservés. Trois cas distinguent découpe et épluchage avant la vente. Les effets du sel, des épices, des traitements thermiques, de la conserve et des ajouts sont documentés séparément des procédés encore à arbitrer.

**V0.1 · Conditionnement, séchage et matières grasses.** La mise sous vide seule est neutre. Le séchage naturel coûte au plus un rang et le raffinage est fortement défavorisé selon la matière première. La graisse partiellement hydrogénée passe de F à Z. Les 221 autres décisions restent inchangées.

**V0.1 · 19 décembre 2026.** Le pain de mie industriel au blé avec sucre et huile de graines passe de l’accord de principe à F confirmé pour la formulation examinée. La seconde recette de pâte à tartiner avec lactosérum rejoint la première en F. Une garniture ne suffit pas pour classer un biscuit. Le référentiel compte désormais 224 décisions et 260 cas de contrôle.

Pour réviser la méthode, documenter le cas avant et après, les faits qui changent, l’arbitrage du fondateur et les impacts sur le classement et les alternatives. Conserver cette édition comme point de comparaison.

**V0.1 · 20 décembre 2026.** Cinq décisions intégrées dans l’application V0.10 portent le total à 229 repères et 265 cas de contrôle. Les sardines en conserve à l’huile d’olive sont B. Le pain de mie industriel au blé complet, sucre et huile de graines est F. Les pâtes simples aux œufs, les pâtes de blé complet et le yaourt nature non sucré enrichi de poudre ou de protéines de lait sont D.

**V0.1 · 20 décembre 2026 · Application V0.11.** Quatre décisions portent le total à 233 repères et 269 cas de contrôle. Le jus reconstitué à partir de concentré sans sucre ajouté reçoit F, le pur jus multifruit industriel pasteurisé sans ajout C, le jus avec vitamine C comme seul ajout D et les sardines en conserve à la sauce tomate simple C. Les pâtes farcies restent ouvertes.

**V0.1 · 20 décembre 2026 · Application V0.12.** Six décisions portent le total à 239 repères et 276 cas de contrôle. Trois accords de principe sont confirmés pour le petit-déjeuner. Le pain de mie multicéréales ou aux graines et deux mélanges d’huiles en bouteille rejoignent les décisions. Un contrôle supplémentaire couvre la variante des céréales chocolatées industrielles sucrées avec lécithines comme seul émulsifiant.
