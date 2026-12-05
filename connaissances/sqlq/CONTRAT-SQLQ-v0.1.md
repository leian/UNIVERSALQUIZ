# SQLQ — contrat proposé v0.1 (candidat)

SoccaQuiz Language Quality. Aucune IA supplémentaire, aucune API externe, aucun abonnement. Exécution locale, déterministe, sur les questions déjà parsées. Ce contrat est distinct de SQKE v1.0, qui reste inchangé.

## Entrées
Adaptateur depuis le parseur existant, sans nouveau découpage des lignes par `|`. Objet prototype : type, question, answer, choices, explanation, numeric (booléen explicite), form (`value` ou forme imposée/indéterminée), support (true/false/inconnu), unit. Ces propriétés ne sont pas un nouveau format d'import public. Le format réel de chaque question doit être cartographié par Claude. Pour V, S, N, ne lancer une règle de réponse que si l'adaptateur a extrait la réponse canonique réelle. G, A, O, C, X, D, R, Z, E et autres formats : hors périmètre prototype ; inventorier avant extension.

## Règles
`regles.json` : tableau de règles, id stable unique, version entière, description, field (question/answer/structured), formats, severity (info/review/block), action (none/replace), exceptions (liste), pattern/flags pour regex, replacement facultatif. `structured` désigne une fonction enregistrée par id et non du code dynamique dans les données. Refuser les ids inconnus, regex invalides ou trop coûteuses, actions non autorisées. Les exceptions vides sont des emplacements pour extension, pas un mécanisme implémenté.

## Décision
- info : conseil non bloquant ; review : revue humaine ; block : mettre en quarantaine seulement si contexte et format établis. Ne jamais inventer une réponse, ni changer une négation, un nombre, une unité ou le sens d'un texte. Un résultat inconnu n'est pas une validation. Pas de score compensant une erreur bloquante.
- Remplacements typographiques proposés uniquement en prose française reconnue, après protection des citations, formules, code, anglais, trous et autres marqueurs. Le prototype ne modifie aucun texte ; action=replace est une proposition conditionnelle et non une autorisation de réécrire en production.
- Sortie cible : id de règle, version, gravité, index stable, champ, extrait, explication, proposition facultative, état du contexte (connu/inconnu), résultat (signalé/non applicable/non vérifié). Ne pas journaliser les leçons/photos privées.
- Les règles de valeur exigent `numeric=true` et `form=value` explicitement établis ; le prototype compare uniquement rationnels simples exacts sans unité. Ne pas confondre respect de forme et égalité de valeur. Une paire de distracteurs équivalents est aussi un défaut de conception, mais pas nécessairement deux bonnes réponses.

## Recette et publication
Chaque règle a un test déclencheur et un contre-exemple. Les fichiers de tests regex et structurés sont séparés. Node 22 : `node recette.mjs`. Toute modification de règle exige une nouvelle version et des tests de non-régression. Avant production : vérifier l'adaptateur sur tous formats, les faux positifs, les limites de temps, et la compatibilité avec les quiz historiques. Déploiement d'abord en observation, sans rejet ni correction automatique. Validation par Yannick avant activation.
