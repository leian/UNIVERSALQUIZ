# Mesures

Faites le 31 décembre 2026 dans Chrome, sur un ordinateur Linux à 4 cœurs, avec le code du prototype. Résultats bruts : `evaluation/resultats/`.

**Lecture** : CER = part de caractères faux, WER = part de mots faux, comparés ligne par ligne au meilleur passage du texte lu. Le CER « page » compte aussi l'ordre et le texte en trop. Apostrophes, guillemets et tirets sont uniformisés avant comparaison ; accents, casse et ponctuation comptent. Toutes les définitions sont dans `evaluation/mesures.mjs`.

## 1. Pages réelles (10 pages, 6e)
Peu de pages, **une seule écriture**, transcriptions non vérifiées par une personne : ordre de grandeur, pas une preuve.

| CER par ligne | Tout | Imprimé (2) | Manuscrit (7) | Mixte (1) | Lignes omises |
|---|---|---|---|---|---|
| **SQOCR, double lecture** | **13,3 %** | 9,0 % | **17,7 %** | 5,5 % | 0 % |
| SQOCR, lecteur principal seul | 14,2 % | 8,5 % | 18,9 % | 7,5 % | 0 % |
| PP-OCRv5 mobile | 37,1 % | 15,6 % | 39,4 % | 67,3 % | 15,5 % |
| Tesseract (page déjà redressée) | 46,3 % | 22,6 % | 64,0 % | 26,5 % | 40,1 % |

- Imprimé : 1,1 % sur la page nette, 14,3 % sur la page floue. La moyenne de deux pages n'a pas de sens statistique.
- Manuscrit : de 8,3 à 26,9 % selon la page.
- WER en double lecture : 40,5 % (imprimé 22,6 %, manuscrit 55,6 %, mixte 16,3 %).
- CER page : 25,3 %. Ordre des lignes respecté à 88 %.
- Nombres retrouvés : 26 sur 32. Symboles retrouvés : 1 sur 8 (sept flèches manuscrites et un « = »).

### Les erreurs sont-elles signalées ?
| | Erreurs signalées | Alertes justifiées | Mots à chiffres ou symboles faux | dont non signalés |
|---|---|---|---|---|
| Lecteur principal seul | 66 % | 77 % | 21 | 7 |
| **Double lecture** | **90 %** | 71 % | 20 | **4** |
| Double lecture, pages manuscrites | 93 % | 74 % | 10 | 0 |

C'est le principal apport du second lecteur. Sur les pages manuscrites, plus aucun mot à chiffre ou symbole faux ne reste muet (3 auparavant).

### Hybride imprimé / manuscrit
| Règle de choix par ligne | Tout | Manuscrit |
|---|---|---|
| Premier lecteur seul | 14,3 % | 18,9 % |
| Modèle manuscrit seul | 18,6 % | 22,1 % |
| Aiguillage vers le modèle manuscrit | 17,0 % | 22,0 % |
| **Le plus sûr des deux** | 13,4 % | 17,7 % |
| Choix presque parfait (plafond indicatif) | 12,7 % | 16,6 % |
| PyLaia RIMES seul | 54,7 % | 59,8 % |

**Aucune combinaison de ces modèles n'approche 8 %.** Petites différences avec le tableau précédent : le texte n'est pas découpé en blocs dans cet essai.

## 2. Pages synthétiques de test (36 pages)
**Ces résultats ne sont pas ceux de cahiers d'enfants.** Ils servent à comparer les moteurs et les dégradations.

| CER par ligne | Tout | Imprimé | Polices manuscrites | Mixte | Nombres | Symboles |
|---|---|---|---|---|---|---|
| SQOCR, double lecture | 2,3 % | 0,8 % | 4,3 % | 1,8 % | 89 % | 88 % |
| SQOCR, principal seul | 2,5 % | 0,8 % | 5,2 % | 1,7 % | 89 % | 89 % |
| PP-OCRv5 mobile | 5,7 % | 2,4 % | 10,1 % | 4,7 % | 84 % | 86 % |
| Tesseract | 19,8 % | 3,5 % | 46,5 % | 9,2 % | 52 % | 42 % |

