# A-REPRENDRE — SQGE-008 v0.8 (dossier de décision, moteur v0.7 inchangé)

CC BY-NC 4.0 — SoccaQuiz (leian). Candidat inactif. Décision Yan : option A pour la moitié, Q et N conservés. Aucun changement de comportement ni de bornes de classe : aucun nouveau code, catalogue, schéma, tests ou oracle 008, conformément au point 4 de DEMANDE-SQGE-008. Version moteur/catalogue 7/0.7 conservée.

## Résumé
- 1260/1260 cas 007 rejoués, 2333 lignes vérifiées (oracle 007 indépendant), déterminisme des demandes vérifié.
- 66000 QCM mesurés (44 associations modèle/classe × 300 graines × 5), plus 220 lignes de relecture.
- Tous les objectifs 007 tenus dans les classes mesurées (moitié : exception explicitement acceptée par Yan).
- Maximum de variété conditionnelle observé : 55.52 % (maths-conversion-longueur, 6e, mm→cm, conversion-oubliee).
- Graines voisines 0–99 et 1000–1099 : {"maths-multiplication":[100,100],"maths-perimetre-rectangle":[100,100],"maths-aire-rectangle":[100,100],"maths-fraction-moitie":[20,20],"maths-addition":[100,100],"maths-soustraction":[100,100],"maths-division":[100,100],"maths-chiffre":[100,100],"maths-double":[100,100],"maths-conversion-longueur":[100,100]}.
- Source exécutée : src/sqge.js blob 0c930ec1f7d2d018aa81a63f90f5e4f5a8a4553b, catalogue 92cbe1596677ee9f1759f15c51dec204356daaf6, schéma aec85b77af12a10e909780d7acdc6176a36ee4d4, oracle 635d489adacfa3b83640bb7015ddfa690e98a686, vrai bloc R du moteur 3de49b2e95fcbe7d0587eaf23b5019486dc06d1f. Référentiel blob inchangé a1c24bcb7e652c9dcaf76c7f05f16bb9f84a909f, empreinte héritée 634be8a333a0ea10ad9f92513a222a43c9d9301d3bf7b79febdc18bf318249a8. Marqueurs injectés localement en V8 ; build Apps Script, vrai parseur et correction non rejoués ici (recette Claude 007 déjà verte). Le lot n'est pas une validation des programmes scolaires ni une preuve d'efficacité d'apprentissage.

## Méthode
Demandes classe sans min/max explicites, version 7, graines entières 0 à 299, 5 QCM sans remise par demande. Chaque ligne vérifiée par l'oracle 007. Confusions nommées comptées par correspondance aux valeurs admissibles renvoyées par sqgeLeurres_, tous les alias comptent une fois par QCM (donc somme des fréquences pouvant dépasser 200 %), comme recette-007 §9. Variété : fréquence maximale d'une confusion structurelle parmi les seuls QCM où au moins deux valeurs structurelles distinctes sont admissibles ; ce n'est pas la fréquence brute. Facteur : dénominateur des cas où le mauvais facteur est entier. Oubli : tous les QCM du sens. Amplitudes imprimées : minimum et maximum observés des nombres de la consigne (espaces de milliers traités comme un seul nombre, unités exclues), et de la réponse correcte séparément ; ce sont des extrema d'échantillon, pas une preuve de couverture exhaustive. Les bornes de classe sont celles du paramètre, pas nécessairement du nombre imprimé.

## Mesures par modèle et classe

### maths-multiplication

