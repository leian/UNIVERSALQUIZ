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
Les modèles A, C, E, F et G n'ont vu aucune photo de l'élève : ils peuvent être essayés en ligne. Les modèles B ont vu le cahier d'une élève : ils restent **hors du dépôt et hors ligne**. Les photos n'ont servi que sur la machine de travail.

## Refaire l'essai
Scripts dans `outils/adaptation/`, avec `TRAVAIL` (dossier de travail) et `CORPUS` (pages réelles privées) : `textes.py`, `generer-lignes.mjs`, `preparer.py`, `entrainer.py A - 600 16 4e-4`, `exporter.py`, puis `../compacter-poids.py` vers `prototype/composants/htr-adapte.onnx`. Prérequis : PyTorch, OpenCV, polices `@fontsource` et `an-array-of-french-words` (npm), code `kraken/lib/ppocr` (kraken 7.3) et poids `small.safetensors`. Le second lecteur s'active avec le modèle `sqocr+adapte`.

## Suite recommandée
**10 autres élèves, 4 pages chacun**, sans nom, avec accord écrit des parents. Entraîner sur 7, mesurer sur 3 jamais vus. Continuer si l'on reste sous 8 % sur ces 3 élèves. Coût : 0 € si l'entraînement reste sur cette machine.

---

# Deuxième essai : corpus libres en ligne (31 décembre 2026)

Demandé par Yannick en attendant d'autres copies. **Ce modèle C remplaçait le modèle A** (voir le troisième essai plus bas), et aucune photo de l'élève n'a servi à l'entraîner.

| Modèle (aucun n'a vu l'élève) | Élève, 7 pages | 46 mains françaises mises de côté |
|---|---|---|
| Avant adaptation, lecteur seul | 22,0 % | 12,1 % |
| A, synthétique seul | 10,8 % | **17,6 %** : il reculait |
| **C, corpus libres et synthétique** | **7,3 %** | **8,7 %** (1 main sur 10 au-delà de 13 %) |

Moteur complet dans Chrome avec C : manuscrit **7,5 %** (31,6 % de mots faux), mixte 3,4 %, imprimé 9,0 %. Erreurs signalées sur le manuscrit : 91 %. La cible de 8 % est atteinte sur cette élève **sans avoir vu son écriture**.

En ajoutant à C les autres pages de l'élève (même validation croisée, lecteur seul) : 6,0 % au lieu de 7,3 %. Connaître l'écriture n'apporte plus qu'un peu plus d'un point. Ces modèles restent privés.

**Leçon** : la mesure sur une seule élève cachait le recul du modèle A sur d'autres écritures. Toute suite doit être jugée sur les deux colonnes.

