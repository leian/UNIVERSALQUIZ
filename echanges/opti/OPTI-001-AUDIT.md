# OPTI-001 — audit de productivité IA (19 déc. 2026)

Référence inspectée : main `2cc5cdb364ff403445b7deb37f02b05ce99cb332` (arbre Git non tronqué : 1 974 entrées, 1 751 fichiers). Audit documentaire et inventaire ciblé ; pas un audit complet des moteurs ni une mesure de tokens.

## Constats et décisions proposées

| Constat vérifié | Traitement |
|---|---|
| AGENTS.md (7 396 octets, 47 lignes) contient déjà la gouvernance, UX-TON-001 et une section d'optimisation IA. | Conserver ; ajouter uniquement le routage des Skills. |
| CLAUDE.md (101 696 octets, 205 lignes) mêle architecture, historique, sécurité, quiz et tests ; CONTEXTE_PROJET.md (28 494 octets, 121 lignes) mêle état et historique. | Préparer une extraction sans perte vers des références thématiques puis vérifier toutes les références et les contraintes. Ne pas réduire ni réécrire ces deux documents dans ce premier lot. Les missions qui imposent une lecture complète restent prioritaires. |
| echanges/README.md (63 lignes) fixe les rôles d'intégration et les licences ; le format DEMANDE/PROMPT existe déjà. | Ne pas recréer les contrats ni écarter les prompts spécifiques. |
| Aucun dossier de Skills de projet .agents/skills, .claude/skills ou skills trouvé sur cette base. | Quatre procédures courtes, miroir Claude vérifiable. |
| Cinq workflows : recette, relais, relais-essai, appli, saisons. Recette CI a déjà deux jobs pré-fusion sans secret/déploiement. | Réutiliser ; pas de workflow concurrent. |
| tests/test.mjs, tests/RECETTE-CI.md, tests/playwright/ et suites SQKE/SQLQ/SQGE/SQCE/SQPE existent ; outils/sqke.mjs valide les lots ; outils/integrer-visuel.py et outils/integrer-planches.py préexistent. | Réutiliser les scripts existants ; ne pas confondre résultat historique et test de la tête actuelle. |
| Ancien exemple dans outils/integrer-planches.py évoque un push direct main, contradictoire avec AGENTS.md. | Ne pas suivre cet exemple ; conserver la règle PR + validation Yan. Corriger la documentation ancienne dans un lot distinct. |
| SQCE-003 a un prompt précis après #170/#172/#173/#174. | Ne pas refaire ce chantier dans OPTI ; tester l'utilisation des Skills sur cette mission ou une mission non intrusive après validation. |

## Séquence
- OPTI-001 : inventaire livré ici.
- OPTI-002/003 : quatre Skills de projet et un contrôle de synchronisation ; compatibilité structurelle, comportement réel Codex/Claude à confirmer.
- OPTI-004 : inventorier les lacunes des scripts et des tests avant d'ajouter un validateur ; garder la CI.
- OPTI-005 : réduire progressivement le contexte global, standardiser les bilans courts dans les fichiers de passation existants ; conserver toutes les règles de sécurité et les contrats.
- OPTI-006 : la Page de pilotage suit le chantier ; pas de nouveau suivi concurrent dans GitHub.
- OPTI-007 : comparer des lots similaires (nombre de relances, temps, vérifications répétées, quota affiché si disponible, tests et erreurs), sans inventer des mesures. Première validation réelle : une mission par agent puis retour d'expérience.

Aucune modification applicative, aucune activation et aucune publication autorisées par ce lot. Yan valide la fusion.

## Vérifications de livraison
Le script de synchronisation a été exécuté dans un répertoire temporaire reproduisant les huit fichiers de Skills : 5 scénarios réussis (identité, détection de dérive, réparation, recontrôle, source manquante). Les deux variantes sont identiques octet pour octet. Pas de recette moteur ni de session agent réelle effectuée localement ; CI de PR à vérifier avant fusion.
