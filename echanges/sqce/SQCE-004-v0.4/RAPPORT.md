# SQCE-004 v0.4 · rapport pour Yan

## Réalisé

La branche lot/SQCE-004-v0.4 part de `6ddb2f6451272a77a60bea87854006b777573c4d` (PR #175). La [contre-expertise de Claude](https://github.com/leian/UNIVERSALQUIZ/blob/13e74477dded043f90100b8f1bccb99afb2ac391/connaissances/sqce/AVIS-CLAUDE-SQCE-003.md) identifie deux sources de fausses alertes. Le commit `57eb7759e7de0770c75bf188306f4153ab90a80c` fige les 82 exemples et l’arbitrage avant le code. SHA-256 de 003c — `c74730bb9256fc6fef2154ee401c2c09bf5ecdbf14f3ecb52ffb93324cbef367`.

- **Casse.** La demande doit viser un symbole, une unité ou un sigle. La référence doit appartenir à la liste des 118 éléments ou des unités prises en charge, ou former un sigle en capitales. Les préfixes sont sensibles à la casse. Les graphies L et l du litre entraînent une abstention avec le même préfixe. Ainsi mL et ml sont admis, mais ML désigne un autre ordre de grandeur. Les noms de monnaies, les emblèmes et une simple majuscule initiale ne suffisent pas.
- **Langue.** Pour une coquille admise (code 3), la langue doit être la cible explicite d’une formulation reconnue. Le contenu cité est masqué pour cette analyse. « Comment dit-on “fenêtre” en allemand ? » désigne la cible. « Que signifie “gracias” en espagnol ? » laisse l’observateur s’abstenir. Sur la base actuelle, un refus réel reste hors champ.
- **Arbitrage.** Seul le harnais lit [la décision de Yan](arbitrage-004.tsv) du 19 décembre 2026 pour Claude 25. « amies » reste − dans le brut et dans l’historique. La vue actuelle arbitrée lui donne ?. L’observateur s’abstient dans les deux cas. Le gain de 4/5 à 4/4 provient entièrement du dénominateur. Les [cinq arbitrages de 003](../SQCE-003-v0.3/arbitrage-003.tsv) restent séparés du brut sur les deux bases. Aucune autre exclusion.

## Testé · alertes justifiées sur acceptations contestées

| Corpus | Historique | Actuel | Fausses alertes v0.4 sur + admis, H puis A |
|---|---|---|---|
| Claude 57 brut | 9/10 | 4/5 | 0/4 et 0/4 |
| Claude 57 selon la décision de Yan | 9/10 | 4/4 | 0/4 et 0/4 |
| Oracle 300 | 21/26 | 20/27 | 0/129 et 0/129 |
| 003 brut, 195 essais | 63/70 | 40/45 | 0/82 et 0/83 |
| 003 arbitré | 63/65 | 40/40 | 0/82 et 0/83 |
| 003b, 57 essais | 18/18 | 18/18 | 0/26 et 0/26 |
| 003c, 82 essais | 40/40 | 30/30 | 0/40 et 0/32 |
| Dont 11 sondes Claude | 2/2 | 2/2 | 0/9 et 0/7 |

Les deux seuils Claude sont atteints (9 historiques puis 4 sur 4 par arrondi supérieur). Aucun faux conforme de casse ni signal sur un ? en v0.4. Les 609 essais précédents conservent leurs décisions v0.3. Les 11 sondes sont les premières lignes de 003c, comptées une seule fois.

Sur 003c, les fausses alertes passent de 23 à 0 en historique et de 15 à 0 en actuel. Les vraies alertes passent de 38 à 40 et de 28 à 30. Les deux sorties de référence de sondes.mjs ont été reproduites à l’octet près en v0.3. Sur ces sondes seules, les faux signaux passent de 6 à 0 et de 4 à 0. Le moteur actuel refuse déjà « Espagnne » et « Bismark ». Les deux alertes attendues sur Ω et UE sont maintenues.

### Méthode et contrôles

Les [commandes](README.md) utilisent les arbres propres `90d84a5d69528189780a930a49843577994965d8` et `2cc5cdb364ff403445b7deb37f02b05ce99cb332`, construits séparément. Debian 13, Node v24.22.3, Chromium 156.0.8078.79, Playwright 1.65.2. Le harnais charge les quiz via le serveur construit, garde les distracteurs groupés et vérifie la langue déclarée. Dans Chromium hors connexion, MoteurQuiz._saisie confirme les 1 382 codes obtenus avec le chargeur. Les trois versions lisent les six mêmes champs gelés. Les deux passages de la recette ont produit des [décisions](decisions.tsv) identiques. Les codes et étiquettes v0.2/v0.3 des 609 essais antérieurs sont comparés au fichier de la PR #175.

Les [mesures](mesures.md) distinguent les admissions parmi les − (FP moteur), les refus parmi les + (FN moteur), les alertes sur FP, sur + et sur ?. Les codes 1 et 3 sont admis, ainsi que 4 sur la base actuelle. Le code 2 reste faux. La couverture compte les conformes et les alertes parmi les admis. Une abstention ne tranche rien. Les durées par appel sont les médianes de 100 passages après 10 tours de chauffe, hors moteur et navigateur. La charge locale a varié.

### Non-régression

SQCE-001 réussit. AUD-066 donne 103 920 essais sans écart. Après reconstruction, les comparaisons diff -qr de build/ et build-site/ ne relèvent aucune différence avec 2cc5cdb.

La suite locale tests/test.mjs retourne 1 avec un seul échec. Dans tests/test-appli.mjs:259, Playwright n’arrive pas à cliquer sur la première carte du site classique, hors écran malgré le défilement, et expire après 30 s. La commande isolée `node tests/test-appli.mjs` avec le même environnement réussit. Ce symptôme était déjà documenté pour #175. La cause profonde de l’intermittence reste inconnue. Aucun test modifié. Les résultats de CI sur la tête livrée sont à consulter dans la PR.

### Limites et suite

Les listes d’unités et les formulations reconnues sont finies. Une expression composée inhabituelle, une traduction libre ou une consigne indirecte peuvent conduire à une abstention. La validité du terme dans la discipline n’est pas vérifiée. Le gel avant développement évite les changements de signe a posteriori, mais les exemples synthétiques étaient connus pendant la conception. Les omissions de l’oracle incluent des articles sans exigence explicite et deux accents désormais permis. Les deux omissions historiques de 003 arbitré ne précisent la langue que dans la configuration du quiz. Aucune conclusion générale sur les familles.

## Validation et publication

[PR #176 en brouillon vers main](https://github.com/leian/UNIVERSALQUIZ/pull/176). Son historique inclut les changements de #175 puisque la branche part de sa tête. Seul le dossier SQCE-004 change après 6ddb2f6. Aucun changement de score, moteur, serveur, données, SQGE ou workflow. Contre-expertise indépendante et validation de Yan en attente. Aucune fusion, activation ou publication applicative.

SoccaQuiz (leian) — CC BY-NC 4.0.
