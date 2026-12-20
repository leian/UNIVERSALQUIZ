---
name: soccaquiz-recette
description: Exécuter ou vérifier les recettes SoccaQuiz Node, Playwright, schémas et moteurs ; produire les preuves et limites d'une livraison.
---
# Recette SoccaQuiz
Lire AGENTS.md, CLAUDE.md (conventions et tests), tests/RECETTE-CI.md, .github/workflows/recette.yml et la recette propre au chantier. Identifier le SHA testé et séparer tests unitaires ciblés, suite générale, CI et recette sur vrai compte.
- Développement : lancer les tests ciblés pendant les itérations, puis tous les tests exigés par le lot et le dépôt. La suite générale est node tests/test.mjs ; suivre les prérequis et commandes de tests/RECETTE-CI.md. Réutiliser les suites spécialisées existantes plutôt que les recoder.
- CI : contrôler les deux jobs de Recette SoccaQuiz sur la tête exacte de la PR, lire seulement les logs utiles et les artefacts en échec. Ne pas confondre en attente, absent, annulé, échoué et réussi.
- Vitrine soccaquiz.fr : réutiliser `recette-preview.yml` (Playwright, 5 largeurs) et la vérification de déploiement de `preview.yml` ; appareil physique, Lighthouse, WCAG et connexion Google sont des preuves à part, non couvertes par la CI.
- Ne pas relancer un test réussi sur le même SHA sans changement ; après un échec, ne rejouer que les tests en échec pendant la correction, puis la suite exigée.
- Documentation seule : contrôler le diff, les liens, les références et les outils ajoutés ; ne pas modifier la CI.
- Recette réelle : respecter les autorisations OAuth et comptes de test ; aucune donnée famille dans GitHub. Simulateurs, Gemini/Grok, vrai Drive, affichage mobile et production sont des preuves distinctes.
Rapport court : SHA, commandes et résultats (codes de sortie, nombres lorsqu'observés), preuves CI, échecs et limites, étapes non jouées, prochaine décision. Ne pas inventer une validation ni réduire les tests obligatoires pour économiser du quota.

Pour une mission suivie dans `pilotage/chantiers.json`, appliquer aussi `soccaquiz-pilotage` à la préparation et à la livraison, sans élargir le mandat ni déduire une validation métier de la CI.
