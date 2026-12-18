# SQCE-003 v0.3 · rapport pour Yan

## Réalisé

Branche lot/SQCE-003-v0.3 créée depuis main actualisée à `2cc5cdb364ff403445b7deb37f02b05ce99cb332`, après #170, #172, #173 et #174. Le premier commit `d938694976020239caf47ac4da0a4b95ae5af2e8` fige les 195 essais avant tout développement. SHA-256 du corpus `03936763a1d07ae611622811c17953e38e064c3f0cc882afe89725fad6f66e9d`.

L’observateur conserve la casse lors de la comparaison explicite. Une différence de casse provoque une abstention, sauf demande claire de symbole, sigle en majuscules ou respect de la casse. Les autres ajouts visent un changement de rang romain, un cardinal ou un mot imposé omis, une coquille dans une langue demandée et les déterminants d’un groupe à transformer. Les variantes écrites priment. Les refus sortent du champ. En cas de provenance absente ou de plusieurs références sans correspondance, l’observateur s’abstient.

## Testé sur deux références

Le [tableau complet](mesures.md) présente les FP et FN du moteur, les décisions de chaque observateur à codes identiques, les durées et chaque changement de code. Les [décisions détaillées](decisions.tsv) permettent de retrouver les omissions. Résultats bruts en alertes justifiées sur acceptations contestées, de v0.2 vers v0.3.

| Corpus | Historique | Actuel | Fausses alertes v0.3 sur + admis, H puis A |
|---|---|---|---|
| Claude, 57 | 1/10 → 10/10 | 1/5 → 5/5 | 0/4 et 0/4 |
| Oracle, 300 | 23/26 → 25/26 | 23/27 → 24/27 | 0/129 et 0/129 |
| Nouveau, 195 | 0/70 → 63/70 | 0/45 → 40/45 | 0/82 et 0/83 |

Aucun signal sur les « ? ». Aucun faux conforme de casse en v0.3. Les quatre témoins positifs admis de Claude (« I dont like milk », « carre », « chromosone », « mitochondries ») obtiennent une abstention. « amies » et « chevaux » donnent article, « chat » troncature et les deux symboles casse. Seuils atteints sur les 57 (9 puis 5 requis). Les quatre refus contestés persistants (« Louis 16 », « 18e siècle », « reins », « 14/07/1789 ») restent hors champ.

### Méthode et dénominateurs

