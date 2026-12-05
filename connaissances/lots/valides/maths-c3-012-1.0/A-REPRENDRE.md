# Réserves — maths-c3-012 v1.0

## Périmètre et licence
24 faits candidats, 47 confusions expliquées, 97 tests de réponse. Formulations originales destinées à CC BY-NC 4.0, attribution SoccaQuiz (leian). Les deux sources officielles sont uniquement utilisées pour vérification, sans redistribution. Le programme 2026 de cycle 4 s'applique à la 5e en 2026-2027, à la 4e en 2027-2028, à la 3e en 2028-2029. Les classes 4e et 3e relèvent encore du programme 2020 cette année. Le préfixe historique maths-c3 est conservé à la demande du propriétaire malgré le contenu de cycle 4.

## Classes et arbitrages
- Relatifs (comparaison, opposé, distance à zéro, addition, soustraction) et priorités : explicitement au programme de 5e de 2026, puis consolidation en 4e et 3e.
- Carrés et cubes simples : explicitement dès la 5e en 2026 ; le carré décimal 0,5 est une application de la définition, non un exemple prescrit. Les six faits sont proposés en 5e–3e.
- Moyenne simple, effectif et fréquence : dès la 5e dans le nouveau programme ; aucune attribution au cycle 3 sans confirmation supplémentaire.
- Médiane : 4e–3e. Étendue : 3e uniquement pour l'année 2026-2027, selon les repères annuels 2019 encore applicables ; ajouter la 4e à partir de la rentrée 2027, car le nouveau programme la prévoit dès ce niveau.
- Repères officiels de progression 2019 : https://www.education.gouv.fr/bo/19/Hebdo22/MENE1913283N.htm (document 26). Les rattachements de consolidation sont des propositions pédagogiques, pas des prescriptions portant sur chaque exemple numérique.

## Vérifications techniques
Contrat README.md de main consulté. Le référentiel GitHub accessible contient 243 faits, non 267 ; la publication du lot 011 et la fusion de ses corrections ne sont pas confirmées. Comparaison exacte des identifiants et formulations avec 271 enregistrements des archives 001–011 disponibles localement (versions révisées comprises) : aucune collision. SHA non relevé, null.

97 tests de réponse réussis sous Node.js avec une reproduction de nombreStrict_ et de corriger récupérés depuis main (branche accessible). Normalisation souple limitée aux cas oui/non. Importateur officiel complet et navigateur non exécutés. Aucun changement au dépôt.

### Recette demandée (fonction ecartsReferentiel réelle, référentiel 243 faits)
| Cas | Attendu | Observé |
|---|---|---|
| Plus petit de 4/5 et 3/5, réponse 6/10 | aucun | aucun |
| Plus petit de 4/5 et 3/5, réponse 8/10 | signal | aucun |
| Plan 1/100, 3 cm en cm réels, réponse 300 | aucun | aucun |
| Trois quarts de tour, réponse 90 | signal | aucun |
| 2/3 plus grand que 3/4, non | aucun | aucun |

3/5 conformes ; 2 signalements attendus absents, mais les faits correspondants du lot 011 ne figurent pas dans le référentiel accessible. Ne pas conclure à une régression ; rejouer après confirmation de la fusion et de la publication. Les trois absences de signalement ne prouvent pas non plus les nouvelles corrections REF11.

## Recette à ajouter avant publication
- Préserver signes moins unaires et binaires : −3 ≠ 3, −4 + 6 ≠ 4 + 6, 3 − 5 ≠ 5 − 3. Tester le signe ASCII et Unicode.
- Préserver exposants : 3² ≠ 3³, 2³ ≠ 2², 10² ≠ 10³. Tester aussi notation ^ et mots carré/cube, sans confondre unité d'aire ou de volume.
- Préserver arbre des opérations et parenthèses : 2 + 3 × 4 ≠ (2 + 3) × 4 ; 18 ÷ (3 + 3) ≠ 18 ÷ 3 + 3. Vérifier l'ordre des soustractions et divisions, ne pas trier des opérandes de niveaux différents.
- Statistiques : distinguer moyenne, médiane, étendue et effectif ; conserver les répétitions d'une série et les valeurs égales au résultat (8 dans 4, 8 et 12, 5 dans 2, 5 et 9). Tester permutations et séparateurs de liste, virgules décimales, fréquence en % vs fraction ou décimal.
- Pour l'effectif, les groupes doivent être disjoints. Pour la fréquence, demander explicitement un pourcentage ; 0,25 sans unité n'est pas une réponse au format demandé, mais est la fréquence décimale correcte. Le moteur ne doit pas la signaler si la question ne demande pas le pourcentage.
- Limite : les confusions connues ne couvrent pas toutes les réponses fausses. Ces risques sur le lot 012 n'ont pas été testés dans le moteur de rapprochement ; seuls les tests de correction sont exécutés.
