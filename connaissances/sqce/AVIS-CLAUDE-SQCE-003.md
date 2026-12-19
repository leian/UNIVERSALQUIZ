# Contre-expertise Claude · lot SQCE-003 v0.3 (PR #175, tête 6ddb2f6)

19 déc. 2026. Avis : **étude sérieuse et reproductible, observateur non intégrable en l'état** (fausses alertes sur des cas inédits). Rien fusionné ni activé.

## Vérifié

- Périmètre : depuis la base 2cc5cdb, seuls `echanges/sqce/SQCE-003-v0.3/` et une ligne de `CONTEXTE_PROJET.md` changent. Aucun fichier moteur, serveur, SQGE, données ou workflow.
- Gel : corpus 003 (195 cas) inchangé depuis d938694 (SHA-256 `0393676…e9d` conforme) ; 003b et arbitrage inchangés depuis 135e187 ; 0cb2f7e ne touche que `observer.mjs`.
- Rejeu complet (Node 22, Chrome système, arbres 90d84a5 et 2cc5cdb construits) : `recette.mjs` reproduit `decisions.tsv` et les sorties à l'identique ; seules les durées de `mesures.md` varient. Parité Chromium des 1 218 codes : aucune assertion en échec. Sortie 1 attendue : historique 9/10 atteint, actuel 4/5 (minimum 5) non atteint.
- SQCE-001 réussi ; AUD-066 103 920 essais, 0 écart ; `build/` et `build-site/` identiques à 2cc5cdb ; CI de 6ddb2f6 verte (2 jobs). `tests/test.mjs` non relancé (échec connu `test-appli.mjs:259`, indépendant du lot).

## Trouvé

1. **Fausses alertes `casse` (référence actuelle, 4 sondes inédites)** : `l` pour `L` (litre, les deux symboles sont admis par le SI), `Yen` pour `yen`, `Coq` pour `coq` (« symbole de la France »). La règle vise « symbole / unité » + référence de 1 à 3 lettres, sans distinguer un vrai symbole d'un mot ordinaire.
2. **Fausses alertes `langue` (référence historique)** : `Espagnne`, `Bismark` (coquilles admises, code 3) quand la consigne cite une langue mais attend une réponse française. Sur la base actuelle le moteur refuse déjà ces saisies : pas d'alerte, mais la règle reste fausse.
3. **Cas Claude 25 (`amies` pour « féminin pluriel de un ami »)** : la DEMANDE autorise l'abstention et la règle de Yan du 18 déc. (« chat » = « un chat ») rend cette saisie juste. Mon annotation − est antérieure à cette règle. Le 4/5 vient d'un dénominateur périmé, pas d'une omission.
4. Les arbitrages « décision de Yan du 18 décembre » (5 noms allemands) ne figurent pas dans les échanges avec Claude : à confirmer par Yan.

Sondes et sorties : [contre-expertise-003/](contre-expertise-003/) (`node sondes.mjs <arbre construit> <observer.mjs> <charger.mjs>`).

SoccaQuiz (leian) — CC BY-NC 4.0.
