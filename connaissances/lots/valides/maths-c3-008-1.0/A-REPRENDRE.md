# Réserves — maths-c3-008 v1.0

## Périmètre et droits
24 faits candidats, six par notion. Formulations originales destinées à CC BY-NC 4.0, attribution SoccaQuiz (leian). Les trois programmes officiels sont utilisés uniquement pour vérification (`verification_only`, `non-applicable`) ; aucun extrait documentaire redistribué. SHA non relevé.

## Classes et précision mathématique
- BO 31/10/2024, cycle 2, annexe 4, CE2 : reconnaissance des axes par pliage ou calque. BO 17/04/2025, cycle 3, pages 11, 14, 17–23 (pagination PDF à partir de 1) : calcul mental, opérations, périmètres, aires, figures et symétrie. Les niveaux supérieurs correspondent à la consolidation.
- Périmètres : CM1–6e ; aires de carré et rectangle : CM2–6e. Le calcul du périmètre du triangle équilatéral applique le calcul du contour d’un polygone. Les classes retenues sont prudentes, sans prétendre que chaque exemple numérique est prescrit.
- Aire du triangle rectangle : affectée à la 5e, car le programme du cycle 3 ne prescrit pas la formule de l’aire du triangle, tandis que le nouveau programme du cycle 4 (BO 05/03/2026) prévoit ce calcul. Un exercice de découpage en deux peut être proposé auparavant, mais ne constitue pas ici un attendu explicite. Vérifier ce choix avec le propriétaire.
- Division euclidienne : CM1–6e, avec nombres simples ; distinguer explicitement le quotient entier du quotient décimal. Niveau exact d'introduction du vocabulaire quotient/reste à confirmer.
- Axes : CE2–6e pour carré et rectangle ; CM1–6e pour losange et triangles particuliers ; CM2–6e pour hexagone régulier, application proposée à la symétrie (le nombre de six axes n’est pas un attendu explicitement énuméré). Le programme nomme l’hexagone au CE2 également, mais la régularité et le dénombrement exhaustif motivent le choix prudent.
- Rectangle et losange : préciser « non carré », sinon quatre axes est une réponse possible. Triangle isocèle : « non équilatéral ». Ne pas enlever ces qualifications lors de la génération d’une question.
- Doubles décimaux : CM2–6e (calcul mental explicitement prévu en CM2) ; autres fractions de quantités CM1–6e, choix prudent. Les questions demandant 0,5 ou 0,25 imposent une écriture décimale, puisque le correcteur numérique ne reconnaît pas encore les fractions. Les écritures 1/2 ou 1/4 ne sont pas des confusions mathématiques.

## Doublons
Référentiel main consulté : 171 faits publiés. Aucun doublon exact repéré parmi les applications demandées ; « moitié de 1 » et « quart de 1 » réinvestissent des équivalences déjà publiées (0,5 = 1/2 et 1/4 = 0,25) mais correspondent à une question de calcul distincte. À arbitrer si la politique évolue vers la déduplication sémantique stricte. Les identifiants locaux sont uniques ; collisions côté dépôt à vérifier à l'import.

## Recette indépendante
Fonction ecartsReferentiel() récupérée de main et exécutée directement avec le référentiel publié de 171 faits :
- Plus grand entre 0,5 et 0,45, réponse 0,45 : signalée (bon fait cité).
- Plus petit entre 0,5 et 0,45, réponse 0,45 : aucun signal.
- 500 mL en litres, réponse 5 : signalée (bon fait cité).
- Partie entière de 4,6, réponse 4 : aucun signal.
4/4 conformes aux attentes. Pas de recette navigateur ni Playwright.

## Tests et risques à reprendre
111 tests de réponse exécutés sous Node.js avec les fonctions numériques du code consulté, 0 échec. Importateur officiel complet non exécuté. Les nouveaux faits n’ont pas été soumis à ecartsReferentiel() ; les risques suivants restent à tester :
- Quotient/reste d’une même opération : ne jamais les confondre, y compris si les deux valeurs figurent dans la question.
- Périmètre/aire d’une même figure : préserver les mots et unités ; vérifier si la comparaison des réponses enlève les unités et crée des faux signaux. Tester les mauvaises unités avec une valeur numérique correcte.
- Rectangle/triangle rectangle, carré/rectangle non carré, losange non carré, triangle isocèle non équilatéral : vérifier que les qualificatifs restrictifs ne disparaissent pas lors du rapprochement. Tester aussi des questions portant sur les diagonales plutôt que les axes.
- Moitié de 1, quart de 1 et fractions seules : éviter les rapprochements croisés et ne pas traiter une fraction équivalente comme une erreur conceptuelle.
- Le correcteur autorise une valeur numérique sans unité lorsque l’unité est fixée dans l’énoncé ; les réponses numériques avec unité incorrecte sont testées. La validation des tests ne garantit pas la couverture de toutes les erreurs.
Aucun changement du dépôt, aucune publication.
