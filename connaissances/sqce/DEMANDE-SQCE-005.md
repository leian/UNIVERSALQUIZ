# DEMANDE SQCE-005 v0.5 · observateur des saisies S, sigles et grandeurs

Suite de SQCE-004 v0.4 (PR #176, brouillon, tête 1ab05bd) après l'[avis de Claude](AVIS-CLAUDE-SQCE-004.md). Mêmes contraintes : étude locale hors notation, déterministe, sans IA ni réseau, aucun changement de moteur, serveur, score, données, SQGE ; rien conservé ; rien intégré ni activé.

## Corrections demandées

1. **Sigles.** Alerte `casse` sur un sigle seulement si la saisie est entièrement en minuscules **et** n'appartient pas à une liste fermée de sigles devenus noms communs (au moins : sida, ovni, laser, radar, sonar, smic, cédérom… à documenter avec la source). Saisie avec seule l'initiale en capitale (`Onu`, `Unesco`, `Smic`, `Otan`) : abstention. Les cas de 003c (`ue`, `onu`, `unesco`, `sncf`, `oms` → alerte) restent valables.
2. **Grandeurs et symboles hors chimie.** Si la consigne dit « symbole » sans nommer un élément chimique ni une unité de la liste fermée (par son nom : volt, newton, litre…), abstention, même si la référence coïncide avec un symbole d'élément ou d'unité (`U`/`u` tension, `V`/`v` chiffre romain, `N`/`n` point cardinal). Les alertes sur unités nommées (`Km²`, `KM/H`, `mo`, `ML`, `kwh`) doivent être conservées.
3. **Corpus 003d** d'au moins 40 cas, commité avant toute modification du code et plus retouché : sigles lexicalisés, sigles à initiale capitale, sigles tout en minuscules non lexicalisés, grandeurs physiques, chiffres romains, points cardinaux, unités nommées. Y reprendre telles quelles les 22 sondes de `contre-expertise-004/sondes.mjs` (les `?` restent `?`).

## Recette

Rejouer Claude 57, oracle 300, 003, 003b, 003c, 003d sur les deux références (90d84a5, 2cc5cdb) ; v0.2 à v0.5 à codes identiques, vues brute et arbitrée (arbitrage-003 et arbitrage-004 inchangés). Critères : zéro fausse alerte sur tous les corpus et sondes ; aucun faux conforme ; seuils Claude 9/10 historique et 4/4 actuel arbitré ; aucune alerte juste perdue sur 003, 003b, 003c ; parité Chromium ; SQCE-001, AUD-066, `build/` et `build-site/` identiques ; CI verte.

SoccaQuiz (leian) — CC BY-NC 4.0.
