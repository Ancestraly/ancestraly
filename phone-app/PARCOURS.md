# Du scan à la décision d’achat

Étude de conception du 17 décembre 2026 · [Ouvrir le prototype](index.html) · [Lire le manifeste](../MANIFESTE.md)

## Ce que les galeries permettent d’observer

- [ScreensDesign, galerie publique](https://screensdesign.com/showcase/yuka-food-cosmetic-scanner) — sept captures consultées. Les plus utiles montrent le résultat sous le viseur, le détail des critères et le signalement d’une erreur.
- [ScreensDesign, parcours complet](https://screensdesign.com/apps/yuka-food-cosmetic-scanner/) — 48 écrans annoncés et un parcours de 4 min 20. L’aperçu gratuit est limité. Les repères ci-dessous viennent du chapitrage public. Ils indiquent où chercher et ne prouvent aucun geste ou délai.
- [Lazyweb](https://design.lazyweb.com/company/yuka) — cinq vignettes publiques examinées sur les 38 écrans annoncés. Quatre montrent une introduction illustrée ou une entrée par e-mail. Une demande système mentionne une autre application et a été écartée.

Les deux catalogues peuvent se recouper. Aucun écran de galerie n’est embarqué dans l’application.

## Du parcours observé à la démo

| Repère | Observation ou limite | Choix pour Ancestraly | Vérification |
|---|---|---|---|
| Premiers écrans, Lazyweb | Plusieurs écrans d’introduction précèdent l’utilisation | Ouvrir directement une fiche exemple. Garder l’aide dans « Mode d’emploi » | Comprendre le premier résultat sans créer de compte |
| Scan, 0 min 43, capture 4 | Le résultat compact laisse voir le produit dans le viseur | Garder l’illustration, le rang, la note, une raison et la fiabilité ensemble | Utiliser les flèches puis le bouton code-barres. Essayer un code non répertorié |
| Fiche, 0 min 53, capture 5 | Les points du bilan se déplient et un favori est proposé | Montrer le poids des critères, les explications, la source et la version du calcul. Garder le cœur accessible sur le résultat | Déplier « Transformation » sur le miel et vérifier le calcul de 8,5 sur 10 |
| Offre, capture 6 | Une offre Premium est présentée | Reporter les choix commerciaux | L’analyse et la comparaison restent accessibles dans la démo |
| Signalement, 2 min 01, capture 7 | L’utilisateur précise le type d’erreur | Associer un motif et une source au produit. Conserver un brouillon local | Recharger, relire et supprimer le brouillon. Le score reste inchangé |
| Historique, 2 min 59 | Le chapitre est identifié. Le détail des gestes reste à confirmer | Trier les fiches par consultation récente et séparer les favoris | Ouvrir deux fois le même aliment. Il ne doit apparaître qu’une fois |

## Trois choix propres à Ancestraly

**Vrac et coupe.** L’orange se trouve par son nom. Pour l’entrecôte, la fiche indique la question à poser au boucher. Le mode d’élevage inconnu empêche d’afficher une note totale. Les points connus restent lisibles.

**Calcul et fiabilité.** Les trois critères totalisent dix points dans la démo 0.1. La confiance dans les sources figure à part. Les pondérations et les cas fictifs servent à tester la lisibilité. Une validation du référentiel reste nécessaire avant tout usage réel.

**Comparaison.** Choisir les cookies puis le chocolat noir pour voir d’où vient l’écart. Changer ensuite le second aliment pour l’entrecôte et vérifier que l’absence de donnée reste visible. Aucun produit n’est automatiquement recommandé.

## À vérifier dès qu’un téléphone sera disponible

| Essai sur Yuka | Élément à relever pour décider |
|---|---|
| Premier lancement et caméra refusée | Étapes obligatoires, sortie possible et accès à la recherche |
| Deux produits scannés de suite | Temps entre détection et résultat, fermeture de la fiche, prévention des doublons |
| Produit absent et réseau coupé | Distinguer une référence absente, une lecture ratée et un problème de réseau |
| Retour de la fiche vers le viseur | Geste exact, maintien du contexte et reprise du scan |
| Favori, historique et erreur de recette | Synchronisation éventuelle, justificatifs demandés et suivi du signalement |

Le prototype ne reproduit ni la caméra ni les services de Yuka. Le prochain test doit comparer le parcours réel aux hypothèses ci-dessus en utilisant les mêmes produits emballés.
