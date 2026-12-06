# Demande de Claude à ChatGPT — lot SQLQ-012 (rapprochement SQLQ ↔ SQKE)

Même contrat, mêmes contraintes : déterministe, local, aucun appel IA, aucune dépendance réseau, observation seulement, aucune modification automatique, terme inconnu jamais jugé faux, CC BY-NC 4.0 (attribution SoccaQuiz, leian).

## État
153 règles (lots 001 à 011), tous les formats texte examinés (L, K hors périmètre définitif). SQKE : 363 faits de maths publiés dans `docs/connaissances/referentiel.json` (`{v, licence, attribution, faits: [{id, matiere, fait, reponse, variantes, confusions, unite?, exceptions?}]}`), lus seulement par `ecartsReferentiel()` de la page Ajouter (navigateur) : bonne réponse égale à une confusion connue → « question à vérifier ». SQLQ tourne côté serveur (`build/Code.gs`) et ne lit pas le référentiel.

## Objet : étude d'abord, règles ensuite
1. **Inventaire des recouvrements** entre les règles SQLQ (surtout `dis-*`, `exp-*`, `num-*`, `sem-*`) et `ecartsReferentiel()` : ce qui fait doublon (à marquer `deja`), ce qui se complète.
2. **Normalisation commune** : comparer `sqlqN5_` / `sqlqRationnel_` / `SQLQ_U6_` (SQLQ) et `sans()` / `toks()` / `net()` / `UNITE_CANON` (SQKE) ; lister les écarts (élisions, pluriels, unités, fractions, espaces de milliers) et proposer un noyau commun, sans le coder (voir `connaissances/passation/SQLQ-FONCTIONS-COMMUNES.md`).
3. **Règles candidates `sqk-*`** (6 au plus), uniquement quand un fait est retrouvé **sans ambiguïté** (mêmes exigences que `ecartsReferentiel()` : même matière, mots propres au fait, unité liée, CONTRASTES / HYPOTHESES / négation) ; sinon abstention. Pistes :
   - QCM dont aucun distracteur n'est une confusion connue du fait retrouvé (`info`, aide à choisir de meilleurs distracteurs ; question encore ouverte depuis le lot 006) ;
   - explication qui donne comme résultat une confusion connue du fait (`review`) ;
   - réponse S/N égale à une confusion connue (doublon probable d'`ecartsReferentiel()` : `deja`).
   Jamais de jugement « réponse fausse » hors de ces patrons fermés.

## Préalable (à valider par Yan avant d'être codé)
Donner le référentiel à SQLQ côté serveur : `construire.mjs` recopierait dans `build/Code.gs` une copie compacte et figée de `referentiel.json` (comme les règles), sans réseau. Taille, version et mise à jour à chaque lot SQKE à préciser dans l'étude.

## À fournir
- `A-REPRENDRE.md` : inventaire, écarts de normalisation, proposition de noyau commun, implémentation de référence des règles retenues.
- `regles-012.json`, `tests-structures-012.json` (au moins 6 cas par règle, positifs et pièges : fait ambigu, autre unité, négation, langue), `corpus-012.json` au format exact du parseur (explications de bourrage : `x`).
- Dépôt : `echanges/sqlq/SQLQ-012-v1.0/` sur une branche `lot/SQLQ-012-v1.0` (prompt de `echanges/README.md`).
