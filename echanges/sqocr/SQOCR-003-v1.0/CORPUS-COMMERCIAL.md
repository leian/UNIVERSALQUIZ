# Corpus de la filière commerciale

Départ : **KC** (SQOCR-002), lui-même issu du modèle de l'Inria. Aucun poids de la filière non commerciale.

Corpus de SQOCR-002 repris tels quels ([liste](../SQOCR-002-v1.0/CORPUS-COMMERCIAL.md)), et trois ajouts :

| Ajout | Lignes employées | Licence vérifiée |
|---|---|---|
| German Handwriting (FH-SWF) | 5 719 sur 10 804 | AFL 3.0 |
| Calculs composés avec BHMSDS | 8 899 | MIT |
| Maths et sciences synthétiques | 8 954 | polices OFL 1.1, Apache-2.0 ou MIT ; textes écrits pour ce lot |

- Lignes allemandes de plus de 1 600 points de large : écartées (trop serrées une fois ramenées à 80 points de haut). Une ligne sur 40 est gardée pour le test.
- 15 personnes seulement ont écrit le corpus allemand : test et apprentissage partagent les mêmes mains. Le chiffre « allemand » du banc montre un apprentissage, **pas une généralisation**.
- 11 images en double repérées dans le corpus allemand, sans effet sur les mesures retenues.

**Jamais utilisés ici** : BRESSAY, RIMES, ÉMA, MathWriting, SMHD, DrawEduMath, CROHME, NIST, pages privées. Contrôle : `outils/verifier-filieres.py`.
