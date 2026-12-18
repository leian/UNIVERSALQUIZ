# Recette locale et non-régression

Sous Debian 13 x86-64, Node v24.22.3, Chromium 156.0.8078.79, Playwright 1.65.2. CPU AMD EPYC 9V74, quota de deux cœurs. Services Google simulés. Aucune recette sur compte réel.

- Base du lot c069fca27aa48c49e783f33aad9597aca8367c01.
- main contrôlé 2bcb9c6f8d8ce42f1f13006eccafac26ee9b8b36. Son évolution sur les illustrations est indépendante de la correction. Les instantanés sont identiques sur les deux arbres. Aucun réalignement d’historique.
- Audit original 3030142f6c4840b603961e1c745460ddcce4d744, branche audit/sqce-002. Aucune fusion.

## Audit isolé

Depuis la racine, avec ces objets Git disponibles et un répertoire temporaire neuf, reproduire ainsi le prélèvement de la v0.1. Pour tester la v0.2 sur main, copier aussi son dossier depuis le lot.

```sh
D=echanges/sqce/SQCE-002-v0.2
A=echanges/sqce/SQCE-002-v0.1
R=$(mktemp -d)
git worktree add --detach "$R" 2bcb9c6f8d8ce42f1f13006eccafac26ee9b8b36
git archive 3030142f6c4840b603961e1c745460ddcce4d744 "$A" | tar -xC "$R"
cp -R "$D" "$R/echanges/sqce/"
(cd "$R" && node "$A/audit.mjs" && node construire.mjs && node "$D/recette.mjs")
```

28/28 codes, quatre signaux et six contrôles conformes. Sur main, recette v0.2 avec comparaison des instantanés réussie. Temps observés pour 300 appels de l’observateur seul sous charge navigateur, 10 tours de chauffe puis 100 mesures, médiane 0,690 ms et 95e centile 3,858 ms (95e valeur triée). Hors construction, import, comparaison moteur et entrées-sorties. Indication locale sensible à la charge.

## Commandes de vérification

Utiliser le répertoire de chaque copie comme racine. Le navigateur système remplace google-chrome. Le cache npm est placé sous /tmp car le cache par défaut n’était pas accessible. Le lot disposait déjà des modules verrouillés. Installation propre également vérifiée dans la copie de main.

```sh
(cd tests/playwright && npm ci --cache /tmp/npm --no-audit --no-fund)
export CHROME=/usr/bin/chromium
export PLAYWRIGHT="$PWD/tests/playwright/node_modules/playwright"
node construire.mjs
node tests/sqce-001.test.mjs
node tests/sqge/recette-aud066.mjs
node echanges/sqce/SQCE-002-v0.2/recette.mjs
node --test tests/{sqce-001,sqpe-001,importation-*,nombres-stricts,integrite-scores,transformations-explicites,relecture-explicite}.test.mjs
node --test tests/demarrage.test.mjs
node relais/construire.mjs
node tests/test-relais.mjs
node tests/test.mjs
(cd tests/playwright && npm test)
```

- Les deux arbres passent SQCE-001 et AUD-066 (103 920 essais chacun, zéro écart). Le tout premier lancement AUD-066 avant construction manquait de build/Code.gs. Construction puis reprise réussies.
- Sur main, 162 contrôles Node ciblés réussis. Sur le lot, 5/5 tests de démarrage et suite relais réussis.
- Playwright du lot, un worker, 98/98 en 17 minutes (49 ordinateur et 49 Pixel 7). Les parcours couvrent notamment découverte, profils, création adulte et jeu. Aucun texte de l’interface modifié. Cela ne certifie pas tous les registres éditoriaux.
- Comparaison de deux constructions locales par `diff -qr` sur build et build-site entre c069fca vierge et le lot. Aucun écart sur les 17 et 23 fichiers respectifs.

## Suite générale et limites Cloud

**La suite générale reste à confirmer en CI.** Aucun seuil, scénario, moteur ou barème modifié. Résultats de `node tests/test.mjs` en ordre de reprise.

| Arbre | Résultat |
|---|---|
| main pendant Playwright | Un échec SQLQ, 71,77 ms pour 100 questions (seuil 50). Reprise de `node tests/test-sqlq.mjs` hors campagne Playwright réussie, 33,26 ms. |
| Lot, démarrage simultané | Port fixe 8765 déjà occupé par le faux Google de main. Reprises en série. |
| Lot, deux passages standard | À chaque fois une erreur de glisser-déposer dans tests/test.mjs ligne 1435 (ok faux, fantome 0). SQLQ passe à 30,14 puis 31,36 ms. |
| Lot, Chromium avec --force-prefers-reduced-motion --disable-smooth-scrolling | Même erreur de glisser-déposer. SQLQ passe à 36,43 ms. |
| Base c069fca vierge | Première tentative sans build interrompue dans reglages-parent. Après construction, suite entière verte, SQLQ à 35,69 ms. |
| Même copie avec le diff du lot | Deux échecs, glisser-déposer et clic sur la première carte hors fenêtre dans tests/test-appli.mjs ligne 259 (30 s). |
| Nouvelle copie c069fca avec le lot dès la première construction | Glisser-déposer réussi. SQLQ à 32,57 ms. Sortie 1 sur le seul clic de test-appli ligne 259. |

Le téléchargement de Chrome Headless Shell 159.0.8154.6 par `npx playwright install chromium --only-shell` a été refusé deux fois (HTTP 403 Domain forbidden, cdn.playwright.dev). Chromium système a permis de jouer tous les scénarios. Les échecs de gestes varient entre passages, y compris sans changement de code. La cause n’est pas établie. Les deux gestes sont hors de l’observateur. Contrôler sur le navigateur verrouillé en CI avant validation. Les reprises partielles ne remplacent pas une suite verte sur la tête livrée.

Dans la dernière copie, reprise ciblée de `node tests/test-appli.mjs` avec le même Chromium, sortie 0. Le clic a réussi. Le dernier passage global reste en échec.
