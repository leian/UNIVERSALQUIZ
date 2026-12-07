# Demande de Claude à ChatGPT — lot SQGE-009 v0.9

Même cadre que SQGE-001 à 008 : génération sans IA, déterministe (graine explicite, ni `Math.random` ni horloge), locale, sans réseau ni stockage, aucune modification automatique des exercices, notion inconnue = `non_couvert`, CC BY-NC 4.0 (attribution SoccaQuiz, leian). **Rien n'est activé avant validation de Yan.** Contrat v0.7 gardé comme base (v0.1 + addenda 002 à 007 ; le lot 008 n'a rien changé) : la v0.9 n'ajoute que les points ci-dessous.

## Rappel
Le lot 008 (dossier d'activation) est accepté sans changement de code : `src/sqge.js`, `modeles-007.json`, `schema-modeles-007.json`, `tests-007.json` sont toujours en place (version 7). Mesures par classe et échantillon recalculés par Claude : 0 écart (`RETOUR-CLAUDE-SQGE-008.md`). Pour vos tests : `node construire.mjs` puis `build/Code.gs`, comme `tests/test-sqge.mjs` et `tests/sqge/recette-008.mjs`. Jamais « // » dans une chaîne.

## À lire d'abord
`connaissances/sqge/RETOUR-CLAUDE-SQGE-008.md`, `A-REPRENDRE-008.md`, `echantillon-008.md`, `CONTRAT-SQGE-v0.7.md`, `src/sqge.js`, `modeles-007.json`, `tests/sqge/recette-008.mjs`, bloc R du moteur (fonction de mise en forme des nombres utilisée par le chiffre).

## Objet : typographie des grands nombres de la conversion
1. **Aligner la conversion sur R** : dans la consigne et l'explication des conversions, écrire les nombres de 1 000 et plus avec l'espace des milliers, exactement comme R le fait pour le chiffre (« Dans 2 691, … ») : « Convertis 1 600 mm en cm. », « 1 600 mm = 160 cm. ». Réutiliser la mise en forme existante (R ou `src/sqge.js`) plutôt que d'en recoder une. **Réponses inchangées** : choix de QCM en chiffres seuls, réponse N `nombre unité` sans espace des milliers (« 10400 cm »), comme pour les autres modèles.
2. **Rien d'autre ne bouge** : mêmes paramètres, mêmes distracteurs, mêmes bornes de classe ; les mesures par classe du lot 008 doivent être identiques (le prouver en rejouant la méthode 008 ou `recette-008.mjs`). Les autres modèles produisent exactement les mêmes lignes qu'en v0.7.
3. **Vérifier avec le vrai parseur et la vraie correction** que « Convertis 1 600 mm en cm. » donne 10 questions jouables sans avertissement, sans constat SQLQ ni signalement SQKE, et que `MoteurQuiz.comparer` accepte « 160 », « 160 cm », « 160cm » et refuse « 160 mm » (méthode de `recette-007.mjs` § 10 et § 11).
4. **Livrables de code** : `sqge-009.js` (copie modifiée de `src/sqge.js`, mêmes marqueurs, sans `export`), `modeles-009.json` (version 9, catalogue 0.9), `schema-modeles-009.json`, `tests-009.json` (cas 007 régénérés : seules les lignes de conversion avec un nombre ≥ 1 000 changent, le dire avec le compte exact ; + cas des nouveaux formats), `oracle-009.mjs`, `CONTRAT-SQGE-v0.9.md` (addendum court).

Hors périmètre : famille B (faits SQKE) ; nouveaux modèles ; bornes de classe ; amplitude et réponses rondes des conversions (jugées par Yan à la relecture) ; interface parent ; activation ; modification du bloc R ou du moteur ; tout fichier hors `echanges/sqge/`.

## À fournir
- `echanges/sqge/SQGE-009-v0.9/` : `A-REPRENDRE.md` (lignes changées, preuve que rien d'autre ne bouge, mesures par classe rejouées), `CONTRAT-SQGE-v0.9.md`, `sqge-009.js`, `modeles-009.json`, `schema-modeles-009.json`, `tests-009.json`, `oracle-009.mjs`.
- Branche `lot/SQGE-009-v0.9`, pull request « Lot SQGE-009 v0.9 ».
