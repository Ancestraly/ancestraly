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
| Scan, 0 min 43, capture 4 | Le résultat compact laisse voir le produit dans le viseur | Afficher le rang, une raison et la provenance des informations | Saisir un code puis essayer un code non répertorié |
| Fiche, 0 min 53, capture 5 | Les points du bilan se déplient et un favori est proposé | Montrer les raisons du rang et la source. Garder le cœur accessible sur le résultat | Déplier « Informations retenues » sur les spaghetti et vérifier le rang D |
| Offre, capture 6 | Une offre Premium est présentée | Reporter les choix commerciaux | L’analyse et la comparaison restent accessibles dans la démo |
| Signalement, 2 min 01, capture 7 | L’utilisateur précise le type d’erreur | Associer un motif et une source au produit. Conserver un brouillon local | Recharger, relire et supprimer le brouillon. Le rang reste inchangé |
| Historique, 2 min 59 | Le chapitre est identifié. Le détail des gestes reste à confirmer | Trier les fiches par consultation récente et séparer les favoris | Ouvrir deux fois le même aliment. Il ne doit apparaître qu’une fois |

## Trois choix propres à Ancestraly

**Vrac et coupe.** L’orange se trouve par son nom. Pour l’entrecôte, la fiche indique la question à poser au boucher. Le rang reste en attente si le mode d’élevage est inconnu.

**Calcul et fiabilité.** Les rangs de la V0.03 suivent le référentiel V0.1. Tester deux produits portant des noms différents et dont les caractéristiques retenues sont identiques. Ils doivent avoir le même rang.

**Comparaison.** Ouvrir le yaourt aux fruits puis comparer avec le yaourt nature. Vérifier les rangs D et C et la recommandation dans Recos. Comparer ensuite avec l’entrecôte pour contrôler la présentation d’un rang en attente.

## Fiches V0.03

- Dans **Scanner → Saisir un code**, choisir le pain de mie puis lancer la recherche. Vérifier la marque, le format, la photo disponible, le nombre d’ingrédients et la séparation des traces. Vérifier le rang F sur la formulation de référence. Une saisie limitée à la farine, à l’eau, au sucre et à l’huile ne doit pas recevoir un rang définitif.
- Tester séparément la pâte à tartiner et les biscuits fourrés. Vérifier que le rang F de la recette à 6,6 % de lait en poudre ne se transmet pas au biscuit entier.
- Sur une fiche de chips nature, confirmer les tranches industrielles puis retirer cette précision. Le rang D doit revenir en attente.
- Modifier la quantité, enregistrer puis actualiser. La quantité personnelle doit rester visible. Rétablir les données Open Food Facts depuis le formulaire et vérifier le retour à la quantité publique.
- Hors connexion, consulter une fiche déjà ouverte et créer une fiche personnelle pour un autre code valide. Vérifier l’historique après redémarrage.

## Lecture d’étiquette V0.04

- En mode avion, ouvrir **Scanner → Photo → Galerie** et choisir une photo en français. Contrôler le passage direct en relecture, le sens de lecture, la rotation, le recadrage et la comparaison avec le texte complet.
- Annuler avant validation et vérifier qu’aucune fiche n’a été créée. Recommencer, corriger une quantité, saisir le nom et enregistrer. Vérifier l’historique et la persistance du texte corrigé après redémarrage.
- Modifier la quantité d’une fiche existante, ouvrir **Lire une étiquette**, puis annuler ou importer une autre composition. Vérifier le maintien de la quantité, du code et du favori. Contrôler le nouveau rang après enregistrement.
- Depuis une suggestion d’aliment, ouvrir la lecture des ingrédients sur la même photo. Depuis la relecture, essayer **Reconnaître plutôt l’aliment**. En cas de doute, garder la possibilité de chercher par nom.
- Essayer une photo floue, un emballage incurvé, deux langues, des pourcentages décimaux et des traces hors du bloc. Vérifier le retour à la saisie manuelle. Fermer la lecture en cours et vérifier que le résultat tardif ne remplace aucune saisie.

## À vérifier dès qu’un téléphone sera disponible

| Essai sur Yuka | Élément à relever pour décider |
|---|---|
| Premier lancement et caméra refusée | Étapes obligatoires, sortie possible et accès à la recherche |
| Deux produits scannés de suite | Temps entre détection et résultat, fermeture de la fiche, prévention des doublons |
| Produit absent et réseau coupé | Distinguer une référence absente, une lecture ratée et un problème de réseau |
| Retour de la fiche vers le viseur | Geste exact, maintien du contexte et reprise du scan |
| Favori, historique et erreur de recette | Synchronisation éventuelle, justificatifs demandés et suivi du signalement |

Le prototype ne reproduit ni la caméra ni les services de Yuka. Le prochain test doit comparer le parcours réel aux hypothèses ci-dessus en utilisant les mêmes produits emballés.