## Corpus utilisés
| Corpus | Contenu | Lignes gardées | Licence |
|---|---|---|---|
| [Copiste d'un jour](https://github.com/banq-dcn/Copiste-d-un-jour), BAnQ | français, plus de 260 copistes volontaires | 4 403 | CC BY 4.0 |
| [CREMMA Wikipedia](https://github.com/HTR-United/cremma-wikipedia) | français, 343 feuillets | 1 531 | CC BY 4.0 |
| [Moonshines](https://github.com/alix-tz/moonshines) | français, une main | 905 | CC BY 4.0 |
| [BRESSAY](https://zenodo.org/records/11637681) | dissertations en portugais du Brésil, 1 000 scripteurs | 4 797 | CC BY 4.0 sur la fiche, mais **usage non commercial** dans le README de l'archive |
| [ScaDS.AI](https://zenodo.org/records/18301532) | allemand | 5 378 | CC BY 4.0 |
| [School Notebooks EN](https://huggingface.co/datasets/ai-forever/school_notebooks_EN) | photos de pages scolaires réglées, en anglais | 2 153 | MIT |

Lignes écartées : ratures, passages illisibles, caractères hors de notre alphabet. Une mise de côté de 10 % des mains françaises est décidée par empreinte du numéro de feuillet, avant l'entraînement.

## Corpus écartés
| Corpus | Motif |
|---|---|
| [E-CALM / Scoledit](https://huggingface.co/datasets/datasets-CNRS/e-calm) | vraies copies d'élèves français, du CP au lycée : le plus intéressant. Seules les transcriptions sont diffusées, sous CC BY-NC-ND 3.0. Il faut l'accord des auteurs pour les images et pour l'entraînement |
| [RIMES 2011](https://zenodo.org/records/10805048) | 1 300 scripteurs français, CC BY-NC 4.0. La copie de Hugging Face marquée MIT ne change pas la licence d'origine. Possible seulement si SoccaQuiz reste non commercial : décision de Yannick |
| IAM | anglais, réservé à la recherche non commerciale d'après ses auteurs ; à vérifier avant tout usage |
| Belfort, POPP, Poilus, notaires | libres, mais écritures anciennes, éloignées des cahiers |

## Méthode
Départ : modèle HTR d'origine. 800 puis 900 pas de 12 lignes, environ 1 h 25 sur 4 cœurs, 0 €. Chaque lot : 42 % de lignes françaises, 23 % étrangères, 35 % de cursive synthétique. Des réglures de cahier sont ajoutées à 60 % des lignes réelles. Scripts : `corpus.py`, `ecole.py`, `entrainer.py` (avec `CORPUS_LIGNES`), `mains-inconnues.py`.

## Limites
- Les 46 mains sont surtout adultes et scannées proprement, sans réglure : ce n'est pas un cahier d'enfant photographié.
- Le modèle d'origine de l'Inria a pu voir une partie de ces corpus libres. L'écart entre modèles reste comparable, le niveau absolu sur ces mains est peut-être flatté.
- Près d'un mot sur trois contient encore une erreur : relecture nécessaire.
- Le choix de prolonger a été fait en regardant les mesures ; de vraies copies d'autres élèves restent le juge.

---

# Troisième essai : photos au téléphone et carnets français (31 décembre 2026, soir)

**Le modèle E remplaçait le modèle C** (voir le quatrième essai plus bas). Il progresse sur les trois mesures, sans avoir vu l'élève.

| Lecteur seul | Élève, 7 pages | 46 mains françaises mises de côté | 35 photos au téléphone mises de côté (anglais) |
|---|---|---|---|
| Avant adaptation | 22,0 % | 12,1 % | 21,1 % |
| C | 7,3 % | 8,7 % | 14,8 % |
| **E** | **6,3 %** | **8,0 %** | **12,8 %** |

Moteur complet dans Chrome avec E : manuscrit **6,8 %** (29,3 % de mots faux), mixte 3,0 %, imprimé 9,0 %. Erreurs signalées sur le manuscrit : 90 %.

E est la moyenne des poids de C et d'une prolongation de 1 200 pas de 12 lignes (environ 1 h, 0 €). La prolongation seule donnait 6,7 %, 8,5 % et 12,5 %. La moyenne a été retenue après avoir vu ces mesures : son avance est un peu optimiste.

## Corpus ajoutés
| Corpus | Contenu | Lignes gardées | Licence |
|---|---|---|---|
| [GNHK](https://goodnotes.com/gnhk), version [par page](https://huggingface.co/datasets/radhakrishnadeshpande/gnhk-pagelevel) | 683 photos de notes manuscrites prises en conditions réelles, en anglais | 7 023 | CC BY 4.0 |
| [Testaments de Poilus](https://github.com/HTR-United/CREMMA-AN-TestamentDePoilus) | français, 222 feuillets, 1914-1918 | 2 888 | CC BY 4.0 |
| [Eugène Péraire](https://github.com/alix-tz/peraire-ground-truth) | français, carnets quadrillés, une main | 2 308 | CC BY 4.0 |
| [CREMMA Manuscrits du 20e](https://github.com/HTR-United/CREMMA-MSS-20) | français | 168 | CC BY 4.0 |
| [Célestine Doniau-Danest](https://github.com/alix-tz/dataset-celestine-doniau-danest) | français, papier quadrillé, une main | 139 | CC BY 4.0 |

## Examinés et non retenus
- [CATMuS Modern](https://huggingface.co/datasets/CATMuS/modern) : pour l'écriture actuelle, il reprend des corpus déjà utilisés.
- [Handwritten ASAP](https://zenodo.org/records/8088866) : 350 réponses recopiées par des étudiants, CC BY 4.0, mais sans découpage en lignes. Réserve possible.
- [GoBo](https://zenodo.org/records/8085511) : 37 000 mots isolés en anglais, CC BY 4.0, peu utile pour lire des lignes.
- [CVL](https://zenodo.org/records/1492267), [IAM](https://zenodo.org/records/19003721), [RIMES](https://zenodo.org/records/10805048) : CC BY-NC 4.0. Décision de Yannick nécessaire (RIMES autorisé le 1er janvier 2027).
- Corpus payants (Nexdata) et corpus dont la licence n'est pas claire : écartés.

**Constat** : 12 500 lignes de plus font gagner environ un point. Les corpus libres trouvés n'ont toujours aucun cahier d'enfant français. Le prochain gain important viendra de vraies pages d'élèves. Script ajouté : `photos.py`.

---

# Quatrième essai : écritures d'enfants non françaises (31 décembre 2026, nuit)

**Le modèle F remplaçait le modèle E** (voir le cinquième essai plus bas). Il est stable sur les écritures françaises et nettement meilleur sur des enfants.

| Lecteur seul | Élève, 7 pages | 46 mains françaises mises de côté | 35 photos mises de côté (anglais) | 28 enfants tchèques mis de côté |
|---|---|---|---|---|
| E | 6,3 % | 8,0 % | 12,8 % | 26,5 % |
| **F** | **6,1 %** | **8,1 %** | **12,3 %** | **15,4 %** |

Moteur complet dans Chrome avec F : manuscrit **6,2 %** (E : 6,8 %), 28,0 % de mots faux, mixte 2,5 %, imprimé 9,0 %. Erreurs signalées sur le manuscrit : 89 %.

**Lecture prudente** : sur le français, les écarts (de -0,2 à +0,1 point, lecteur seul) sont trop petits pour conclure. Le gain sur les enfants tchèques est surestimé : ces 28 enfants n'ont jamais été vus, mais ils ont écrit les mêmes phrases que les enfants de l'entraînement. Leur texte de référence est la phrase attendue, sans leurs fautes.

## Base utilisée
[DiaGraMo](https://zenodo.org/records/21236910) (Académie tchèque des sciences, CC BY 4.0) : enfants tchèques de 8 à 12 ans, écriture cursive au stylet sur tablette, dont plus de la moitié ont des difficultés d'écriture. Les tracés sont redessinés en images, découpés en 2 890 lignes, puis rapprochés de la phrase attendue ; 1 863 lignes sont gardées. 1 191 autres sont recomposées en mélangeant les mots d'un même enfant, pour que le modèle n'apprenne pas les phrases par cœur. Les signes tchèques absents du français (ˇ et ˚) sont effacés des tracés quand ils sont détachés.

Ce ne sont pas des photos de cahier : ni papier, ni encre, ni ombre. Les réglures sont ajoutées. Les phrases viennent de tests protégés et ne sont donc pas dans le dépôt. Script : `enfants.py`.

F est la moyenne à parts égales de E et d'une prolongation de 1 000 pas de 12 lignes, dont un quart de lignes d'enfants (environ 50 min, 0 €). La prolongation seule donnait 7,1 %, 8,8 %, 12,5 % et 11,7 %.

## Bases d'écoliers examinées et non utilisées
| Base | Contenu | Raison |
|---|---|---|
| [FD-LEX](https://www.forschungsdaten-bildung.de/fileadmin/FDB/Downloads/How-to_Daten-teilen/Zugangsbedingungen/Zugangsbedinungen_FD-LEX.pdf) | environ 5 600 pages scannées, 940 élèves allemands de 5e et 9e année | usage scientifique seulement, inscription ; accord des responsables pour les scans. **La plus intéressante** |
| [CatK12HW](https://zenodo.org/records/24159255) | 5 465 lignes d'écoliers catalans | recherche non commerciale, sur demande motivée, avis éthique en attente |
| [Litkey](https://www.linguistics.rub.de/litkeycorpus/) | 1 922 textes d'enfants allemands | aucune image proposée dans les téléchargements |
| [IRISA, IntuiScript](https://www-shadoc.irisa.fr/children-handwritings-database/) | 27 000 lettres cursives de 147 enfants | lettres isolées, sous forme de mesures ; recherche seulement |
| [Entraînement à l'orthographe, Hanovre et Lübeck](https://zenodo.org/records/7850898) | 97 enfants allemands, tablette, CC0 | lettres écrites une par une, pas de mots liés |
| [ClozeFormHandwriting](https://zenodo.org/records/18851954) | 3 000 mots en anglais, réponses en classe, CC BY 4.0 | 6 styles seulement, mots isolés, écriture d'allure adulte |
| [SMHD](https://huggingface.co/datasets/marfberg/Student-Messy-Handwritten-Dataset) | étudiants australiens, anglais | CC BY-NC 4.0 |
| [ExamHW-OCR](https://zenodo.org/records/19145349) | copies d'examen chinoises | aucune transcription |

---

# Cinquième essai : RIMES (1er janvier 2027)

**Décision de Yannick, 1er janvier 2027** : RIMES, sous licence CC BY-NC 4.0, peut servir à l'entraînement, car SoccaQuiz ne sera jamais commercial.

**Le modèle G remplace le modèle F.** C'est le premier gain net sur l'écriture française depuis le modèle C.

| Lecteur seul | Élève, 7 pages | 46 mains françaises mises de côté | 100 courriers RIMES mis de côté | 35 photos mises de côté (anglais) | 28 enfants tchèques mis de côté |
|---|---|---|---|---|---|
| F | 6,1 % | 8,1 % | 9,0 % | 12,3 % | 15,4 % |
| **G** | **5,9 %** | **7,6 %** | **7,5 %** | **12,2 %** | **12,2 %** |

Moteur complet dans Chrome avec G : manuscrit **6,1 %** (F : 6,2 %), 27,2 % de mots faux (F : 28,0 %), mixte 2,8 %, imprimé 9,0 %. Erreurs signalées sur le manuscrit : 91 %.

**Lecture prudente** : sur l'élève, l'écart est trop petit pour conclure. L'élève plafonne autour de 6 % depuis deux essais. Comme avant, le gain sur les enfants tchèques est surestimé (mêmes phrases). Ces jeux ont servi à comparer plusieurs modèles successifs, ce qui les rend un peu optimistes.

**Corpus** : [RIMES 2011, lignes](https://zenodo.org/records/10805048), courriers fictifs écrits par des adultes, en français, 11 032 lignes retenues. Les 100 courriers de test officiels ne servent qu'à la mesure. Espaces avant point et virgule retirés des transcriptions. Script : `rimes.py`.

G est la moyenne à parts égales de F et d'une prolongation de 1 400 pas de 12 lignes, dont un quart de lignes RIMES (environ 50 min, 0 €). La prolongation seule donnait 6,2 %, 8,0 %, 7,0 %, 12,5 % et 10,8 %.

**Conséquence** : le modèle G ne doit pas être utilisé commercialement. Si SoccaQuiz devenait payant, revenir au modèle F, conservé hors du dépôt et entraîné sans corpus « non commercial » ajouté par SoccaQuiz.