| Classe | Bornes coefficient/paramètre | QCM | Nombres imprimés min–max | Réponses correctes min–max | Structure montrée / admissible | ≥2 structures | Confusions affichées (effectif ; part) | Max structure si ≥2 | Écart |
|---|---|---:|---|---|---:|---:|---|---|---|
| CE1 | 2–5 | 1500 | 2–5 | 4–25 | 1500/1500 | 1500 | addition: 463 (30.87 %) ; table-suivante: 580 (38.67 %) ; table-precedente: 553 (36.87 %) ; voisin-plus-un: 797 (53.13 %) ; voisin-moins-un: 676 (45.07 %) ; voisin-plus-deux: 250 (16.67 %) | table-suivante 38.67 % | Aucun |
| CE2 | 2–10 | 1500 | 2–10 | 4–100 | 1500/1500 | 1500 | addition: 471 (31.40 %) ; table-suivante: 534 (35.60 %) ; table-precedente: 510 (34.00 %) ; voisin-plus-un: 592 (39.47 %) ; voisin-moins-un: 561 (37.40 %) ; voisin-plus-deux: 410 (27.33 %) | table-suivante 35.60 % | Aucun |
| CM1 | 2–12 | 1500 | 2–12 | 4–144 | 1500/1500 | 1500 | addition: 471 (31.40 %) ; table-suivante: 524 (34.93 %) ; table-precedente: 522 (34.80 %) ; voisin-plus-un: 570 (38.00 %) ; voisin-moins-un: 549 (36.60 %) ; voisin-plus-deux: 439 (29.27 %) | table-suivante 34.93 % | Aucun |
| CM2 | 2–12 | 1500 | 2–12 | 4–144 | 1500/1500 | 1500 | addition: 471 (31.40 %) ; table-suivante: 524 (34.93 %) ; table-precedente: 522 (34.80 %) ; voisin-plus-un: 570 (38.00 %) ; voisin-moins-un: 549 (36.60 %) ; voisin-plus-deux: 439 (29.27 %) | table-suivante 34.93 % | Aucun |
| 6e | 2–12 | 1500 | 2–12 | 4–144 | 1500/1500 | 1500 | addition: 471 (31.40 %) ; table-suivante: 524 (34.93 %) ; table-precedente: 522 (34.80 %) ; voisin-plus-un: 570 (38.00 %) ; voisin-moins-un: 549 (36.60 %) ; voisin-plus-deux: 439 (29.27 %) | table-suivante 34.93 % | Aucun |

### maths-perimetre-rectangle

| Classe | Bornes coefficient/paramètre | QCM | Nombres imprimés min–max | Réponses correctes min–max | Structure montrée / admissible | ≥2 structures | Confusions affichées (effectif ; part) | Max structure si ≥2 | Écart |
|---|---|---:|---|---|---:|---:|---|---|---|
| CM1 | 2–10 | 1500 | 2–10 | 10–38 | 1500/1500 | 1500 | demi-perimetre: 504 (33.60 %) ; aire: 448 (29.87 %) ; oubli-un-cote: 548 (36.53 %) ; voisin-plus-un: 580 (38.67 %) ; voisin-moins-un: 579 (38.60 %) ; voisin-plus-deux: 399 (26.60 %) | oubli-un-cote 36.53 % | Aucun |
| CM2 | 2–15 | 1500 | 2–15 | 10–58 | 1500/1500 | 1500 | demi-perimetre: 583 (38.87 %) ; aire: 301 (20.07 %) ; oubli-un-cote: 616 (41.07 %) ; voisin-plus-un: 540 (36.00 %) ; voisin-moins-un: 532 (35.47 %) ; voisin-plus-deux: 461 (30.73 %) | oubli-un-cote 41.07 % | Aucun |
| 6e | 2–20 | 1500 | 2–20 | 10–78 | 1500/1500 | 1500 | demi-perimetre: 637 (42.47 %) ; aire: 222 (14.80 %) ; oubli-un-cote: 641 (42.73 %) ; voisin-plus-un: 513 (34.20 %) ; voisin-moins-un: 536 (35.73 %) ; voisin-plus-deux: 463 (30.87 %) | oubli-un-cote 42.73 % | Aucun |

### maths-aire-rectangle

| Classe | Bornes coefficient/paramètre | QCM | Nombres imprimés min–max | Réponses correctes min–max | Structure montrée / admissible | ≥2 structures | Confusions affichées (effectif ; part) | Max structure si ≥2 | Écart |
|---|---|---:|---|---|---:|---:|---|---|---|
| CM1 | 2–10 | 1500 | 2–10 | 6–90 | 1500/1500 | 1500 | perimetre: 461 (30.73 %) ; demi-perimetre: 523 (34.87 %) ; cote-supplementaire: 516 (34.40 %) ; voisin-plus-un: 601 (40.07 %) ; voisin-moins-un: 595 (39.67 %) ; voisin-plus-deux: 464 (30.93 %) | demi-perimetre 34.87 % | Aucun |
| CM2 | 2–15 | 1500 | 2–15 | 6–210 | 1500/1500 | 1500 | perimetre: 459 (30.60 %) ; demi-perimetre: 532 (35.47 %) ; cote-supplementaire: 509 (33.93 %) ; voisin-plus-un: 560 (37.33 %) ; voisin-moins-un: 555 (37.00 %) ; voisin-plus-deux: 485 (32.33 %) | demi-perimetre 35.47 % | Aucun |
| 6e | 2–20 | 1500 | 2–20 | 6–380 | 1500/1500 | 1500 | perimetre: 464 (30.93 %) ; demi-perimetre: 527 (35.13 %) ; cote-supplementaire: 509 (33.93 %) ; voisin-plus-un: 541 (36.07 %) ; voisin-moins-un: 540 (36.00 %) ; voisin-plus-deux: 475 (31.67 %) | demi-perimetre 35.13 % | Aucun |

