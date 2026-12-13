# SQLQ-013 v1.0 — rapprochement avec SQKE

SoccaQuiz (leian), CC BY-NC 4.0. Base 260bac9. Observation seule, calcul local déterministe. Aucun changement de quiz, de correction, de référentiel ou de page parent.

## Résultat

Sur 363 faits, 62 clés conservées et 42 nouvelles, soit 104 faits exploitables (28,7 %). Les trois règles sqk-001, sqk-002 et sqk-003 passent en version 2. Le total reste de 156 règles. Leurs niveaux de gravité et les formats Q, S et N ne changent pas.

| Famille | Ajout | Exemple de clé |
|---|---:|---|
| Conversions simples | 25 | conv:1:m>cm |
| Fractions d’un nombre | 3 | part:1/4:100 |
| Pourcentages | 9 | part:25 %:80 |
| Carrés | 3 | puiss:7:2 |
| Cubes | 2 | puiss:2:3 |

Les symboles d’unité gardent leur casse. Les deux unités doivent appartenir à la même dimension du registre SQLQ_U6_. Une conversion inverse doit avoir son propre fait. On lit la fraction avec sqlqRationnel_ et on garde sa forme écrite dans la clé pour préserver les confusions propres à chaque écriture. Les puissances positives entières utilisent ², ³ ou les mots carré et cube. Le contrôle historique de la moitié reste en place.

Chaque nouvelle clé est testée avec un second fait concurrent puis avec une exception. Les 84 essais bloquent la clé. Les données réelles ne présentent aucune collision nouvelle.

## Limites et sondes

Les 146 formulations positives identifient le même fait unique dans les deux moteurs. Sur 126 contre-exemples, 7 inversions identifient un autre fait concordant et 119 cas conduisent à une abstention du serveur. Parmi ces 119 cas, le navigateur conserve un candidat dans 12 questions ajoutant une longueur en cm à une fraction ou à un pourcentage. SQLQ ignore ces formulations pour ne pas étendre un fait sans unité. Aucune divergence de cible n’est admise pour une décision positive. Les listes et résultats individuels figurent dans sondes-013.json. La copie instrumentée observe la sélection des candidats, sans présumer de l’affichage d’une alerte.

Les 259 exclusions sont énumérées par identifiant dans audit-013.json, avec une catégorie indicative par priorité de motif. Exceptions 34, arrondis 5, autres correspondances 32, géométrie 57, numération et divisibilité 24, données et probabilités 6, autres expressions 38, autres formulations 63. Les arrondis, les V/F, les calculs à plusieurs opérateurs et la prose ouverte restent hors extension.

## Intégration du 13 décembre 2026

Le bloc du lot #131 est intégré dans src/sqlq.js. Les trois règles sont sélectionnées en version 2 à la construction. Le fichier audit-013.json conserve aussi les 62 associations clé et identifiant extraites du build b2dd886 avant intégration.

Depuis la racine, exécuter `node construire.mjs`, puis `node tests/test-sqlq.mjs`. La recette teste le code construit, le vrai parseur et les sondes du navigateur. Les fichiers de référence restent fixes pour détecter les régressions. Lors d’une extension du référentiel, vérifier tout écart avant de les actualiser.
