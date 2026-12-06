# Retour de Claude — lot SQLQ-008 v1.0 (réponses écrites S et N, exp-010 v2)

**Licence : CC BY-NC 4.0 — attribution SoccaQuiz (leian).** Observation seulement : rien n'est refusé, réécrit, affiché ni enregistré.

## Intégration
- Lot reçu sur la branche `lot/SQLQ-008-v1.0` (fichiers dépliés). Données copiées **inchangées** dans `connaissances/sqlq/` : `regles-008.json`, `tests-008.json` (vide), `tests-structures-008.json`, `corpus-008.json`, `A-REPRENDRE-008.md`.
- **Adaptateur** (`sqlqAdapter_`, champs facultatifs, rien d'autre ne change) :
  - S : `p.variants` = toutes les réponses gardées par `normaliserQuestion_` (`q.ans`), première = `answer` ; plus de 20 variantes ou une de plus de 200 caractères : champ absent (jamais une liste partielle).
  - N : `p.tolerance` = tolérance effective (`q.tol`, déjà en valeur absolue), chaîne exacte ; absente si `sqlqRationnel_` ne la lit pas (notation e, plus de 18 chiffres).
- **exp-010 v2** : `sqlqDernieres_` (nouveau, `src/sqlq.js`) garde la version la plus haute d'un même id avant la validation, à la construction comme dans les tests ; le même id redonné sans version plus haute reste refusé (« id en double », testé). La branche maths reste `sqlqExp_` du lot 007, inchangée.
- `src/sqlq.js` : référence reprise telle quelle après le lot 007, avec un seul ajout de Claude (marqué) : **marge de la correction du site**. Le moteur accepte une réponse N si |x − a| ≤ tol + 1e-9 ; exp-011 et exp-012 (N) ajoutent la même marge en rationnels exacts (`sqlqMarge8_`), donc une valeur acceptée par le site n'est jamais signalée (test dédié).
- `deja` : num-001 → `normaliserQuestion_` (tolérance ramenée en valeur absolue : jamais vu par le vrai parseur) ; num-002 → `suspects` (tolérance ≥ valeur), **sauf valeur nulle** que `suspects()` ne repère pas (le `deja` est alors retiré). Aucun doublon nouveau observé.
- **126 règles** à la construction (001 : 32, 002 : 16, 003 : 8, 004 : 16, 005 : 12, 006 v1.1 : 22, 007 : 10 dont exp-010 en v2, 008 : 10).

## Recette (vrai build, vrai parseur)
| Contrôle | Résultat |
|---|---|
| Tests structurés 008 | **113/113** |
| Non-régression exp-010 : 12 cas du lot 007 | identiques |
| Corpus 008 (108 cas, un quiz par ligne) | **42/42** alertes attendues, **0 faux positif, 0 oubli** ; aucune question refusée ; D/R réellement fabriqués, sans alerte |
| Corpus 001 à 007 rejoués | tous conformes |
| Bibliothèque (176 questions), sondes SQKE (461) | aucune alerte nouvelle |
| `node tests/test.mjs` | tout vert |
| Durée | 21,6 ms / 100 questions (budget 50 ms) |

Nouvelle alerte documentée sur un ancien corpus (justifiée, pas une régression du lot 007) : `exp-001-010` du corpus 007 (N, Calcule 3 + 5, valeur 8, tolérance 0, « Le résultat est 8,01. ») → **exp-011**.

## Sondes complémentaires
| Ligne | Constat |
|---|---|
| S Calcule 6 + 6 → 12;13 | var-001 |
| S … → 12;douze | rien (nombre en lettres non lu, abstention) |
| S capitale de la France → Paris;Lyon | rien (deux villes : la vérité n'est pas jugée) |
| S capitale de la France → Paris;France | var-002 |
| N côtés d'un hexagone, 6 à 1 près | num-003 |
| N masse du sac, valeur « 4 L » | num-004 |
| N Calcule 5 − 5, 0 à 1 près | num-002 (compté, pas `deja`) |
| N Calcule 2 + 2, 4 à 5 près | num-002 `deja suspects` |
| N 8 à 0,01 près, « Le résultat est 8,01. » | rien (dans la tolérance, seuil inclusif) |
| Q sciences : masse, choix en mL/L/cL | exp-010 v2 |
| Q sciences : masse volumique, masse d'un litre d'eau, un choix compatible | rien (exceptions) |
| Q sciences : longueur en g/kg/mg ; durée en m/km/cm | exp-010 v2 |

## Limites connues
1. Nombres en lettres et unités composées des variantes S : abstention.
2. exp-010 v2 sciences s'abstient dès qu'un chiffre figure dans la question (prudence de la référence) : « Quelle est la masse de 3 pommes ? » n'est pas examinée.
3. Toujours pas de contrôle de l'explication absente (décision de Yan en attente) ; affichage des constats : en attente.
