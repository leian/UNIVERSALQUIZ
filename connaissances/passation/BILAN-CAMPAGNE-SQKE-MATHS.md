# Bilan de la campagne SQKE — référentiel mathématique cycles 3 et 4

Dates : 5 déc. 2026. 15 lots produits par ChatGPT (recherche, licences, recette indépendante), intégrés par Claude (contrat, importateur, contrôles, tests) et arbitrés par Yan.

## 1. Couverture
- **363 faits** après validation du lot 015 : lot 001 = 40, lot 002 = 11, lots 003 à 015 = 24 chacun. Objectif de 350 dépassé.
- Domaines couverts :
  - **Nombres** : numération, valeur du chiffre, décimaux, fractions, pourcentages, puissances, nombres relatifs, priorités ;
  - **Arithmétique** : tables, multiples, diviseurs, divisibilité, nombres premiers, PGCD, décomposition, fraction irréductible ;
  - **Grandeurs** : longueurs, masses, contenances, durées, monnaie, aires, périmètres, volumes, vitesses, débits, échelles ;
  - **Géométrie** : polygones, angles, cercle, Pythagore, Thalès, trigonométrie, transformations et coordonnées ;
  - **Algèbre** : calcul littéral, équations, fonctions ;
  - **Données** : statistiques et probabilités.
- Chaque fait a ses confusions expliquées et ses tests de réponse. Classes : propositions prudentes de ChatGPT, gardées telles quelles par Yan à chaque lot.
- Licence : formulations originales sous CC BY-NC 4.0. Sources officielles en `verification_only`, aucun texte source redistribué.
- **Non couvert** : les autres matières, le lycée, les démonstrations, les constructions géométriques et les réponses en plusieurs parties (listes, intervalles).

## 2. Ce que fait le référentiel aujourd'hui
- `docs/connaissances/referentiel.json` (58 Ko, 11 Ko compressé) est lu par la page « Ajouter » à la création d'un quiz.
- `ecartsReferentiel()` signale une ligne dont la **bonne réponse est une confusion connue** d'un fait qui parle de la même chose. Il ne remplace jamais rien : il ajoute un « question à vérifier » et alimente la relecture ciblée.
- Tout est déterministe et sans IA, sans serveur ni quota : l'analyse tourne dans le navigateur du parent.

## 3. Résultats des tests
- **Recettes de Claude** (lots 003 à 015) : 613 sondes, dont 330 erreurs visées. À la fin de chaque lot, toutes étaient signalées, sans aucun faux signal. Chaque lot a été rejoué contre tous les précédents, avec une non-régression identique à chaque fois.
- **Recettes indépendantes de ChatGPT** : 8/8 conformes à chaque lot depuis le lot 009. Attention, plusieurs fois sa copie du référentiel était plus ancienne que `main`.
- **Suite du dépôt** : `node tests/test.mjs` est vert, avec 15 tests REF (un par lot) dans Chrome et `tests/test-sqke.mjs` (contrat, importateur, exemple accepté).
- **Importateur** : les 15 lots sont conformes au contrat v1.0 du premier coup, sauf un correctif de forme au lot 001.

## 4. Performances
- 363 faits, quiz de 30 questions : **environ 190 ms** dans Node sur la machine de test. La préparation des faits est refaite à chaque appel, et le coût croît avec le nombre de faits × le nombre de lignes.
- Acceptable à la création (un appel par quiz). Au-delà d'environ 2 000 faits, il faudra préparer les faits une fois et les indexer par mot rare.

## 5. Limites connues
1. **Seules les confusions listées sont signalées.** Une erreur imprévue passe : (3 ; −2) au lieu de (−2 ; 3), 4/6 au lieu de 2/3.
2. **Forme et valeur ne sont pas distinguées** : décomposition en facteurs premiers, fraction irréductible, valeur exacte ou arrondie.
3. **Le rapprochement reste lexical.** Une question formulée très loin du fait (synonymes non prévus, tournure inversée) n'est pas jugée. On a toujours préféré le silence au faux signal.
4. Les précisions exigées (« strictement positifs », « équilibré », « non nul ») rendent muettes les questions qui les sous-entendent.
5. Pas de calcul : une question sur 2 × 3 × 6 n'est pas recalculée, seuls les faits du référentiel sont connus.
6. Le français seulement : les mots vides, les familles de mots et les unités sont en français.

## 6. Dette technique
- `ecartsReferentiel()` fait environ 20 Ko dans une seule fonction de `src/page-ajouter.html`. La normalisation `sans()` enchaîne plus de 60 remplacements dont l'ordre compte ; chaque lot en a ajouté.
  - **Risque** : un nouveau remplacement mal placé casse un lot ancien. Seules les sondes `/tmp/qNN.txt` le voient, et elles ne sont pas dans le dépôt (seuls les tests REF le sont).
- Il existe trois grammaires des nombres et des unités : `nombreStrict_` (serveur), `nombre()` (moteur) et `sans()`/`net()` (référentiel). `UNITE_CANON` est partagé, le reste non.
- Pour l'importateur, le correcteur `numerique` refuse 1/2 = 0,5 (règle Q007-Q010 du contrat v1.0). La politique `fraction` reste à trancher.
- `/tmp/sim.mjs` et `/tmp/valider.sh` sont des outils de session qui ne sont pas dans le dépôt.

## 7. Recommandations (par ordre d'intérêt)
1. **Verser les 613 sondes dans le dépôt** (`tests/sqke/sondes/qNN.txt` avec la liste attendue) et les faire jouer par `tests/test-sqke.mjs`. C'est le seul vrai filet contre la régression. Coût faible.
2. **Sortir `ecartsReferentiel()` dans `moteur/commun/referentiel.js`**, testable sous Node sans Chrome. Garder la normalisation dans une table ordonnée et commentée.
3. **Contrat v1.1** :
   - politique `fraction` (valeur ou forme imposée) ;
   - correcteur `forme` (facteurs premiers, irréductible, valeur exacte en π) ;
   - type `coordonnees` ;
   - champ `precisions` (mots sous-entendus) pour remplacer les règles écrites en dur dans `sans()`.
4. **Préparer les faits une fois** (cache par version du référentiel) quand le nombre de faits dépassera environ 1 000.
5. **Utiliser le référentiel ailleurs** (à décider par Yan) : génération de mauvais choix de QCM à partir des confusions, explications d'erreurs (`pq`) et lignes D fabriquées sans IA.
6. Ne lancer une autre matière qu'après les points 1 et 2.
