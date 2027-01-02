# Mission confiée par Yannick (2 janvier 2027)

Le numéro de lot SQOCR-005 a été attribué à la livraison. Contenu de la demande, mise en forme réduite.

**Mission SQOCR — Enrichissement des deux modèles OCR par quatre nouveaux corpus manuscrits**

## 1. Objectif
Poursuis le développement de l'OCR local de SoccaQuiz en exploitant quatre nouvelles sources de cartes postales et de correspondances manuscrites francophones.
- Respecte AGENTS.md et les conventions techniques existantes.
- Consulte le dernier état réel du chantier OCR.
- Préserve la séparation stricte entre les modèles commercial et non commercial.
- Ne recommence pas les travaux déjà réalisés.

Ces nouvelles données doivent compléter les corpus d'écritures scolaires, sans les remplacer.

## 2. Source 1 — Historical Postcards Dataset (https://doi.org/10.57745/GELGHH)
4 293 images de cartes postales historiques françaises, 1899–1930, Grand Est, Licence Ouverte Etalab 2.0 annoncée, annotations COCO, archive d'environ 14,5 Go, transcriptions manuscrites potentiellement incomplètes.
- Vérifier les licences des images et annotations.
- Rechercher la dernière version disponible.
- Identifier les versos comportant des textes manuscrits.
- Exploiter les annotations existantes pour segmenter les zones manuscrites.
- Rechercher les transcriptions complémentaires éventuellement publiées.
- Étudier une méthode de transcription semi-automatique avec validation humaine.
- Intégrer les données compatibles dans les deux filières.

## 3. Source 2 — Greetings From! (https://huggingface.co/datasets/biglam/greetings-from-postcards, https://zenodo.org/records/10005566)
500 images manuscrites associées à des transcriptions, plusieurs pays européens, CC BY-SA 4.0 annoncée, Parquet, transcriptions humaines surtout géographiques, certaines lignes non corrigées.
- Télécharger et analyser le corpus.
- Identifier les écritures françaises et francophones.
- Exclure les lignes non vérifiées et les annotations ambiguës.
- Tenir compte des préfixes « * » et « @ » signalant les lignes hors du périmètre de correction systématique.
- Traiter les éventuelles informations personnelles.
- Vérifier les obligations de la licence CC BY-SA concernant l'entraînement et la diffusion des poids.
- Intégrer uniquement les données compatibles.
- Rechercher si les chercheurs ont publié des ressources supplémentaires issues de leur étude portant sur environ 102 000 cartes postales.

## 4. Source 3 — Europeana Transcribe (https://europeana.transcribathon.eu/, https://transcribathon.eu/, https://www.europeana.eu/en/apis)
- Étudier les API et mécanismes officiels d'export.
- Rechercher les documents rédigés en français.
- Identifier les transcriptions terminées et vérifiées.
- Récupérer les images et transcriptions associées lorsque les droits le permettent.
- Rechercher particulièrement les correspondances d'enfants, les échanges scolaires et les cartes familiales.
- Filtrer individuellement les licences.
- Automatiser la récupération et la préparation des données autorisées.
- Respecter les conditions d'accès et les limitations des services.

Privilégier les documents relevant du domaine public ou de licences compatibles avec une exploitation commerciale.

## 5. Source 4 — Corpus 14 (https://huggingface.co/datasets/datasets-CNRS/corpus14, https://corpus14.ortolang.fr/, https://www.ortolang.fr/market/corpora/corpus14)
Correspondances françaises authentiques, lettres et cartes postales, 37 scripteurs, CC BY-NC-SA 3.0 annoncée.
- Retrouver la version la plus complète.
- Identifier les images originales associées aux transcriptions.
- Vérifier les licences propres aux fac-similés.
- Créer les couples images-transcriptions.
- Segmenter les documents en lignes manuscrites.
- Enrichir exclusivement le modèle non commercial, sous réserve de compatibilité des droits.

## 6. Gestion des licences
Modèle commercial : n'utiliser que les données et poids dont les droits sont compatibles avec l'exploitation commerciale et la diffusion envisagée. Modèle non commercial : utiliser les données compatibles avec cette filière.

Ne jamais :
- Mélanger des données incompatibles.
- Considérer qu'un téléchargement gratuit autorise automatiquement l'entraînement.
- Contourner les restrictions d'accès.
- Publier des informations personnelles.
- Réutiliser dans le modèle commercial des poids issus d'un entraînement non commercial incompatible.

Documenter chaque source et sa licence dans le registre existant.

## 7. Préparation technique
Récupération reproductible, déduplication, détection des zones manuscrites, suppression des timbres et textes imprimés parasites, segmentation en lignes, association des images et transcriptions, normalisation, contrôle de la qualité, conservation des accents et erreurs orthographiques originales, anonymisation lorsque nécessaire, séparation des jeux par scripteur ou groupe de correspondances.

Distinguer clairement les transcriptions humaines, les transcriptions corrigées et les pseudo-transcriptions générées automatiquement. Ne jamais traiter une pseudo-transcription non vérifiée comme une vérité de référence.

## 8. Entraînement expérimental
Modèles actuels de référence ; ajout individuel de chaque corpus ; combinaison des corpus compatibles ; comparaison de différentes proportions de données scolaires et historiques ; ajustement final privilégiant les écritures d'écoliers contemporains. Les écritures anciennes ne doivent pas devenir majoritaires au détriment des écritures scolaires. Ne pas remplacer automatiquement les modèles actuels.

## 9. Évaluation
CER, WER, accents, écritures cursives et mixtes, scripteurs inconnus, véritables photos de cahiers SoccaQuiz, temps d'inférence, taille, mémoire, compatibilité avec les smartphones. Conserver le jeu de test scolaire indépendant existant. Ne retenir un nouveau modèle que si les résultats démontrent un bénéfice réel pour SoccaQuiz, sans régression significative sur les écritures scolaires.

## 10. Recherche complémentaire
D'autres corpus de cartes postales : écritures françaises contemporaines, enfants, correspondances scolaires, cartes de vacances, correspondances familiales, images associées à des transcriptions humaines, licences clairement identifiées. Privilégier les ressources gratuites et immédiatement téléchargeables.

## 11. Livrables
Inventaire des sources, rapport de vérification des licences, statistiques réelles, scripts reproductibles, corpus préparés et manifestes de provenance, configurations d'entraînement, résultats comparatifs, modèles candidats si les entraînements ont effectivement abouti, documentation des difficultés et sources inaccessibles, mise à jour de la console de pilotage, Pull Request dédiée.

## 12. Autonomie
Exécute la mission de manière autonome jusqu'au maximum techniquement et juridiquement possible. Traite les quatre sources indépendamment afin qu'un blocage n'interrompe pas les autres travaux. Ne réalise aucune dépense sans autorisation de Yannick. Ne fusionne aucune PR et ne déploie rien en production sans validation.

L'objectif permanent reste de rendre SoccaQuiz capable de lire localement, rapidement et gratuitement les véritables cahiers manuscrits des écoliers français.
