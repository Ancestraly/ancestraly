# V0.12 · Pains, céréales du petit-déjeuner et mélanges d’huiles

Sur les [500 produits du lot de développement](COUVERTURE-V0.08.md), **141 fiches sur 500** gardent leur rang automatique et **53** permettent un classement après confirmation. Les cinq nouvelles possibilités concernent deux pains de mie et trois mélanges d’huiles. Aucune des 48 possibilités de confirmation précédentes n’est perdue.

| Résultat exclusif | [V0.11](COUVERTURE-V0.11.md) | V0.12 |
|---|---:|---:|
| Rang automatique | 141 | 141 |
| Rang possible après confirmation | 48 | 53 |
| En attente avec détail de la pâte et de la farce | 20 | 20 |
| En attente avec détail des huiles | 0 | 6 |
| En attente avec suggestion IA | 110 | 102 |
| En attente sans décomposition ni suggestion | 181 | 178 |
| Total | 500 | 500 |

## Ce que l’étiquette permet de conclure

- Deux pains de mie indiquent blé, graines ou céréales supplémentaires, sucre et huile de graines. L’application demande de confirmer la fabrication industrielle. Les recettes sans sucre, sans huile ou avec des additifs non arbitrés restent à part.
- Neuf mélanges affichent les parts déclarées. Trois permettent une précision sur le raffinage. Quatre contiennent un arôme ou une huile essentielle, une liste semble tronquée et un nom contredit la composition. Ces six derniers restent sans rang. Une dixième fiche bilingue, aux proportions variables, reste sans décomposition.
- Les huiles de graines doivent dépasser strictement 50 % pour appliquer F et au moins une doit être raffinée industriellement. Le D exige exclusivement des huiles de graines non raffinées. La liste des ingrédients ne suffit pas toujours à établir le procédé. Les vitamines ajoutées seules laissent ces décisions inchangées.

## Contrôle séparé des céréales

Le lot fixe ne contient aucun rayon de céréales du petit-déjeuner. L’API de recherche Open Food Facts a demandé un compte pour le lot supplémentaire. Trois compositions de fabricants ont donc été saisies dans le moteur avec des noms génériques de produits. Les résultats décrivent ces formulations et ne valident pas la reconnaissance par marque, par photo ou par code-barres.

| Fiche fabricant | Résultat dans Ancestraly |
|---|---|
| [Flocons d’avoine bio Bjorg](https://www.bjorg.fr/produits/flocons-davoine-bio/) | D pour les flocons nature |
| [Corn Flakes de Kellogg’s](https://www.kelloggs.fr/fr_FR/products/original-corn-flakes-product.html) | F pour la recette sucrée |
| [Chocapic de Nestlé](https://www.nestle-cereals.com/fr/cereales/chocapic/chocapic?page=1) | En attente, puis F après confirmation de la fabrication industrielle. La variante avec lécithines comme seul émulsifiant est couverte. |

Ces rangs expriment les [préférences d’Ancestraly](../referentiel/README.md). Ils portent sur la recette présentée. Une reformulation exige une nouvelle lecture.

## Vérification et limites

Les tests couvrent les mélanges à 50 % et à 50,001 %, les proportions incohérentes, la distinction entre désodorisation et raffinage industriel, le retrait d’une précision après modification et la portée de l’exception E322. Aucun des 423 essais de suppression de la composition ou d’ajout de caramel ne conserve un classement automatique.

Le lot historique a servi au développement. Les 28,2 % de couverture automatique ne mesurent ni l’exactitude ni la couverture de tous les produits en rayon. Les données proviennent des [contributeurs Open Food Facts](https://world.openfoodfacts.org/data) sous ODbL. La sélection et l’empreinte sont décrites dans le [rapport V0.08](COUVERTURE-V0.08.md).

Pour reproduire la comparaison depuis `phone-app`, définir `$lot` comme le dossier contenant le même `sample.json`.

```powershell
node --test
git archive --format=zip -o "$lot/v11.zip" 256b515 scanner.js catalogue.js library.js food-facts.js grading.js recipe-ai.js
Expand-Archive -Path "$lot/v11.zip" -DestinationPath "$lot/v11"
node tools/coverage.cjs "$lot/sample.json" "$lot/v11" "$lot/resultats-v012.json"
```
