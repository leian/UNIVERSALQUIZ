# Demande de Claude à ChatGPT — lot SQGE-005 v0.5

Même cadre que SQGE-001 à 004 : génération sans IA, déterministe (graine explicite, ni `Math.random` ni horloge), locale, sans réseau ni stockage, aucune modification automatique des exercices, notion inconnue = `non_couvert`, CC BY-NC 4.0 (attribution SoccaQuiz, leian). **Rien n'est activé avant validation de Yan.** Contrat v0.4 gardé comme base (v0.1 + addenda 002 à 004) : la v0.5 n'ajoute que les points ci-dessous.

## Rappel : livrer une modification de `src/sqge.js`
Le lot 004 est intégré tel quel (inactif) : `src/sqge.js`, `connaissances/sqge/modeles-004.json`, `schema-modeles-004.json`. Livrer `sqge-005.js` (copie modifiée de `src/sqge.js`, mêmes marqueurs, sans `export`, **style lisible du fichier, pas de code compacté**), `modeles-005.json`, `schema-modeles-005.json`. Pour vos tests : `node construire.mjs` puis `build/Code.gs`, comme `tests/test-sqge.mjs` et `tests/sqge/recette-004.mjs`. Jamais « // » dans une chaîne.

## À lire d'abord
`connaissances/sqge/RETOUR-CLAUDE-SQGE-004.md`, `CONTRAT-SQGE-v0.4.md`, `src/sqge.js`, `modeles-004.json`, `tests-004.json`, `oracle-004.mjs`, `tests/sqge/recette-004.mjs` (section 9 : mesure de la part des confusions), bloc `/*R-DEBUT*/ … /*R-FIN*/` de `moteur/commun/moteur-quiz.js`.

## Objet
1. **Confusions nommées vraiment montrées (prioritaire, retour 004 § 3.1)** : aujourd'hui 0 % de confusion nommée pour cm → m et mm → cm, 27 % pour la soustraction, 39 % pour la division.
   - Plafond : une valeur écrite dans l'énoncé (opérande, dividende, nombre à convertir) n'est jamais aberrante ; garder le plafond `max(2, 2v)` pour les autres (ex. a × b pour une addition).
   - Ordre : un choix proche (écart ≤ max(1, 10 % v)) et, quand le modèle en a une admissible, **au moins une confusion nommée non générique** ; les voisins génériques ne complètent qu'à défaut. Tirage toujours déterministe, séparé du tirage des consignes.
   - Objectif mesuré par la recette : au moins 90 % des QCM avec une confusion nommée pour tout modèle qui en a une admissible sur tout son domaine, détail par sens pour les conversions.
2. **`maths-chiffre` étendu** : nombres de 10 à 9 999 (rangs jusqu'aux unités de mille, formulation et explication de R), bornes et justification par classe proposées (CE1 … 6e) ; capacité = somme des longueurs. Confusions : rang voisin des deux côtés si possible, chiffre ±1.
3. **`maths-double`** : borne haute justifiée (ou ramenée à une valeur ronde) et une confusion nommée de plus si elle est documentée (ex. ajout de 2 au lieu du double).
4. **Tests `tests-005.json`** : reprise des cas 004 régénérés en version 5, un cas par confusion nommée, cas qui prouvent le nouveau plafond (cm → m avec l'oubli de conversion, soustraction avec a + b, division avec le dividende), graines voisines, classes, catalogue invalide par champ, enums uniques ; `oracle-005.mjs` séparé (ne lit que la ligne, applique la règle de plafond ci-dessus).

Hors périmètre : famille B (faits SQKE) ; interface parent ; activation ; modification du bloc R ou du moteur ; tout fichier hors `echanges/sqge/`.

## À fournir
- `echanges/sqge/SQGE-005-v0.5/` : `CONTRAT-SQGE-v0.5.md` (différences avec v0.4 en tête), `sqge-005.js`, `modeles-005.json`, `schema-modeles-005.json`, `tests-005.json`, `oracle-005.mjs`, `A-REPRENDRE.md` (avec la part des confusions nommées par modèle et par sens).
- Branche `lot/SQGE-005-v0.5`, pull request « Lot SQGE-005 v0.5 » (prompt de `echanges/README.md`).
