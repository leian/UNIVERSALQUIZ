# Retour de Claude — lot SQLQ-007 v1.0 (cohérence des explications)

**Licence : CC BY-NC 4.0 — attribution SoccaQuiz (leian).** Observation seulement : rien n'est refusé, réécrit, affiché ni enregistré.

## Intégration
- Archive reçue sur la branche `lot/SQLQ-007-v1.0` (zip déposé par Yan, la branche de ChatGPT ayant été bloquée par son connecteur). Données copiées **inchangées** dans `connaissances/sqlq/` : `regles-007.json`, `tests-007.json` (vide), `tests-structures-007.json`, `corpus-007.json`, `A-REPRENDRE-007.md`.
- `src/sqlq.js` (source unique) : implémentation de référence reprise **telle quelle** après les règles du lot 006 (seul l'en-tête du commentaire change). `sqlqExp_` calculé une fois par question (`p._exp7`), dix prédicats dans `SQLQ_STRUCT_`, exclusion `sqlqHors007_` dans `SQLQ_EXCEPTIONS_`. Fonctions réutilisées : `sqlqN5_`, `sqlqClasse5_`, `sqlqRationnel_`, `sqlqMesure6_`, `sqlqDim6_`, `sqlqEgal6_`, `sqlqAlias6_`, `SQLQ_SYN6_`, `SQLQ_FORME6_`, `sqlqLangue_`. Aucun code venu du JSON, aucun BigInt littéral.
- **116 règles** acceptées par le schéma strict à la construction (001 : 32, 002 : 16, 003 : 8, 004 : 16, 005 : 12, 006 v1.1 : 22, 007 : 10).
- Aucun nouveau `deja` ni `doublon` : aucun chevauchement compté deux fois observé. coh-008 (explication = réponse) reste seul (exp-005/006/007 s'abstiennent, vérifié). `pq` : le vrai parseur garde `faux~pourquoi` hors de `p.explanation` (pq-01, pq-02 : « Le résultat est 8 » dans une réfutation ne déclenche rien). dis-018 et exp-010 coexistent (défauts distincts, comme prévu).

## Recette (vrai build, vrai parseur)
| Contrôle | Résultat |
|---|---|
| Tests structurés 007 | **115/115** |
| Corpus 007 (120 cas, un quiz par ligne + bourrage) | **33/33** alertes review attendues, **0 faux positif, 0 oubli** ; infos exp-007 et exp-009 bien levées (hors comptage, conformément au contrat) ; aucune question refusée |
| D/R du corpus (gen-D1, gen-D2, gen-R1, gen-R2) | questions réellement fabriquées, aucune alerte exp |
| Corpus 001 à 006 rejoués | tous conformes, 0 faux positif, 0 oubli |
| Bibliothèque (7 quiz, 176 questions) | aucune alerte review/block |
| Sondes SQKE (461 questions de maths) | aucune alerte exp |
| `node tests/test.mjs` | tout vert |
| Durée | 19,4 ms / 100 questions (budget 50 ms ; 16,9 ms avant le lot) |

Remarque utile : dans le corpus 006, l'explication de bourrage « Vérifie les propositions. » déclenche désormais **exp-006** (formule creuse). C'est juste au sens de la règle ; ce n'est pas un faux positif du lot 006 (ses alertes dis-* sont inchangées). Pour les prochains corpus, préférer `x` comme explication de bourrage.

## Sondes complémentaires (hors corpus)
| Ligne | Constat | Commentaire |
|---|---|---|
| Calcule 1/2 + 1/4 → 3/4, « Le résultat est 0,75. » | rien | égalité exacte reconnue |
| Longueur → 1 m, « Le résultat est 100 cm. » | rien | conversion exacte reconnue |
| Longueur → 1 m, « La réponse est 1 km. » | exp-008 | « La réponse est » n'est pas un label `named` : exp-008 plutôt qu'exp-003 ; acceptable |
| Calcule 4 + 5 → 9, « Le résultat est 9, pas 10. » | rien | cible non fermée, abstention |
| Explication = question (« Calcule 4 + 5. », 14 caractères) | rien | sous le seuil de 15 caractères, conforme |
| V « Le cœur est un muscle » V, « C'est faux de croire le contraire. » | rien | abstention, conforme |
| Masse, choix tous en mL/L/cL (maths) | exp-010 | piste du lot 006 couverte |
| Même ligne en **sciences** | rien | exp-010 limité aux maths : à élargir ? |
| « Bien joué. » | rien | hors lexique fermé de exp-007 (choix prudent) |

## Limites connues (à arbitrer par Yan, rien à faire pour l'instant)
1. exp-010 ne couvre que les maths ; une question de sciences « Quelle est la masse… » à choix en litres n'est pas signalée.
2. S et N : l'adaptateur v1 ne transmet que la première variante S et pas la tolérance N, d'où l'abstention sur leurs valeurs (réserve 1 de ChatGPT). Proposition dans DEMANDE-SQLQ-008.
3. Explication absente : non signalée (réserve 3) ; un contrôle « explication manquante » reste une décision de Yan.

## Décisions toujours en attente côté Yan
Affichage des constats SQLQ aux parents, typ-006, confusions SQKE comme distracteurs : inchangés, rien n'est affiché.