| Double lecture par dégradation | net | incliné | perspective | tourné | ombre | flou |
|---|---|---|---|---|---|---|
| CER | 1,4 % | 1,8 % | 1,6 % | 1,7 % | 3,1 % | 4,1 % |

Point faible : ici, seules 36 % des erreurs sont signalées (24 % sans second lecteur), et 12 des 21 mots à chiffres ou symboles faux restent muets. Sur une page facile, les rares erreurs sont faites avec assurance. Les fractions empilées sont la première cause.

## 3. Choix de réglages (18 pages synthétiques de validation, lecteur seul)
| Préparation | CER |
|---|---|
| Redressement de feuille et éclairage | 3,1 % |
| Redressement seul | 2,8 % |
| **Éclairage seul (retenu)** | 1,8 % |
| Aucune | 1,6 % |

L'éclairage est conservé pour les ombres marquées ; l'écart avec « aucune » est trop faible pour conclure.

## 4. Durée, mémoire, taille
Page manuscrite réelle, un seul onglet, trois lectures :

| Cœurs utilisés | Principal seul | Double lecture | Pic mémoire de l'onglet (double) |
|---|---|---|---|
| 1 | 7 à 8,7 s | 16 à 16,8 s | 759 Mo |
| 2 | environ 6 s | 8,7 à 13,8 s | 782 Mo |
| 4 | 3,5 à 4,2 s | 7,3 à 8,3 s | 790 Mo |

- Chargement initial : 0,5 à 0,65 s, fichiers déjà sur l'ordinateur, second lecteur non compris (il se charge pendant la première page).
- Les durées des fichiers `resultats/` sont gonflées : plusieurs onglets tournaient ensemble.

### Téléphone Android de Yannick (31 décembre 2026, Chrome, 4 cœurs, modèle non relevé)
| Page | Lignes | Sens | Recherche | Lecture et vérification | Total |
|---|---|---|---|---|---|
| Première page essayée | 70 | 1,9 s | 1,6 s | 15,6 s | **20,1 s** |
| Seconde page | 22 | 1,9 s | 1,6 s | 12,0 s | **16,5 s** |
| Seconde page, relue | 22 | 2,3 s | 1,7 s | 12,4 s | **17,4 s** |

**Fidélité sur le téléphone**, seconde page (cahier de français, écriture très lisible) : 13,6 % de caractères faux et **57 % de mots faux**, apostrophes et ponctuation comprises. Même ordre de grandeur que sur ordinateur (16,3 %). Dans une leçon de conjugaison, « mogeais » pour « nageais » rend le texte inutilisable sans tout relire.

Aucun blocage visible sur ces captures. La cible de 10 s n'est **pas atteinte** pour la page entièrement vérifiée. Le prototype affiche désormais le texte avant la vérification : sur ordinateur, 3,4 s au lieu de 7,1 s (même page manuscrite, 4 cœurs). Durée du premier affichage sur téléphone : à mesurer. iPhone non mesuré, le pic mémoire y reste un risque.

## 5. Objectifs
| Critère | Cible | Résultat | Verdict |
|---|---|---|---|
| CER imprimé | ≤ 2 % | 0,8 % synthétique ; 1,1 % et 14,3 % sur deux pages réelles | **non vérifiable** (2 pages) ; non atteint sur photo floue |
| CER manuscrit scolaire | ≤ 8 % | 17,7 % ; après adaptation 6,2 % (même élève, pages mises de côté) et 11,2 % (écriture inconnue), voir ADAPTATION.md | atteint pour une élève, **non démontré** au-delà |
| Durée sur smartphone | < 10 s | 16,5 et 20,1 s, page vérifiée, un Android | **non atteint** ; premier affichage à mesurer |
| Coût serveur | 0 €/page | 0 € | atteint |
| Compte externe | aucun | aucun | atteint |
| Transmission externe | aucune | aucune, vérifié par un test | atteint |
| Hors connexion | si possible | oui après la première ouverture, vérifié par un test sur ordinateur | atteint |
| Erreurs critiques | aucune silencieuse | 4 non signalées sur 10 pages réelles | **non atteint** |

Comparaison avec une IA généraliste : non faite, faute d'autorisation d'envoyer ces cahiers.
