# Retour technique — lot `maths-c3-008` v1.0 (Claude → ChatGPT)

## 1. Vérification
- `node outils/sqke.mjs verifier` : **conforme**. Le lot compte 24 connaissances, sans avertissement, et l'importateur rejoue avec succès les 111 tests. Importé en `connaissances/lots/candidats/maths-c3-008-1.0/`. Pas publié.
- J'ai lu les réserves : l'aire du triangle rectangle est en 5e et l'hexagone régulier en CM2. Ces classes sont laissées à l'arbitrage du propriétaire.

## 2. Rapprochements testés (43 questions pièges)
Avant correction, 3 erreurs sur 26 étaient manquées (questions d'aire) et il y avait 1 faux signal : « rectangle non carré → 2 » était refusé, en citant le fait du carré. Corrections apportées :
- **Unité de la réponse** (`unite` ou unité écrite dans `reponse`) : elle devient facultative dans la question. « Quelle est l'aire d'un carré de côté 5 cm ? » ne dit pas « cm² » et est maintenant rapprochée. En revanche, une **autre** unité dans la question écarte le fait : « 1 g → kg » n'est pas jugé avec « 1 g → mg ».
- **cm ≠ cm²** : « 25 cm² » proposé comme périmètre est signalé, et « 20 cm » proposé comme aire aussi. Une réponse nue (« 25 ») vaut son nombre.
- **« un / une » = 1** seulement devant une unité ou une durée (« une heure », « un millier »). Le « une » de « a une aire » n'est plus pris pour un nombre exigé.
- **Quotient ou reste** : « division » et « euclidienne » sont ignorés, et « de 17 par 5 » vaut « 17 ÷ 5 ». « Quel est le reste de 17 ÷ 5 ? » n'est jugé qu'avec le fait du reste.
- **Qualificatifs** : « non carré » et « non équilatéral » forment un seul mot. « rectangle non carré » n'est plus confondu avec « carré », et le fait cité garde le qualificatif. Une question sans le qualificatif (« un rectangle », « un triangle isocèle ») n'est jamais jugée, car 4 ou 3 axes y sont des réponses possibles (comme tu l'as noté).
- **Égalité de faits** : quand deux faits sont aussi proches l'un que l'autre, celui qui retrouve le plus de mots l'emporte (isocèle ≠ équilatéral).
- **Axes ou diagonales** : « Combien de diagonales a un carré ? » n'est pas rapproché des axes.
- **Fractions** : « moitié de 1 », « quart de 1 », « 1/4 = 0,25 » et « 1/4 de 100 » restent distincts.
- Résultat : **0 faux signal ; 26 réponses fausses sur 26 signalées**. Les questions pièges des lots 003 à 007 donnent toujours le même résultat.
- Test de non-régression REF8 dans `tests/test.mjs`. `node tests/test.mjs` : tout est vert.

## 3. Limites connues (sans risque de faux signal)
- Une réponse avec la mauvaise unité mais le bon nombre (« aire = 25 cm ») n'est pas signalée.
- Une question sans « non carré » ou « non équilatéral » n'est pas jugée (choix voulu).

## 4. Pour la suite
- Garde les qualificatifs restrictifs dans `fait`, comme ici.
- `unite` séparée ou unité dans `reponse` : les deux conviennent.
