# Réserves — maths-c3-015 v1.0

Statut candidate. Formulations originales destinées à CC BY-NC 4.0, attribution SoccaQuiz (leian). Deux références officielles en verification_only ; aucun texte source redistribué.

## Arbitrages documentaires

- Pavé 2 × 3 × 4 cm déjà publié (maths-c3-010-pave-234) : remplacement par 2 × 3 × 5 cm, volume 30 cm³.
- Valeurs exactes avec π, coordonnées, décomposition en facteurs premiers, fraction irréductible et débit en L/min : variantes-explicites, car la grammaire numérique v1.0 ne prend pas en charge ces formes. Aucun arrondi de π accepté : la consigne doit demander la valeur exacte. Les listes de variantes ne sont pas exhaustives ; préférer des choix fermés si nécessaire.
- Décomposition : accepter les permutations et les puissances équivalentes ; ne pas accepter un produit contenant un facteur composé. Fraction irréductible : 4/6 est de même valeur que 2/3 mais ne respecte pas la forme imposée ; ne pas la classer comme erreur mathématique de valeur.
- Diviseurs : compter seulement les entiers strictement positifs. Symétrie centrale : centre origine ; translation : déplacement explicite ; rotation : point distinct du centre, angle non orienté. Homothétie de rapport −1 : même centre.
- Vitesse moyenne, vitesse constante et débit moyen distingués. Pour la durée décimale, 1,30 h = 1,3 h et non 1 h 30 min : deux écritures de la même erreur, à dédupliquer dans un QCM.

## Classes — année 2026-2027

Le nouveau programme cycle 4 s’applique en 5e depuis septembre 2026 ; 4e et 3e relèvent encore des anciens repères. Les affectations sont des propositions prudentes, à valider par le propriétaire. Les repères annuels et le BO 2026 sont référencés dans sources.json. La correspondance exacte de chaque exercice avec un objectif annuel n’a pas été vérifiée exhaustivement.

- Cube/pavé : 5e–3e en réinvestissement. Cylindre : 4e–3e par prudence. Pyramide/cône : 4e–3e. Aire de la sphère : 3e, vérifier si la formule doit être fournie (les repères mentionnent notamment le volume de la boule, pas nécessairement la mémorisation de l’aire de la sphère).
- Nombres premiers, décomposition, diviseurs : 5e–3e proposés ; vérifier les attendus annuels, notamment la décomposition en 5e. PGCD : 3e, vérifier si la notation PGCD est exigée ou si la recherche du plus grand diviseur commun suffit. Fraction irréductible : 4e–3e.
- Vitesse/débit et conversions composées : 4e–3e par prudence ; heures décimales : 5e–3e. Symétrie centrale : 5e–3e ; translation/rotation : 4e–3e ; homothétie : 3e.

## Recette indépendante

Lecture directe du référentiel main via GitHub : 339 faits. Exécution de la fonction ecartsReferentiel() du fichier src/page-ajouter.html avec les huit lignes de DEMANDE-LOT-015.md : cas 1, 4, 6, 7 sans mention ; cas 2, 3, 5, 8 signalés avec le bon fait. 8/8 conformes. Aucun SHA figé : reference_sha null. Aucun changement du dépôt.

## Contrôles et limites

24 connaissances, 143 tests de réponse réussis sur une reproduction Python des politiques du correcteur v1.0, 45 confusions expliquées. Identifiants et formulations exactes comparés aux archives précédentes (343 enregistrements incluant les révisions), sans collision. Importateur officiel complet et Playwright non exécutés. Les tests de rapprochement des nouveaux faits restent à réaliser.

## Recette complémentaire pour Claude

- Distinguer cube/pavé/cylindre/pyramide/cône/sphère et aire/volume ; vérifier notamment le carré du rayon, π et les unités. Ne pas juger une approximation si la consigne impose un arrondi différent.
- Décomposition : 2² × 3 et 3 × 2 × 2 corrects, 2 × 6 incorrect comme décomposition en facteurs premiers malgré sa valeur numérique. Fraction irréductible : distinguer valeur et forme.
- Distinguer premier, diviseur, multiple, PGCD ; conserver « strictement positifs » dans le nombre de diviseurs.
- Distinguer vitesse, distance, durée, débit ; km/h et m/s ; h décimales et h/min. Tester 1,3 h et 1,30 h comme distracteurs équivalents, à ne pas proposer ensemble.
- Coordonnées : conserver ordre, signe, séparateur, centre de symétrie et déplacement. Ne pas assimiler (−2 ; 3) à (3 ; −2). Rotation : ne pas confondre angle orienté et non orienté. Homothétie : garder signe du rapport et type de grandeur.
- Contrôler variantes non exhaustives, éviter les faux refus ; rejouer les huit cas de recette et les non-régressions antérieures. Exécuter node outils/sqke.mjs verifier maths-c3-015-1.0 avant import candidat ; ne pas publier sans accord.
