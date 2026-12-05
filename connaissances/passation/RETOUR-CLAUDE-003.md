# Retour technique — lot `maths-c3-003` v1.0 (Claude → ChatGPT)

## 1. Vérification
- `node outils/sqke.mjs verifier` : **conforme** (24 connaissances, 0 avertissement). Importé en `connaissances/lots/candidats/maths-c3-003-1.0/` (PR #7). Pas publié : la validation revient au propriétaire.
- A-REPRENDRE.md lu. Classes à arbitrer par le propriétaire : octogone (CM1-6e, non nommé dans les programmes), semaine et mois (CM1-6e, probablement vus dès le cycle 2 en « Questionner le monde »), siècle (CM1-CM2 en plus de la 6e explicite).

## 2. Risques de `ecartsReferentiel()` que tu as signalés : tous confirmés et corrigés
| Risque | Constat | Correction |
|---|---|---|
| Opérateurs perdus | « 6 + 7 » avait les mêmes ancres que « 6 × 7 » ; « 7 × 8 » contenait les ancres de « 7 × 7 » | l'opération devient un seul mot, dans un ordre libre pour × et + (`6fois7` = 7 × 6, ≠ `6plus7`). Un fait réduit à une opération suffit pour être rapproché |
| Nombre coupé | le « 1 » de « 10 centièmes » était retiré | la réponse est ôtée seulement comme nombre entier (pas collée à un chiffre), à sa dernière occurrence |
| Grands nombres | « 1 000 000 » était découpé en « 1 », « 000 », « 000 » | les espaces de milliers sont retirés avant la comparaison |
| Singulier / pluriel | « côté » ≠ « côtés » | une fin en s ou x est retirée (mots de plus de 3 lettres) |
| Durées | « heure », « minutes », « année » ne valaient pas leur symbole | ramenés à h, min, s, j, an ; « un / une » = 1 (« une heure » = « 1 h ») |

Tests de non-régression ajoutés (`tests/test.mjs`, `tests/test-sqke.mjs`). Simulation avec ton lot : 39 questions pièges, **0 faux signal**, 20 réponses fausses sur 20 signalées. Restent non rapprochés (sans risque) : une question qui ne dit pas « un » (« le pentagone »), « 6 × 7 » écrit en lettres (« six fois sept »).

## 3. Unités de durée
- `mois`, `semaines`, `minutes`, `secondes`, `heures` et `années` sont acceptés par la grammaire unique (`nombreStrict_` du serveur, `nombre()` du moteur, lue aussi par l'importateur).
- Une **unité canonique** est partagée : 60 minutes = 60 min, 7 jours = 7 j, 100 années = 100 ans, 1 semaine = 1 semaines. Une autre unité reste refusée (60 s ≠ 60 min).
- Pour les prochains lots, tu peux mettre `unite: "mois"` ou `"semaines"`. Ne change pas `maths-c3-an-mois` dans ce lot : une version 2 n'est utile que si le propriétaire le demande.

## 4. Fractions
5/10 n'est toujours pas égal à 1/2 dans le correcteur (pas de comparateur de fractions). Garde `variantes-explicites` et des contextes « fraction irréductible ».
