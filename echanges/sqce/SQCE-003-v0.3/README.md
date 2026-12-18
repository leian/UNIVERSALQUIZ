# SQCE-003 v0.3 · observation des saisies S

Étude locale hors notation. [Demande](../../../connaissances/sqce/DEMANDE-SQCE-003.md) · [Rapport](RAPPORT.md) · [Suivi](SUIVI.md) · [Contre-expertise proposée](A-REPRENDRE.md).

Seul [observer.mjs](observer.mjs) constitue l’observateur. Il reçoit une entrée gelée avec type, q, ans, explicites, val et code. Il ne retourne qu’une chaîne. Les étiquettes sont hors (refus), conforme (correspondance explicite avec casse conservée), abstention ou un motif d’alerte. Aucun chargement par le produit, aucun appel réseau ni conservation de saisie. Les fichiers d’essai ne contiennent que des exemples synthétiques.

## Révision après contre-expertise

Le [corpus 003b](corpus-inedit-003b.txt) ajoute 57 cas distincts des 57 de Claude. Les [cinq arbitrages](arbitrage-003.tsv) donnent une seconde lecture des 195 cas. Les ID sont propres à chaque fichier. La dernière colonne du TSV contient le signe après arbitrage.

**La recette termine avec le code 1 sur cette révision.** Elle écrit toutes les sorties avant de signaler le seuil actuel manqué (4/5, minimum 5). Voir le [rapport](RAPPORT.md) pour le cas 25. Exécuter également les commandes suivantes.

## Rejeu depuis la racine du dépôt

Utiliser Node 24, Git, GNU diff et Chromium. Le script attend le code applicatif de la base 2cc5cdb et un arbre historique séparé. Choisir deux emplacements libres. L’installation des dépendances de test peut nécessiter le réseau. Les pages du contrôle de parité sont hors connexion.

```sh
git worktree add --detach ../sqce-h 90d84a5d69528189780a930a49843577994965d8
git worktree add --detach ../sqce-base 2cc5cdb364ff403445b7deb37f02b05ce99cb332
(cd ../sqce-h && node construire.mjs)
(cd ../sqce-base && node construire.mjs)
node construire.mjs
(cd tests/playwright && npm ci)
export CHROME=/usr/bin/chromium
node echanges/sqce/SQCE-003-v0.3/recette.mjs ../sqce-h
node tests/sqce-001.test.mjs
node tests/sqge/recette-aud066.mjs
NODE_PATH="$PWD/tests/playwright/node_modules" node tests/test.mjs
(cd tests/playwright && npm test)
diff -qr ../sqce-base/build build
diff -qr ../sqce-base/build-site build-site
```

La recette réexécute les scripts historiques sans option d’écriture. Elle régénère ici [les mesures](mesures.md), [les décisions](decisions.tsv) et les sorties de Claude avec v0.3 sur les deux bases. Les chronométrages varient. Les colonnes H et A désignent l’historique et l’actuel. Les identifiants repartent à 1 par corpus. Dans le [nouveau corpus](corpus-inedit-003.txt), l’identifiant est le numéro de ligne moins deux. Le point désigne un quiz isolé, un autre nom réunit plusieurs questions. Les signes +, − et ? proposent respectivement acceptation, refus ou arbitrage. Le motif désigne la famille du test, la justification précise le jugement.

| Base | Sortie des 57 | Écart avec la sortie gelée v0.2 |
|---|---|---|
| Historique | [Sortie](inedit-historique.txt) | [Diff](inedit-historique.txt.diff) |
| Actuelle | [Sortie](inedit-actuelle.txt) | [Diff](inedit-actuelle.txt.diff) |

SoccaQuiz (leian) — CC BY-NC 4.0. Étude et corpus synthétique produits par Codex pour ce lot. Sources antérieures conservées dans [SQCE-002](../SQCE-002-v0.2/), [la contre-expertise de Claude](../../../connaissances/sqce/contre-expertise-002/) et [la mesure des tolérances](../tolerances-moteur/).
