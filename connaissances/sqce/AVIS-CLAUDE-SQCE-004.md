# Avis de Claude · lot SQCE-004 v0.4 (PR #176, tête 1ab05bd)

19 déc. 2026. Contre-expertise indépendante. Aucune fusion, aucune activation.

## Contrôles rejoués

- **Périmètre.** Depuis 6ddb2f6 (#175), seul `echanges/sqce/SQCE-004-v0.4/` change (10 fichiers). Aucun fichier de moteur, serveur, données, SQGE, workflow ni de SQCE-003. `observer.mjs` sans import ni état : fonction pure, aucun accès à l'oracle.
- **Gel.** 57eb775 ne contient que `corpus-inedit-003c.txt` et `arbitrage-004.tsv`, inchangés jusqu'à la tête ; SHA-256 de 003c conforme au rapport. Les 11 sondes de Claude figurent une seule fois, en tête, telles quelles. Arbitrage : une ligne (Claude 25, vue actuelle, `-` → `?`), conforme à la décision de Yan.
- **Recette.** Arbres 90d84a5 et 2cc5cdb construits à part, recette rejouée avec Chromium : `decisions.tsv` identique octet pour octet, `mesures.md` identique hors durées. Seuils Claude : 9/10 historique, 4/4 actuel arbitré (4/5 brut ; le gain vient du seul dénominateur, comme le rapport le dit).
- **Sondes v0.3 de Claude.** Sortie v0.3 reproduite à l'octet ; v0.4 : 0 fausse alerte sur les deux arbres (6 et 4 en v0.3).
- **Non-régression.** `build/` et `build-site/` identiques à 2cc5cdb ; SQCE-001 réussit ; AUD-066 0 écart ; `tests/test.mjs` : un échec Playwright (délai sur la carte du site classique, déjà signalé pour #175, réseau limité ici). CI de la tête : « Playwright ordinateur et mobile » et « Moteur, données et relais » verts.

## Sondes inédites (22 cas, contre-expertise-004/)

Écrites avant lecture des résultats de 003c, codes calculés par le vrai moteur.

| Famille | Résultat v0.4 (deux arbres) |
|---|---|
| Sigles devenus mots ou écrits avec seule initiale capitale : `sida`, `ovni`, `laser`, `Onu`, `Unesco`, `Smic` | **6 fausses alertes `casse`** |
| Grandeurs dont le symbole coïncide avec un élément ou une unité : tension `u`, chiffre romain `v`, point cardinal `n` | 3 alertes discutables |
| Unités composées et préfixes : `Km²`, `KM/H`, `mo`, `ML`, `kwh`, masse `M` | 6 vraies alertes |
| Litre composé ou préfixé : `dal`, `l/min` | abstention, correct |
| Traductions inversées, citations | aucune alerte ; le moteur refuse ces coquilles (code 0), le signal `langue` n'a pas pu être sollicité davantage |

Cause : la branche `sigle` alerte dès que la référence est en capitales, quelle que soit la forme saisie ; la branche `symbole` alerte dès que la référence est un symbole d'élément, même hors chimie. 003c ne testait que des sigles saisis tout en minuscules et non lexicalisés (`onu`, `sncf`, `oms`).

## Avis

Lot conforme à la demande et reproductible ; les deux défauts visés en v0.3 sont corrigés sans perte d'alerte juste. Mais le critère « zéro fausse alerte » n'est pas tenu sur corpus inédit : 6/6 sur les sigles lexicalisés ou à initiale capitale. Observateur non intégrable en l'état ; un tour v0.5 court suffit (DEMANDE-SQCE-005).

SoccaQuiz (leian) — CC BY-NC 4.0.
