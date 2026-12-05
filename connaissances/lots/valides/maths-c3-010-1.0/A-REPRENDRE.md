# Réserves — maths-c3-010 v1.0

## Statut et droits
24 faits candidats, 38 confusions, 84 tests. Formulations originales destinées à CC BY-NC 4.0, attribution SoccaQuiz (leian). Les deux programmes ministériels servent exclusivement à la vérification (verification_only, non-applicable conformément au contrat) ; aucun extrait documentaire redistribué. Aucune publication ou modification GitHub.

## Classement pédagogique
- BO du 17 avril 2025, cycle 3, applicable aux trois classes à la rentrée 2026-2027 ; BO du 5 mars 2026, cycle 4, applicable en 5e à cette rentrée.
- Comparaisons décimales au CM1–6e ; les exercices de proportionnalité sont des applications originales des objectifs, pas des exemples officiels. Les contextes de vitesse et consommation sont proposés en CM2–6e par multiplication simple, sans exiger la formule de vitesse ou une grandeur quotient. Leur affectation exacte reste à arbitrer.
- Cube et pavé : 6e par dénombrement de cubes unités (BO cycle 3, p. 20), 5e par calcul (BO cycle 4, p. 12). Ne pas exiger une formule générale en 6e. Les quatre conversions volume/capacité sont affectées à la 5e, objectif explicite du nouveau cycle 4 ; l’affectation plus précoce n’est pas confirmée.
- Multiples communs de petits entiers : objectif explicite du CM2 (BO cycle 3, p. 9). La recherche du plus petit multiple commun strictement positif est une application par énumération, pas un enseignement formel du PPCM ; affectation CM2–6e à confirmer. Les autres multiples se vérifient par table ou division, sans critère de divisibilité non exigé. Le troisième multiple positif de 7 est 21 : zéro est exclu explicitement.
- Les six comparaisons sont à choix fermé ou oui/non ; une seule confusion pertinente suffit lorsqu’il n’existe que deux réponses possibles. Ne pas ajouter de réponse mathématiquement équivalente comme distracteur.

## Référentiel et recette
Lecture via GitHub de main : 219 faits. Aucun doublon exact repéré dans les thèmes concernés. SHA non relevé (null). Contrat README consulté. Exécution de la fonction ecartsReferentiel extraite de src/page-ajouter.html avec le référentiel publié :

| Cas | Attendu | Obtenu |
|---|---|---|
| Arrondis 85 à la dizaine, réponse 80, sans convention | aucun | aucun |
| Même question avec convention du multiple supérieur | signal | signal |
| 100 % de 30, réponse 100 | signal | signal |
| V/F : 124 n’est pas divisible par 3, réponse F | signal | signal |
| V/F : 3 est divisible par 471, réponse F | aucun | aucun |

Recette hors interface : 5/5, aucun faux signal sur ces cas. Pas de test Playwright ni d’exécution de l’importateur complet. Les 84 tests ont été vérifiés avec un contrôle local simplifié de l’égalité numérique et des réponses oui/non ; ils restent à rejouer avec le vérificateur officiel. Aucune garantie de détection générale.

## À tester avec Claude avant publication
- Proportionnalité : vérifier les deux grandeurs, la direction et les quantités de départ et d’arrivée. Tester une question demandant le prix unitaire ou le prix de 3 cahiers au lieu de 9 ; ne pas signaler sa bonne réponse. Les hypothèses de prix, portions, vitesse et consommation constants doivent figurer dans les exercices générés.
- Multiples : vérifier que 6 est un multiple de 24 (F) n’est pas confondu avec 24 est un multiple de 6 (V). Tester les formulations négatives et le choix oui/non ; exclure les questions ambiguës sur le troisième multiple ou le PPCM qui ne précisent pas la convention positive.
- Comparaisons oui/non : tester l’ordre inversé des opérandes et les négations ; le plus petit et le plus grand ne doivent pas être confondus.
- Volumes : tester cm³/cm², dm³/L, sens des conversions et dimensions permutées. Les réponses numériques nues sont acceptées avec l’unité fixée dans la question. Vérifier également le cas du bon nombre avec une mauvaise unité, limite connue du rapprochement (retour 009).
- Rejouer node outils/sqke.mjs verifier maths-c3-010-1.0, puis tester le rapprochement des nouveaux faits avant validation par le propriétaire.
