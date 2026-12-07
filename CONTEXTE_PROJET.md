# SoccaQuiz — suivi synthétique

Complète `CLAUDE.md` (architecture et conventions détaillées). Ici : l'état, les décisions, ce qui reste à faire. Mettre à jour de façon ciblée, pas d'historique exhaustif.

## État au 6 déc. 2026

### Fiabilité des quiz créés par IA (PR #2, #4, #5, fusionnées)
- Quarantaine des questions signalées et contre-vérification à l'aveugle par Flash-Lite (en ligne).
- `suspects()` couvre tous les formats ; « dont N vraiment différentes » affiché à la création.
- Référentiel SQKE branché sur la création : réponse égale à une confusion connue → « question à vérifier » (jamais remplacée).

### SQKE — connaissances de maths (PR #3, #6 à #19, fusionnées)
- Contrat v1.0 (`connaissances/README.md`), importateur strict `outils/sqke.mjs`, tests `tests/test-sqke.mjs`.
- Campagne maths terminée : 15 lots validés, **363 faits** dans `docs/connaissances/referentiel.json`. Bilan : `connaissances/passation/BILAN-CAMPAGNE-SQKE-MATHS.md`.
- Aucun nouveau lot sans instruction de Yan.

### SQLQ — langue des questions (PR #20 à #22, #24 à #26, #28, #30, #33, #37, #38 et #41 fusionnées, observation seulement)
- Moteur `src/sqlq.js` (source unique, recopiée dans `Code.gs`), contrat v1 validé, 72 règles : lot 001 (typographie, cohérence, 32), lot 002 (interrogatif ↔ nature de la réponse, 16), lot 003 (accords, 8), lot 004 v1.1 (négations, ambiguïtés, agr-009, 16), puis lots 005 à 009 (142 règles).
- Résultat `sqlq` renvoyé par `construireQuiz_` / `apiAjouterQuiz`, jamais affiché aux familles, rien refusé ni réécrit. **Mode test** (6 déc. 2026, choix de Yan) : pour le seul compte `soccaquiz.test@gmail.com` (`COMPTES_TEST_`, adresse `PROPRIO`), `apiAjouterQuiz` renvoie aussi `sqlqTest`, affiché sous le quiz créé (encadré « 🧪 Mode test », `modeTest()` de `page-ajouter.html`).
- Mesures : 0 faux positif sur les corpus, la bibliothèque et les sondes SQKE ; 22 ms pour 100 questions (test standard, lot 012).
- **Lot 012** (rapprochement SQKE, 156 règles) : référentiel SQKE copié dans `Code.gs` par `construire.mjs` (choix de Yan, 6 déc. 2026 ; schéma, licence, attribution vérifiés, SHA-256 dans `SQLQ_REF_EMPREINTE12_`) ; sqk-001 à 003 sur 62 faits ; à chaque lot SQKE : reconstruire, `test-sqlq.mjs`, republier le relais.