- Arbre historique séparé à `90d84a5d69528189780a930a49843577994965d8`. Après construction, le script de Claude de main reproduit sa sortie octet pour octet. La recette historique vérifie ses fichiers sans les réécrire. La nouvelle recette vérifie aussi la sortie v0.2 reconstituée et les 300 couples code et étiquette gelés.
- Pour chaque arbre, le [chargeur de #174](../tolerances-moteur/charger.mjs) exécute le serveur construit. Les questions S sont importées avec trois témoins V neutres. Les distracteurs partagent leur quiz. Les références explicites viennent des lignes synthétiques avant import et leur présence est vérifiée dans ans. Cette preuve ne s’étend pas aux quiz réédités. #173 reste intacte.
- Chaque configuration réelle est passée à MoteurQuiz.lancer dans Chromium hors connexion, sans changer le script. Les 1 104 codes de MoteurQuiz._saisie concordent avec la correction extraite. La langue déclarée espagnol ou allemand est vérifiée côté serveur actuel, y compris sans indication dans la question. Ni la matière, ni le signe, ni les autres questions ne sont transmis à l’observateur. Les deux tableaux et l’objet sont gelés. Le harnais vérifie la répétabilité de v0.3 et les gardes hors corpus.
- Admis historiques 1 et 3, actuels 1, 3 et 4. Le code 2 reste faux. La v0.2 inchangée s’abstient sur 4. FP moteur = admis parmi les −. FN moteur = refus parmi les +. Une vraie alerte vise un FP moteur, une fausse vise un + admis. Les ? restent à part. Couverture = conformes et alertes parmi les admis. N/A si dénominateur nul. Les abstentions réduisent la couverture, y compris sur les + à casse libre. Les durées sont des médianes de 100 passages après 10 de chauffe, divisées par l’effectif, hors import, navigateur et correction. Elles dépendent de la charge de la machine.
- Les sorties v0.3 retirent les blancs de fin de ligne. Les diffs GNU utilisent -Z -U0 par rapport au fichier original de Claude.

### Effet propre de #174 et désaccords

Les cinq refus nouveaux de Claude viennent de quatre rangs romains et de « grasias ». Sur les 300, le rang du roi (234) passe de 3 à 0. Sur les 195, quinze variantes romaines (dont cinq ?) et quinze réponses étrangères passent de 3 à 0. Ces refus n’entrent plus dans les omissions. « cinema » passe de 2 à 4 et résout un FN. Les changements entre l’historique et le parent de #174 touchaient notamment l’édition et les illustrations, sans modifier la correction des saisies testées. Aucun changement de moteur ou serveur entre #174 et la base actuelle.

L’oracle 300 exigeait les accents de « école » et « la forêt » (22, 58). Ces deux anciens refus deviennent des admissions 4 permises par Yan. Le résultat brut conserve les signes. En excluant ces deux désaccords sur les deux bases, il reste 25/26 puis 24/25 pour v0.3. Le cas 59 (« le forêt ») reste ouvert, car la référence multiple impose la prudence. Les homophones restent distincts.

L’article est facultatif pour nommer une notion. Une consigne qui impose un groupe à recopier, la transformation d’un groupe cité ou un article précis évalue ce déterminant selon les annotations. « un » devant un nom avec « 1 » à écrire en lettres représente une quantité. Le moteur accepte toujours « chat » dans cette situation. La distinction pédagogique reste à arbitrer par Yan. Une première règle trop large signalait « le cœur » pour « cœur ». La version mesurée exige un déterminant dans la référence et un indice de consigne. Aucun signe n’a changé.

### Limites

Les cinq noms communs allemands en minuscules (93, 96, 99, 102, 105) passent du faux conforme à l’abstention. La traduction ne demande pas explicitement la casse. Deux omissions historiques supplémentaires (192, 193) n’indiquent la langue que dans la configuration, inaccessible à l’observateur. Le moteur actuel les refuse. La reconnaissance des langues, rangs et consignes reste limitée à des formes explicites. Le corpus contient des séries proches et des témoins exacts, dont 62 dans le nouveau corpus. Certaines familles de motifs couvrent plusieurs variantes, par exemple un article ajouté dans une série de coquilles. Lire la justification par ligne. Ces essais synthétiques, connus pendant le développement, ne mesurent pas la fréquence des erreurs en famille.

## Contrôles de dépôt

Environnement Linux Debian 13, Node v24.22.3, Chromium 156.0.8078.79, Playwright du dossier de tests 1.65.2. [Commandes de reproduction](README.md).

- SQCE-001 réussit. AUD-066 donne 103 920 essais et zéro écart. Les comparaisons récursives de build/ et build-site/ avec la construction indépendante de 2cc5cdb ne trouvent aucune différence de contenu ou de chemin.
- Le premier lancement de tests/test.mjs sans CHROME a échoué sur le navigateur absent et le seuil SQLQ (76,84 ms pour 100 questions). Une relance a rencontré le port 8765 encore occupé. Après arrêt des trois simulateurs orphelins et sélection de Chromium, la suite complète exécutée en parallèle de Playwright se termine avec deux échecs. SQLQ prend 114,16 ms pour 100 questions (seuil 50 ms). Le glisser-déposer de légendes échoue avec ok faux et fantome à zéro. Ce dernier échec est aussi documenté dans #174. Le lot ne touche aucun des fichiers exécutés par ces deux tests.
- Installation Playwright réussie avec un cache npm local après échec du cache par défaut. La recette complémentaire de 98 parcours a notamment dépassé les 45 s sur la synchronisation hors connexion de deux profils sur ordinateur. Les résultats des reprises et de la CI de tête sont suivis dans la [PR #175](https://github.com/leian/UNIVERSALQUIZ/pull/175), séparément de cette première exécution. Aucun seuil ni scénario modifié.

## Validation et publication

Réalisé et testé sur la branche. [PR #175 en brouillon](https://github.com/leian/UNIVERSALQUIZ/pull/175). Contre-expertise indépendante et validation de Yan en attente. Aucun changement applicatif, de score, de données, de SQGE ni de politique. Aucune fusion, activation ou publication applicative.

SoccaQuiz (leian) — CC BY-NC 4.0.
