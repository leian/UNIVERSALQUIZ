# Complément 05 — moteur de quiz et correction

Revue ciblée du 8 décembre 2026 : moteur/commun/moteur-quiz.js, 2257 lignes, blob 3de49b2e95fcbe7d0587eaf23b5019486dc06d1f. Expressions numériques reproduites isolément en JavaScript, sans DOM ni navigateur. Pas de recette complète.

| ID | Priorité | Preuve / action |
|---|---|---|
| AUD-038 | Haute | L1777–1778 : parseFloat accepte un préfixe numérique et retire tous les espaces ; pour cible 12, 12abc, 12/5, 12 kg, 1 2 et 12+3 sont acceptés (reproduction isolée). 12,5,8 est lu 12.5. Partager une grammaire stricte avec le serveur, sans conversion implicite. |
| AUD-039 | Haute | L158–169 : egal accepte une unité absente même si la réponse attendue contient une unité ; politique à distinguer selon unité affichée à côté du champ ou explicitement demandée. Tester cm/mm et dimensions. |
| AUD-040 | Moyenne | L242–247, 267–279 : memeListe utilise forme tolérante indépendamment de R.strict, retire articles et trie ; risque d'accepter accents manquants si énumération réordonnée. Tester français et ordre sémantique. |
| AUD-041 | Moyenne | L110–127 : normalisation tolérante supprime espaces, certains tirets et slash entre lettres. Risque de fusion de réponses distinctes (a/b et ab par exemple). Préserver opérateurs dans contexte mathématique. |
| AUD-042 | Moyenne | L152–166 : strict accents mais articles facultatifs sauf mauvais choix connu ; vérifier questions de grammaire où article fait partie de la réponse. |
| AUD-043 | Haute | L1258–1267,1334–1339 : reconnaissance par sous-séquence et seuil 75 %, pas de pénalité des mots supplémentaires ; phrase cible 'je suis prêt' et transcription 'je ne suis pas prêt' donnent une correspondance complète par lecture du code. Ce n'est pas une évaluation fiable de prononciation ou de sens. Distinguer entraînement oral et validation. |
| AUD-044 | Moyenne | L1258 : motsNorm limité à a-z0-9 après suppression d'accents ; texte non latin peut produire une cible vide. Tester langues autorisées, préférer segmentation Unicode ; ne pas juger la vérité d'une phrase. |
| AUD-045 | Moyenne | L1717–1720,1723 : validation trous/ordre dépend de la complétude contrôlée par interface, sans invariant explicite de cardinalité dans les branches. Tester états incomplets, double toucher, changements rapides ; pas de panne utilisateur démontrée. |

Tests proposés : grammaire numérique commune serveur/client (cas ci-dessus, virgule, signe, groupements, unités, tolérances limites), comparaison stricte français, symboles mathématiques, phrases négatives et langues non latines avec transcriptions fictives, complétude exercices. Revoir les transformations QCM et les autres formats dans une prochaine passe. Les décisions de tolérance d'orthographe, d'unités et d'oral sont à valider par Yan. Aucune modification du moteur, aucune fusion ni déploiement.
