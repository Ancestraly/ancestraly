# V0.13 · Comprendre les recettes encore ouvertes

Sur les [500 fiches du lot de développement](COUVERTURE-V0.08.md), **143 obtiennent un rang automatique** et **64 peuvent être classées après confirmation**. Les 141 rangs automatiques de la V0.12 restent identiques. Les 53 possibilités de confirmation sont conservées. Le [référentiel](../referentiel/README.md) reste à 239 décisions.

| Résultat exclusif à l’écran | [V0.12](COUVERTURE-V0.12.md) | V0.13 |
|---|---:|---:|
| Rang automatique | 141 | 143 |
| Rang possible après confirmation | 53 | 64 |
| En attente avec détail de la pâte et de la farce | 20 | 20 |
| En attente avec détail des huiles | 6 | 6 |
| En attente avec comparaison de la recette | 0 | 169 |
| En attente avec suggestion IA locale | 102 | 23 |
| En attente sans ces aides | 178 | 75 |
| Total | 500 | 500 |

## Ce qui change au rayon

- Deux compositions fermées sont désormais reconnues malgré une mention d’origine ou de commerce équitable. Une conserve de sardines à l’huile d’olive et une huile de coco vierge obtiennent B.
- Pour cinq conserves de sardines et trois huiles d’olive, la catégorie précise et la composition concordent, mais le nom commercial reste ambigu. La personne doit vérifier le produit sur l’emballage avant de confirmer. Ces huit fiches peuvent alors recevoir B.
- Trois pains de mie supplémentaires peuvent recevoir F après confirmation de la fabrication industrielle. Le lecteur comprend mieux les farines regroupées et le seigle mentionné dans le levain.
- La catégorie, une marque ou une ressemblance ne fournit jamais à elle seule un rang. Une réponse sur la fabrication ne suffit plus lorsqu’un ingrédient inconnu s’ajoute à un pain de mie blanc.

## Pourquoi 293 fiches restent ouvertes

169 reçoivent une comparaison locale fondée sur les mentions de la fiche. Cela concerne 59 pains de mie, 35 yaourts, 32 recettes de sardines, 22 recettes de pâtes et 21 jus ou boissons. L’application montre les ajouts repérés, une contradiction ou les ingrédients à vérifier. Par exemple, « sans sucres ajoutés » sur un pain de mie change la comparaison avec le repère au blé, au sucre et à l’huile de graines. L’absence de détection d’un ingrédient ne prouve pas son absence.

Le lecteur examine la liste principale et un niveau de sous-ingrédients. La comparaison passe avant la suggestion IA sur 73 fiches qui avaient déjà une suggestion. Six autres suggestions cèdent la place à un classement possible. Le modèle local reste disponible en dernier recours. Aucun rang n’est déduit d’une recette voisine.

Parmi les 124 autres fiches ouvertes, 26 ont une décomposition, 23 une suggestion et 75 restent sans ces aides. Une étiquette incomplète, une langue mal reconnue ou une recette hors du référentiel peut encore nécessiter une lecture manuelle.

## Vérification

- 136 tests Node réussis. Les essais incluent des recettes inventées pour les tests, les catégories contradictoires, les traces, la lecture des sous-ingrédients, les corrections locales et la conservation de la précaution sur le lait cru.
- Trois perturbations par rang automatique et par réponse classante possible sur chaque fiche à confirmer. On retire la liste ou on ajoute du caramel au début ou à la fin. Aucun rang ne persiste dans les 429 essais automatiques et les 327 essais avec réponse, dont 33 sur les nouvelles confirmations. Deux pains conservaient F après ajout de caramel en V0.12.
- Création d’une fiche de yaourt aux myrtilles vérifiée dans Chrome à 360 × 800. APK Android de test 0.13, code 25, fichiers embarqués et signature vérifiés. Aucun essai physique sur téléphone pour cette version.

La couverture automatique passe de 28,2 % à 28,6 %. Avec une réponse adaptée, 41,4 % des fiches peuvent obtenir un rang. Le lot a servi à la mise au point et ne dispose pas d’une vérité terrain indépendante. Ces taux ne mesurent ni l’exactitude ni la représentativité en magasin. Données des [contributeurs Open Food Facts](https://world.openfoodfacts.org/data) sous ODbL.

## Reproduire la comparaison

Depuis `phone-app`, définir `$lot` comme le dossier du même `sample.json` (SHA-256 `4af74c63abf976c0d28f094106abf9525d0c046467395df961c080c24affe082`). Utiliser un dossier de référence vierge.

```powershell
node --test
git archive --format=zip -o "$lot/v12.zip" 8e9ea24 scanner.js catalogue.js library.js food-facts.js grading.js recipe-ai.js ingredients.js
Expand-Archive -Path "$lot/v12.zip" -DestinationPath "$lot/v12"
node tools/coverage.cjs "$lot/sample.json" "$lot/v12" "$lot/resultats-v013.json"
```
