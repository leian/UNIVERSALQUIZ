# SQCE-004 v0.4 · Observateur local des saisies S

Étude hors notation. [Rapport](RAPPORT.md) · [Mesures](mesures.md) · [Décisions](decisions.tsv) · [Suivi](SUIVI.md) · [Passation](A-REPRENDRE.md).

[observer.mjs](observer.mjs) reçoit uniquement type, q, ans, explicites, val et code dans un objet gelé avec ses tableaux. Il retourne une chaîne sans enregistrer la réponse. Les décisions sont hors (refus), conforme (correspondance explicite avec casse conservée), abstention ou un motif d’alerte. Aucune intégration applicative.

## Reproduction depuis la racine de la branche

Prérequis locaux Node 24, Git, Chromium et dépendances verrouillées de tests/playwright. L’installation peut demander le réseau. Choisir deux emplacements libres. Les deux arbres de correction sont distincts de la branche du lot.

```sh
git worktree add --detach ../sqce-h 90d84a5d69528189780a930a49843577994965d8
git worktree add --detach ../sqce-a 2cc5cdb364ff403445b7deb37f02b05ce99cb332
(cd ../sqce-h && node construire.mjs)
(cd ../sqce-a && node construire.mjs)
node construire.mjs
(cd tests/playwright && npm ci)
export CHROME=/usr/bin/chromium
export NODE_PATH="$PWD/tests/playwright/node_modules"
node echanges/sqce/SQCE-004-v0.4/recette.mjs ../sqce-h ../sqce-a
node tests/sqce-001.test.mjs
node tests/sqge/recette-aud066.mjs
node tests/test.mjs
diff -qr ../sqce-a/build build
diff -qr ../sqce-a/build-site build-site
```

[recette.mjs](recette.mjs) régénère uniquement mesures.md et decisions.tsv dans ce lot. Les durées varient. Les colonnes H et A désignent respectivement 90d84a5 et 2cc5cdb. Les ID repartent à 1 par corpus. Dans [003c](corpus-inedit-003c.txt), retrancher deux au numéro de ligne. Les signes +, − et ? indiquent une acceptation, un refus ou un cas à arbitrer. Les points indiquent des quiz isolés. Les champs de justification et les signes sont réservés au harnais.

## Vérification indépendante des sondes

Depuis un clone disposant du commit de la [demande](https://github.com/leian/UNIVERSALQUIZ/blob/13e74477dded043f90100b8f1bccb99afb2ac391/connaissances/sqce/DEMANDE-SQCE-004.md), extraire le script hors du dépôt et le rejouer sur les deux arbres. Si nécessaire, récupérer auparavant la branche prompt/SQCE-004.

```sh
git show 13e74477dded043f90100b8f1bccb99afb2ac391:connaissances/sqce/contre-expertise-003/sondes.mjs > ../sondes.mjs
for arbre in ../sqce-h ../sqce-a; do
  for lot in SQCE-003-v0.3 SQCE-004-v0.4; do
    node ../sondes.mjs "$arbre" "$PWD/echanges/sqce/$lot/observer.mjs" "$PWD/echanges/sqce/tolerances-moteur/charger.mjs"
  done
done
```

SoccaQuiz (leian) — CC BY-NC 4.0. Étude et nouveaux exemples synthétiques produits par Codex. Les onze premiers essais proviennent de Claude. Les scripts dérivent de [SQCE-003](../SQCE-003-v0.3/), [SQCE-002](../SQCE-002-v0.2/) et du [chargeur de #174](../tolerances-moteur/charger.mjs).
