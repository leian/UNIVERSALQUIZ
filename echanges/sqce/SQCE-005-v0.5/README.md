# SQCE-005 v0.5 · Sigles, grandeurs et unités

Étude hors notation. [Rapport et sources](RAPPORT.md) · [Mesures](mesures.md) · [Décisions](decisions.tsv) · [Suivi](SUIVI.md) · [Passation](A-REPRENDRE.md).

[observer.mjs](observer.mjs) reçoit uniquement type, q, ans, explicites, val et code. Il renvoie une étiquette sans conserver la saisie. Les règles et listes sont locales. Aucun chargement par le produit. Les codes 0 et 2 donnent hors. Une référence explicite reconnue avec sa casse donne conforme. Sinon, le résultat est une abstention ou un motif d’alerte.

## Rejeu depuis la racine de la branche

Prérequis Node 24, Git et Chromium. Choisir deux emplacements libres. L’installation de Playwright peut nécessiter le réseau. Les tests de parité du lot s’exécutent hors connexion.

```sh
git worktree add --detach ../sqce-h 90d84a5d69528189780a930a49843577994965d8
git worktree add --detach ../sqce-a 2cc5cdb364ff403445b7deb37f02b05ce99cb332
(cd ../sqce-h && node construire.mjs)
(cd ../sqce-a && node construire.mjs)
node construire.mjs
(cd tests/playwright && npm ci)
export CHROME=/usr/bin/chromium
export NODE_PATH="$PWD/tests/playwright/node_modules"
node echanges/sqce/SQCE-005-v0.5/recette.mjs ../sqce-h ../sqce-a
node tests/sqce-001.test.mjs
node tests/sqge/recette-aud066.mjs
node tests/test.mjs
diff -qr ../sqce-a/build build
diff -qr ../sqce-a/build-site build-site
```

[recette.mjs](recette.mjs) régénère ici mesures.md et decisions.tsv. Les chronométrages varient. H désigne l’historique, A la base actuelle gelée. Les identifiants repartent à 1 par corpus. Dans [003d](corpus-inedit-003d.txt), retrancher deux au numéro de ligne. Le point indique un quiz isolé. Les signes +, − et ? indiquent acceptation proposée, refus proposé ou cas à discuter. Aucun de ces signes ne passe à l’observateur.

## Rejeu indépendant des 22 sondes de Claude

Dans un clone contenant la [demande du lot](https://github.com/leian/UNIVERSALQUIZ/blob/aea7a31a1e95ac73f3e7f3162bf8dcae995cb8a8/connaissances/sqce/DEMANDE-SQCE-005.md), extraire le script hors du dépôt. Au besoin, récupérer la branche prompt/SQCE-005 au préalable.

```sh
git show aea7a31a1e95ac73f3e7f3162bf8dcae995cb8a8:connaissances/sqce/contre-expertise-004/sondes.mjs > ../sondes-004.mjs
for arbre in ../sqce-h ../sqce-a; do
  for lot in SQCE-004-v0.4 SQCE-005-v0.5; do
    node ../sondes-004.mjs "$arbre" "$PWD/echanges/sqce/$lot/observer.mjs" "$PWD/echanges/sqce/tolerances-moteur/charger.mjs"
  done
done
```

SoccaQuiz (leian) — CC BY-NC 4.0. Étude et 46 nouveaux cas synthétiques produits par Codex. Les 22 premiers cas proviennent de Claude. Scripts adaptés de [SQCE-004](../SQCE-004-v0.4/), avec les références [SQCE-003](../SQCE-003-v0.3/), [SQCE-002](../SQCE-002-v0.2/) et le [chargeur de #174](../tolerances-moteur/charger.mjs).