### maths-fraction-moitie

| Classe | Bornes coefficient/paramètre | QCM | Nombres imprimés min–max | Réponses correctes min–max | Structure montrée / admissible | ≥2 structures | Confusions affichées (effectif ; part) | Max structure si ≥2 | Écart |
|---|---|---:|---|---|---:|---:|---|---|---|
| CE1 | 2–10 | 1500 | 2–10 | 1–5 | 1500/1500 | 0 | nombre-lui-meme: 1500 (100.00 %) ; double: 0 (0.00 %) ; moitie-voisin-pair: 919 (61.27 %) ; voisin-plus-un: 919 (61.27 %) ; voisin-moins-un: 881 (58.73 %) ; voisin-plus-deux: 300 (20.00 %) | — (une structure au plus) | Exception Yan |
| CE2 | 2–20 | 1500 | 2–20 | 1–10 | 1500/1500 | 0 | nombre-lui-meme: 1500 (100.00 %) ; double: 0 (0.00 %) ; moitie-voisin-pair: 844 (56.27 %) ; voisin-plus-un: 844 (56.27 %) ; voisin-moins-un: 818 (54.53 %) ; voisin-plus-deux: 156 (10.40 %) | — (une structure au plus) | Exception Yan |
| CM1 | 2–30 | 1500 | 2–30 | 1–15 | 1500/1500 | 0 | nombre-lui-meme: 1500 (100.00 %) ; double: 0 (0.00 %) ; moitie-voisin-pair: 821 (54.73 %) ; voisin-plus-un: 821 (54.73 %) ; voisin-moins-un: 795 (53.00 %) ; voisin-plus-deux: 88 (5.87 %) | — (une structure au plus) | Exception Yan |
| CM2 | 2–40 | 1500 | 2–40 | 1–20 | 1500/1500 | 0 | nombre-lui-meme: 1500 (100.00 %) ; double: 0 (0.00 %) ; moitie-voisin-pair: 787 (52.47 %) ; voisin-plus-un: 787 (52.47 %) ; voisin-moins-un: 782 (52.13 %) ; voisin-plus-deux: 86 (5.73 %) | — (une structure au plus) | Exception Yan |
| 6e | 2–40 | 1500 | 2–40 | 1–20 | 1500/1500 | 0 | nombre-lui-meme: 1500 (100.00 %) ; double: 0 (0.00 %) ; moitie-voisin-pair: 787 (52.47 %) ; voisin-plus-un: 787 (52.47 %) ; voisin-moins-un: 782 (52.13 %) ; voisin-plus-deux: 86 (5.73 %) | — (une structure au plus) | Exception Yan |

### maths-addition

| Classe | Bornes coefficient/paramètre | QCM | Nombres imprimés min–max | Réponses correctes min–max | Structure montrée / admissible | ≥2 structures | Confusions affichées (effectif ; part) | Max structure si ≥2 | Écart |
|---|---|---:|---|---|---:|---:|---|---|---|
| CE1 | 2–10 | 1500 | 2–10 | 4–20 | 1500/1500 | 1485 | multiplication-au-lieu-addition: 519 (34.60 %) ; oubli-un-terme: 592 (39.47 %) ; double-premier-terme: 455 (30.33 %) ; addition-voisine: 778 (51.87 %) ; voisin-plus-un: 778 (51.87 %) ; voisin-moins-un: 753 (50.20 %) ; voisin-plus-deux: 103 (6.87 %) | oubli-un-terme 38.86 % | Aucun |
| CE2 | 2–20 | 1500 | 2–20 | 4–40 | 1500/1500 | 1496 | multiplication-au-lieu-addition: 492 (32.80 %) ; oubli-un-terme: 556 (37.07 %) ; double-premier-terme: 486 (32.40 %) ; addition-voisine: 621 (41.40 %) ; voisin-plus-un: 621 (41.40 %) ; voisin-moins-un: 634 (42.27 %) ; voisin-plus-deux: 321 (21.40 %) | oubli-un-terme 36.90 % | Aucun |
| CM1 | 2–25 | 1500 | 2–25 | 4–50 | 1500/1500 | 1481 | multiplication-au-lieu-addition: 450 (30.00 %) ; oubli-un-terme: 570 (38.00 %) ; double-premier-terme: 513 (34.20 %) ; addition-voisine: 580 (38.67 %) ; voisin-plus-un: 580 (38.67 %) ; voisin-moins-un: 574 (38.27 %) ; voisin-plus-deux: 414 (27.60 %) | oubli-un-terme 37.20 % | Aucun |
| CM2 | 2–30 | 1500 | 2–30 | 4–60 | 1500/1500 | 1486 | multiplication-au-lieu-addition: 393 (26.20 %) ; oubli-un-terme: 582 (38.80 %) ; double-premier-terme: 547 (36.47 %) ; addition-voisine: 567 (37.80 %) ; voisin-plus-un: 567 (37.80 %) ; voisin-moins-un: 575 (38.33 %) ; voisin-plus-deux: 421 (28.07 %) | oubli-un-terme 38.22 % | Aucun |
| 6e | 2–30 | 1500 | 2–30 | 4–60 | 1500/1500 | 1486 | multiplication-au-lieu-addition: 393 (26.20 %) ; oubli-un-terme: 582 (38.80 %) ; double-premier-terme: 547 (36.47 %) ; addition-voisine: 567 (37.80 %) ; voisin-plus-un: 567 (37.80 %) ; voisin-moins-un: 575 (38.33 %) ; voisin-plus-deux: 421 (28.07 %) | oubli-un-terme 38.22 % | Aucun |