### SQGE — génération d'exercices sans IA (7 déc. 2026, phase 0, rien en production)
- Lot SQGE-001 v0.1 de ChatGPT (PR #49 : contrat v0.1, 4 modèles Q/N, 44 tests) rangé dans `connaissances/sqge/` ; recette `tests/sqge/recette-001.mjs` (hors `tests/test.mjs`) : 44/44, 320/320 à l'oracle, 932 domaines sans refus, vrai parseur 10/10, SQLQ seulement typ-006, SQKE 0 signalement ; défaut : PRNG peu varié sur graines voisines. Retour et demande : `RETOUR-CLAUDE-SQGE-001.md`, `DEMANDE-SQGE-002.md`.
- Principe : `exerciceR_` (bloc R du moteur) reste la seule source des calculs ; SQGE y passe un `hasard` à graine. **Architecture choisie par Yan (7 déc. 2026) : module `src/sqge.js` séparé qui réutilise `exerciceR_`** (codé seulement après validation des modèles, activation séparée). Contrat v0.1 gardé comme base, formulation des calculs = celle de R (« Calcule : 3 × 7 »), décisions de Yan du 7 déc. 2026.
- Lot SQGE-002 v0.2 (PR #51 : 4 modèles v2, vrai `exerciceR_` injecté, permutation fixe + Mulberry32, catalogue/schéma, instantané SHA-256) rangé dans `connaissances/sqge/` ; recette `tests/sqge/recette-002.mjs` : 171/171, 420/420 aux deux oracles, 8 378 contrôles de domaine, graines voisines 100/100, parseur 10/10, SQLQ 0, SQKE 0. Défaut : réponses N de périmètre/aire sans unité (« 16 m » compté juste). `RETOUR-CLAUDE-SQGE-002.md`, `DEMANDE-SQGE-003.md`. Décisions de Yan (7 déc. 2026) : intégration `src/sqge.js` (inactive) après le lot SQGE-003 ; rectangles carrés exclus.
- Lot SQGE-003 v0.3 (PR #53 : 7 modèles v3, + addition, soustraction, division par R, N avec unité, rectangles stricts, classe facultative) rangé dans `connaissances/sqge/` ; recette `tests/sqge/recette-003.mjs` : 552/552, 993/993 aux deux oracles, 26 324 contrôles, graines voisines 100/100, parseur, SQLQ 0, SQKE 0. **Intégration inactive** : `src/sqge.js` (catalogue/schéma de `connaissances/sqge/modeles-003.json` insérés par `construire.mjs` à `/*__SQGE__*/`, `exerciceR_` de Code.gs), jamais appelé ; `tests/test-sqge.mjs` (lancé par `tests/test.mjs`). Défaut trouvé hors SQGE : `egal()` du moteur refuse « 160 cm² » (unité à exposant). `RETOUR-CLAUDE-SQGE-003.md`, `DEMANDE-SQGE-004.md` (distracteurs, R:chiffre, double, conversions). Activation : validation distincte de Yan.
- Lots SQGE-004 v0.4 (PR #57) et SQGE-005 v0.5 (PR #59) : 10 modèles (+ chiffre via R, double, conversions m/cm/mm), `src/sqge.js` = dernier `sqge-NNN.js` du lot, catalogue `modeles-005.json` injecté, `tests/test-sqge.mjs` rejoue `tests-005.json` ; recette `tests/sqge/recette-005.mjs` (≈ 2 min) : 940/940, 1 565 lignes aux deux oracles, 219 756 contrôles, chiffre 10–9 999 (38 880, bijection vérifiée). Plafond 2v sauf nombres visibles : 100 % de QCM avec confusion nommée, mais mauvais facteur des conversions presque absent (cm → m, cm → mm : 0 %). `RETOUR-CLAUDE-SQGE-005.md`, `DEMANDE-SQGE-006.md`.
- Lot SQGE-006 v0.6 (PR #61) : `src/sqge.js` = `sqge-006.js`, catalogue `modeles-006.json`, `tests/test-sqge.mjs` rejoue `tests-006.json` ; recette `tests/sqge/recette-006.mjs` (≈ 2 min) : 1 060/1 060, 1 913 lignes aux deux oracles, 219 756 contrôles. Exception 10v (v/10) pour mauvais facteur, a × b (addition), a + b (soustraction) : mauvais facteur 45,7 à 52,9 % des cas entiers dans les 4 sens ; aucune confusion > 70 % sauf la moitié (exception acceptée). Défaut : mm → cm, oubli montré à 95,7 %. `RETOUR-CLAUDE-SQGE-006.md`, `DEMANDE-SQGE-007.md`.
- Lot SQGE-007 v0.7 (PR #63) : `src/sqge.js` = `sqge-007.js`, catalogue `modeles-007.json`, `tests/test-sqge.mjs` rejoue `tests-007.json` (version 7) ; recette `tests/sqge/recette-007.mjs` (≈ 2 min 30, rejoue aussi les types `catalogue-reference`, `cardinalite`, `domaine`) : 1 260/1 260, 2 333 lignes aux deux oracles, 219 756 contrôles. mm → cm à deux familles (10a ou 100a mm) : oubli 65,42 %, facteur ≥ 44 % dans les 4 sens. Moitié (100 % « nombre lui-même ») : décision de Yan avant activation. `RETOUR-CLAUDE-SQGE-007.md`, `DEMANDE-SQGE-008.md` (dossier d'activation : mesures par classe, échantillon de relecture).
- **Prompt ChatGPT par lot** (décision de Yan, 7 déc. 2026) : Claude dépose `DEMANDE-…-NNN.md` + `PROMPT-…-NNN.md` (modèle `connaissances/sqge/PROMPT-MODELE.md` ; variables NNN, vX.Y, lot précédent ; structure 1 LIRE, 2 DÉCISIONS, 3 FAIRE, 4 DÉPOSER, 5 TERMINE) et donne à Yan une seule adresse raw du prompt. Décisions SQGE à rappeler : carrés exclus, N avec unité, formulation de R, moitié option A.

- **Échanges ChatGPT ↔ Claude** (6 déc. 2026, idée de Yan) : lots déposés décompressés dans `echanges/sqlq/<lot>/` ou `echanges/sqke/<lot>/` sur une branche + PR, validée par Yan ; retours et demandes de Claude toujours dans `connaissances/sqlq/` et `connaissances/passation/`. Mode d'emploi : `echanges/README.md`.

### Schémas illustrés (`docs/illustrations/`)
- Lot 8 fusionné (PR #36) : catalogue de 94 schémas. Lot 02 reconstruit (6 déc. 2026, `connaissances/RETOUR-CLAUDE-SCHEMAS-LOT-02.md`) : oreille et squelette remplacés par les versions de ChatGPT corrigées (numéros retirés), cœur, œil et dent conservés ; catalogue v 16, toujours 94 ; validé par Yan (CC0), PR #43 fusionnée. Dossier du lot 2 clos. ChatGPT dépose les nouveaux lots sur git (`echanges/README.md`) ; Claude compare au catalogue, contrôle les zones sur mobile, intègre. PR #32 et #34 obsolètes, à fermer sans fusion.

## Décisions de Yan (5-6 déc. 2026)
- Licences : connaissances publiées CC BY-NC 4.0 ; sources acceptées CC0, PDM, Licence Ouverte 2.0, CC BY 4.0 (BY-SA, NC, ND refusées).
- Lots SQKE 001 à 015 validés tels quels (classes et cas limites gardés comme proposés).
- SQLQ : contrat v1 validé, observation seulement ; lots 002, 003, 004 v1.1, 005, 006 v1.1, 007 et 008 validés tels quels et 009 validés (142 règles) ; extension de l'adaptateur aux formats G, A, C, O, X validée (6 déc.) ; abstention sur les accords dans tout V/F de français (faute volontaire possible).
- Contraintes permanentes : aucun appel IA, clé ou abonnement de plus ; déterministe et local ; rien publié sans accord de Yan.

## En attente / à trancher
- SQLQ : **affichage des constats** au parent (oui / non / comment) ; sort de **typ-006** (bruyant, environ 13 % des questions).
- SQLQ lot 005 (dictionnaire sémantique, 12 règles sem-*) : validé et fusionné (PR #25). Lot 006 v1.0 fusionné (PR #26), remplacé par la v1.1 (22 règles dis-*, PR #28 fusionnée) ; à trancher encore : distracteurs proposés depuis les confusions SQKE (étude dans RETOUR-CLAUDE-SQLQ-006.md). Lot 007 (explications, 10 règles exp-*) validé, PR #30. Lot 008 (S et N, exp-010 v2 sciences) validé, PR #33. Lot 009 (16 règles G, A, C, O, X) fusionné (PR #37) ; adaptateur étendu (trous, paires, categories, ordre, mots ; règles 009 seules sur ces formats, compteur `partielles`) fusionné (PR #38). Format exact des lignes de corpus dans le prompt de `echanges/README.md`. Lot 010 (9 règles Z, E, P) fusionné (PR #41, 151 règles) ; adaptateur étendu (legendes, zone + zonesSchema, phrase + langue ; règles 010 seules) en PR à valider. Tous les formats avec du texte sont désormais examinés (L, K hors périmètre définitif). Lot 011 (zon-003, leg-005, ora-001 v2 FR/EN/DE/ES/IT ; 153 règles) validé tel quel par Yan (PR #45, 6 déc. 2026) : zon-003 / leg-005 sur tout schéma, catalogue compris. Lot 012 intégré (PR à valider). Prochain : DEMANDE-SQLQ-013 (couverture SQKE élargie).
- SQKE : politique `fraction` du contrat v1.1 (accepter 1/2 pour 0,5 ?) non tranchée.
- SQKE (bilan, non lancées) : verser les sondes de recette (`/tmp/q3..q15.txt`, hors dépôt) dans le dépôt, `referentiel.js` partagé, contrat v1.1.
- Fiabilité : « J'avais juste » (réponse de l'enfant ajoutée aux réponses acceptées après accord du parent).

## Fichiers de passation (copies dans `/mnt/project-files/sqke/` et `/sqlq/`)
- SQKE : `connaissances/passation/RETOUR-CLAUDE-0NN.md`, `DEMANDE-LOT-0NN.md`.
- SQLQ : `connaissances/sqlq/RETOUR-CLAUDE-SQLQ-00N.md`, `DEMANDE-SQLQ-00N.md`, `A-REPRENDRE-00N.md`.
