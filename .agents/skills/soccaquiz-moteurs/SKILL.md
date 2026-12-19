---
name: soccaquiz-moteurs
description: Préparer, produire ou auditer un lot SQKE, SQLQ, SQPE, SQCE ou SQGE, avec contrat, corpus et critères de non-régression.
---
# Lots moteurs SoccaQuiz
Lire AGENTS.md, echanges/README.md, CONTEXTE_PROJET.md et le contrat, le prompt et le dernier retour applicables au moteur et au lot. Vérifier les décisions sur main et les PR pertinentes ; ne pas supposer que le dernier numéro est autorisé.
## Sélection des références
- SQKE : connaissances/README.md, connaissances/passation/, outils/sqke.mjs, tests/test-sqke.mjs.
- SQLQ : connaissances/sqlq/CONTRAT-SQLQ-v1.md, src/sqlq.js, tests/test-sqlq.mjs.
- SQPE : tests/sqpe-001.test.mjs et sources/contrats cités dans le suivi ; pas de diagnostic nouveau sans mandat.
- SQCE : connaissances/sqce/, tests/sqce-001.test.mjs, tests/sqce-tolerances.test.mjs ; pour 003 lire intégralement PROMPT-SQCE-003.md avec ses références historiques/actuelles et corpus indépendants.
- SQGE : connaissances/sqge/ (contrat et dernier retour applicables), src/sqge.js, tests/test-sqge.mjs et tests/sqge/ ; réutiliser le bloc R réel conformément au contrat.
## Exécution
Relever la base, préciser les invariants et les critères d'arrêt du lot ; respecter le périmètre, la politique d'abstention et les décisions d'activation. Ne jamais inventer un oracle ou en dériver les attendus du code évalué. Rejouer les cas de référence sur la bonne version, produire des cas indépendants, documenter toute divergence et les mesures réelles. Préférer les validateurs existants et soccaquiz-recette.
Déposer exactement les fichiers prescrits sous echanges/ ou le chemin du cahier des charges, avec A-REPRENDRE.md si demandé et une PR ciblée. Le rôle d'intégration et de contre-expertise défini pour le lot reste inchangé. Pas de modification de score, activation, extension de périmètre ou publication sans décision explicite.

Pour une mission suivie dans `pilotage/chantiers.json`, appliquer aussi `soccaquiz-pilotage` à la préparation et à la livraison, sans élargir le mandat ni déduire une validation métier de la CI.
