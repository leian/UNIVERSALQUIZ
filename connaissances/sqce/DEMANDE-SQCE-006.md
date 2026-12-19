# DEMANDE SQCE-006 v0.6 · observateur des saisies S, sigles sans liste

Suite de SQCE-005 v0.5 (PR #177, brouillon, tête aa9a176) après l'[avis de Claude](AVIS-CLAUDE-SQCE-005.md). Mêmes contraintes : étude locale hors notation, déterministe, sans IA ni réseau, aucun changement de moteur, serveur, score, données, SQGE ; rien conservé ; rien intégré ni activé.

## Corrections demandées

1. **Sigles sans liste.** Sur une consigne « sigle », saisie qui ne diffère de la référence que par la casse : abstention, **sauf** si la consigne exige explicitement les majuscules (« en majuscules », « en lettres capitales »…, liste fermée de formulations documentée). Dans ce cas, alerte `casse` pour toute saisie qui n'est pas entièrement en capitales, y compris un sigle lexicalisé (`sida`, `Onu`). Supprimer la liste `lexicalises`. Les alertes de 003 sur `oms`, `ue`, `jo`, `Oms`, `Ue`, `Jo` « en majuscules » restent valables ; celles sur `onu`, `sncf`, `oms`… sans exigence explicite deviennent des abstentions : les compter et les lister, sans changer les signes des corpus gelés.
2. **Unités et éléments.** Aucun changement : les 8 vraies alertes et les abstentions de `contre-expertise-005/` doivent être conservées.
3. **Corpus 003e** d'au moins 30 cas, commité avant toute modification du code et plus retouché : sigles lexicalisés hors liste, sigles avec et sans exigence de majuscules (plusieurs formulations), sigles à initiale capitale. Y reprendre telles quelles les 22 sondes de `contre-expertise-005/sondes.mjs`.

## Recette

Rejouer Claude 57, oracle 300, 003, 003b, 003c, 003d, 003e sur les deux références (90d84a5, 2cc5cdb) ; v0.2 à v0.6 à codes identiques, vues brute et arbitrée (arbitrage-003 et arbitrage-004 inchangés). Critères : zéro fausse alerte sur tous les corpus et sondes ; aucun faux conforme ; seuils Claude 9/10 historique et 4/4 actuel arbitré ; alertes perdues limitées aux sigles en minuscules sans exigence explicite et listées ; parité Chromium ; SQCE-001, AUD-066, `build/` et `build-site/` identiques ; CI verte.

SoccaQuiz (leian) — CC BY-NC 4.0.