### maths-soustraction

| Classe | Bornes coefficient/paramètre | QCM | Nombres imprimés min–max | Réponses correctes min–max | Structure montrée / admissible | ≥2 structures | Confusions affichées (effectif ; part) | Max structure si ≥2 | Écart |
|---|---|---:|---|---|---:|---:|---|---|---|
| CE1 | 2–10 | 1500 | 2–10 | 0–8 | 1500/1500 | 1000 | addition-au-lieu-soustraction: 502 (33.47 %) ; oubli-soustraire: 998 (66.53 %) ; soustraction-voisine: 928 (61.87 %) ; voisin-plus-un: 928 (61.87 %) ; voisin-moins-un: 572 (38.13 %) ; voisin-plus-deux: 179 (11.93 %) | addition-au-lieu-soustraction 50.20 % | Aucun |
| CE2 | 2–20 | 1500 | 2–20 | 0–18 | 1500/1500 | 1128 | addition-au-lieu-soustraction: 546 (36.40 %) ; oubli-soustraire: 954 (63.60 %) ; soustraction-voisine: 847 (56.47 %) ; voisin-plus-un: 847 (56.47 %) ; voisin-moins-un: 653 (43.53 %) ; voisin-plus-deux: 86 (5.73 %) | oubli-soustraire 51.60 % | Aucun |
| CM1 | 2–25 | 1500 | 2–25 | 0–23 | 1500/1500 | 1129 | addition-au-lieu-soustraction: 554 (36.93 %) ; oubli-soustraire: 946 (63.07 %) ; soustraction-voisine: 834 (55.60 %) ; voisin-plus-un: 834 (55.60 %) ; voisin-moins-un: 660 (44.00 %) ; voisin-plus-deux: 75 (5.00 %) | oubli-soustraire 50.93 % | Aucun |
| CM2 | 2–30 | 1500 | 2–30 | 0–27 | 1500/1500 | 1170 | addition-au-lieu-soustraction: 586 (39.07 %) ; oubli-soustraire: 914 (60.93 %) ; soustraction-voisine: 790 (52.67 %) ; voisin-plus-un: 790 (52.67 %) ; voisin-moins-un: 672 (44.80 %) ; voisin-plus-deux: 93 (6.20 %) | addition-au-lieu-soustraction 50.09 % | Aucun |
| 6e | 2–30 | 1500 | 2–30 | 0–27 | 1500/1500 | 1170 | addition-au-lieu-soustraction: 586 (39.07 %) ; oubli-soustraire: 914 (60.93 %) ; soustraction-voisine: 790 (52.67 %) ; voisin-plus-un: 790 (52.67 %) ; voisin-moins-un: 672 (44.80 %) ; voisin-plus-deux: 93 (6.20 %) | addition-au-lieu-soustraction 50.09 % | Aucun |

### maths-division

