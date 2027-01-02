# SQOCR-003 v1.0 : mission de Yannick (2 janvier 2027)

Texte reçu de Yannick ; seule la mise en forme a changé.

**Mission : enrichissement des corpus et spécialisation de la reconnaissance manuscrite**

## 1. Contexte
- Dépôt : https://github.com/leian/UNIVERSALQUIZ
- PR précédentes : #220 et #222.
- Lots précédents : SQOCR-001 et SQOCR-002.
- Propriétaire et décisionnaire : Yannick.
- Architecture et coordination : ChatGPT.
- Développement et expérimentation : Claude.

Consulte AGENTS.md, l'état réel du dépôt et les rapports des lots précédents.

Ne recommence pas les travaux déjà réalisés. Repars des derniers modèles de référence admissibles.

## 2. Situation de référence au 2 janvier 2027
| Indicateur | Commercial KC | Non commercial H10 |
|---|---|---|
| CER sur 48 élèves français inconnus | 13,0 % | 9,4 % |
| WER sur ces élèves | 42,3 % | 32,2 % |
| CER sur les élèves du primaire | 10,5 % | 6,7 % |
| Nombres incorrectement reconnus | 38,0 % | 32,1 % |
| Taille totale des composants OCR | 18,8 Mo | 18,8 Mo |

Actualise ces références si des travaux plus récents ont été effectués.

## 3. Organisation du chantier
Conduire trois axes complémentaires :
- SQOCR-003A : amélioration du modèle commercial.
- SQOCR-003B : amélioration du modèle non commercial.
- SQOCR-003C : expérimentation d'un lecteur spécialisé dans les nombres, symboles et expressions mathématiques.

Paralléliser les travaux indépendants lorsque les ressources le permettent.

## 4. Nouvelles sources à examiner pour les deux modèles
### A. German Handwriting — FH-SWF
https://huggingface.co/datasets/fhswf/german_handwriting
- 10 854 images et transcriptions.
- 15 écritures différentes.
- Documents scolaires et universitaires allemands.
- Licence annoncée AFL 3.0.

Vérifier la licence réelle, la provenance des documents, l'âge éventuel des scripteurs et l'absence de restrictions contradictoires.

Tester l'intérêt de ces écritures cursives européennes pour les deux modèles.

### B. Basic Handwritten Math Symbols Dataset
https://github.com/wblachowski/bhmsds
- 27 000 images.
- 18 catégories de chiffres, lettres et opérateurs.
- Licence MIT explicitement annoncée pour le corpus.

Priorité élevée pour la reconnaissance des chiffres et opérateurs.

Étudier la composition de nouvelles expressions à partir des caractères isolés, en conservant une séparation stricte entre entraînement et test.

Tenir compte de la faible diversité des scripteurs.

### C. NIST Special Database 19
https://www.nist.gov/srd/nist-special-database-19

Documentation : https://s3.amazonaws.com/nist-srd/SD19/sd19_users_guide_edition_2.pdf
- Plus de 800 000 caractères manuscrits.
- Environ 3 600 scripteurs.
- Partition « hsf_4 » correspondant à 500 lycéens américains.

Étudier prioritairement cette partition pour la reconnaissance des caractères et chiffres écrits par des adolescents.

Vérifier les conditions précises d'accès, de gratuité, de réutilisation et de diffusion des poids.

### D. IBM UB-2
https://cubs.buffalo.edu/HWdata/
- 200 scripteurs francophones.
- Phrases manuscrites cursives.
- Chiffres et symboles.
- Numérisations et transcriptions.

Responsable scientifique identifié : professeur Venu Govindaraju, Université de Buffalo (contact annoncé sur la page du corpus).

Rechercher les modalités de téléchargement et les droits d'exploitation des données.

En l'absence d'autorisation explicite, préparer une demande pour Yannick, sans l'envoyer automatiquement.

### E. IRONOFF — Université de Nantes
- Environ 50 000 mots cursifs français.
- 32 000 caractères isolés.
- 1 000 formulaires manuscrits.

Source scientifique : https://link.springer.com/article/10.1186/s13640-015-0102-5

Identifier les responsables actuels, les modalités d'accès et les conditions de réutilisation.

Préparer une demande d'autorisation si nécessaire.

Ne pas contourner les restrictions d'accès.

## 5. Nouvelles sources réservées à la filière non commerciale
### A. MathWriting — Google Research
Priorité absolue pour les expressions mathématiques.

Corpus original : https://github.com/google-research/google-research/tree/master/mathwriting

Version rendue sous forme d'images : https://huggingface.co/datasets/deepcopy/MathWriting-human
- Environ 230 000 expressions humaines dans l'ensemble d'entraînement original.
- Transcriptions LaTeX.
- Chiffres, fractions, exposants, opérateurs et symboles.
- Licence CC BY-NC-SA 4.0.

Examiner les expressions correspondant aux programmes du primaire, du collège et du lycée.

Conserver les partitions officielles et prévenir les fuites entre expressions ou scripteurs.

