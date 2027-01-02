# Erreurs critiques

Part des mots de chaque catégorie lus faux, lecteur seul. Une faute compte même si le moteur la signale ensuite. Calcul : `outils/critiques.py`.

## Test final (55 élèves jamais vus)
| Catégorie | Nombre de mots | F | KC | G | H10 |
|---|---|---|---|---|---|
| Nombres | 184 | 40,8 % | 38,0 % | 38,6 % | **32,1 %** |
| Dates | 36 | 19,4 % | 22,2 % | 16,7 % | 19,4 % |
| Négations | 374 | 31,8 % | 36,1 % | 31,8 % | **27,8 %** |
| Noms propres | 535 | 58,7 % | 59,8 % | 58,1 % | **48,8 %** |
| Mots scientifiques | 70 | 61,4 % | 68,6 % | 60,0 % | 51,4 % |
| Unités | 10 | 7 | 4 | 6 | 5 |
| Signes mathématiques | 13 | 5 | 4 | 5 | 5 |
| Fractions | 9 | 2 | 2 | 2 | 0 |

## Validation (41 élèves)
| Catégorie | Nombre de mots | F | KC | G | H10 |
|---|---|---|---|---|---|
| Nombres | 178 | 24,7 % | 25,8 % | 26,4 % | **12,4 %** |
| Dates | 59 | 42,4 % | 44,1 % | 39,0 % | 35,6 % |
| Négations | 263 | 19,8 % | 21,7 % | 19,4 % | **13,7 %** |
| Noms propres | 389 | 49,6 % | 50,1 % | 46,3 % | **33,4 %** |
| Mots scientifiques | 33 | 10 | 13 | 8 | 11 |
| Unités | 19 | 8 | 9 | 8 | 3 |
| Signes mathématiques | 10 | 0 | 0 | 0 | 0 |

## Ce qu'il faut en retenir
- **H10 réduit les erreurs sur les nombres, les négations et les noms propres sur les deux jeux, mais elles restent trop nombreuses** : au test final, près d'un nombre sur trois et plus d'une négation sur quatre sont faux. Erreurs typiques : chiffre isolé perdu, « ne » lu « me », chiffre en trop (100 lu 10040).
- KC fait un peu plus d'erreurs que F sur les négations.
- **Non mesurables avec ces corpus** : exposants et légendes de schémas (aucun cas). Unités, signes et fractions : effectifs trop faibles pour conclure. ÉMA contient presque uniquement du français.
- Le moteur n'a **pas de dictionnaire** : il ne remplace pas un mot par un mot plus probable, mais il peut lire une lettre ou un chiffre pour un autre. Il compare deux lectures et marque les passages douteux. Sur les 14 pages de l'élève privé, 86 % des erreurs de H10 tombent dans un passage marqué, donc **14 % passent sans avertissement**. Ce taux n'a pas été mesuré sur ÉMA.
- Conséquence : la relecture par un adulte reste indispensable avant de fabriquer un quiz.
