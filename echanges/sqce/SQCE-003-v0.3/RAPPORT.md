# SQCE-003 v0.3 · rapport pour Yan

## Réalisé

Branche lot/SQCE-003-v0.3 créée depuis main actualisée à `2cc5cdb364ff403445b7deb37f02b05ce99cb332`, après #170, #172, #173 et #174. Le premier commit `d938694976020239caf47ac4da0a4b95ae5af2e8` fige les 195 essais avant tout développement. SHA-256 du corpus `03936763a1d07ae611622811c17953e38e064c3f0cc882afe89725fad6f66e9d`.

## Corrections après la contre-expertise de dcfd9c1

Le commit `135e187` fige les [57 essais 003b](corpus-inedit-003b.txt) et l’[arbitrage](arbitrage-003.tsv) du 18 décembre 2026. Le commit `0cb2f7e` modifie uniquement l’observateur. Les 195 lignes d’essai, l’oracle et les 57 signes de Claude restent intacts.

**Seuil actuel non atteint.** L’essai Claude 25 demande le féminin pluriel de « un ami ». « amies » conserve le genre et le nombre. La consigne ne demande aucun article. Avec la décision de Yan, l’observateur s’abstient et l’annotation historique − subsiste. Les quatre autres erreurs sont signalées (27, 31, 33, 34). Il en faudrait cinq pour atteindre 90 % de cinq. Le harnais conserve le seuil et sort avec le code 1 après génération des fichiers. Aucun motif de remplacement et aucune exclusion du dénominateur.

## Résultats avant et après correction de v0.3

Les flèches comparent dcfd9c1 et la révision sur les mêmes codes. Les [mesures](mesures.md) comparent séparément v0.2 et v0.3 corrigée. Les [décisions](decisions.tsv) gardent le signe brut et la vue arbitrée.

| Corpus | Historique | Actuel | Fausses alertes corrigées sur + admis, H puis A |
|---|---|---|---|
| Claude, 57 | 10/10 → 9/10 | 5/5 → 4/5 | 0/4 et 0/4 |
| Oracle, 300 | 25/26 → 21/26 | 24/27 → 20/27 | 0/129 et 0/129 |
| 003, 195 bruts | 63/70 → 63/70 | 40/45 → 40/45 | 0/82 et 0/83 |
| 003, 195 arbitrés | 63/65 | 40/40 | 0/82 et 0/83 |
| 003b, 57 | 16/18 → 18/18 | 16/18 → 18/18 | 0/26 et 0/26 |

- Sur Claude, le seuil historique de 9 est atteint. Aucun signal sur les quatre témoins positifs admis (« I dont like milk », « carre », « chromosone », « mitochondries »). « chevaux » reste article grâce à la consigne explicite. « chat » reste troncature et les deux symboles restent casse. Les refus contestés restent hors champ.
- Sur l’oracle, les essais 15, 19, 53 et 55 perdent leur alerte car les transformations citées ne demandent pas explicitement un article. Les annotations historiques sont conservées même quand Yan n’attend plus d’alerte.
- Sur 003, seules les annotations des cinq noms allemands (93, 96, 99, 102, 105) passent de − à ? dans la vue arbitrée. Les alertes et les codes restent identiques. La hausse du taux vient du dénominateur seul.
- Sur 003b, un rejeu supplémentaire de l’observateur de dcfd9c1 avec le chargeur des tolérances sur chaque arbre donne 26 fausses alertes sur 26 réponses justes admises. La correction élimine les 20 alertes sur des noms et les six sur des flexions sans article imposé. Les six témoins avec article explicite restent signalés. Deux sigles supplémentaires sont repérés. Les huit lettres isolées sont refusées par les deux moteurs. Un contrôle séparé force le code 1 pour exercer la règle romaine sur ces lettres sans les ajouter aux taux. Les cinq noms allemands sont ambigus dès le gel.
- Aucun faux conforme de casse ni alerte sur un ? en v0.3 corrigée. Les règles de casse ciblent une demande directe de symbole, sigle ou unité avec une forme courte ou une notation d’unité reconnue. Des tournures non prévues peuvent conduire à une abstention.

### Méthode et dénominateurs