Ne jamais utiliser ce corpus dans la filière commerciale.

### B. MathWriting+
https://doi.org/10.5281/zenodo.15091575

Extension de MathWriting comportant des annotations structurelles supplémentaires.

Étudier son intérêt pour : les fractions empilées, les exposants, les indices, les relations spatiales entre symboles, la reconstruction des expressions.

Ne pas compter les expressions partagées avec MathWriting comme des données indépendantes.

### C. MathNet57789
https://huggingface.co/datasets/Heffernan-WPI-Lab/MathNet57789
- 57 789 images.
- 21 212 élèves américains.
- Véritables exercices mathématiques du primaire au lycée.
- Licence CC BY-NC 4.0.
- Conditions spécifiques d'utilisation responsable.

Vérifier la disponibilité des annotations nécessaires à l'OCR.

Ne pas confondre les réponses attendues aux exercices avec les réponses effectivement manuscrites.

Les images sans transcription fiable pourront servir à la préparation d'un corpus annoté, à la segmentation ou à l'évaluation qualitative.

### D. DrawEduMath
https://huggingface.co/datasets/Heffernan-WPI-Lab/DrawEduMath
- 2 030 images de travaux mathématiques d'élèves.
- Descriptions produites par des enseignants.
- 11 661 questions-réponses annotées.
- Licence CC BY-NC 4.0.

Intérêt pour les calculs, schémas, tableaux, fractions et raisonnements manuscrits.

Vérifier les transcriptions avant tout usage supervisé.

### E. CROHME 2016
https://tc11.cvc.uab.es/datasets/ICFHR-CROHME-2016_1
- Plus de 12 000 expressions mathématiques manuscrites.
- Annotations structurelles.
- Licence CC BY-NC-SA 3.0.

Étudier la reconnaissance des expressions complexes et la conversion des tracés numériques en images simulant les cahiers scolaires.

Vérifier les éventuelles obligations supplémentaires liées à la combinaison de corpus sous différentes versions de licences.

### F. Student Messy Handwritten Dataset — version segmentée
https://researchdata.edu.au/a-messy-handwriting-line-version/3988427

Corpus de lignes manuscrites comportant des corrections, ratures et insertions.
- Images PNG.
- Transcriptions associées.
- Licence CC BY-NC 4.0.

Réexaminer cette version segmentée, même si la version initiale avait été écartée pendant SQOCR-001.

Tester son intérêt pour les écritures scolaires difficiles.

## 6. Poursuite de l'exploitation des corpus déjà identifiés
Réexaminer les blocages de SQOCR-002 concernant : Scoledit, Scolinter, RésolCo, Mirror Writing in Children, Fonds Histoire de l'éducation de Limoges.

Pour RésolCo et Mirror Writing, rechercher des modalités de téléchargement officielles alternatives compatibles avec l'environnement de travail.

Poursuivre les demandes d'autorisation préparées, sans les envoyer automatiquement.

Ne pas interrompre les autres expérimentations dans l'attente de ces autorisations.

## 7. Recherche continue de nouvelles sources
Étendre les recherches aux corpus francophones et européens : France, Belgique, Suisse, Québec, Luxembourg, autres pays francophones, écritures cursives européennes.

Prioriser les écritures authentiques d'enfants de 6 à 16 ans.

Rechercher notamment des cahiers de mathématiques, de sciences, de français, d'histoire-géographie et de langues.

Examiner les nouveaux corpus publiés sur Hugging Face, Zenodo, GitHub, Recherche Data Gouv, ORTOLANG, Huma-Num et HTR-United.

## 8. Séparation stricte des filières
### Modèle commercial
Repartir de KC ou de son successeur admissible.
- Aucun corpus non commercial.
- Aucun poids issu de la filière non commerciale.
- Aucun corpus dont la licence est incertaine.
- Vérification des licences originales et des fichiers README contenus dans les archives.

Maintenir la réserve concernant les données de préentraînement du modèle Inria.

Ne pas considérer la filière comme juridiquement sécurisée tant que cette réserve subsiste.

### Modèle non commercial
Repartir de H10 ou de son successeur validé.

Utiliser les données compatibles avec le projet non commercial de SoccaQuiz.

Respecter les obligations d'attribution, de partage à l'identique et les autres restrictions.

Maintenir des manifestes de provenance, des scripts de production et des historiques distincts.

L'incident de licence BRESSAY ne doit pas se reproduire.

## 9. SQOCR-003C — Lecteur spécialisé en mathématiques
Étudier la pertinence d'un lecteur complémentaire spécialisé dans : chiffres, nombres décimaux, fractions, opérateurs, équations, puissances, exposants, unités de mesure, symboles scientifiques, relations spatiales entre caractères.

L'objectif n'est pas de résoudre les exercices, mais de transcrire fidèlement ce qui est écrit.

Comparer trois architectures :
1. Enrichissement des modèles OCR actuels.
2. Petit lecteur spécialisé indépendant.
3. Architecture hybride avec détection des zones mathématiques et lecture spécialisée.