| Classe | Bornes coefficient/paramètre | QCM | Nombres imprimés min–max | Réponses correctes min–max | Structure montrée / admissible | ≥2 structures | Confusions affichées (effectif ; part) | Max structure si ≥2 | Écart |
|---|---|---:|---|---|---:|---:|---|---|---|
| CE2 | 2–5 | 1500 | 2–25 | 2–5 | 1500/1500 | 1129 | dividende-conserve: 918 (61.20 %) ; diviseur-confondu: 582 (38.80 %) ; quotient-voisin-superieur: 842 (56.13 %) ; quotient-voisin-inferieur: 808 (53.87 %) ; voisin-plus-un: 842 (56.13 %) ; voisin-moins-un: 808 (53.87 %) ; voisin-plus-deux: 345 (23.00 %) | diviseur-confondu 51.55 % | Aucun |
| CM1 | 2–10 | 1500 | 2–100 | 2–10 | 1500/1500 | 1331 | dividende-conserve: 833 (55.53 %) ; diviseur-confondu: 667 (44.47 %) ; quotient-voisin-superieur: 788 (52.53 %) ; quotient-voisin-inferieur: 770 (51.33 %) ; voisin-plus-un: 788 (52.53 %) ; voisin-moins-un: 770 (51.33 %) ; voisin-plus-deux: 152 (10.13 %) | diviseur-confondu 50.11 % | Aucun |
| CM2 | 2–12 | 1500 | 2–144 | 2–12 | 1500/1500 | 1351 | dividende-conserve: 817 (54.47 %) ; diviseur-confondu: 683 (45.53 %) ; quotient-voisin-superieur: 804 (53.60 %) ; quotient-voisin-inferieur: 760 (50.67 %) ; voisin-plus-un: 804 (53.60 %) ; voisin-moins-un: 760 (50.67 %) ; voisin-plus-deux: 126 (8.40 %) | diviseur-confondu 50.56 % | Aucun |
| 6e | 2–12 | 1500 | 2–144 | 2–12 | 1500/1500 | 1351 | dividende-conserve: 817 (54.47 %) ; diviseur-confondu: 683 (45.53 %) ; quotient-voisin-superieur: 804 (53.60 %) ; quotient-voisin-inferieur: 760 (50.67 %) ; voisin-plus-un: 804 (53.60 %) ; voisin-moins-un: 760 (50.67 %) ; voisin-plus-deux: 126 (8.40 %) | diviseur-confondu 50.56 % | Aucun |

### maths-chiffre

| Classe | Bornes coefficient/paramètre | QCM | Nombres imprimés min–max | Réponses correctes min–max | Structure montrée / admissible | ≥2 structures | Confusions affichées (effectif ; part) | Max structure si ≥2 | Écart |
|---|---|---:|---|---|---:|---:|---|---|---|
| CE1 | 10–99 | 1500 | 10–99 | 0–9 | 1353/1353 | 0 | chiffre-rang-voisin: 1353 (90.20 %) ; chiffre-plus-un: 813 (54.20 %) ; chiffre-moins-un: 870 (58.00 %) ; chiffre-deux-ecarts: 415 (27.67 %) ; chiffre-autre-rang-voisin: 0 (0.00 %) | — (une structure au plus) | Aucun |
| CE2 | 10–999 | 1500 | 11–998 | 0–9 | 1403/1403 | 345 | chiffre-rang-voisin: 1189 (79.27 %) ; chiffre-plus-un: 820 (54.67 %) ; chiffre-moins-un: 851 (56.73 %) ; chiffre-deux-ecarts: 379 (25.27 %) ; chiffre-autre-rang-voisin: 260 (17.33 %) | chiffre-rang-voisin 51.59 % | Aucun |
| CM1 | 10–9999 | 1500 | 43–9994 | 0–9 | 1417/1417 | 554 | chiffre-rang-voisin: 1077 (71.80 %) ; chiffre-plus-un: 799 (53.27 %) ; chiffre-moins-un: 872 (58.13 %) ; chiffre-deux-ecarts: 366 (24.40 %) ; chiffre-autre-rang-voisin: 423 (28.20 %) | chiffre-autre-rang-voisin 52.53 % | Aucun |
| CM2 | 10–9999 | 1500 | 43–9994 | 0–9 | 1417/1417 | 554 | chiffre-rang-voisin: 1077 (71.80 %) ; chiffre-plus-un: 799 (53.27 %) ; chiffre-moins-un: 872 (58.13 %) ; chiffre-deux-ecarts: 366 (24.40 %) ; chiffre-autre-rang-voisin: 423 (28.20 %) | chiffre-autre-rang-voisin 52.53 % | Aucun |
| 6e | 10–9999 | 1500 | 43–9994 | 0–9 | 1417/1417 | 554 | chiffre-rang-voisin: 1077 (71.80 %) ; chiffre-plus-un: 799 (53.27 %) ; chiffre-moins-un: 872 (58.13 %) ; chiffre-deux-ecarts: 366 (24.40 %) ; chiffre-autre-rang-voisin: 423 (28.20 %) | chiffre-autre-rang-voisin 52.53 % | Aucun |

