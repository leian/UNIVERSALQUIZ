# A-REPRENDRE — maths-c3-014 v1.0

## Statut et droits
24 faits candidats ; 46 confusions expliquées ; 111 tests de réponse. Formulations originales destinées à CC BY-NC 4.0, attribution SoccaQuiz (leian). Sources officielles en verification_only / non-applicable, aucun texte redistribué.

## Classes et choix pédagogiques
Année scolaire 2026-2027 : nouveau programme 2026 en 5e ; ancien programme et repères annuels pour 4e/3e. Thalès emboîté et cosinus : 4e/3e ; sinus et tangente, fonctions formalisées : 3e. Facteur des longueurs : 4e/3e ; effet sur les aires : 3e par prudence. Probabilités élémentaires : 5e–3e ; contraire : 4e–3e. Les valeurs trigonométriques exactes particulières sont des applications des définitions et non une liste à mémoriser explicitement exigée ; classement et modalité à arbitrer. Les repères ne prescrivent pas les exercices numériques exacts. Vérifier de nouveau à la rentrée 2027, notamment Thalès et cosinus.

## Adaptations
Les configurations de Thalès ont été créées avec des données originales, points intérieurs et parallélisme explicite. Les facteurs d’agrandissement sont sans unité. Réduction d’aire : écriture décimale demandée (0,25). Les deux questions oui/non utilisent souple, les rapports trigonométriques également. Probabilités : variantes-explicites, fractions irréductibles comme référence, variantes exactes seulement, liste non exhaustive. Événement impossible : 0 (fraction 0/1 en variante). Une réponse équivalente non listée peut être refusée par l’importateur : ne pas traiter ces formes comme des confusions. Ne pas utiliser une décimale arrondie comme équivalent exact de 1/6.

## Recette indépendante
Lecture directe raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/docs/connaissances/referentiel.json : 291 faits au lieu de 315 attendus. Aucun fait des quatre thèmes détecté par recherche ciblée. Comparaison exacte des identifiants et formulations avec 319 enregistrements des archives locales précédentes : aucune collision. SHA non relevé (null). Exécution de la fonction ecartsReferentiel extraite de main :

| Cas | Attendu | Observé |
|---|---|---|
| 1 Développe 2(x + 3), réponse 2x + 3 | signal | absent |
| 2 Même expression, 6 + 2x | aucun | aucun |
| 3 3 x 2, réponse 6 | aucun | aucun |
| 4 Solution 2x − 1 = 7, réponse 4 | aucun | aucun |
| 5 Solution 2x + 1 = 7, réponse x = 4 | signal | absent |
| 6 Opposé de 2/5, réponse −2/5 | aucun | aucun |
| 7 Inverse de 2/5, réponse −2/5 | signal | absent |
| 8 1/4 + 1/2, réponse 6/8 | aucun | aucun |

5/8 conformes aux attentes, 3 signalements absents car les faits du lot 013 ne figurent pas dans la version accessible. Pas de conclusion de régression. Rejouer après fusion confirmée.

## Contrôles restant à faire
- Importateur officiel complet et schémas JSON officiels non exécutés ; contrôle local des entrées effectivement présentes (111/111 réussies), structure et unicité vérifiées. Pas de test navigateur ni de publication.
- Tester le rapprochement des nouveaux faits : lettres des points et segments, sens des rapports, ordre des points dans la réciproque, longueurs contre aires, angle aigu de référence et côtés opposé/adjacent, cos/sin/tan et leurs abréviations, image contre antécédent, coefficient contre ordonnée, dé équilibré et nombre de faces, pièce équilibrée, tirage uniforme, événement contraire, fractions exactes et pourcentages.
- Les hypothèses doivent être conservées dans les questions générées. Les exemples de Thalès doivent garder les noms des points et toutes les données nécessaires ; ne pas supposer le parallélisme pour la réciproque.
- Les variantes textuelles des rapports trigonométriques et des fractions ne couvrent pas toutes les écritures équivalentes. Utiliser des questions fermées ou la politique future de comparaison par valeur si validée. Aucun appel IA supplémentaire nécessaire.