Le lecteur spécialisé doit pouvoir être chargé uniquement lorsqu'il est nécessaire.

Étudier une version commerciale et une version non commerciale indépendantes.

Ne retenir cette spécialisation que si les gains mesurés justifient son poids et ses besoins en calcul.

## 10. Stratégie d'entraînement
Pour chaque nouveau corpus autorisé :
1. Vérifier la provenance et les licences.
2. Mesurer la qualité des annotations.
3. Détecter les doublons.
4. Préparer les données.
5. Séparer les ensembles par scripteur lorsque possible.
6. Mesurer les modèles actuels avant entraînement.
7. Réaliser des entraînements progressifs.
8. Comparer les résultats.
9. Rechercher les régressions.
10. Sélectionner les meilleurs candidats.

Privilégier la qualité et la diversité des écritures plutôt que l'accumulation massive de données peu pertinentes.

Ne pas remplacer un modèle de référence sur la base de résultats obtenus uniquement sur des données synthétiques.

## 11. Objectifs expérimentaux
| Indicateur | Cible |
|---|---|
| CER commercial sur élèves français inconnus | ≤ 10 % dans un premier temps |
| CER non commercial | ≤ 7 % dans un premier temps |
| CER à terme pour les deux modèles | ≤ 5 % |
| CER primaire | ≤ 4 % |
| WER | ≤ 20 %, puis ≤ 15 % |
| Erreurs sur les nombres | Réduction substantielle |
| Temps de lecture sur smartphone | ≤ 10 s par page |
| Coût de calcul côté serveur | 0 € en mode local |
| Confidentialité | Aucun envoi automatique |

Les objectifs sont indicatifs et ne doivent jamais être présentés comme des performances mesurées.

## 12. Tests pédagogiques critiques
Créer un banc d'essai indépendant portant notamment sur : 1 et 7 ; 0 et 6 ; 3 et 8 ; 5 et 9 ; addition et soustraction ; multiplication et division ; virgule décimale ; fractions superposées ; comparaisons ; exposants ; unités ; symboles scientifiques ; négations.

Mesurer les erreurs silencieuses et la capacité du moteur à identifier ses propres incertitudes.

Ne jamais corriger silencieusement le contenu d'une leçon.

## 13. Optimisation mobile
Conserver l'exécution locale dans le navigateur.

Étudier sans dégrader la précision : quantification ; compression ; chargement conditionnel ; WebAssembly et WebGPU ; réduction de la consommation mémoire ; traitement progressif ; affichage anticipé du texte ; mise en cache hors connexion ; exécution du second lecteur uniquement lorsque nécessaire.

Mesurer distinctement le temps de premier affichage et le temps de traitement complet.

Tester sur Android et iOS si les appareils sont accessibles.

## 14. Livrables
Créer un dossier « echanges/sqocr/SQOCR-003-v1.0/ ». Produire : PROMPT-SQOCR-003.md, SOURCES-CORPUS.md, LICENCES.md, CORPUS-COMMERCIAL.md, CORPUS-NON-COMMERCIAL.md, CORPUS-MATHEMATIQUES.md, ENTRAINEMENTS.md, BENCHMARK.md, ERREURS-CRITIQUES.md, MODELES.md, OPTIMISATION-MOBILE.md, DEMANDES-AUTORISATION.md, SUIVI.md, RAPPORT-FINAL.md, scripts d'entraînement et d'évaluation, manifestes de provenance, empreintes des modèles.

Conserver les poids et données volumineuses hors GitHub selon les conventions existantes.

## 15. Organisation GitHub
Branche proposée : « lot/SQOCR-003-v1.0 ».

Créer une PR dédiée en tenant compte des dépendances avec #220 et #222.

Actualiser le pilotage SoccaQuiz.

Ne fusionner aucune PR sans accord de Yannick.

Ne modifier aucun des cinq autres moteurs.

Ne déployer aucun changement en production.

## 16. Contraintes permanentes
- Aucune dépense sans autorisation.
- Aucun compte supplémentaire pour les familles.
- Aucune clé API nécessaire pour le fonctionnement local.
- Aucune collecte automatique de documents scolaires.
- Aucune transmission externe non autorisée.
- Aucun document personnel d'élève dans GitHub.
- Aucun résultat inventé.
- Aucun mélange entre les deux filières.

## 17. Consigne finale
Engage immédiatement les trois axes de SQOCR-003.

Commence par les nouvelles sources accessibles et autorisées, avec une priorité particulière pour German Handwriting, Basic Handwritten Math Symbols et MathWriting.

Poursuis les recherches sur IBM UB-2 et IRONOFF pour enrichir les données manuscrites françaises.

Réalise effectivement les entraînements, les comparaisons et les tests.

Travaille de manière autonome jusqu'à la livraison du lot, sans attendre la résolution de tous les blocages documentaires.

L'objectif stratégique reste un OCR local, fiable, rapide, gratuit à l'utilisation et suffisamment précis pour permettre à SoccaQuiz de générer des quiz à partir des leçons scolaires.
