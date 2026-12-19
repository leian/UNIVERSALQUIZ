# DEMANDE SQCE-004 v0.4 · observateur des saisies S, correction ciblée

Suite de SQCE-003 v0.3 (PR #175, brouillon, tête 6ddb2f6) après la [contre-expertise de Claude](AVIS-CLAUDE-SQCE-003.md). Mêmes contraintes : étude locale hors notation, déterministe, sans IA ni réseau, aucun changement de moteur, serveur, score, données, SQGE ; rien conservé ; rien intégré ni activé.

## Corrections demandées

1. **Casse.** Alerte `casse` seulement si la référence est un vrai symbole dont la casse change le sens : symbole d'élément chimique (liste fermée), symbole d'unité SI ou usuel (liste fermée, avec préfixes), sigle entièrement en capitales. Jamais pour un mot ordinaire en minuscules (`yen`, `coq`, `livre`) ni pour une majuscule initiale seule. Variantes admises par le SI traitées comme équivalentes (`L` / `l` pour le litre). En cas de doute : abstention.
2. **Langue.** Alerte `langue` seulement si la réponse attendue est dans la langue étrangère (« traduis … en espagnol », « comment dit-on « mot français » en allemand »). Si la consigne cite un mot étranger et attend du français (« que signifie « gracias » en espagnol ? », « comment appelait-on … en allemand ? ») : abstention.
3. **Cas Claude 25.** Si Yan l'approuve : nouvelle ligne d'arbitrage (fichier séparé, signe brut conservé) qui passe `amies` à `?` dans la vue actuelle, motif « règle de Yan du 18 déc. 2026, article non exigé ». Le seuil actuel se calcule alors sur 4 erreurs (minimum 4).
4. **Nouveau corpus 003c** d'au moins 60 cas, commité avant toute modification du code et plus retouché : unités et symboles (litre, °C, Ω, kWh…), monnaies, emblèmes, sigles, éléments, mots ordinaires demandés comme « unité » ou « symbole », consignes citant une langue avec réponse française ou étrangère. Y reprendre telles quelles les 11 sondes de Claude.

## Recette

Rejouer Claude 57, oracle 300, 003, 003b, 003c sur les deux références avec le harnais existant adapté dans le nouveau dossier. Critères : zéro fausse alerte sur tous les corpus et sondes ; aucun faux conforme de casse ; Claude historique ≥ 9/10 ; Claude actuel ≥ 90 % (arrondi supérieur) du dénominateur arbitré ; pas de recul des alertes justes sur 003 et 003b ; parité Chromium des codes ; SQCE-001, AUD-066, `build/` et `build-site/` identiques à la base ; CI verte.

SoccaQuiz (leian) — CC BY-NC 4.0.