- Arbre historique séparé à `90d84a5d69528189780a930a49843577994965d8`. Après construction, le script de Claude de main reproduit sa sortie octet pour octet. La recette historique vérifie ses fichiers sans les réécrire. La nouvelle recette vérifie aussi la sortie v0.2 reconstituée et les 300 couples code et étiquette gelés.
- Pour chaque arbre, le [chargeur de #174](../tolerances-moteur/charger.mjs) exécute le serveur construit. Les questions S sont importées avec trois témoins V neutres. Les distracteurs partagent leur quiz. Les références explicites viennent des lignes synthétiques avant import et leur présence est vérifiée dans ans. Cette preuve ne s’étend pas aux quiz réédités. #173 reste intacte.
- Chaque configuration réelle est passée à MoteurQuiz.lancer dans Chromium hors connexion, sans changer le script. Les 1 218 codes de MoteurQuiz._saisie concordent avec la correction extraite. La langue déclarée espagnol ou allemand est vérifiée côté serveur actuel, y compris sans indication dans la question. Ni la matière, ni le signe, ni les autres questions ne sont transmis à l’observateur. Les deux tableaux et l’objet sont gelés. Le harnais vérifie la répétabilité de v0.3 et les gardes hors corpus.
- Admis historiques 1 et 3, actuels 1, 3 et 4. Le code 2 reste faux. La v0.2 inchangée s’abstient sur 4. FP moteur = admis parmi les −. FN moteur = refus parmi les +. Une vraie alerte vise un FP moteur, une fausse vise un + admis. Les ? restent à part. Couverture = conformes et alertes parmi les admis. N/A si dénominateur nul. Les abstentions réduisent la couverture, y compris sur les + à casse libre. Les durées sont des médianes de 100 passages après 10 de chauffe, divisées par l’effectif, hors import, navigateur et correction. Elles dépendent de la charge de la machine.
- Les sorties v0.3 retirent les blancs de fin de ligne. Les diffs GNU utilisent -Z -U0 par rapport au fichier original de Claude.

### Effet propre de #174 et désaccords

Les cinq refus nouveaux de Claude viennent de quatre rangs romains et de « grasias ». Sur les 300, le rang du roi (234) passe de 3 à 0. Sur les 195, quinze variantes romaines (dont cinq ?) et quinze réponses étrangères passent de 3 à 0. Ces refus n’entrent plus dans les omissions. « cinema » passe de 2 à 4 et résout un FN. Les changements entre l’historique et le parent de #174 touchaient notamment l’édition et les illustrations, sans modifier la correction des saisies testées. Aucun changement de moteur ou serveur entre #174 et la base actuelle.

L’oracle 300 exigeait les accents de « école » et « la forêt » (22, 58). Ces deux anciens refus deviennent des admissions 4 permises par Yan. Le résultat brut conserve les signes. En excluant ces deux désaccords sur les deux bases, il reste 21/26 puis 20/25 pour v0.3. Le cas 59 (« le forêt ») reste ouvert, car la référence multiple impose la prudence. Les homophones restent distincts.

L’alerte article exige « avec le bon article », « avec l’article » ou « recopie le groupe nominal ». Le cardinal « un » devant un nom avec « 1 » à écrire en lettres représente une quantité explicitement demandée.

### Limites

Les cinq noms communs allemands en minuscules (93, 96, 99, 102, 105) passent du faux conforme à l’abstention. La traduction ne demande pas explicitement la casse. Deux omissions historiques supplémentaires (192, 193) n’indiquent la langue que dans la configuration, inaccessible à l’observateur. Le moteur actuel les refuse. La reconnaissance des langues, rangs et consignes reste limitée à des formes explicites. Le corpus contient des séries proches et des témoins exacts, dont 62 dans le nouveau corpus. Certaines familles de motifs couvrent plusieurs variantes, par exemple un article ajouté dans une série de coquilles. Lire la justification par ligne. Ces essais synthétiques, connus pendant le développement, ne mesurent pas la fréquence des erreurs en famille.

## Contrôles après correction

- SQCE-001 réussit. AUD-066 donne 103 920 essais et zéro écart. La reconstruction indépendante de 2cc5cdb et les deux comparaisons diff -qr confirment l’identité de build/ et build-site/. La comparaison des 552 anciens essais avec dcfd9c1 confirme des codes inchangés sur les deux références. Seules les cinq décisions d’article décrites plus haut changent.
- La recette du lot génère les sorties et retourne 1 pour le seuil actuel de Claude. Les contrôles de fausses alertes, de casse, de provenance des entrées synthétiques et de parité passent.
- Avec Node 24, Chromium système et Playwright 1.65.2, tests/test.mjs termine avec un échec. Dans tests/test-appli.mjs:259, le clic sur la première carte a.card du site classique expire après 30 s. Playwright la voit hors écran après défilement. La cause profonde reste indéterminée. La commande isolée `NODE_PATH="$PWD/tests/playwright/node_modules" CHROME=/usr/bin/chromium node tests/test-appli.mjs` passe sur la base indépendante (même NODE_PATH absolu) puis sur la branche. SQLQ passe à 32,05 ms pour 100 questions et le glisser-déposer réussit dans la suite complète. Aucun changement de seuil, de test applicatif ou de produit.

## Première campagne sur dcfd9c1

Environnement Linux Debian 13, Node v24.22.3, Chromium 156.0.8078.79, Playwright du dossier de tests 1.65.2. [Commandes de reproduction](README.md).

- SQCE-001 réussit. AUD-066 donne 103 920 essais et zéro écart. Les comparaisons récursives de build/ et build-site/ avec la construction indépendante de 2cc5cdb ne trouvent aucune différence de contenu ou de chemin.
- Le premier lancement de tests/test.mjs sans CHROME a échoué sur le navigateur absent et le seuil SQLQ (76,84 ms pour 100 questions). Une relance a rencontré le port 8765 encore occupé. Après arrêt des trois simulateurs orphelins et sélection de Chromium, la suite complète exécutée en parallèle de Playwright se termine avec deux échecs. SQLQ prend 114,16 ms pour 100 questions (seuil 50 ms). Le glisser-déposer de légendes échoue avec ok faux et fantome à zéro. Ce dernier échec est aussi documenté dans #174. Le lot ne touche aucun des fichiers exécutés par ces deux tests.
- Installation Playwright réussie avec un cache npm local après échec du cache par défaut. La recette complémentaire de 98 parcours a notamment dépassé les 45 s sur la synchronisation hors connexion de deux profils sur ordinateur. Les résultats des reprises et de la CI de tête sont suivis dans la [PR #175](https://github.com/leian/UNIVERSALQUIZ/pull/175), séparément de cette première exécution. Aucun seuil ni scénario modifié.

## Validation et publication

Réalisé et testé sur la branche. [PR #175 en brouillon](https://github.com/leian/UNIVERSALQUIZ/pull/175). Contre-expertise indépendante et validation de Yan en attente. Aucun changement applicatif, de score, de données, de SQGE ni de politique. Aucune fusion, activation ou publication applicative.

SoccaQuiz (leian) — CC BY-NC 4.0.