### maths-double

| Classe | Bornes coefficient/paramètre | QCM | Nombres imprimés min–max | Réponses correctes min–max | Structure montrée / admissible | ≥2 structures | Confusions affichées (effectif ; part) | Max structure si ≥2 | Écart |
|---|---|---:|---|---|---:|---:|---|---|---|
| CE1 | 2–10 | 1500 | 2–10 | 4–20 | 1500/1500 | 1500 | nombre-lui-meme: 738 (49.20 %) ; triple-au-lieu-double: 762 (50.80 %) ; voisin-plus-un: 742 (49.47 %) ; voisin-moins-un: 703 (46.87 %) ; voisin-plus-deux: 140 (9.33 %) | triple-au-lieu-double 50.80 % | Aucun |
| CE2 | 2–25 | 1500 | 2–25 | 4–50 | 1500/1500 | 1500 | nombre-lui-meme: 738 (49.20 %) ; triple-au-lieu-double: 762 (50.80 %) ; voisin-plus-un: 582 (38.80 %) ; voisin-moins-un: 615 (41.00 %) ; voisin-plus-deux: 331 (22.07 %) | triple-au-lieu-double 50.80 % | Aucun |
| CM1 | 2–60 | 1500 | 2–60 | 4–120 | 1500/1500 | 1500 | nombre-lui-meme: 738 (49.20 %) ; triple-au-lieu-double: 762 (50.80 %) ; voisin-plus-un: 538 (35.87 %) ; voisin-moins-un: 544 (36.27 %) ; voisin-plus-deux: 430 (28.67 %) | triple-au-lieu-double 50.80 % | Aucun |
| CM2 | 2–100 | 1500 | 2–100 | 4–200 | 1500/1500 | 1500 | nombre-lui-meme: 738 (49.20 %) ; triple-au-lieu-double: 762 (50.80 %) ; voisin-plus-un: 519 (34.60 %) ; voisin-moins-un: 533 (35.53 %) ; voisin-plus-deux: 455 (30.33 %) | triple-au-lieu-double 50.80 % | Aucun |
| 6e | 2–120 | 1500 | 2–120 | 4–240 | 1500/1500 | 1500 | nombre-lui-meme: 738 (49.20 %) ; triple-au-lieu-double: 762 (50.80 %) ; voisin-plus-un: 518 (34.53 %) ; voisin-moins-un: 525 (35.00 %) ; voisin-plus-deux: 469 (31.27 %) | triple-au-lieu-double 50.80 % | Aucun |

### maths-conversion-longueur

| Classe | Bornes coefficient/paramètre | QCM | Nombres imprimés min–max | Réponses correctes min–max | Structure montrée / admissible | ≥2 structures | Confusions affichées (effectif ; part) | Max structure si ≥2 | Écart |
|---|---|---:|---|---|---:|---:|---|---|---|
| CE2 | 1–10 | 1500 | 1–1000 | 1–1000 | 1500/1500 | 1418 | conversion-oubliee: 780 (52.00 %) ; facteur-errone: 720 (48.00 %) ; voisin-plus-un: 597 (39.80 %) ; voisin-moins-un: 576 (38.40 %) ; voisin-plus-deux: 327 (21.80 %) | facteur-errone 50.78 % | Aucun |
| CM1 | 1–30 | 1500 | 1–3000 | 1–3000 | 1500/1500 | 1427 | conversion-oubliee: 786 (52.40 %) ; facteur-errone: 714 (47.60 %) ; voisin-plus-un: 559 (37.27 %) ; voisin-moins-un: 563 (37.53 %) ; voisin-plus-deux: 378 (25.20 %) | facteur-errone 50.04 % | Aucun |
| CM2 | 1–80 | 1500 | 1–8000 | 1–8000 | 1500/1500 | 1423 | conversion-oubliee: 782 (52.13 %) ; facteur-errone: 718 (47.87 %) ; voisin-plus-un: 514 (34.27 %) ; voisin-moins-un: 532 (35.47 %) ; voisin-plus-deux: 454 (30.27 %) | facteur-errone 50.46 % | Aucun |
| 6e | 1–120 | 1500 | 1–12000 | 1–12000 | 1500/1500 | 1417 | conversion-oubliee: 784 (52.27 %) ; facteur-errone: 716 (47.73 %) ; voisin-plus-un: 514 (34.27 %) ; voisin-moins-un: 520 (34.67 %) ; voisin-plus-deux: 466 (31.07 %) | facteur-errone 50.53 % | Aucun |


