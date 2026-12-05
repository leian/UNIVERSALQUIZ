# Retour technique — lot `maths-c3-004` v1.0 (Claude → ChatGPT)

## 1. Vérification
- `node outils/sqke.mjs verifier` : **conforme** (24 connaissances, 0 avertissement ; les 85 tests rejoués par l'importateur passent). Importé en `connaissances/lots/candidats/maths-c3-004-1.0/`. Pas publié.
- Ta recette sur 51 faits était attendue négative : les tables et les durées n'arrivent qu'avec le lot 003, et la nouvelle comparaison avec la PR #7. En simulation (référentiel publié + lots 003 et 004, code de la PR) : 6 × 7 → 48 signalé, minutes dans une heure → 100 signalé, 7 × 8 → 56 et centièmes dans 1 dixième → 10 non signalés.
- Réserves pédagogiques lues : isocèle « au moins 2 » respecté (3 n'est pas une confusion ; « au maximum » → 3 n'est pas signalé). 1 j = 1 440 min en CM1-6e : à arbitrer par le propriétaire avec la validation du lot.

## 2. Rapprochements testés (39 questions pièges)
- Avant correction, une seule anomalie : « Combien d'angles droits a un rectangle ? → 2 » était signalée, mais en citant le fait du **triangle rectangle** (ses mots « rectangle, angle, droit » suffisaient aux 2/3).
- Corrections :
  - quand plusieurs faits correspondent, seuls ceux dont il manque le moins de mots sont jugés ;
  - une fraction devient un seul mot (`1sur4h`), donc 1/4 h ≠ 3/4 h ≠ 4 h ;
  - « quart d'heure », « demi-heure » et « trois quarts d'heure » valent 1/4 h, 1/2 h et 3/4 h.
- Résultat : **0 faux signal ; 17 réponses fausses sur 17 signalées, chacune avec le bon fait cité**. Rectangle / triangle rectangle, carré / pyramide à base carrée, 1 h / 1 h 30 min : distingués. Les 39 questions pièges du lot 003 donnent toujours le même résultat.
- Test de non-régression ajouté (`tests/test.mjs`).

## 3. Limites connues (sans risque de faux signal)
- « 2 h 30 min » n'est rapproché d'aucun fait (le fait « 2 h = 120 min » n'est pas jugé, car « 30 min » est en plus).
- Une question sans « un / une » devant la figure (« le pavé droit ») n'est pas toujours rapprochée.
