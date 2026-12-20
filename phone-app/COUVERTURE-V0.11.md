# V0.11 · Jus, conserves et pâtes farcies

Sur le [lot de développement de 500 produits](COUVERTURE-V0.08.md), la couverture automatique passe de **24 % à 28,2 %**. Les 120 anciens rangs restent identiques. Les 48 fiches qui nécessitaient une confirmation la proposent toujours.

| Résultat exclusif | [V0.10](COUVERTURE-V0.10.md) | V0.11 |
|---|---:|---:|
| Rang automatique | 120 | 141 |
| Rang possible après confirmation | 48 | 48 |
| En attente avec détail de la pâte et de la farce | 0 | 20 |
| En attente avec une suggestion IA | 135 | 110 |
| En attente sans décomposition ni suggestion | 197 | 181 |
| Total | 500 | 500 |

## Les 21 nouveaux classements automatiques

| Recette | Rang | Fiches supplémentaires |
|---|:---:|---:|
| Jus à base de concentré sans autre ajout déclaré | F | 5 |
| Jus simple ou multifruit avec vitamine C comme seul ajout | D | 6 |
| Sardines à la sauce tomate simple en conserve | C | 3 |
| Sardines en conserve à l’huile d’olive | B | 6 |
| Coquillettes de blé dur | D | 1 |

Les 10 lectures directes s’appuient sur le nom et les ingrédients. Pour les neuf conserves et deux jus, la catégorie Open Food Facts complète la fiche. L’application signale cette preuve indirecte. Les six conserves à l’huile d’olive et les coquillettes bénéficient d’une meilleure lecture des libellés, sans changement de leur rang de référence.

Le quatrième nouveau repère, **pur jus multifruit industriel pasteurisé sans ajout, C**, n’a aucun exemple assez documenté dans ce lot. Le parcours de confirmation a été contrôlé avec une fiche saisie manuellement. Les smoothies, les mélanges avec purée ou légumes et les recettes avec plusieurs vitamines restent à part. Le nectar industriel sucré dispose déjà d’un repère D, désormais accessible pour une liste simple de fruit, eau et sucre.

## Ce qui reste à classer

Sur les 332 fiches bloquées en V0.10, 311 restent sans possibilité de classement immédiat. Le moteur signale une règle à préciser pour 210 et des informations manquantes ou incohérentes pour 101.

Les 20 fiches de pâtes farcies affichent deux volets consultables. Dix-neuf précisent les deux proportions et une indique uniquement la part de farce. Deux anciennes suggestions « Pâtes aux œufs » masquaient une farce déclarée à 60 %. La lecture des deux sections passe désormais en priorité. Aucun rang n’est déduit de ces proportions.

## Vérification et limites

Sur les 141 produits classés, la suppression des ingrédients et l’ajout de caramel en début ou fin de liste suspendent le rang dans les 423 essais. Les tests vérifient aussi les contradictions entre nom et recette, les pourcentages incohérents et l’annulation des confirmations après modification.

Ce lot a guidé le développement des règles. La couverture ne mesure ni l’exactitude des rangs ni la proportion de tous les produits en rayon que le scanner reconnaîtrait. Les données proviennent des [contributeurs Open Food Facts](https://world.openfoodfacts.org/data) sous ODbL. La sélection et l’empreinte figurent dans le [rapport V0.08](COUVERTURE-V0.08.md).

Depuis `phone-app`, définir `$lot` comme le dossier contenant le même `sample.json` et exécuter les commandes suivantes.

```powershell
node --test
git archive --format=zip -o "$lot/v10.zip" 06332f2 scanner.js catalogue.js library.js food-facts.js grading.js recipe-ai.js
Expand-Archive -Path "$lot/v10.zip" -DestinationPath "$lot/v10"
node tools/coverage.cjs "$lot/sample.json" "$lot/v10" "$lot/resultats-v011.json"
```
