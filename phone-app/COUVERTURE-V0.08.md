# V0.08 · Couverture du scanner sur 500 produits

Le 19 décembre 2026, sur les mêmes 500 fiches, **75 produits obtiennent un rang automatique (15 %)** contre 26 pour la V0.07 (5,2 %). Les 26 anciens rangs sont conservés. Les 49 nouveaux proviennent surtout des huiles et des pâtes. Les règles alimentaires V0.1 restent inchangées.

| Catégorie de collecte | Fiches | Auto V0.07 | Auto V0.08 | Avec une réponse possible en V0.08 | Autres fiches en attente |
|---|---:|---:|---:|---:|---:|
| Pâtes | 84 | 4 | 17 | 0 | 67 |
| Yaourts | 84 | 0 | 2 | 1 | 81 |
| Sardines en conserve | 83 | 0 | 5 | 0 | 78 |
| Pains tranchés | 83 | 2 | 4 | 2 | 77 |
| Huiles végétales | 83 | 20 | 47 | 7 | 29 |
| Jus de fruits | 83 | 0 | 0 | 19 | 64 |
| **Total** | **500** | **26** | **75** | **29** | **396** |

Le moteur propose une famille pour 474 fiches. Il attribue 48 B, 5 C, 18 D et 4 F. Parmi les 425 fiches sans rang automatique, 29 proposent au moins une précision qui permettrait un calcul si elle est vérifiée. Aucune réponse n’a été supposée. Les 396 autres demandent une nouvelle règle ou des données plus précises.

## Limites et contrôles

- Les catégories et compositions proviennent des [contributeurs Open Food Facts](https://world.openfoodfacts.org/data) sous ODbL. La catégorie peut être erronée. Par exemple, un cacao apparaît dans le groupe des jus. Le moteur ne lui a donné ni famille de jus ni rang.
- Les huiles représentent 47 des 75 classements. Les sardines à l’huile d’olive, les yaourts avec de la poudre de lait et les pâtes complètes restent souvent sans règle validée. Les jus ne renseignent pas toujours le procédé. Les pains aux graines ou au seigle sortent du profil simple.
- Pour chaque produit classé, trois essais supplémentaires ont supprimé les ingrédients, ajouté du caramel au début ou à la fin. Aucun de ces 225 essais n’a conservé un rang automatique.
- Les règles de lecture ont été ajustées sur ce lot. Ce test de développement mesure la couverture. Il ne mesure ni la justesse des 500 décisions par rapport à une annotation indépendante, ni la couverture de tout un supermarché.

## Méthode et reproduction

Le [script de collecte](tools/sample08.cjs) liste les requêtes. Pour chaque catégorie, on prend les premiers résultats éligibles de la première page triée par nombre de scans uniques, parmi les produits marqués comme vendus en France. Le nom et le champ d’ingrédients français doivent être remplis. Les codes sont validés et dédupliqués après normalisation. Les six groupes ont des quotas fixes. Aucun filtrage ne dépend du classement. Les groupes beurre, fromage, thon en conserve, eau et bonbons n’ont pas fourni de réponse JSON exploitable lors de la collecte. Les tests unitaires couvrent séparément plusieurs de ces cas.

Depuis `phone-app`, avec Node et Git, utiliser un dossier de données hors dépôt. Les six réponses JSON sont à enregistrer sous les noms imprimés par la première commande. La base Open Food Facts évolue, donc une nouvelle collecte peut produire des chiffres différents.

```powershell
node tools/sample08.cjs
node tools/sample08.cjs "$lot"
git archive --format=zip -o "$lot/v07.zip" af4c0ff scanner.js catalogue.js library.js food-facts.js grading.js
Expand-Archive -Path "$lot/v07.zip" -DestinationPath "$lot/v07"
node tools/coverage.cjs "$lot/sample.json" "$lot/v07" "$lot/resultats-v008.json"
```

Le [comparateur](tools/coverage.cjs) utilise le lecteur de fiche et le moteur de chaque version. Aucun téléchargement ni instantané de 500 fiches n’est intégré à l’APK. L’empreinte SHA-256 du lot d’origine est `4af74c63abf976c0d28f094106abf9525d0c046467395df961c080c24affe082`.
