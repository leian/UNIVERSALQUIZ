# A-REPRENDRE — SQGE-005 v0.5
CC BY-NC 4.0 — SoccaQuiz (leian). Candidat inactif. Sources : demande/retour 004, contrat 004, src/sqge.js, catalogue/schéma/tests/oracle 004, recette 004 §9, bloc R, README. 940 tests réussis, 1565 exercices via demandes, 82718 contrôles exhaustifs Q/N, vrai exerciceR_ injecté et oracle séparé. Capacités : {"maths-multiplication":121,"maths-perimetre-rectangle":171,"maths-aire-rectangle":171,"maths-fraction-moitie":20,"maths-addition":841,"maths-soustraction":435,"maths-division":121,"maths-chiffre":38880,"maths-double":119,"maths-conversion-longueur":480}. Graines voisines 0–99 et 1000–1099 : {"maths-multiplication":[100,100],"maths-perimetre-rectangle":[100,100],"maths-aire-rectangle":[100,100],"maths-fraction-moitie":[20,20],"maths-addition":[100,100],"maths-soustraction":[100,100],"maths-division":[100,100],"maths-chiffre":[100,100],"maths-double":[100,100],"maths-conversion-longueur":[100,100]}. Empreinte du référentiel inchangé 634be8a333a0ea10ad9f92513a222a43c9d9301d3bf7b79febdc18bf318249a8 (blob a1c24bcb7e652c9dcaf76c7f05f16bb9f84a909f).
## Mesure (300 graines × 5 QCM par modèle)
|Modèle/sens|QCM|Admissible|Avec confusion structurelle|Part|
|---|---:|---:|---:|---:|
|maths-multiplication|1500|1500|1500|100.00 %|
|maths-perimetre-rectangle|1500|1500|1500|100.00 %|
|maths-aire-rectangle|1500|1500|1500|100.00 %|
|maths-fraction-moitie|1500|1500|1500|100.00 %|
|maths-addition|1500|1500|1500|100.00 %|
|maths-soustraction|1500|1500|1500|100.00 %|
|maths-division|1500|1500|1500|100.00 %|
|maths-chiffre|1500|1417|1417|94.47 %|
|maths-double|1500|1500|1500|100.00 %|
|maths-conversion-longueur|1500|1500|1500|100.00 %|
|m→cm|381|381|381|100.00 %|
|cm→mm|381|381|381|100.00 %|
|cm→m|365|365|365|100.00 %|
|mm→cm|373|373|373|100.00 %|
La mesure est volontairement stricte : moitié du voisin pair, chiffre ±1, quotient ±1 et voisins génériques ne comptent pas comme structurels. Chaque QCM ayant une confusion admissible en contient une (vérifié par oracle). Une confusion a+b en soustraction n’est pas visible et reste plafonnée ; la demande d’un exemple a+b au-delà du plafond serait contradictoire avec la règle. Exemples : ["Q|Convertis 10200 cm en m.|102|104|10200|10200 cm = 102 m.","Q|Calcule : 24 ÷ 12|2|1|24|24 ÷ 12 = 2.","Aucune preuve au-delà du plafond pour maths-soustraction : somme non visible, donc plafond conservé."].
Le chiffre conserve R sans recalcul ; domaine virtuel de 38 880 couples (180 + 2700 + 36000), permutation affine pour éviter de reconstruire un grand tableau à chaque demande ; coefficient premier avec capacité, sélection de l’indice disponible par saut des indices déjà choisis. Claude : ne pas lancer l’ancien test quadratique sur toutes les paires de bornes 10–9999 ; remplacer par cas limites et échantillons déterministes. Double plafonné à 120. Aucun ajout non documenté au double. Catalogue et schéma injectés comme autorisé (build absent du dépôt). Vraie compilation, parseur, SQLQ/SQKE et correction restent la recette de Claude. Vérifier les bornes par classe humainement. Aucun appel de production, pas d’activation.
