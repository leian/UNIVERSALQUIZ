# SQCE-005 v0.5 · rapport pour Yan

## Réalisé

Branche lot/SQCE-005-v0.5 créée à partir de `1ab05bda03047e9937afc49178cbaa782b6dd38d` (#176). Le premier commit `6e00db775da5aaad0f580540c6ea8a5834588543` contient uniquement les 68 cas de [003d](corpus-inedit-003d.txt), dont les 22 sondes de la [contre-expertise de Claude](https://github.com/leian/UNIVERSALQUIZ/blob/aea7a31a1e95ac73f3e7f3162bf8dcae995cb8a8/connaissances/sqce/AVIS-CLAUDE-SQCE-004.md). Empreinte SHA-256 du corpus gelé `0b263585bef1b3114956b39e95831c26a67769b996988bd88c3f9f2f1adda7a4`.

**Sigles.** Une référence en capitales et une saisie entièrement en minuscules déclenchent une alerte de casse, sauf pour les sept formes lexicalisées. « Onu », « Unesco », « Otan » et « Smic » donnent une abstention quand la question demande le sigle.

**Choix à confirmer par Yan.** L’abstention systématique sur une initiale capitale et la conservation des alertes de 003 sont incompatibles pour les ID 69, 72 et 75. Pour préserver les consignes explicites, la règle retenue maintient l’alerte sur « Oms », « Ue » et « Jo » lorsque le libellé demande « le sigle en majuscules ». Aucun identifiant ni nom d’organisation n’est testé dans l’observateur. Une abstention inconditionnelle ferait perdre trois alertes sur chaque arbre, soit 60/70 et 37/45 en brut. Aucun changement de signe.

**Symboles.** Le nom de l’élément ou de l’unité doit correspondre à la référence. La coïncidence avec une lettre de la table périodique ne suffit plus. Le volt et le vanadium gardent V, le chiffre romain cinq n’est pas évalué par cette règle. L et l sont admis pour le litre sans modification du préfixe. Ainsi dal pour daL passe sans signal, ML pour mL est signalé.

### Provenance des listes fermées

- Sigles — les sept exceptions viennent de la [demande](https://github.com/leian/UNIVERSALQUIZ/blob/aea7a31a1e95ac73f3e7f3162bf8dcae995cb8a8/connaissances/sqce/DEMANDE-SQCE-005.md). Vérification complémentaire dans [dictionary-fr 3.0.0](https://www.npmjs.com/package/dictionary-fr/v/3.0.0), issu de Grammalecte. Le fichier index.dic contient sida, ovni, laser, radar, sonar et cédérom en minuscules, et Smic avec initiale capitale. L’exception smic en minuscules suit la demande de Yan. L’accès au Robert a échoué (HTTP 403). Aucun dictionnaire embarqué.
- Éléments — [table périodique de l’IUPAC](https://iupac.org/what-we-do/periodic-table-of-elements/) pour les 118 symboles et [L’Élémentarium](https://lelementarium.fr/) pour la terminologie française. La liste locale associe une graphie française à chaque symbole, sans variantes régionales.
- Unités — [Brochure sur le SI, BIPM](https://www.bipm.org/fr/publications/si-brochure), unités de base, dérivées, préfixes décimaux et unités acceptées avec le SI. La liste conserve aussi des usages du lot précédent (bar, atmosphère, wattheure, vitesses, accélération) et les exemples du cahier des charges (litre par minute et octet préfixé). Pour l’octet, usage français o, Mo, Go avec préfixes décimaux, sans conversion ni préfixes binaires. Les tables sont écrites dans observer.mjs. Aucun accès réseau à l’exécution.

## Testé · alertes justifiées sur acceptations contestées

| Corpus | Historique | Actuel | Fausses alertes v0.5 sur + admis, H puis A |
|---|---|---|---|
| Claude 57 | 9/10 | 4/5 brut, 4/4 arbitré | 0/4 et 0/4 |
| Oracle 300 | 21/26 | 20/27 | 0/129 et 0/129 |
| 003, 195 essais | 63/70 brut, 63/65 arbitré | 40/45 brut, 40/40 arbitré | 0/82 et 0/83 |
| 003b, 57 essais | 18/18 | 18/18 | 0/26 et 0/26 |
| 003c, 82 essais | 40/40 | 30/30 | 0/40 et 0/32 |
| 003d, 68 essais | 25/26 | 25/26 | 0/19 et 0/18 |
| Dont 22 sondes | 5/6 | 5/6 | 0/9 et 0/8 |

Les sondes ont été contrôlées champ par champ et rejouées avec le script de Claude. Les sorties v0.4 sont identiques aux deux fichiers fournis. Sur chaque arbre, v0.5 supprime six fausses alertes et trois alertes sur des cas discutables. Elle préserve les cinq alertes d’unités nommées (Km², KM/H, mo, ML, kwh). L’essai 10 « M » pour « m » reste −. La masse est une grandeur sans unité nommée, donc abstention. Sur l’ensemble de 003d, les 16 fausses alertes et 12 alertes discutables disparaissent. Le gain sur le gigaoctet (62) compense la perte sur la masse. Aucun des 691 anciens essais ne change d’étiquette entre v0.4 et v0.5 sur les deux bases. Aucun faux conforme de casse observé.

### Méthode

Les [commandes](README.md) utilisent les arbres distincts `90d84a5d69528189780a930a49843577994965d8` et `2cc5cdb364ff403445b7deb37f02b05ce99cb332`, construits séparément avec Node v24.22.3 sous Debian 13. Chromium 156.0.8078.79 et Playwright 1.65.2. Chaque configuration vient du vrai serveur, avec distracteurs groupés et langue déclarée. Les 1 518 codes du chargeur concordent avec MoteurQuiz._saisie dans Chromium hors connexion. Les quatre versions reçoivent le même objet gelé et ses tableaux gelés, sans oracle ni matière. Deux passages reproduisent les [décisions](decisions.tsv) à l’octet près.

Les [mesures](mesures.md) distinguent FP moteur (− admis), FN moteur (+ refusés), alertes sur FP, + et ?, omissions et abstentions. Les codes 1 et 3 sont admis, ainsi que 4 sur la base actuelle. Le code 2 est faux. La couverture compte les conformes et alertes parmi les admis. Durée médiane par appel sur 100 passages après 10 tours de chauffe, hors moteur et navigateur, sensible à la charge.

Le brut est conservé. Seuls changent en vue arbitrée les [cinq noms allemands](../SQCE-003-v0.3/arbitrage-003.tsv) et, sur la base actuelle seulement, [Claude 25](../SQCE-004-v0.4/arbitrage-004.tsv). « amies » reste une abstention. Le passage de 4/5 à 4/4 tient au dénominateur. Les seuils de 9 et 4 sont atteints.

### Non-régression

SQCE-001 réussit. AUD-066 donne 103 920 essais et zéro écart. La suite locale tests/test.mjs termine avec le code 0, y compris le parcours du site classique. Les deux comparaisons diff -qr ne trouvent aucune différence de chemin ni de contenu entre les constructions build/ et build-site/ et celles de 2cc5cdb. Les contrôles GitHub sur le dernier commit sont suivis dans la PR.

## Validation et publication

[PR #177 en brouillon vers main](https://github.com/leian/UNIVERSALQUIZ/pull/177). La branche hérite des lots #175 et #176. Seul le dossier SQCE-005 change depuis 1ab05bd. Les formulations non reconnues et les unités absentes de la liste peuvent entraîner des abstentions. Les sigles lexicalisés non recensés peuvent encore susciter des fausses alertes. Résultats limités aux cas synthétiques. Contre-expertise et validation de Yan en attente. Aucun changement applicatif, de correction, de scores, de données, de SQGE ni de workflow. Aucune fusion, activation ou publication applicative.

SoccaQuiz (leian) — CC BY-NC 4.0.
