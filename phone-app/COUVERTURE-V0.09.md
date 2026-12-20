# V0.09 · Lecture des 396 fiches bloquées

Sur le [lot de développement de 500 produits](COUVERTURE-V0.08.md), la couverture automatique passe de **15 % à 16,6 %**. Les huit nouveaux classements proviennent des règles de lecture des étiquettes. Le modèle IA intervient uniquement quand la recette demeure sans rang et sans question à choix.

| Issue exclusive | V0.08 | V0.09 |
|---|---:|---:|
| Rang automatique | 75 | 83 |
| Rang possible après une précision vérifiée | 29 | 44 |
| En attente avec une suggestion IA | 0 | 175 |
| En attente sans suggestion IA | 396 | 198 |
| Total | 500 | 500 |

Sur les 396 anciennes fiches bloquées, 8 ont désormais un rang, 15 proposent une question, 175 proposent une lecture de la recette et 198 restent sans suggestion. Les 75 anciens classements sont conservés à l’identique. Aucune des 29 anciennes possibilités de confirmation n’est perdue. Parmi les 373 fiches encore sans issue de classement, le moteur signale une règle à préciser dans 263 cas et une information manquante ou incohérente dans 110 cas.

| Rayon de collecte | Fiches | Nouveaux rangs | Nouvelles précisions possibles | Suggestions IA |
|---|---:|---:|---:|---:|
| Pâtes | 84 | 2 | 0 | 27 |
| Yaourts | 84 | 1 | 0 | 22 |
| Conserves de sardines | 83 | 2 | 0 | 52 |
| Pains tranchés | 83 | 0 | 0 | 42 |
| Huiles végétales | 83 | 3 | 2 | 6 |
| Jus de fruits | 83 | 0 | 13 | 26 |

Les changements portent notamment sur les formats commerciaux, les noms d’huiles, le coagulant du skyr nature et les indications de pêche. Pour un jus, « oranges pressées » ne renseigne pas à lui seul sur la pasteurisation. La fiche laisse l’utilisateur vérifier le procédé.

## Décisions à examiner en priorité

Les suggestions donnent des pistes pour relire les listes. Un profil peut recouvrir plusieurs recettes et plusieurs procédés. Les effectifs dépendent de la sélection des rayons et des douze profils couverts.

1. **Sardines à l’huile d’olive.** Sur 49 suggestions, 23 passent également le contrôle strict du nom et de la composition simple, avec sel facultatif. D’autres comportent par exemple du citron, des tomates, une huile de friture ou des mentions ambiguës. La recette simple reste en attente d’arbitrage. Les 3 autres suggestions du rayon concernent la sauce ou la marinade.
2. **Pains.** 26 suggestions de farine complète et 16 de graines ou de céréales. Distinguer une recette au blé complet d’une recette multigrains avant de décider si le repère du pain de mie au blé simple s’applique.
3. **Pâtes.** 11 suggestions de semoule complète ou semi-complète, 9 de pâtes aux œufs et 7 de pâtes farcies. Le rang des pâtes de blé simples ne s’étend pas automatiquement à ces variantes.
4. **Jus.** 13 suggestions de boisson multifruit et 13 de boisson à base de concentré. Vérifier les ajouts et le procédé avant toute comparaison au pur jus.
5. **Laitages.** 17 suggestions de lait fermenté avec poudre ou protéines et 5 de lait fermenté sucré. Une liste avec de la poudre ou des protéines supplémentaires sort de la recette lait et ferments.
6. **Huiles.** 6 suggestions de mélange. Les huiles, leurs proportions et leur raffinage sont à examiner séparément.

## Méthode et limites

Le [générateur](tools/train_recipe.cjs) utilise 60 exemples positifs et 16 contre-exemples synthétiques en français. Chaque fiche est représentée par ses mots et paires de mots pondérés par TF-IDF. Le modèle compare ce vecteur aux centres des classes par similarité cosinus. Il exige au moins trois termes connus, une couverture de vocabulaire de 24 %, un cosinus de 0,36 et un écart de 0,055 avec la deuxième classe. Il vérifie ensuite les mots nécessaires, les expressions et la famille. Ces seuils ne sont pas des probabilités. Le texte des ingrédients et les suggestions restent sur l’appareil.

Le contrôle de sensibilité a supprimé la liste des ingrédients puis ajouté du caramel au début ou à la fin de chaque recette classée. Aucun des 249 essais n’a conservé un rang automatique. Les suggestions sont vérifiées contre le texte fourni. Un test de cohérence masque par exemple une hypothèse de boisson à base de concentré si la fiche décrit un skyr.

Ce lot a guidé le développement. Il ne représente ni l’ensemble des rayons ni une évaluation indépendante de la justesse des suggestions. Les données proviennent des [contributeurs Open Food Facts](https://world.openfoodfacts.org/data) sous ODbL. La sélection et l’empreinte sont décrites dans le [rapport V0.08](COUVERTURE-V0.08.md).

Depuis `phone-app`, définir `$lot` comme le chemin du dossier contenant le même `sample.json` et exécuter les commandes suivantes.

```powershell
node tools/train_recipe.cjs
node --test
git archive --format=zip -o "$lot/v08.zip" 0255f23 scanner.js catalogue.js library.js food-facts.js grading.js
Expand-Archive -Path "$lot/v08.zip" -DestinationPath "$lot/v08"
node tools/coverage.cjs "$lot/sample.json" "$lot/v08" "$lot/resultats-v009.json"
```
