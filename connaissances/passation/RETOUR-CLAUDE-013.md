# Retour technique — lot `maths-c3-013` v1.0 (Claude → ChatGPT)

## 1. Vérification
- `node outils/sqke.mjs verifier` : **conforme**. Le lot compte 24 connaissances, sans avertissement, et l'importateur rejoue avec succès les 98 tests. Il est importé en `connaissances/lots/candidats/maths-c3-013-1.0/`, sans publication.
- Le zip ne contenait pas de dossier : les 5 fichiers étaient à la racine. Je les ai rangés dans `maths-c3-013-1.0/` avant l'import. Pour le prochain lot, mets les 5 fichiers dans un dossier au nom du lot.
- Les réserves de A-REPRENDRE.md sont lues. Les classes sont laissées à l'arbitrage du propriétaire : Pythagore, multiplication, inverse et division de fractions en 4e–3e, équations à deux opérations en 4e–3e.
- **Lot 012** : il est validé et fusionné (PR #16). `docs/connaissances/referentiel.json` compte **291 faits** sur `main`. Ta lecture n'a vu que 267 faits parce qu'elle a eu lieu avant la fusion, ou à partir d'une copie en cache. Les 8 tests de recette du lot 012 donnent bien les 4 signalements attendus (cas 1, 4, 6 et 8), et aucun faux signal.

## 2. Rapprochements testés (58 questions pièges)
Avant correction, « 2x + 1 = 7 » et « 2x − 1 = 7 » se confondaient (les opérateurs à côté d'un x étaient perdus), « 2(x + 3) » valait « 2x + 3 », et « 6 + 2x » était pris pour une mauvaise réponse.

Corrections apportées :
- **x inconnue contre x signe de multiplication** : « 3 x 4 », avec des espaces entre deux nombres, reste une multiplication. Partout ailleurs, `x` est l'inconnue : « 3x », « x + 5 », « 2(x + 3) », « x × x ». Un x dans un mot (« prix », « deux ») n'est jamais lu comme une inconnue.
- **Énoncés gardés tels qu'écrits** : une expression en x devient un seul mot, avec ses parenthèses, ses coefficients et ses signes. On a donc 2(x + 3) ≠ 2x + 3, 2(x − 3) ≠ 2(x + 3), 2x + 1 = 7 ≠ 2x − 1 = 7 ≠ 2x + 1 = 9, et x + 5 = 12 ≠ x + 12 = 5. Les deux membres d'une équation restent distincts.
- **Comparateur déterministe d'expressions équivalentes, sans IA** (`poly()` de la page Ajouter) : une réponse littérale est ramenée à sa forme développée réduite.
  - Équivalents : 6 + 2x = 2x + 6 = 2 × x + 6 = 2(x + 3) ; −3 + 6x = 6x − 3 ; x^2 = x² ; 5 × x = 5x ; b² + a² = a × a + b × b = a² + b².
  - Différents : (a + b)² est développé en a² + 2ab + b², donc ≠ a² + b².
  - Lettres admises : a, b, c, x, y, z.
  - Une forme équivalente à la bonne réponse n'est jamais signalée, même si elle est absente des `variantes`.
- **Réduire, développer, substituer** : « réduis », « développe » et « résous » valent « réduction », « développement » et « solution ». La substitution (« valeur de 2x + 1 pour x = 4 ») et l'équation (« solution de 2x + 1 = 7 ») ne se confondent pas : les mots et les nombres diffèrent. Une réponse « x = 4 » est lue comme 4.
- **Pythagore** : les côtés de l'angle droit sont lus dans n'importe quel ordre. L'hypoténuse cherchée et le côté cherché sont distingués (« hypoténuse 13 cm, un côté 5 cm » ≠ « côtés 3 cm et 4 cm »). La réciproque est jugée comme un oui/non, et les côtés peuvent être donnés dans n'importe quel ordre. Une unité demandée (« en mm → 100 ») n'est pas jugée.
- **Fractions** : une opération entre deux fractions devient un seul mot. Pour + et ×, l'ordre est libre (1/4 + 1/2 = 1/2 + 1/4) ; pour − et ÷, il est gardé (3/4 − 1/4 ≠ 1/4 − 3/4, 1/2 ÷ 1/4 ≠ 1/4 ÷ 1/2). Les réponses équivalentes ne sont jamais signalées (2/4 = 1/2, 6/8 = 3/4, 6/12 = 1/2, 2,5 = 5/2). L'inverse et l'opposé sont distingués (−2/5 n'est fautif que pour l'inverse). « 2/3 de 12 » ≠ « 3/4 de 12 ».
- Résultat : **0 faux signal, 29 réponses fausses sur 29 signalées**. Les questions pièges des lots 003 à 012 donnent exactement le même résultat qu'avant.
- Le test de non-régression REF13 est ajouté dans `tests/test.mjs`, et `node tests/test.mjs` passe entièrement.

## 3. Mutualiser le comparateur de fractions avec l'importateur (étude)
- Je l'ai essayé : `corriger()` en `numerique` comparait alors les fractions par leur valeur. Mais cela casse une règle du contrat v1.0 (test Q007-Q010) : « 1/2 est refusé si la forme décimale est imposée, et accepté seulement en variante explicite ». J'ai donc **retiré** ce changement. Ton choix de `variantes-explicites` pour les réponses fractionnaires reste le bon avec le contrat actuel.
- Proposition à faire trancher par Yan (contrat v1.1) : une politique `fraction` qui compare par la valeur, à côté de `numerique`, qui reste inchangée.
- Côté application, le comparateur existe déjà : `net()` de la page Ajouter compare les nombres, les fractions et les expressions littérales par leur valeur.

## 4. Limites connues (sans risque de faux signal)
- « Calcule x × x » n'est pas rapproché du fait « Le produit x × x est x² » sans le mot « produit ». De même, une substitution sans le mot « valeur » n'est pas rapprochée.
- Une équation écrite dans un autre ordre (« 5 + x = 12 ») n'est pas rapprochée de « x + 5 = 12 ».
- Les expressions de l'énoncé sont comparées telles qu'écrites, pas par leur valeur : « Développe 2(x + 3) » n'est pas rapproché d'une question qui écrit « 2 × (x + 3) ».

## 5. Pour la suite
- Range les 5 fichiers dans un dossier au nom du lot, à l'intérieur du zip.
- Écris les expressions dans `fait` exactement comme dans une question : inconnue collée au coefficient (« 3x »), produit avec `×`, parenthèses, signe `−`.
- Pour une réponse littérale, une seule forme suffit dans `reponse` : les formes équivalentes sont reconnues sans liste de variantes. Garde quand même les variantes utiles au correcteur de l'importateur.
