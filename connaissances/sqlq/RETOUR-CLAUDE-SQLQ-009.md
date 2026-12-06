# Retour de Claude — lot SQLQ-009 v1.0 (formats G, A, C, O, X)

**Licence : CC BY-NC 4.0 — attribution SoccaQuiz (leian).** Observation seulement : rien n'est refusé, réécrit, affiché ni enregistré.

## Intégration
- Lot reçu sur la branche `lot/SQLQ-009-v1.0` (PR #35). Données copiées **inchangées** dans `connaissances/sqlq/` : `regles-009.json`, `tests-009.json` (vide), `tests-structures-009.json`, `corpus-009.json`, `A-REPRENDRE-009.md`.
- `src/sqlq.js` : code de référence repris tel quel après le lot 008 (seul le commentaire anglais traduit).
- **Adaptateur non étendu** (en attente de l'accord de Yan) : G, A, C, O, X restent `contexte: 'inconnu'`, donc hors périmètre dans `sqlqObserver_`. Les 16 règles sont chargées (**142 règles**) mais **inertes en production**.

## Recette (vrai build, vrai parseur)
| Contrôle | Résultat |
|---|---|
| Tests structurés 009 | **98/98** |
| Corpus 009 en production (85 cas) | **0 constat** (inerte), aucune ligne refusée |
| Corpus 009, adaptateur proposé **simulé dans le test** | **37/37** attendues, **1 faux positif** (info), 0 oubli |
| Bibliothèque, adaptateur simulé (29 questions G/A/C/O/X) | 0 constat |
| Anciens corpus, bibliothèque, durée (100 q ≈ 15 ms) | inchangés, tout vert |

## Corrections et constats
1. **Syntaxe G du corpus fausse** : le corpus écrit `G|consigne|texte|x`, le parseur lit `G|texte|explication` (consigne toujours « Complète. »). Les 24 lignes G seraient toutes refusées ; le test les ramène au vrai format. À corriger dans les prochains corpus.
2. Conséquence : **trou-003-017** (« Complète avec la conjonction. ») est un faux positif trou-003, car l'exclusion porte sur une consigne que le format G ne transmet pas. Gravité info : aucune alerte.
3. `[mot;variante]` : la capture du crochet contient « mot;variante » ; trou-001 compare alors la chaîne entière (prudent, pas de faux positif observé).
4. Conversions du parseur confirmées : X entièrement étoilé → O (`conversion-XO`), un mot étoilé avec « complète » → G (`conversion-XG`) ; D/R sans alerte 009.

## À trancher par Yan
Extension de l'adaptateur (champs facultatifs, liste complète ou absente) : G `trous`, A `paires`, C `categories`, O `ordre`, X `mots` ; `support` sans `q.texte` pour G/X ; règles 009 seules appelées sur ces formats.
