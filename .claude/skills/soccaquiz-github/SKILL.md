---
name: soccaquiz-github
description: Préparer, contrôler et livrer une branche ou PR SoccaQuiz ; vérifier dépendances, diff, checks et autorisation de fusion.
---
# PR SoccaQuiz
1. Appliquer AGENTS.md ; relever le SHA de main et la tête de la PR concernée. Examiner les PR liées et le dernier état validé, sans refaire un audit sans rapport. Si reprise, vérifier les changements depuis le dernier SHA attesté.
2. Identifier le propriétaire de la mission, la branche et les fichiers permis. Ne pas modifier une branche d'un autre chantier sans coordination. Respecter les protocoles d'intégration de echanges/README.md.
3. Vérifier le diff, les dépendances, la portée, les éventuels changements de contrats, de score, de données, de licences et de sécurité. Lire les instructions techniques correspondantes dans CLAUDE.md. Utiliser soccaquiz-recette si des tests sont nécessaires.
4. Livrer sur une branche ciblée avec une PR vers main. Consigner les preuves déjà disponibles (SHA, logs, commandes, résultats), les limites, la prochaine action. Réutiliser les preuves seulement pour le même SHA et le même périmètre ; distinguer CI, recette réelle et production.
5. Avant une fusion explicitement autorisée par Yan, vérifier la tête actuelle, les deux jobs de Recette SoccaQuiz, les dépendances et la règle propre au lot. Ne pas fusionner, activer, déployer ou modifier les protections sans l'accord requis. Une CI verte ne vaut pas une validation métier.
6. Deux dépôts : leian/UNIVERSALQUIZ (application, moteurs, console, pilotage) et leian/soccaquiz.fr (vitrine ; branche `preview` jamais fusionnée dans `main`, voir soccaquiz-communication). Secrets : jamais dans le code, les logs, les PR ni le manifeste ; ne pas créer, renommer ou élargir un secret ou une permission Cloudflare/GitHub sans accord de Yan.

Pour une mission suivie dans `pilotage/chantiers.json`, appliquer aussi `soccaquiz-pilotage` à la préparation et à la livraison, sans élargir le mandat ni déduire une validation métier de la CI.
