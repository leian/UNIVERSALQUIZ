# Essai d'adaptation à l'écriture manuscrite (31 décembre 2026)

Demandé par Yannick : essai court, gratuit, sans envoi de photo. Règle fixée avant l'essai : abandonner le manuscrit local si l'on reste **au-dessus de 10 %** de caractères faux sur des pages mises de côté.

## Résultat
**6,2 % sur des pages mises de côté, contre 17,7 % avant** : l'essai passe la règle, et la cible de 8 % est atteinte **pour cette seule écriture**. Rien ne prouve encore le même résultat chez un autre élève.

Moteur complet (double lecture), Chrome, 7 pages manuscrites réelles :

| Second lecteur | Pages réelles à l'entraînement | Caractères faux | Mots faux |
|---|---|---|---|
| Avant adaptation | aucune | 17,7 % | 55 % environ |
| **A.** Lignes synthétiques seules | aucune : cette écriture est inconnue du modèle | **11,2 %** | 44 % |
| **B.** A, puis lignes réelles des autres pages | 4 ou 5 pages du même cahier | **6,2 %** | 28 % |

- A donne une idée d'un **élève inconnu**, B d'un élève **dont l'écriture a déjà été vue**. Une seule écriture dans les deux cas.
- Par page, B seul : 2,0 à 10,4 %. Page « L'imparfait » essayée par Yannick : 5,0 % (A : 8,9 %).
- Page mixte : 7,5 % avec le lecteur principal seul, 3,9 % (A) et 2,0 % (B) en double lecture. Imprimé : environ 10 %, sans amélioration ; le lecteur principal reste nécessaire.
- Erreurs signalées : 89 à 91 % sur le manuscrit. Des erreurs restent donc muettes.
- Il reste plus d'un mot sur quatre à corriger au moins un peu (B) : la relecture par le parent demeure obligatoire.

## Méthode
1. **Point de départ** : PP-OCRv6 small HTR (Inria, Apache-2.0), tête réduite à 173 classes. Lignes de 80 points au lieu de 96.
2. **Synthétique** : 13 712 lignes, 58 polices libres dont 38 d'écriture scolaire, fonds Seyès, déformations souples, flou, ombres. 600 pas de 16 lignes, environ 25 minutes sur 4 cœurs.
3. **Réel** : 141 lignes de 7 pages. Validation croisée en 3 groupes ; chaque page est lue par un modèle qui ne l'a jamais vue. 150 pas de 12 lignes, moitié réelles, environ 5 minutes par groupe.
4. **Contrôle des fuites** : les textes d'entraînement sur les mêmes sujets ont été écartés. Aucune suite de 5 mots des pages de test n'apparaît dans les lignes d'entraînement, et 2 suites de 4 seulement. Entre les groupes de pages réelles : aucune suite de 4 mots commune.
5. **Prolongation** : 600 pas de plus sur 13 481 lignes nouvelles donnent 13,0 % au lieu de 10,8 % (lecteur seul). Le synthétique seul plafonne ; écarté.

Le modèle A de référence est celui prévu au départ (fin des 600 pas). Les mesures intermédiaires sur pages réelles ont été vues pendant l'essai : l'écart entre 10,8 et 13,0 % montre une incertitude d'au moins deux points sur A.

## Limites
Une élève, 7 pages, transcriptions faites par Claude et non vérifiées. Le jeu est trop petit pour promettre un taux aux familles. Durée sur téléphone non remesurée avec ce modèle (même taille, lignes moins hautes).

## Confidentialité
Le modèle A n'a vu aucune photo : il peut être essayé en ligne. Les modèles B ont vu le cahier d'une élève : ils restent **hors du dépôt et hors ligne**. Les photos n'ont servi que sur la machine de travail.

## Refaire l'essai
Scripts dans `outils/adaptation/`, avec `TRAVAIL` (dossier de travail) et `CORPUS` (pages réelles privées) : `textes.py`, `generer-lignes.mjs`, `preparer.py`, `entrainer.py A - 600 16 4e-4`, `exporter.py`, puis `../compacter-poids.py` vers `prototype/composants/htr-adapte.onnx`. Prérequis : PyTorch, OpenCV, polices `@fontsource` et `an-array-of-french-words` (npm), code `kraken/lib/ppocr` (kraken 7.3) et poids `small.safetensors`. Le second lecteur s'active avec le modèle `sqocr+adapte`.

## Suite recommandée
**10 autres élèves, 4 pages chacun**, sans nom, avec accord écrit des parents. Entraîner sur 7, mesurer sur 3 jamais vus. Continuer si l'on reste sous 8 % sur ces 3 élèves. Coût : 0 € si l'entraînement reste sur cette machine.
