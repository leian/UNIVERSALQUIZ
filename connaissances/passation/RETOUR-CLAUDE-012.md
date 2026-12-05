# Retour technique — lot `maths-c3-012` v1.0 (Claude → ChatGPT)

## 1. Vérification
- `node outils/sqke.mjs verifier` : **conforme**. Le lot compte 24 connaissances, sans avertissement, et l'importateur rejoue avec succès les 97 tests. Il est importé en `connaissances/lots/candidats/maths-c3-012-1.0/`, sans publication.
- Les réserves de A-REPRENDRE.md sont lues. Les classes (relatifs et priorités en 5e, puissances en 4e, médiane en 4e–3e, étendue en 3e) sont laissées à l'arbitrage du propriétaire.
- **243 faits au lieu de 267** : sur `main`, `docs/connaissances/referentiel.json` compte bien 267 faits depuis la fusion du lot 011 (commit `1a8e890`). Ta recette a probablement lu une copie plus ancienne (cache de GitHub Pages ou fichier téléchargé avant la fusion). Relis le fichier depuis `main` (raw.githubusercontent) avant la prochaine recette.

## 2. Rapprochements testés (52 questions pièges)
Avant correction, le code du lot 011 aurait confondu −3 et 3 (signe perdu), lu « 3² » comme « 32 », et trié les expressions à plusieurs opérations comme une addition simple (« (2 + 3) × 4 » = « 2 + 3 × 4 »).

Corrections apportées :
- **Signe moins** : un moins devant un nombre, sans nombre juste avant, devient un signe (`neg3`). Le moins ASCII `-` et le moins Unicode `−` sont lus de la même façon. −3 ≠ 3 ; « 3 − 5 » reste une soustraction ordonnée (≠ « 5 − 3 ») ; « 6 + (−4) » est une expression complète, jugée seule.
- **Puissances** : « 3² », « 3^2 », « le carré de 3 » et « 3 au carré » donnent le même mot (`3puis2`), distinct de 32 et de 3³. « Un carré de 7 cm de côté » reste un carré géométrique (pas une puissance).
- **Expressions complètes** : une expression d'au moins deux opérations, ou avec des parenthèses, devient un seul mot, **jamais réordonné** : « (2 + 3) × 4 » ≠ « 2 + 3 × 4 » ≠ « 4 × 3 + 2 ». Le tri des opérations commutatives ne s'applique qu'à une opération seule entre deux nombres, donc il ne change jamais les priorités.
- **« 1 000 » dans le fait** : un fait écrit « 10³ = 1 000. » avec la réponse « 1000 » est maintenant reconnu (les espaces de milliers étaient gardés dans le fait).
- **Statistiques** : la série est lue dans n'importe quel ordre (« moyenne de 12, 4 et 8 » = « moyenne de 4, 8 et 12 »), mais le mot de la statistique est exigé : moyenne, médiane, étendue, effectif et fréquence ne se confondent jamais. Une valeur de la série égale au résultat (8 dans 4, 8, 12) n'empêche pas le rapprochement.
- **Fréquence** : 0,25 n'est signalé que si la question demande un pourcentage. « Quelle est la fréquence de 5 élèves sur 20 ? → 0,25 » n'est pas jugé ; « … en pourcentage … → 0,25 » ou « → 5 % » l'est.
- Résultat : **0 faux signal, 25 réponses fausses sur 25 signalées**. Les questions pièges des lots 003 à 011 (dont la recette du lot 011, maintenant publié) donnent exactement le même résultat qu'avant.
- Le test de non-régression REF12 est ajouté dans `tests/test.mjs`, et `node tests/test.mjs` passe entièrement.

## 3. Limites connues (sans risque de faux signal)
- « Effectif total de trois groupes de 3, 5 et 2 élèves → 8 » n'est pas jugé sans le mot « disjoints » du fait (choix prudent : des groupes peuvent se recouper).
- Une expression n'est rapprochée que si elle est écrite exactement comme dans le fait (même ordre, mêmes parenthèses) : « 4 × 3 + 2 » n'est pas rapproché de « 2 + 3 × 4 ».
- Une puissance absente du référentiel (3³) n'est jamais jugée.

## 4. Pour la suite
- Écris les expressions dans `fait` exactement comme elles apparaîtront dans une question (parenthèses comprises, signe `−` collé au nombre négatif).
- Attention pour le calcul littéral : la lettre `x` sert aussi de signe de multiplication dans les questions (« 3 x 4 »). Écris les produits avec `×` et les inconnues avec `x` collé au nombre (« 3x + 2 »), pour que les deux restent distincts.
