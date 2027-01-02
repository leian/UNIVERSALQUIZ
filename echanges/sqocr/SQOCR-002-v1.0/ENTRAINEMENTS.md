# Entraînements réalisés

Processeur seul, 4 cœurs, 16 Go de mémoire, dans le conteneur de travail. Aucune carte graphique, aucun service externe, **0 €**. Un pas = 12 lignes, environ 2,8 s. Même architecture et même taille de modèle que SQOCR-001 ; « CER » = caractères faux, mesuré ici par le lecteur seul sur les **41 élèves de validation**, jamais appris.

## Filière non commerciale (départ : G)
| Modèle | Départ | Lignes ÉMA | Élèves | Pas | Durée | CER validation | Mots faux |
|---|---|---|---|---|---|---|---|
| G (référence) | | 0 | 0 | | | 11,16 % | 36,9 % |
| H1000 | G | 1 000 | 163 | 500 | environ 25 min | 9,63 % | 33,6 % |
| H5000 | G | 5 000 | 163 | 400 (1) | environ 20 min | 9,61 % | 33,6 % |
| H0 | G | 7 572 | 163 | 500 | environ 25 min | 9,64 % | 33,4 % |
| G et H0 moyennés | | | | | | 10,16 % | 34,6 % |
| H9 | H0 | 7 689 (2) | 164 | 1 800 | environ 1 h 27 | 8,51 % | 30,0 % |
| H9 et H0 moyennés | | | | | | 8,74 % | 30,5 % |
| **H10 (retenu)** | H9 | 7 689 | 164 | 1 500 | environ 1 h 18 | **8,20 %** | **28,6 %** |
| H10 et H9 moyennés | | | | | | 8,10 % | 28,2 % |

(1) Interrompu par un manque de mémoire ; mesure faite sur la sauvegarde du pas 400. Le programme a été corrigé ensuite.
(2) Lignes d'apprentissage associées une seconde fois avec H0, qui retrouve davantage de lignes difficiles. Validation et test final n'ont pas changé.

**Choix de H10** : la moyenne H10 et H9 gagne 0,1 point de caractères, mais se trompe sur 17,4 % des nombres contre 12,4 % pour H10. La mission demande de ne pas sacrifier les nombres au taux moyen.

**Paliers** : à durée égale, 1 000, 5 000 ou 7 572 lignes donnent le même résultat. C'est la durée d'apprentissage qui limite, pas encore la quantité. Le palier de 20 000 lignes scolaires françaises n'existe pas : aucun corpus accessible ne les fournit.

## Filière commerciale (départ : modèle Inria, sans BRESSAY)
| Modèle | Départ | Pas | Durée | CER validation | Mots faux |
|---|---|---|---|---|---|
| F (ancien, **écarté** : a appris sur BRESSAY) | | | | 11,79 % | 39,1 % |
| K1 | Inria | 2 400 | environ 1 h 55 | 12,28 % | 40,8 % |
| K3 | K1 | 800 + 450 (3) | environ 1 h | 12,09 % | 40,0 % |
| **KC = K1 et K3 moyennés (retenu)** | | | | **11,95 %** | **39,7 %** |

(3) La machine a redémarré pendant la prolongation ; reprise depuis la sauvegarde du pas 800, avec un taux réduit.

## Dosages (part de chaque source dans un lot)
| Source | H1000 à H0 | H9 | H10 | K1 | K3 |
|---|---|---|---|---|---|
| ÉMA | 30 % | 40 % | 48 % | 0 | 0 |
| Adultes français | 13 % | 12 % | 10 % | 34 % | 36 % |
| RIMES | 17 % | 14 % | 13 % | 0 | 0 |
| Étrangers adultes | 6 % | 5 % | 3 % | 14 % | 13 % |
| Enfants tchèques | 8 % | 7 % | 6 % | 12 % | 15 % |
| Photos | 13 % | 11 % | 10 % | 17 % | 20 % |
| Synthétique | 13 % | 11 % | 10 % | 23 % | 16 % |
| Taux d'apprentissage maximal | 3e-4 | 4e-4 | 4e-4 | 5e-4 | 3,5e-4 puis 1,5e-4 |

Effet du dosage et de la durée mélangés : ils n'ont pas été mesurés séparément.

## Augmentations
Déformation souple, inclinaison, épaisseur du trait, flou, ombre, bruit, basse définition, largeur ; réglures de cahier ajoutées aux corpus sans réglure. Aucune inversion de lettre : les lettres en miroir ne sont pas corrigées (voir SOURCES-CORPUS.md).

## Ce qui n'a pas été fait
Une recherche systématique des réglages, et un entraînement de plusieurs jours : une carte graphique serait nécessaire.