## Conversions par classe et sens

| Classe | Sens | QCM | Nombre imprimé min–max | Réponse min–max | Structure montrée/admissible | ≥2 structures | Facteur parmi entiers | Oubli | Confusions affichées (effectif ; part) | Max structure si ≥2 | Écart |
|---|---|---:|---|---|---:|---:|---|---|---|---|---|
| CE2 | mm→cm | 389 | 10–1000 | 1–100 | 389/389 | 307 | 163/307 (53.09 %) | 226/389 (58.10 %) | conversion-oubliee: 226 (58.10 %) ; facteur-errone: 163 (41.90 %) ; voisin-plus-un: 148 (38.05 %) ; voisin-moins-un: 150 (38.56 %) ; voisin-plus-deux: 91 (23.39 %) | facteur-errone 53.09 % | Aucun |
| CE2 | m→cm | 369 | 1–10 | 100–1000 | 369/369 | 369 | 191/369 (51.76 %) | 178/369 (48.24 %) | conversion-oubliee: 178 (48.24 %) ; facteur-errone: 191 (51.76 %) ; voisin-plus-un: 123 (33.33 %) ; voisin-moins-un: 124 (33.60 %) ; voisin-plus-deux: 122 (33.06 %) | facteur-errone 51.76 % | Aucun |
| CE2 | cm→mm | 351 | 1–10 | 10–100 | 351/351 | 351 | 177/351 (50.43 %) | 174/351 (49.57 %) | conversion-oubliee: 174 (49.57 %) ; facteur-errone: 177 (50.43 %) ; voisin-plus-un: 123 (35.04 %) ; voisin-moins-un: 114 (32.48 %) ; voisin-plus-deux: 114 (32.48 %) | facteur-errone 50.43 % | Aucun |
| CE2 | cm→m | 391 | 100–1000 | 1–10 | 391/391 | 391 | 189/391 (48.34 %) | 202/391 (51.66 %) | conversion-oubliee: 202 (51.66 %) ; facteur-errone: 189 (48.34 %) ; voisin-plus-un: 203 (51.92 %) ; voisin-moins-un: 188 (48.08 %) ; voisin-plus-deux: 0 (0.00 %) | conversion-oubliee 51.66 % | Aucun |
| CM1 | cm→m | 399 | 100–3000 | 1–30 | 399/399 | 399 | 192/399 (48.12 %) | 207/399 (51.88 %) | conversion-oubliee: 207 (51.88 %) ; facteur-errone: 192 (48.12 %) ; voisin-plus-un: 177 (44.36 %) ; voisin-moins-un: 183 (45.86 %) ; voisin-plus-deux: 39 (9.77 %) | conversion-oubliee 51.88 % | Aucun |
| CM1 | m→cm | 368 | 1–30 | 100–3000 | 368/368 | 368 | 183/368 (49.73 %) | 185/368 (50.27 %) | conversion-oubliee: 185 (50.27 %) ; facteur-errone: 183 (49.73 %) ; voisin-plus-un: 127 (34.51 %) ; voisin-moins-un: 129 (35.05 %) ; voisin-plus-deux: 112 (30.43 %) | conversion-oubliee 50.27 % | Aucun |
| CM1 | cm→mm | 368 | 1–30 | 10–300 | 368/368 | 368 | 195/368 (52.99 %) | 173/368 (47.01 %) | conversion-oubliee: 173 (47.01 %) ; facteur-errone: 195 (52.99 %) ; voisin-plus-un: 132 (35.87 %) ; voisin-moins-un: 120 (32.61 %) ; voisin-plus-deux: 116 (31.52 %) | facteur-errone 52.99 % | Aucun |
| CM1 | mm→cm | 365 | 10–3000 | 1–300 | 365/365 | 292 | 144/292 (49.32 %) | 221/365 (60.55 %) | conversion-oubliee: 221 (60.55 %) ; facteur-errone: 144 (39.45 %) ; voisin-plus-un: 123 (33.70 %) ; voisin-moins-un: 131 (35.89 %) ; voisin-plus-deux: 111 (30.41 %) | conversion-oubliee 50.68 % | Aucun |
| CM2 | cm→m | 375 | 100–8000 | 1–80 | 375/375 | 375 | 188/375 (50.13 %) | 187/375 (49.87 %) | conversion-oubliee: 187 (49.87 %) ; facteur-errone: 188 (50.13 %) ; voisin-plus-un: 130 (34.67 %) ; voisin-moins-un: 145 (38.67 %) ; voisin-plus-deux: 100 (26.67 %) | facteur-errone 50.13 % | Aucun |
| CM2 | m→cm | 348 | 1–80 | 100–8000 | 348/348 | 348 | 178/348 (51.15 %) | 170/348 (48.85 %) | conversion-oubliee: 170 (48.85 %) ; facteur-errone: 178 (51.15 %) ; voisin-plus-un: 112 (32.18 %) ; voisin-moins-un: 115 (33.05 %) ; voisin-plus-deux: 121 (34.77 %) | facteur-errone 51.15 % | Aucun |
| CM2 | cm→mm | 373 | 1–80 | 10–800 | 373/373 | 373 | 191/373 (51.21 %) | 182/373 (48.79 %) | conversion-oubliee: 182 (48.79 %) ; facteur-errone: 191 (51.21 %) ; voisin-plus-un: 123 (32.98 %) ; voisin-moins-un: 133 (35.66 %) ; voisin-plus-deux: 117 (31.37 %) | facteur-errone 51.21 % | Aucun |
| CM2 | mm→cm | 404 | 10–8000 | 1–800 | 404/404 | 327 | 161/327 (49.24 %) | 243/404 (60.15 %) | conversion-oubliee: 243 (60.15 %) ; facteur-errone: 161 (39.85 %) ; voisin-plus-un: 149 (36.88 %) ; voisin-moins-un: 139 (34.41 %) ; voisin-plus-deux: 116 (28.71 %) | conversion-oubliee 50.76 % | Aucun |
| 6e | m→cm | 381 | 1–120 | 100–12000 | 381/381 | 381 | 200/381 (52.49 %) | 181/381 (47.51 %) | conversion-oubliee: 181 (47.51 %) ; facteur-errone: 200 (52.49 %) ; voisin-plus-un: 123 (32.28 %) ; voisin-moins-un: 130 (34.12 %) ; voisin-plus-deux: 128 (33.60 %) | facteur-errone 52.49 % | Aucun |
| 6e | cm→mm | 381 | 1–119 | 10–1190 | 381/381 | 381 | 194/381 (50.92 %) | 187/381 (49.08 %) | conversion-oubliee: 187 (49.08 %) ; facteur-errone: 194 (50.92 %) ; voisin-plus-un: 132 (34.65 %) ; voisin-moins-un: 126 (33.07 %) ; voisin-plus-deux: 123 (32.28 %) | facteur-errone 50.92 % | Aucun |
| 6e | cm→m | 365 | 100–12000 | 1–120 | 365/365 | 365 | 193/365 (52.88 %) | 172/365 (47.12 %) | conversion-oubliee: 172 (47.12 %) ; facteur-errone: 193 (52.88 %) ; voisin-plus-un: 125 (34.25 %) ; voisin-moins-un: 133 (36.44 %) ; voisin-plus-deux: 107 (29.32 %) | facteur-errone 52.88 % | Aucun |
| 6e | mm→cm | 373 | 10–11900 | 1–1190 | 373/373 | 290 | 129/290 (44.48 %) | 244/373 (65.42 %) | conversion-oubliee: 244 (65.42 %) ; facteur-errone: 129 (34.58 %) ; voisin-plus-un: 134 (35.92 %) ; voisin-moins-un: 131 (35.12 %) ; voisin-plus-deux: 108 (28.95 %) | conversion-oubliee 55.52 % | Aucun |

## Décisions proposées
Conserver les bornes actuelles : aucun ajustement chiffré nécessaire au regard des seuils. Ne pas étendre le domaine pour corriger une difficulté non observée. La conversion mm→cm reste volontairement biaisée vers les multiples de 100 mm ; huit coefficients sur dix par bloc produisent une réponse multiple de 10 cm. En CE2, les nombres imprimés peuvent atteindre 1 000, en CM1 3 000, en CM2 8 000, en 6e 12 000. Yan doit juger cette amplitude et la répétition des réponses rondes dans l'échantillon, même si les indicateurs passent. Moitié : conserver Q/N selon décision explicite de Yan ; confusion structurelle unique à 100 %, exception inchangée. Rectangles stricts, unités N et formulation R conservées. Aucune activation automatique ; la relecture des 220 lignes et la décision d'activation restent distinctes.

## Relecture
echantillon-008.md : 44 blocs, chacun 3 QCM (graine 42) et 2 N (graine 314159), lignes brutes générées, non retouchées. Aucun nouveau modèle ni nouveau gabarit.
