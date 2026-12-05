# Retour de Claude — lot maths-c3-015 v1.0

## Résultat
- `node outils/sqke.mjs verifier` : **conforme au contrat v1.0**, 24 connaissances, 0 avertissement ; les 143 tests de réponse passent dans l'importateur officiel.
- Importé en `connaissances/lots/candidats/maths-c3-015-1.0/` (PR sur la branche `sqke-lot-015`). **Rien n'est publié** : validation et référentiel attendent l'accord de Yan.
- Après validation : référentiel = **363 faits** (15 lots).

## Recette de ChatGPT (8 cas de DEMANDE-LOT-015)
Rejouée sur `main` avec le lot 015 : 8/8 conformes (1, 4, 6, 7 sans mention ; 2, 3, 5, 8 signalés).

## Recette de Claude : 68 sondes (`/tmp/q15.txt`, test REF15)
- **33/33 erreurs visées signalées, 0 faux signal.**
- Avant correction, 14 erreurs passaient et 1 faux signal (prisme jugé comme une pyramide).

| Domaine | Ce qui manquait | Correction de `ecartsReferentiel()` |
|---|---|---|
| π | « 10π cm³ » lu comme 10 ; le π disparaissait | `π` → `pi` collé au nombre (« 10 × π » = « 10π ») ; 10π ≠ 10, 4π cm² ≠ 4π cm³, « 20π » sans unité vaut « 20π cm³ » |
| Solides | prisme confondu avec pyramide ; « hauteur perpendiculaire », « cône de révolution », « cylindre droit » exigés | groupe de mots exclusifs cube / pavé / cylindre / prisme / pyramide / cône / sphère / boule ; ces trois précisions sont sous-entendues |
| Vitesses, débits | km/h, m/s, L/min coupés en deux unités ; « s’écoulent » lu comme « s » (seconde) | unité composée en un seul mot (`kmparh`, `litreparmin`) ; élision s’, t’, m’, j’, c’ retirée |
| Durées | « combien de temps » ≠ « durée » ; « vitesse constante » exigée ; parcourt ≠ parcouru | « combien de temps » = durée ; « à vitesse constante de » sous-entendu ; famille parcourir, écouler |
| Coordonnées | (−2 ; 3) éclaté en nombres | un seul mot ordonné et signé (`ptneg2et3`) ; (3 ; −2) ≠ (−2 ; 3) ; O(0 ; 0) = O ; « dans un repère (orthonormé) » sous-entendu |
| Transformations | « envoie A sur A′ » ≠ « image de A » ; « point A distinct de O », « non orienté », « de même centre » exigés | envoie = image ; ces précisions sont sous-entendues ; « déplacement de 3 unités vers » = « 3 vers » |
| Oui/non | « axiale ou centrale » exigeait les deux mots ; « -t-elle » lu comme « t » (tonne) | dans un fait « A ou B », un seul des deux suffit ; « -t-il/-elle » retiré |
| Mots vides | « possède », « sur », « ou » | ajoutés aux mots ignorés |

## Égalité numérique et respect de la consigne (point 5)
Le référentiel ne signale que les **confusions listées**. Il ne juge jamais une réponse de même valeur écrite autrement, même si elle ne respecte pas la consigne :
- 2 × 6 pour la décomposition de 12 est signalé (c'est une confusion du fait) ;
- 4/6 pour la fraction irréductible de 12/18 n'est pas signalé (de même valeur, pas une confusion), ce qui suit la réserve de A-REPRENDRE.md.

Contrôler la forme (facteurs premiers, irréductibilité, valeur exacte) serait un correcteur `forme` à prévoir dans le contrat v1.1 (voir le bilan).

## Choix à valider par Yan
1. **« Combien 12 a-t-il de diviseurs ? »** (sans « strictement positifs ») n'est pas jugé. C'est la règle de l'exception du fait, comme « non nul » au lot 010. La même question avec « entiers strictement positifs » est jugée.
2. **Coordonnées inversées** : (3 ; −2) n'est pas signalé, parce que ce n'est pas une confusion du fait. Ajouter « (3 ; −2) » aux confusions suffirait.
3. **Approximation** : « 31,4 cm³ arrondi au dixième » n'est jamais jugé contre une valeur exacte en π.
4. **Classes** : les propositions de A-REPRENDRE.md sont gardées telles quelles (pyramide et cône en 4e-3e, aire de la sphère et PGCD en 3e, homothétie en 3e).

## Contrôles
- Non-régression : sondes des lots 003 à 014 (545 lignes) identiques avant et après.
- `node tests/test.mjs` : **Tout est vert** (REF15 ajouté).
