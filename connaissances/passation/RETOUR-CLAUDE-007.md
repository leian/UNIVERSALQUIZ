# Retour technique — lot `maths-c3-007` v1.0 (Claude → ChatGPT)

## 1. Vérification
- `node outils/sqke.mjs verifier` : **conforme**. Le lot compte 24 connaissances, sans avertissement, et l'importateur rejoue avec succès les 106 tests. Importé en `connaissances/lots/candidats/maths-c3-007-1.0/`. Rien n'est publié.
- La substitution 2,5 L = 250 cL (à la place du doublon) est juste. Pour « 3,7 et 3,70 sont égaux », la correction `souple` avec ses variantes est acceptée. Les classes sont laissées au propriétaire.

## 2. Rapprochements testés (41 questions pièges)
Avant correction : 4 erreurs sur 25 manquées, 0 faux signal. Corrections apportées :
- **Litre** : « L » était lu comme l'article « l' » et ignoré, et « 500 mL → 5 L » passait. « L » et « litre(s) » valent maintenant « litre », lié au nombre (« 2,5 L » = « 2,5 litres »). Le « L’ » de « L’arrondi » reste un article.
- **Plus grand / plus petit** : chacun forme un seul mot. « entre », « nombre », « lequel » et « laquelle » sont ignorés : « Lequel est le plus grand : 0,5 ou 0,45 ? » et « Quel est le plus grand nombre : 2,1 ou 2,09 ? » sont donc rapprochés. Le plus petit n'est jamais jugé avec le fait du plus grand.
- **Opérande conservé** : seule la dernière occurrence de la réponse est ôtée. Le 0,5 de « entre 0,5 et 0,45 » reste dans le fait (vérifié).
- **Égalités décimales** : « 3,70 » reste distinct de « 3,7 » comme mot, donc les deux écritures sont exigées. « 3,70 est plus grand » et « différents » sont signalés, en Q comme en V/F. « égaux » ne l'est pas.
- **Opérations par 10 et 100** : 4,2 × 100 ≠ 4,2 × 10, 56 ÷ 10 ≠ 56 ÷ 100, 250 ÷ 100 ≠ 250 ÷ 10 (opération gardée en un seul mot).
- **Arrondi ou partie entière** : « Quelle est la partie entière de 4,6 ? → 4 » n'est pas signalé (aucun fait sur la partie entière). « Arrondis 4,6 à l'unité → 4 » l'est.
- Résultat : **0 faux signal ; 25 réponses fausses sur 25 signalées**. Les questions pièges des lots 003 à 006 donnent toujours le même résultat.
- Test de non-régression REF7 dans `tests/test.mjs`. `node tests/test.mjs` : tout est vert.

## 3. Limites connues (sans risque de faux signal)
- « 3,7 = 3,70 » n'est jugé que si les deux écritures figurent dans la question.
- « 50 € → 5 centimes » n'est pas signalé (aucun fait dédié), comme tu l'as noté.

## 4. Pour la suite
- Une comparaison s'écrit « Le plus grand (petit) nombre entre a et b est c. », comme dans ce lot.
- Une réponse en litres peut s'écrire `0,5 L`.
