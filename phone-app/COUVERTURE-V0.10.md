# V0.10 · Cinq recettes ajoutées au classement

Sur les [500 produits du lot de développement](COUVERTURE-V0.08.md), la part des fiches classées automatiquement passe de **16,6 % à 24 %**. Les cinq décisions sont intégrées au [référentiel](../referentiel/README.md), au scanner et aux 229 repères consultables hors ligne.

| Résultat par fiche | [V0.09](COUVERTURE-V0.09.md) | V0.10 |
|---|---:|---:|
| Rang automatique | 83 | 120 |
| Rang possible après confirmation | 44 | 48 |
| En attente avec une suggestion IA | 175 | 135 |
| En attente sans suggestion IA | 198 | 197 |
| Total | 500 | 500 |

## D’où viennent les 41 nouvelles possibilités de classement ?

| Recette | Rang | Nouvelles fiches automatiques | Nouvelles confirmations |
|---|:---:|---:|---:|
| Sardines en conserve à l’huile d’olive, sel facultatif | B | 23 | 0 |
| Pain de mie industriel au blé complet avec sucre et huile de graines | F | 0 | 4 |
| Pâtes simples de blé dur aux œufs | D | 3 | 0 |
| Pâtes simples de blé dur complet | D | 7 | 0 |
| Yaourt nature sans sucre ajouté avec poudre ou protéines de lait | D | 4 | 0 |

Sur les 37 nouveaux rangs automatiques, 13 reposent sur le nom et les ingrédients seuls. Les 23 conserves de sardines et un yaourt s’appuient aussi sur la catégorie Open Food Facts.

Les 83 anciens rangs et les 44 possibilités de confirmation sont conservés. Sur les 373 fiches auparavant bloquées, 332 restent en attente. Le lecteur signale une règle à préciser dans 226 cas et une information manquante ou incohérente dans 106 cas. Une hypothèse de lecture IA ne donne jamais de rang.

- Pour les sardines, la mention de conserve peut venir du nom ou de la catégorie Open Food Facts. Dans ce dernier cas, l’application signale que l’information est indirecte. En l’absence de ces indices, elle demande une confirmation.
- Les quatre pains exigent de confirmer la fabrication industrielle. Les mélanges de céréales et les recettes avec conservateurs ou émulsifiants ne reçoivent pas le F de cette seule règle.
- Les traces possibles d’œufs ne suffisent pas à identifier des pâtes aux œufs. Les farces, sauces et semoules semi-complètes restent à part.
- La poudre ou les protéines ajoutées doivent être explicites. Une mention ambiguë de lait concentré ou en poudre ne suffit pas. Le lecteur ne déduit aucun traitement du lait.

## Vérification et limites

Chacune des 120 recettes classées a été vérifiée trois fois avec une composition absente, précédée de caramel ou suivie de caramel. Aucun des 360 essais ne conserve de rang automatique.

Ce lot a guidé le développement des règles. Les 24 % mesurent la couverture de cet échantillon de six rayons. Ils ne mesurent ni la justesse des rangs ni la couverture de tous les produits en magasin. Les données proviennent des [contributeurs Open Food Facts](https://world.openfoodfacts.org/data) sous ODbL. La sélection et l’empreinte du lot figurent dans le [rapport V0.08](COUVERTURE-V0.08.md).

Pour reproduire la comparaison depuis `phone-app`, définir `$lot` comme le dossier contenant le même `sample.json`.

```powershell
node --test
git archive --format=zip -o "$lot/v09.zip" 449ff9b scanner.js catalogue.js library.js food-facts.js grading.js recipe-ai.js
Expand-Archive -Path "$lot/v09.zip" -DestinationPath "$lot/v09"
node tools/coverage.cjs "$lot/sample.json" "$lot/v09" "$lot/resultats-v010.json"
```
