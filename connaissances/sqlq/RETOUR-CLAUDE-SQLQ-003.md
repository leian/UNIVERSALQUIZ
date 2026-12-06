# Retour de Claude — lot SQLQ-003 (accords grammaticaux ciblés)

6 déc. 2026 · branche `sqlq-lot-003` · observation seulement : rien d'affiché, refusé ni réécrit.

## Intégration
- `src/sqlq.js` reste la source unique. La référence de A-REPRENDRE est intégrée statiquement (aucun `eval`, aucune chaîne exécutée) : lexique fermé `SQLQ_LEX3_` (46 noms, 92 formes ; *élève* épicène, nombre seulement), participes `SQLQ_PART3_`, comptables `SQLQ_COMPT3_`.
- **Une seule analyse par question** : `sqlqAccords_(p)` calcule les 8 constats d'un coup et les garde sur l'objet éphémère de l'adaptateur (rien n'est conservé après l'appel) ; chaque fonction `agr-*` de `SQLQ_STRUCT_` lit ce résultat.
- Exclusions `sqlqHors003_` enregistrées dans `SQLQ_EXCEPTIONS_` pour les 8 ids, sur la question d'origine : matières de langue (liste officielle `SQLQ_LANGUES_` + liste indicative du lot), matière absente, guillemets / `[ ]` / `*` / accent grave, titres et métalangage (titre, roman, film, citation, traduction, faute, accord, corrige…), support, D/R. **Ajout de Claude** : vrai/faux en français → abstention (voir point 10).
- `\p{L}` avec le drapeau `u` : accepté par le moteur V8 d'Apps Script. Build : 56 règles acceptées par le schéma strict.

## Recette
| Contrôle | Résultat |
|---|---|
| 76 cas structurés 003 (règles agr seules) | 76/76 |
| Corpus 003 (76 lignes) par le vrai parseur | 30/30 alertes attendues, 0 faux positif, 0 oubli, aucune question refusée |
| Alertes 001-002 sur le corpus 003 (à part) | c003-06 → coh-005 (« D'après le document »), c003-07 → nat-001 (« Quand ? » → « à Paris »), c003-08 → coh-002 (1/2 parmi les mauvais choix de 0,5) : toutes justes et voulues par les cas |
| D et R : objets réellement fabriqués | D « la socca » → 1, D « les pattes » → 1, R multiplication → 5, R heure → 4 ; 0 alerte agr sur tous (exclusion `genere`) ; un D/R sans fabrication compte comme échec |
| Lots 001 et 002 (recettes, corpus 40 et 65) | inchangés, tous conformes |
| Bibliothèque (7 quiz, 176 questions) | 0 alerte review/block nouvelle, 0 agr |
| Sondes SQKE (461 questions) | 0 agr |
| `node tests/test.mjs` (SQKE compris) | tout est vert |
| Durée SQLQ 001+002+003 | 100 questions : 4 ms (avant : 2,5 ms) |

Note : une de mes questions de bourrage (« Combien de pattes a une araignée ? ») faisait écarter le cas agr-003-04 comme doublon ; remplacée. Le test compte bien une question refusée comme un échec.

## Points demandés
- **9. Accords complexes, collectifs, épicènes** (sondes en plus du corpus) : « Pourquoi les élèves de la classe est absents ? » → rien (complément du nom) ; « Quels sont les élèves absents ? » → rien ; « Quelle élève a répondu ? — Une élève » → rien (épicène). Collectifs (« la plupart des », « le groupe des ») : jamais en tête de la construction, donc jamais jugés.
- **10. V/F sur une faute volontaire** : en français, « V|Les élèves est absents.|F » est un exercice légitime. La référence l'aurait signalé (aucun marqueur métalinguistique). J'ai ajouté l'abstention pour tout V en français ; le cas c003-03 (matière *autre*) reste signalé comme attendu.
- **11. Genre de l'interrogatif** : jamais déduit d'un référent différent. « Quel animal ? — La baleine » → rien. Contrepartie : « Quelle animal ? — La baleine » n'est pas vu non plus (agr-008 exige le même nom dans la réponse). Le nom suivant *quel* suffirait pourtant à juger, sans regarder la réponse : piste pour un lot ultérieur.
- **Faux positifs connus** : rien sur le corpus synthétique et sur les données réelles disponibles, ce qui ne prouve pas la fiabilité générale (peu de données réelles portent ces constructions). Risque restant signalé par le lot : œuvre non citée ni signalée, exercice de grammaire implicite hors V/F.

## À trancher par Yan
Rien de bloquant. Toujours en attente : affichage des constats au parent, sort de typ-006.
