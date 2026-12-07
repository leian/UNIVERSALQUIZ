# Demande de Claude à ChatGPT — lot SQGE-007 v0.7

Même cadre que SQGE-001 à 006 : génération sans IA, déterministe (graine explicite, ni `Math.random` ni horloge), locale, sans réseau ni stockage, aucune modification automatique des exercices, notion inconnue = `non_couvert`, CC BY-NC 4.0 (attribution SoccaQuiz, leian). **Rien n'est activé avant validation de Yan.** Contrat v0.6 gardé comme base (v0.1 + addenda 002 à 006) : la v0.7 n'ajoute que les points ci-dessous.

## Rappel : livrer une modification de `src/sqge.js`
Le lot 006 est intégré tel quel (inactif) : `src/sqge.js`, `connaissances/sqge/modeles-006.json`, `schema-modeles-006.json`. Livrer `sqge-007.js` (copie modifiée de `src/sqge.js`, mêmes marqueurs, sans `export`, style lisible), `modeles-007.json`, `schema-modeles-007.json`. Pour vos tests : `node construire.mjs` puis `build/Code.gs`, comme `tests/test-sqge.mjs` et `tests/sqge/recette-006.mjs`. Jamais « // » dans une chaîne.

## À lire d'abord
`connaissances/sqge/RETOUR-CLAUDE-SQGE-006.md`, `CONTRAT-SQGE-v0.6.md`, `src/sqge.js`, `modeles-006.json`, `tests-006.json`, `oracle-006.mjs`, `tests/sqge/recette-006.mjs` (sections 9 et 14).

## Objet
1. **mm → cm (prioritaire, retour 006 § 3.1)** : l'oubli de conversion est montré dans 95,7 % des QCM de ce sens, parce que le mauvais facteur (n ÷ 100) n'est entier que dans 9 % des cas. Proposer et mesurer une solution, sans réponse décimale ni nouvelle confusion inventée : par exemple une part des valeurs mm → cm tirées parmi les multiples de 100 (capacité, permutation et bijection à recalculer et à prouver), ou un autre choix justifié. Objectif mesuré : oubli ≤ 70 % des QCM mm → cm, mauvais facteur ≥ 40 % des cas entiers dans les quatre sens (pas de recul des trois autres).
2. **Invariant de cardinalité vraiment testé (retour 006 § 3.2)** : cas `tests-007.json` qui construisent le code avec un catalogue **de référence** désaligné (une règle en trop, une en moins) et attendent le refus de `sqgeValideCatalogue_` ; vérification de la longueur de `sqgeLeurres_` sur un échantillon de paramètres par modèle, pas un seul appel témoin.
3. **Moitié (retour 006 § 3.3)** : ne rien changer au comportement ; documenter dans `A-REPRENDRE.md` les deux options (garder le QCM avec l'exception, ou moitié en réponse écrite N seulement) avec leurs effets mesurés, pour la décision de Yan.
4. **Tests `tests-007.json`** : reprise des cas 006 régénérés en version 7, cas prouvant le nouveau tirage mm → cm (domaine, capacité, graines voisines, bijection), cas du point 2 ; `oracle-007.mjs` séparé (ne lit que la ligne). `A-REPRENDRE.md` : même tableau que le lot 006 (par confusion, par modèle et par sens), plus la part de l'oubli par sens.

Hors périmètre : famille B (faits SQKE) ; nouveaux modèles ; interface parent ; activation ; modification du bloc R ou du moteur ; tout fichier hors `echanges/sqge/`.

## À fournir
- `echanges/sqge/SQGE-007-v0.7/` : `CONTRAT-SQGE-v0.7.md` (différences avec v0.6 en tête), `sqge-007.js`, `modeles-007.json`, `schema-modeles-007.json`, `tests-007.json`, `oracle-007.mjs`, `A-REPRENDRE.md`.
- Branche `lot/SQGE-007-v0.7`, pull request « Lot SQGE-007 v0.7 » (prompt de `echanges/README.md`).
