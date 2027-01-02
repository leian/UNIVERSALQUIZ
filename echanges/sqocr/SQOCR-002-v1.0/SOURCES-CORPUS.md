# Sources examinées (1er janvier 2027)

## Les six sources de la mission
| Source | Constat vérifié | Décision |
|---|---|---|
| **ÉMA, écrits scolaires** ([Hugging Face, compte du CNRS](https://huggingface.co/datasets/datasets-CNRS/ema-ecrits-scolaires)) | 2 337 fichiers, 2,51 Go, accès libre, CC BY-NC-SA 4.0. 469 couples élève et devoir avec transcription, 457 avec scan. Du CP à la première | **Utilisé**, filière non commerciale seulement |
| **Scoledit** ([présentation](https://lidilem.univ-grenoble-alpes.fr/ressources/corpus/scoledit)) | Scans et transcriptions consultables en ligne, CP à CM2. Aucune licence ni condition de réutilisation trouvée sur les pages lues. Ses transcriptions sont aussi diffusées dans E-CALM sous CC BY-NC-ND 3.0 | Non utilisé. Consulter n'est pas une autorisation d'entraîner. Demande préparée |
| **RésolCo** ([site](http://redac.univ-tlse2.fr/corpus/resolco/)) | La page d'accueil annonce CC BY-NC-SA 3.0 France pour la ressource. Les images s'affichent copie par copie | Utilisable sur le principe, mais **non récupéré** : le site n'existe qu'en `http`, que l'environnement de calcul ne sait pas joindre, même après l'accord de Yannick. Le dépôt GitHub `hodaclm/resolco` ne contient que le guide d'annotation |
| **Scolinter** ([présentation](https://lidilem.univ-grenoble-alpes.fr/ressources/corpus/scolinter)) | Même équipe et même site que Scoledit. Consultation libre, aucune licence trouvée | Non utilisé, même demande |
| **Mirror Writing in Children** (doi 10.57745/3KRX5P) | L'entrepôt Recherche Data Gouv répondait « Maintenance en cours » à chaque essai : licence et contenu **non vérifiés** | Non utilisé. Caractères isolés : intérêt limité pour lire des lignes |
| **Limoges, Histoire de l'éducation** ([site](https://www.unilim.fr/histoire-education/)) | Aucune condition de réutilisation sur les pages lues, droits réservés d'après la mission, pas de transcription vue | Non utilisé. Demande préparée |

## Recherche complémentaire
| Source | Constat | Décision |
|---|---|---|
| [TIME US](https://github.com/HTR-United/timeuscorpus) | Registres des prud'hommes, 1858 et 1878, français, CC BY 4.0. Le README précise que documents, numérisation et transcription sont libres | **Utilisé** dans la filière commerciale, 2 000 lignes sur 7 178 (écriture ancienne) |
| [HTR Front Justice](https://github.com/Front-Justice/htr-front-justice) | 32 352 lignes françaises de 1914-1918, plus de 100 mains. Annotations CC BY, mais « les images sont la propriété du projet » | Non utilisé : droits sur les images à confirmer |
| [Doucet et René-Jean](https://gitlab.inha.fr/snr/LaCorrespondanceDoucetReneJean) | 2 987 lignes de lettres, Etalab 2.0, moins de 11 mains | Non récupéré (hôte non autorisé), écriture d'adultes de 1908 : gain attendu faible |
| [POPP](https://zenodo.org/record/6581158) | Recensement de Paris de 1926, 7 050 lignes, CC BY 4.0 | Non utilisé : colonnes de tableau, pas des phrases |
| [Mirror writing, names](https://recherche.data.gouv.fr/en/dataset/mirror-writing-in-children-names) | Prénoms écrits par 500 enfants de 4 à 7 ans | Écarté : des prénoms d'enfants sont des données personnelles |
| [Math Notes, HumynLabs](https://huggingface.co/datasets/HumynLabs/English-Handwritten-Math-Notes-Dataset) | Notes de maths en anglais, CC BY 4.0 | Écarté : aucune transcription |
| [Escriba-OCR](https://huggingface.co/tardellirs/Escriba-OCR-1B) | Modèle appris sur BRESSAY | Sa fiche a permis de découvrir la restriction de BRESSAY (voir LICENCES.md) |
| E-CALM sur [Hugging Face](https://huggingface.co/datasets/datasets-CNRS/e-calm) | 5 297 transcriptions XML, aucune image, CC BY-NC-ND 3.0 | Écarté |

Belgique, Suisse, Québec : aucun corpus d'élèves avec images et transcriptions trouvé. Copiste d'un jour (Québec, adultes) était déjà utilisé.

**Aucun corpus d'écritures d'élèves français compatible avec un usage commercial n'a été trouvé.** C'est la limite principale de cette filière.
