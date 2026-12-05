# Réserves — maths-c3-009 v1.0

## Arbitrages documentaires
- Le référentiel main consulté via GitHub contient 195 faits. Le fait « 1 h 30 min correspond à 90 min » existe déjà (`maths-c3-h30-min`) : remplacement par 1 h 45 min = 105 min, à valider.
- 90 s = 1 min 30 s : sens inversé (1 min 30 s vers 90 s) pour conserver une réponse numérique unique compatible v1 ; ne pas demander une réponse composée avec ce fait.
- Arrondis de 85 et 2 650 : convention du multiple supérieur en cas d'équidistance explicitée dans contexte et exceptions. Le générateur doit la faire figurer dans la question, sinon l'autre multiple équidistant ne doit pas être automatiquement sanctionné. 1 250 au millier n'est pas à mi-distance : 1 000 est plus proche que 2 000. L'arrondi d'entiers à la dizaine, centaine, millier est proposé au cycle 3 comme application de l'encadrement et des ordres de grandeur ; niveau exact de chacun de ces exercices et convention d'équidistance non explicitement confirmés dans le texte consulté.
- Pourcentages : 6e, application d'un taux à un nombre explicitement prévue au BO. Ne pas imposer cette écriture au CM sans vérification supplémentaire.
- Durées : CM1–6e, sauf minute/seconde en CM2–6e. Affectation prudente ; le BO confirme les durées et leurs conversions mais les conversions semaine/heures et années/mois ne sont pas explicitement détaillées par classe. Jour de 24 h et semaine de sept jours de 24 h : durées conventionnelles, hors variations d'heure civile. Aucune extension au cycle 2 retenue faute de vérification détaillée.
- Divisibilité : le BO cycle 3, pages 5 et 9, limite les critères explicites du cours moyen à 2, 5 et 10 ; les cas par 3 et 4 sont des applications de la division entière et non des règles de divisibilité à mémoriser. CM1–6e proposé pour les six exercices ; la progression précise de chaque cas reste à valider. Une seule confusion par fait oui/non, conformément à la demande ; aucune troisième réponse artificielle.

## Recette indépendante
Fonction ecartsReferentiel() récupérée depuis main et exécutée hors interface avec le référentiel de 195 faits :
- Aire du carré de côté 5 cm, 20 cm : signalée (bon fait cité).
- Axes d'un rectangle non spécifié, 4 : non signalée.
- Reste de 17 par 5, 3 : signalée (bon fait cité).
- 1 g en kg, 0,001 : non signalée.
Quatre résultats conformes aux attentes. Aucun test Playwright ni interface réelle exécuté.

## Risques à recetter avec Claude
- Arrondis : distinction dizaine/centaine/millier pour un même nombre ; ne pas assimiler arrondi et troncature. Vérifier la prise en compte de la convention d'équidistance dans le rapprochement, qui lit essentiellement fait et non contexte/exceptions. Les valeurs 80 et 2600 ne sont fausses que sous cette convention.
- Pourcentages : préserver le taux, la base et le symbole %, notamment 100 % de 30 où l'opérande et la réponse sont identiques ; distinguer 25 % de 40 et 50 % de 40.
- Durées : 1 h 45 min / 2 h 15 min ; distinguer minutes et secondes ; tester les réponses composées et l'inversion du sens. Le correcteur local accepte aussi la valeur sans unité quand l'unité est imposée dans la question.
- Divisibilité : fait rédigé en question suivie de oui/non, pour conserver des ancres positives sans affirmer une proposition fausse. Tester Q/S oui/non, V/F, négation (« n'est pas divisible »), et distinguer diviseur et dividende. Ne pas transformer automatiquement oui/non en V/F sans contrôler la polarité. Risques non confirmés par exécution sur les nouveaux faits.
- Limite signalée par Claude : une mauvaise unité avec un bon nombre peut échapper au rapprochement ; les tests de correction numérique ne garantissent pas le signalement dans ecartsReferentiel().

## Validation et droits
- 24 faits, 42 confusions, 105 tests de réponse réussis sous Node.js avec reproduction des fonctions de correction consultées (numérique et souple). Ce n'est pas l'importateur officiel complet ; exécuter `node outils/sqke.mjs verifier maths-c3-009-1.0` avant importation. Pas de modification GitHub ni de publication.
- Source officielle BO 17 avril 2025, annexe mathématiques, consultée le 5 décembre 2026 ; régime verification_only/non-applicable conformément au contrat. Aucun texte documentaire redistribué. Formulations originales destinées à CC BY-NC 4.0, attribution SoccaQuiz (leian).
- SHA non figé : null. Les niveaux incertains, substitutions et risques ci-dessus doivent être examinés avant publication.
