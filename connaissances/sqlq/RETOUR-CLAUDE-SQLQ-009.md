# Retour de Claude — lot SQLQ-009 v1.0 (formats G, A, C, O, X)

**Licence : CC BY-NC 4.0 — attribution SoccaQuiz (leian).** Observation seulement : rien n'est refusé, réécrit, affiché ni enregistré.

## Intégration
- Lot reçu sur la branche `lot/SQLQ-009-v1.0` (PR #35). Données copiées **inchangées** dans `connaissances/sqlq/` : `regles-009.json`, `tests-009.json` (vide), `tests-structures-009.json`, `corpus-009.json`, `A-REPRENDRE-009.md`.
- `src/sqlq.js` : code de référence repris tel quel après le lot 008 (seul le commentaire anglais traduit).
- PR #37 (règles inertes) puis **adaptateur étendu, validé par Yan le 6 déc. 2026** :
  - `sqlqAdapter_` : G `trous` {texte, reponses = captures des crochets}, X `mots` {texte, cibles = captures des étoiles}, A `paires`, C `categories` ({nom, items}), O `ordre` ; champ complet ou absent (20 éléments de 200 caractères au plus, texte G/X de 600 au plus, 20 éléments en tout pour C) ; `support` G/X sans `q.texte` ; autres formats inchangés.
  - `sqlqObserver_` : G/A/C/O/X restent `contexte: 'inconnu'` et comptés `horsPerimetre` (jamais validés) ; si le champ dédié est présent, seules les règles 009 sont appelées, compteur à part `partielles`.
  - **142 règles**, résultat `sqlq` toujours non affiché.

## Recette (vrai build, vrai parseur)
| Contrôle | Résultat |
|---|---|
| Tests structurés 009 | **98/98** |
| Corpus 009, vrai parseur + adaptateur étendu (85 cas) | **37/37** attendues, **1 faux positif connu** (info), 0 oubli, aucune ancienne règle sur G/A/C/O/X |
| Champs partiels (21 éléments, C > 20, texte > 600) | champ absent |
| Bibliothèque (29 questions G/A/C/O/X) | 0 constat |
| Durée : 100 questions G/A/C/O/X | ≈ 2,6 ms |
| Anciens corpus, bibliothèque, durée (100 q ≈ 14 ms) | inchangés, tout vert |

## Corrections et constats
1. **Syntaxe G du corpus fausse** : le corpus écrit `G|consigne|texte|x`, le parseur lit `G|texte|explication` (consigne toujours « Complète. »). Les 24 lignes G seraient toutes refusées ; le test les ramène au vrai format. À corriger dans les prochains corpus.
2. Conséquence : **trou-003-017** (« Complète avec la conjonction. ») est un faux positif trou-003, car l'exclusion porte sur une consigne que le format G ne transmet pas. Gravité info : aucune alerte.
3. `[mot;variante]` : la capture du crochet contient « mot;variante » ; trou-001 compare alors la chaîne entière (prudent, pas de faux positif observé).
4. Conversions du parseur confirmées : X entièrement étoilé → O (`conversion-XO`), un mot étoilé avec « complète » → G (`conversion-XG`) ; D/R sans alerte 009.

## Pour les prochains lots
Format exact des lignes de corpus ajouté au prompt de `echanges/README.md` (G sans consigne).
