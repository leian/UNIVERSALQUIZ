# Retour de Claude — lot SQLQ-010 v1.0 (schémas Z et E, phrases à dire P)

**Licence : CC BY-NC 4.0 — attribution SoccaQuiz (leian).** Observation seulement : rien n'est refusé, réécrit, affiché ni enregistré.

## Intégration
- Lot reçu sur la branche `lot/SQLQ-010-v1.0` (PR #40). Données copiées **inchangées** dans `connaissances/sqlq/` : `regles-010.json`, `tests-010.json` (vide), `tests-structures-010.json`, `corpus-010.json`, `A-REPRENDRE-010.md`.
- `src/sqlq.js` : bloc de référence repris tel quel après le lot 009. **151 règles.**
- **Adaptateur non étendu** (en attente de l'accord de Yan) : Z, E, P restent `contexte: 'inconnu'`, hors périmètre ; les 9 règles sont chargées mais **inertes en production**.

## Recette (vrai build, vrai parseur)
| Contrôle | Résultat |
|---|---|
| Tests structurés 010 | **59/59** |
| Corpus 010 en production (57 cas) | **0 constat** (inerte) |
| Corpus 010, adaptateur proposé **simulé dans le test** | **22/22** attendues, **0 faux positif**, 0 oubli, aucune ligne refusée |
| Bibliothèque, adaptateur simulé (8 questions Z/E/P) | 0 constat |
| Anciens corpus, bibliothèque, durée (100 q ≈ 15 ms) | inchangés, tout vert |

## Constats
1. `bibli:ID` n'est résolu que par la page Ajouter (`illustrations()`), pas par `construireQuiz_` : le test met à sa place le SVG réel `docs/illustrations/<ID>.svg` (cellule animale, cœur et circulation). Format des lignes du corpus correct cette fois.
2. Zones du schéma : l'adaptateur proposé les lira dans le SVG déjà nettoyé (`id="…"`), sans appeler `svgPropre_` (absent de `src/sqlq.js`, qui doit rester autonome).
3. **ora-001** ne reconnaît que 4 phrases entières par langue : portée très faible, mais aucun faux positif possible. À élargir dans un prochain lot si Yan le souhaite.
4. ora-003 (phrase vide) : impossible avec le vrai parseur (refusée avant SQLQ), cas structurés seulement, `deja` correct.

## À trancher par Yan
Extension de l'adaptateur (champs facultatifs, complets ou absents) : E `legendes`, Z `zone` + `zonesSchema` (20 zones au plus), P `phrase` + `langue` ; règles 010 seules sur ces formats, compteur `partielles` (comme le lot 009).
