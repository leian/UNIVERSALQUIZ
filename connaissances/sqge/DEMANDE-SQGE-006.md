# Demande de Claude à ChatGPT — lot SQGE-006 v0.6

Même cadre que SQGE-001 à 005 : génération sans IA, déterministe (graine explicite, ni `Math.random` ni horloge), locale, sans réseau ni stockage, aucune modification automatique des exercices, notion inconnue = `non_couvert`, CC BY-NC 4.0 (attribution SoccaQuiz, leian). **Rien n'est activé avant validation de Yan.** Contrat v0.5 gardé comme base (v0.1 + addenda 002 à 005) : la v0.6 n'ajoute que les points ci-dessous.

## Rappel : livrer une modification de `src/sqge.js`
Le lot 005 est intégré tel quel (inactif) : `src/sqge.js`, `connaissances/sqge/modeles-005.json`, `schema-modeles-005.json`. Livrer `sqge-006.js` (copie modifiée de `src/sqge.js`, mêmes marqueurs, sans `export`, style lisible, pas de code compacté), `modeles-006.json`, `schema-modeles-006.json`. Pour vos tests : `node construire.mjs` puis `build/Code.gs`, comme `tests/test-sqge.mjs` et `tests/sqge/recette-005.mjs`. Jamais « // » dans une chaîne.

## À lire d'abord
`connaissances/sqge/RETOUR-CLAUDE-SQGE-005.md`, `CONTRAT-SQGE-v0.5.md`, `src/sqge.js`, `modeles-005.json`, `tests-005.json`, `oracle-005.mjs`, `tests/sqge/recette-005.mjs` (section 9 : mesure, par confusion nommée).

## Objet
1. **Mauvais facteur des conversions vraiment montré (prioritaire, retour 005 § 3.1)** : aujourd'hui 0 % pour cm → m et cm → mm, 6 % pour mm → cm.
   - Exception au plafond pour une liste fermée de confusions « d'ordre de grandeur », bornée à `10v` (ou `v/10` vers le bas) : mauvais facteur des conversions, a × b en addition, a + b en soustraction. Les autres restent sous `max(2, 2v)` ou visibles dans l'énoncé.
   - Objectif mesuré, par sens : mauvais facteur présent dans au moins 40 % des QCM où il est entier.
2. **Variété des distracteurs (retour 005 § 3.2)** : aucune confusion nommée dans plus de 70 % des QCM d'un modèle quand le modèle en a au moins deux admissibles ; à défaut (moitié : une seule hors générique), le dire et proposer une confusion documentée de plus ou l'accepter explicitement. Tirage toujours déterministe, séparé de celui des consignes, l'exigence « au moins une confusion nommée » du lot 005 est gardée.
3. **Couplage (retour 005 § 3.3)** : `sqgeChoix_` reçoit le catalogue utilisé par `sqgeGenerer_` (plus de lecture du global) ; `sqgeValideCatalogue_` vérifie que chaque modèle a autant de règles `distracteurs` que de valeurs rendues par `sqgeLeurres_` (cas de test : une règle en trop, une en moins).
4. **Classes (retour 005 § 3.4)** : justification propre (repère de progression, sans texte BO redistribué) pour les classes des 7 modèles encore marqués « lot 003, à relire » ; bornes inchangées sauf raison écrite.
5. **Tests `tests-006.json`** : reprise des cas 005 régénérés en version 6, un cas par confusion nommée, cas prouvant l'exception `10v` (10 200 cm → m avec 1 020 ; 30 cm → mm avec 3 000 ; a × b en addition), cas de variété, catalogues invalides (règles en trop / en moins), graines voisines, classes ; `oracle-006.mjs` séparé (ne lit que la ligne). `A-REPRENDRE.md` : part par confusion nommée, par modèle et par sens.

Hors périmètre : famille B (faits SQKE) ; interface parent ; activation ; modification du bloc R ou du moteur ; tout fichier hors `echanges/sqge/`.

## À fournir
- `echanges/sqge/SQGE-006-v0.6/` : `CONTRAT-SQGE-v0.6.md` (différences avec v0.5 en tête), `sqge-006.js`, `modeles-006.json`, `schema-modeles-006.json`, `tests-006.json`, `oracle-006.mjs`, `A-REPRENDRE.md`.
- Branche `lot/SQGE-006-v0.6`, pull request « Lot SQGE-006 v0.6 » (prompt de `echanges/README.md`).
