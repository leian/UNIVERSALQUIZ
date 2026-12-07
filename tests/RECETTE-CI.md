# Recette automatique avant fusion
La CI Recette SoccaQuiz s'exécute pour chaque pull request vers main (ou lancement manuel), sans secret, sans déploiement, sans écriture sur le dépôt. Elle est distincte des workflows de publication existants. Deux jobs en parallèle :
- Moteur, données et relais : Node 22, Playwright verrouillé par tests/playwright/package-lock.json, tests de démarrage, construction locale, relais avec faux Google/D1, puis tests/test.mjs (console, SQKE, appli, site, SQLQ, SQGE, moteur).
- Playwright ordinateur et mobile : recette existante avec deux workers, --forbid-only, rapport HTML et traces d'échec conservés sept jours. Le navigateur est installé depuis la même version verrouillée.
## Exécution locale
Depuis la racine :
```sh
cd tests/playwright
npm ci --ignore-scripts
npx playwright install chromium
cd ../..
export PLAYWRIGHT="$PWD/tests/playwright/node_modules/playwright"
node --test tests/demarrage.test.mjs
node construire.mjs
node relais/construire.mjs
node tests/test-relais.mjs
node tests/test.mjs
cd tests/playwright
npm test -- --workers=2 --forbid-only
```
Sous Linux, ajouter --with-deps à l'installation Chromium si nécessaire. Sous Windows PowerShell, définir $env:PLAYWRIGHT avec le chemin absolu correspondant.
## Contrôle de Yan
Dans la PR, onglet Checks : les deux jobs doivent être verts avant fusion. Si un job échoue, consulter les logs et, pour Playwright, télécharger recette-playwright dans Actions > run > Artifacts. Ne pas traiter une absence de check comme un succès. La règle de protection de main (checks requis) n'est pas modifiée par ce lot ; Yan peut l'activer après un premier passage réussi. Aucun auto-merge.
## Vérification de cette livraison
5/5 nouveaux tests unitaires de démarrage exécutés localement sous Node v22.16.0, blobs identiques aux fichiers déposés. L'attente bornée est intégrée aux trois anciennes suites. La suite intégrale et Chromium restent à exécuter sur GitHub Actions : le conteneur local n'a pas d'accès réseau au dépôt ni aux paquets npm. Les délais des jobs sont des plafonds, pas une mesure de durée. Le test Playwright dédié bloque les requêtes externes ; les anciennes suites simulent certains services mais ne constituent pas une garantie d'absence de tout trafic externe. Aucun test de production ni accès aux données familles. Les workflows de publication existants ne sont pas modifiés.
