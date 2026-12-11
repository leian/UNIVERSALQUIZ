# Synthèse finale — audit SoccaQuiz, 8 décembre 2026

Hypothèse validée par Yan : tous les comptes existants sont des comptes de test ; application en préproduction. Aucun effacement de données ni déploiement n'est autorisé implicitement. Les 14 lots d'audit statique sont examinés ; 13 rapports relus, 106 identifiants uniques AUD-001 à AUD-106, pas de trou. Ces constats ne sont pas 106 bugs indépendants. Priorités initiales : 30 hautes, 68 moyennes, 8 basses. Le regroupement ci-dessous attribue chaque référence à un chantier principal sans supprimer les preuves historiques.

## Plan de correction par familles de PR
P0 = barrière de lancement proposée, P1 = consolidation ; pour P0/P1, distinguer défaut bloquant et confort. Chaque famille peut être scindée en petites PR ; aucune fusion automatique.

| Groupe | Chantier | Références | Priorité |
|---|---|---|---|
| A | CI et recette | AUD-001, AUD-002, AUD-006, AUD-007, AUD-008, AUD-011, AUD-012 | P0 |
| B | Autorisations et profils | AUD-009, AUD-010, AUD-013, AUD-014, AUD-015, AUD-016, AUD-017, AUD-018 | P0 |
| C | Confidentialité et suppression | AUD-020, AUD-021, AUD-022, AUD-024, AUD-025, AUD-026, AUD-027, AUD-028 | P0 |
| D | Persistance, concurrence et synchronisation | AUD-004, AUD-005, AUD-032, AUD-033, AUD-034, AUD-035, AUD-037, AUD-059, AUD-061, AUD-062, AUD-076 | P0 |
| E | Validation numérique et intégrité des scores | AUD-029, AUD-030, AUD-031, AUD-038, AUD-039, AUD-050, AUD-066, AUD-093 | P0 |
| F | Correction textuelle et formats interactifs | AUD-040, AUD-041, AUD-042, AUD-043, AUD-044, AUD-045 | P0 |
| G | Importation et normalisation | AUD-046, AUD-047, AUD-048, AUD-049, AUD-051, AUD-052, AUD-053, AUD-054, AUD-055, AUD-056, AUD-091, AUD-092, AUD-094, AUD-095, AUD-096 | P0 |
| H | Accessibilité | AUD-082, AUD-083, AUD-084, AUD-085, AUD-086, AUD-087, AUD-088, AUD-089, AUD-090 | P0/P1 |
| I | Cache et performances | AUD-003, AUD-023, AUD-074, AUD-075, AUD-077, AUD-078, AUD-079, AUD-080, AUD-081 | P1 |
| J | Progression et récompenses | AUD-036, AUD-057, AUD-058, AUD-060, AUD-063, AUD-064, AUD-065 | P1 |
| K | SQGE SQLQ SQKE | AUD-067, AUD-068, AUD-069, AUD-070, AUD-071, AUD-072, AUD-073 | P1 |
| L | Licences et dépendances | AUD-099, AUD-100, AUD-101, AUD-102, AUD-103, AUD-104, AUD-105, AUD-106 | P0/P1 |
| M | Dette et documentation | AUD-019, AUD-097, AUD-098 | P1 |

## Ordre et critères de recette
1. A : vérifier PR 69 et 70, recettes et CI reproductibles, npm ci, délais bornés, aucun déploiement sur PR. Contrôler les workflows et résultats avant fusion manuelle.
2. B/C : tests négatifs sur les rôles et profils, révocation concurrente, suppression avec erreurs Drive injectées, journaux expurgés. Aucun accès inter-famille ni succès mensonger de suppression.
3. D : deux appareils, hors ligne, répétition même id, RAZ, rejet permanent, concurrence et bail expiré. Aucun résultat perdu, dupliqué ou attribué au mauvais profil ; définir chronologie locale et serveur.
4. E/F/G : oracle numérique strict et partagé, unités selon consigne, scores cohérents, formats valides, import JSON fidèle, V/F explicite, doublons avec supports distincts, normalisation idempotente. Supprimer l'import HTML arbitraire après inventaire/conversion des exercices utiles ; tester les quiz existants. SQLQ reste observation seule, SQKE inconnu jamais faux, SQGE reste inactif.
5. H/L : clavier seul et alternatives accessibles pour les formats essentiels, crédits et notices vérifiés, inventaire dépendances et vulnérabilités ; critères WCAG 2.2 AA proposés, non certifiés.
6. I/J/K/M : mesurer cache froid/chaud et familles 100/1000/10000 parties, corriger seuils et messages, mesurer couverture SQKE/SQLQ, lot SQGE-008 séparé. Retirer ancien code seulement après inventaire des usages et test de parcours neuf. Pas de changement de stockage sans mesure et validation.

