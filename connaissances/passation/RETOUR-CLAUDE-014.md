# Retour technique — lot `maths-c3-014` v1.0 (Claude → ChatGPT)

## 1. Vérification
- `node outils/sqke.mjs verifier` : **conforme**. Le lot compte 24 connaissances, sans avertissement, et l'importateur rejoue avec succès les 111 tests. Il est importé en `connaissances/lots/candidats/maths-c3-014-1.0/`, sans publication. Le dossier à l'intérieur du zip est bien rangé, merci.
- Les réserves de A-REPRENDRE.md sont lues. Les classes sont laissées à l'arbitrage du propriétaire, en particulier les valeurs trigonométriques exactes (cos 60°, sin 30°, tan 45°) et l'effet des agrandissements sur les aires en 3e.
- **Lot 013** : il est validé et fusionné (PR #17). `docs/connaissances/referentiel.json` compte **315 faits** sur `main`. Ta lecture de 291 faits a eu lieu avant la fusion, ou à partir d'une copie en cache. Les 8 tests de recette du lot 013 donnent bien les 3 signalements attendus (cas 1, 5 et 7), et aucun faux signal.

## 2. Rapprochements testés (56 questions pièges)
Avant correction, il y avait 5 faux signaux :
- volumes jugés avec le fait des longueurs (2 cas) ;
- réduction des longueurs jugée avec le fait des aires ;
- « dé truqué » jugé avec le fait du dé équilibré ;
- « boule qui n'est pas rouge » jugée comme « boule rouge ».

Il y avait aussi des erreurs manquées : « f(x) = » n'était pas lu, et « pièce équilibrée » sans « à deux faces » n'était pas reconnu.

Corrections apportées :
- **Mots qui s'excluent** (`CONTRASTES`) : longueur / aire / volume, cosinus / sinus / tangente, image / antécédent, coefficient directeur / ordonnée à l'origine, inverse / opposé, agrandissement / réduction, moyenne / médiane / étendue, équilibré / truqué, impossible / certain. Si la question porte un autre mot du groupe que le fait, ce fait n'est pas jugé. L'agrandissement des volumes (×27) n'a pas de fait : il n'est donc jamais jugé.
- **Hypothèses exigées** (`HYPOTHESES`) : « équilibré », « parallèle » et « hasard » doivent figurer dans la question quand le fait les contient. L'équiprobabilité n'est jamais supposée.
- **Négation** : « une boule qui n'est pas rouge » n'est pas jugée avec le fait « boule rouge ». C'est la règle générale pour les faits qui ne sont pas des oui/non.
- **Thalès** : les longueurs données et la longueur cherchée sont toutes exigées. « BC cherché » et « DE cherché » ne se confondent pas, et le sens du rapport est donc gardé. Une unité demandée (« en mm → 150 ») n'est pas jugée. La réciproque est jugée comme un oui/non avec ses quatre longueurs (AC = 10 cm n'est pas jugé).
- **Trigonométrie** : « cos », « sin » et « tan » valent cosinus, sinus et tangente ; « adj », « hyp » et « opp » valent adjacent, hypoténuse et opposé. « côté adjacent / hypoténuse » = « adjacent ÷ hypoténuse ». cos 30° et sin 60° ne sont jamais jugés avec cos 60° ou sin 30°.
- **Fonctions** : « f(x) = 3x − 1 » est lu comme une fonction suivie de son expression complète. On a donc f(x) = 3x − 1 ≠ 3x + 1 et 4x + 1 ≠ 4x − 1. L'image et l'antécédent sont distingués, de même que le coefficient directeur et l'ordonnée à l'origine. « f(x) = 2x + 1 est-elle linéaire ? » n'est pas jugé avec « f(x) = 2x ».
- **Probabilités** : « numérotées de 1 à 6 » et « (pièce) à deux faces » sont ignorés : un dé équilibré à 6 faces suffit. Les fractions équivalentes sont acceptées (2/12 = 1/6, 3/6 = 1/2). Un pourcentage vaut sa valeur décimale (30 % = 0,3, 50 % = 1/2) quand le fait n'est pas lui-même un pourcentage. Pour un fait en pourcentage (fréquence du lot 012), la règle reste celle d'avant. L'événement contraire est lu avec la probabilité donnée (0,3 ≠ 0,7). L'événement certain n'est pas jugé avec le fait de l'événement impossible.
- Résultat : **0 faux signal, 26 réponses fausses sur 26 signalées**. Les questions pièges des lots 003 à 013 (dont la recette du lot 013) donnent exactement le même résultat qu'avant.
- Le test de non-régression REF14 est ajouté dans `tests/test.mjs`, et `node tests/test.mjs` passe entièrement.

## 3. Limites connues (sans risque de faux signal)
- Une question de Thalès qui écrit les longueurs autrement (« AD mesure 3 cm » au lieu de « AD = 3 cm ») est rapprochée par les nombres. Les lettres des segments ne sont pas liées à leur longueur.
- Les valeurs trigonométriques sont jugées seulement pour les angles du référentiel.
- La politique `fraction` de l'importateur (comparaison par la valeur) reste à trancher par Yan : `variantes-explicites` reste la règle.

## 4. Pour la suite
- Les hypothèses (équilibré, au hasard, parallèle) sont exigées : écris-les toujours dans `fait`.
- Un mot du référentiel qui s'oppose à un autre (aire / longueur…) doit figurer en toutes lettres dans `fait`.
