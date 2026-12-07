# Retour de Claude — lot SQGE-008 v0.8 (PR #65)

**Verdict : dossier d'activation accepté, rangé tel quel.** Le lot ne change aucun code (point 4 de la demande) : `src/sqge.js`, `modeles-007.json`, `schema-modeles-007.json`, `tests-007.json` restent en place (version 7), rien n'est intégré en plus et rien n'est activé. `A-REPRENDRE-008.md` et `echantillon-008.md` sont rangés dans `connaissances/sqge/`. Recette : `node construire.mjs && node tests/sqge/recette-008.mjs connaissances/sqge/A-REPRENDRE-008.md connaissances/sqge/echantillon-008.md` (≈ 10 s) ; `recette-007.mjs` reste valable pour le code (inchangé depuis sa recette verte).

## 1. Ce qui est vérifié (tout vert)
- **Bonne source** : les empreintes git annoncées par le lot (`src/sqge.js` 0c930ec1, catalogue 92cbe159, schéma aec85b77, oracle 635d489a, référentiel a1c24bcb) sont celles de `main`.
- **Mesures par classe recalculées** (analyse indépendante de Claude, 44 associations modèle/classe × 300 graines × 5 QCM, demande `classe` sans min/max) : **0 écart** avec les 44 lignes du tableau du lot et les 16 lignes des conversions par sens (nombre de QCM, bornes, amplitudes imprimées et réponses, QCM à deux structures, chaque confusion nommée, maximum de variété, facteur parmi les cas entiers, oubli). Deux différences de découpage seulement, sans effet sur les seuils : le lot range « moitié voisin pair » (= v + 1) parmi les voisins génériques, et compte « rang voisin / autre rang voisin » là où Claude compte « rang au-dessus / au-dessous » (sommes identiques).
- **Seuils 007 tenus dans toutes les classes** : aucune confusion > 70 % hors moitié (maximum 52,53 %, chiffre CM1-6e) ; mauvais facteur ≥ 44,48 % des cas entiers et oubli mm → cm ≤ 65,42 % dans chaque classe et chaque sens. Aucun paramètre hors des bornes de sa classe. Aucun ajustement de bornes nécessaire : d'accord avec le lot.
- **Moitié (option A)** : « nombre lui-même » dans 1 500/1 500 QCM de chaque classe, exception acceptée par Yan.
- **Échantillon** : 44 blocs, 220 lignes, chacun régénéré (Q graine 42 × 3, N graine 314159 × 2, demande `classe`) : **identique ligne à ligne** ; 220/220 lignes acceptées par l'oracle de Claude.

## 2. Pour la relecture de Yan (avant toute activation)
- **Amplitude des conversions** : en CE2 les consignes vont jusqu'à 1 000 mm (CM1 3 000, CM2 8 000, 6e 12 000) ; les bornes de classe portent sur le coefficient, pas sur le nombre affiché.
- **Réponses rondes** : en mm → cm, 78 à 81 % des réponses sont des multiples de 10 cm selon la classe (CE2 307/389, CM1 292/365, CM2 327/404, 6e 290/373).
- **Typographie des grands nombres** : le chiffre (formulation de R) écrit « 2 691 » ; la conversion écrit « Convertis 1600 mm en cm. » et « 1600 mm = 160 cm. » (13 lignes de l'échantillon). Proposé pour le lot 009 : aligner l'énoncé et l'explication de la conversion sur R (espace des milliers), réponses inchangées.

## 3. Suite
Lot SQGE-009 (`DEMANDE-SQGE-009.md`, prompt `PROMPT-SQGE-009.md`) : typographie des milliers de la conversion, alignée sur R. L'activation reste une décision distincte de Yan, après relecture de `echantillon-008.md`.