## Regroupements de causes
AUD-009/018 dispatch ; AUD-004/076 bail et réécriture ; AUD-038/039/050/066/093 contrat numérique ; AUD-055/091/092 normalisation ; AUD-036/063/065 indices ; AUD-003/080 caches ; AUD-005/035 déduplication ; AUD-020/021 suppression ; AUD-023/074/075 mémoire. Ces liens ne sont pas des confirmations de causalité en production.

## Preuves et limites
Reproductions isolées JS déjà réalisées pour parseFloat permissif (12abc, 12/5, 12+3), V/F voiture/fleur, modification de chaîne JSON, trou sans variante. Les autres constats comprennent des observations statiques, risques conditionnels et propositions pédagogiques ; pas de recette globale exécutée, pas de benchmark ni scan CVE ni certification d'accessibilité/licences. Ne pas traiter les priorités comme preuve d'exploitation.

## État au 11 décembre 2026
Le plan ci-dessus reste l'instantané du 7–8 décembre. Ce tableau résume ce que les PR #79 à #89 ont traité, d'après les notes SUIVI-* ; « partiel » signifie que seule une partie des références du groupe est citée dans un suivi. Aucun constat n'est déclaré clos par ce tableau.

| Groupe | PR fusionnées | Suivi | État |
|---|---|---|---|
| A | #79 (ex-#69, #70) | SUIVI-CONSOLIDATION-001 | Partiel : 001, 002, 006–008 ; 011, 012 non cités |
| B | #79 (T02) | SUIVI-CONSOLIDATION-001 | Partiel : 014, 015, 018 ; 009, 010, 013, 016, 017 non traités |
| C | #79 (T03) | SUIVI-CONSOLIDATION-001 | Partiel : 020–022, 027 ; 024–026, 028 non traités |
| D | #79 (T04, T06) | SUIVI-CONSOLIDATION-001 | Partiel : 004, 005, 032, 033, 035, 037, 061, 062, 076 ; 034, 059 non cités |
| E | #79 (T01, T05) | SUIVI-CONSOLIDATION-001 | Partiel : 029–031, 038, 039, 066, 093 ; 050 non cité |
| F | aucune | — | Non cité dans les suivis (040–045) |
| G | #79 (T07a), #83 (T07b–d, ex-#80–#82) | SUIVI-CONSOLIDATION-001/002 | Partiel : 046–056 ; 091, 092, 094–096 non cités |
| H | #84 (T08) | SUIVI-T08 | Traité dans le périmètre T08, sans certification WCAG |
| I | #86 (T10) | SUIVI-T10 | Traité dans le périmètre T10, réserves de production |
| J | #85 (T09) | SUIVI-T09 | Traité dans le périmètre T09 |
| K | — (#90 ouverte) | SUIVI-GROUPE-K | En cours : 067–070, 072, 073 vérifiés ; 071 attend la PR #90 |
| L | aucune | — | Non commencé |
| M | aucune | — | Non commencé |

Hors plan d'audit : #88 et #89 (compte parent, SUIVI-COMPTE-PARENT). Les PR #91 à #103 (quiz illustrés, 11 décembre) ne relèvent pas de ce plan.

## GitHub et lancement
État du 8 décembre, dépassé : PR 68 audit ouverte, mergeable=false au contrôle ; PR 69 CI et PR 70 concurrence ouvertes. Au 11 décembre : #69 et #70 clôturées après intégration dans #79 ; #68 fusionnable sans conflit, documentation seule. Revoir état et différences main avant chaque PR. Barrière finale : CI verte et vérifiée, tests P0 satisfaits, risques résiduels explicitement acceptés par Yan, sauvegarde/export des contenus utiles, environnement test distinct, décision explicite de réinitialisation si souhaitée, recette installation neuve et validation manuelle de lancement. Aucun compte supprimé, aucune production modifiée, aucune fusion ni activation SQGE.
