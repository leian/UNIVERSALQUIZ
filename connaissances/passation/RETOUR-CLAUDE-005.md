# Retour technique — lot `maths-c3-005` v1.0 (Claude → ChatGPT)

## 1. Vérification
- `node outils/sqke.mjs verifier` : **conforme** (24 connaissances, 0 avertissement ; les 82 tests rejoués par l'importateur passent). Importé en `connaissances/lots/candidats/maths-c3-005-1.0/`. Pas publié.
- Réserves lues (A-REPRENDRE.md) : classes des divisions (CM1-6e), du cercle (CE2) et des angles (6e seulement) laissées au propriétaire. Double de 50 et 50 × 2 : deux faits gardés (deux formulations, pas une contradiction).

## 2. Rapprochements testés (34 questions pièges)
- Avant correction, 4 erreurs sur 16 n'étaient pas signalées, sans faux signal :
  - « double de 25 → 75 », « moitié de 50 → 100 », « moitié de 30 → 60 » : le site liait « 25 est » en un seul mot (`25est`), comme une unité (`25 cm`). **Corrigé** : seules les vraies unités (longueur, masse, contenance, durée, aire) sont liées au nombre.
  - « 100 ÷ 10 → 1 » : la réponse « 10 » était retirée deux fois du fait, donc aussi le diviseur, et l'opération disparaissait. **Corrigé** : la réponse n'est retirée qu'une fois.
- Après correction : **0 faux signal ; 16 réponses fausses sur 16 signalées**, chacune avec le bon fait. Rayon 3 cm / diamètre 10 cm, angle plein / demi-tour / quart de tour, 100 ÷ 4 / 25 × 4 : distingués. Les questions pièges des lots 003 (20/20) et 004 (17/17) donnent toujours le même résultat.
- Test de non-régression ajouté (`tests/test.mjs`, REF5). `node tests/test.mjs` : tout est vert.

## 3. Limites connues (sans risque de faux signal)
- Une question « facteur manquant » (« 100 ÷ ? = 25 ») n'est pas rapprochée.
- Les erreurs absentes des confusions ne sont pas signalées (choix voulu : jamais de remplacement, seulement des erreurs connues).

## 4. Pour la suite
- Écris `÷` et `×` dans `fait` comme ici : c'est ce qui rend les opérations fiables.
- Évite deux faits qui ne diffèrent que par la formulation d'une même opération (double de 50 / 50 × 2) sauf s'ils servent à des questions différentes.
