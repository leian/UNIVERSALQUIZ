SOCCAQUIZ — SQOCR-002 v1.0

Mission : spécialisation de l'OCR local sur les écritures scolaires françaises

1. Contexte

- Dépôt : https://github.com/leian/UNIVERSALQUIZ
- PR de référence : https://github.com/leian/UNIVERSALQUIZ/pull/220
- Lot précédent : "echanges/sqocr/SQOCR-001-v1.0/"
- Propriétaire et décisionnaire : Yannick.
- Architecture et coordination : ChatGPT.
- Développement et expérimentation : Claude.

Avant toute intervention, consulte l'état réel du dépôt, AGENTS.md et les documents du lot SQOCR-001, notamment :

- ADAPTATION.md
- MODELES.md
- CORPUS.md
- LICENCES.md
- BENCHMARK.md
- RAPPORT-FINAL.md

Prends en compte les éventuelles avancées réalisées depuis leur dernière consultation par ChatGPT, le 1er janvier 2027.

2. Objectif principal

Améliorer significativement la reconnaissance des véritables écritures manuscrites d'écoliers et de collégiens français, en poursuivant l'entraînement des deux modèles SQOCR :

- Modèle commercial.
- Modèle non commercial.

Conserver l'architecture OCR locale, sans compte, sans clé API et sans facturation par page.

Ne pas recommencer les travaux déjà réalisés.

3. Nouvelles sources identifiées par ChatGPT

Source 1 — Corpus ÉMA, écrits scolaires

Priorité absolue.

- Présentation : https://ema.cyu.fr/la-recherche/projets-en-cours/corpus-ema-ecrits-scolaires
- Distribution : https://huggingface.co/datasets/datasets-CNRS/ema-ecrits-scolaires
- Fichiers : https://huggingface.co/datasets/datasets-CNRS/ema-ecrits-scolaires/tree/main/data
- Source institutionnelle : https://www.ortolang.fr/market/corpora/ema-ecrits-scolaires

Informations vérifiées par ChatGPT :

- 2,51 Go de données.
- 2 337 fichiers déposés.
- Corpus institutionnel comprenant des écrits du CP à la première.
- Scans anonymisés après autorisation parentale.
- Transcriptions et annotations associées.
- Licence annoncée CC BY-NC-SA 4.0.

ChatGPT a effectivement vérifié la présence de fichiers PDF numérisés et de transcriptions TXT correspondantes, notamment dans les dossiers GERLAUD, BESNARD et NEYMAN.

Actions demandées :

- Inventorier l'ensemble du corpus.
- Vérifier les licences originales et les droits couvrant l'entraînement et la diffusion des poids.
- Identifier les niveaux scolaires.
- Identifier les documents et transcriptions correspondants.
- Convertir les scans en images si nécessaire.
- Segmenter les pages en lignes manuscrites.
- Aligner les lignes avec leurs transcriptions.
- Écarter les données personnelles résiduelles et les passages dont la transcription est incertaine.
- Intégrer les données autorisées au modèle non commercial.

Ne jamais intégrer ces données au modèle commercial sans autorisation spécifique.

Source 2 — Scoledit

- Présentation : https://lidilem.univ-grenoble-alpes.fr/ressources/corpus/scoledit
- Consultation : https://scoledit.org/scoledition/
- Informations : https://scoledit.org/scoledit/info.php

Attention : le site original permet d'accéder aux scans et pas uniquement aux transcriptions diffusées dans E-CALM.

Le corpus longitudinal comprend notamment 337 enfants suivis tout au long de l'école primaire.

Vérifier les conditions exactes d'utilisation pour l'entraînement d'une IA éducative et la diffusion des modèles.

Source 3 — RésolCo

- http://redac.univ-tlse2.fr/corpus/resolco/
- http://redac.univ-tlse2.fr/corpus/resolco/exploration.html
- https://github.com/hodaclm/resolco

Environ 500 productions scolaires du CE2 à la troisième sont mentionnées dans les publications universitaires, accompagnées de scans et transcriptions.

Licence rapportée : CC BY-NC-SA 3.0 France, à confirmer auprès de la source originale.

Corpus particulièrement intéressant pour améliorer la reconnaissance des écritures de collégiens.

Source 4 — Scolinter

- https://lidilem.univ-grenoble-alpes.fr/ressources/corpus/scolinter
- https://scoledit.org/scolinter/

Corpus de productions manuscrites d'enfants français, italiens et espagnols, du CP au CM2, avec scans et transcriptions manuelles.

Privilégier les productions françaises.

Étudier également l'intérêt des autres écritures pour améliorer la diversité graphique.

Vérifier les autorisations avant utilisation.

Source 5 — Mirror Writing in Children

- https://doi.org/10.57745/3KRX5P

Corpus institutionnel de l'Université de Lorraine :

- Écritures authentiques d'enfants français.
- Lettres majuscules et chiffres.
- Environ 179,5 Mo.
- Licence ouverte Etalab 2.0 annoncée.

Étudier son utilisation pour les deux modèles, commercial et non commercial, après vérification des droits et de l'anonymisation.

Ce corpus concerne notamment les écritures inversées. Ne pas introduire de correspondances artificielles entre caractères inversés et caractères ordinaires susceptibles de dégrader la fidélité de la transcription.

Source 6 — Fonds Histoire de l'éducation de Limoges

- https://www.unilim.fr/histoire-education/
- https://www.unilim.fr/histoire-education/presentation

Collection de plus de 400 cahiers scolaires historiques, couvrant de nombreuses disciplines.

Intérêt particulier :

- Mathématiques.
- Arithmétique.
- Géométrie.
- Sciences.
- Histoire.
- Géographie.
- Orthographe.
- Cahiers comportant différents types de réglures.

Les droits de reproduction sont réservés. Ne pas exploiter les documents sans autorisation appropriée ou vérification documentée des droits applicables.

4. Recherche complémentaire de corpus

Poursuivre activement la recherche de nouvelles sources, notamment auprès de :

- Recherche Data Gouv.
- CNRS.
- ORTOLANG.
- Huma-Num.
- Hugging Face.
- Zenodo.
- GitHub.
- Inria.
- Universités françaises.
- Laboratoires de sciences de l'éducation.
- Laboratoires spécialisés en OCR et HTR.
- INSPE.
- Archives et bibliothèques numériques.

Rechercher également des corpus francophones provenant de Belgique, de Suisse et du Québec.

Prioriser les documents présentant :

- Des écritures d'enfants de 6 à 16 ans.
- Des écritures cursives.
- Des leçons et exercices réellement rédigés en classe.
- Des cahiers Seyès.
- Des photographies prises au smartphone.
- Des expressions mathématiques et scientifiques.
- Des écritures irrégulières et difficiles à lire.

Ne pas contourner les restrictions d'accès, les conditions d'utilisation ou les mesures de protection des données.

5. Maintien de deux filières strictement indépendantes

Filière commerciale

- Repartir du dernier modèle commercial validé.
- Utiliser uniquement des corpus dont les droits sont compatibles avec un usage commercial.
- Ne jamais utiliser des poids dérivés du modèle non commercial.
- Ne jamais utiliser de corpus CC BY-NC ou réservés à la recherche.
- Contrôler également les licences des modèles préentraînés et la provenance de leurs données.

La réserve déjà identifiée concernant les données d'entraînement du modèle Inria doit rester documentée. Ne pas présenter la filière commerciale comme juridiquement sécurisée tant que cette réserve n'est pas levée.

Filière non commerciale

- Repartir du dernier modèle non commercial validé.
- Conserver les corpus déjà utilisés, notamment RIMES.
- Ajouter les nouveaux corpus autorisés pour un projet non commercial.
- Respecter les obligations d'attribution et, le cas échéant, de partage à l'identique.
- Vérifier spécifiquement les conditions applicables à la diffusion des poids entraînés.

Les données autorisées pour la filière commerciale peuvent alimenter la filière non commerciale.

Le sens inverse est strictement interdit.

Maintenir deux historiques d'entraînement, deux manifestes de provenance et deux chaînes de génération des poids.

6. Constitution du nouveau corpus d'entraînement

Objectifs expérimentaux, sous réserve de disponibilité des données autorisées :

- Première étape : 1 000 lignes manuscrites scolaires françaises.
- Deuxième étape : 5 000 lignes.
- Troisième étape : 10 000 lignes.
- Objectif étendu : 20 000 lignes ou davantage.

Privilégier la diversité des scripteurs plutôt que la quantité de lignes d'un même élève.

Séparer les ensembles d'entraînement, de validation et de test par scripteur.

Éviter les fuites liées :

- Aux doublons entre corpus.
- Aux versions successives d'un même devoir.
- Aux mêmes élèves présents dans plusieurs bases.
- Aux phrases identiques imposées par une consigne scolaire.
- Aux données éventuellement déjà utilisées pour le préentraînement.

Utiliser les transcriptions fidèles à l'original, et non les versions corrigées orthographiquement.

Conserver les fautes réellement commises par les élèves.

7. Stratégie d'entraînement

Procéder par étapes mesurables.

1. Sauvegarder les modèles de référence.
2. Établir les mesures avant entraînement.
3. Entraîner séparément les candidats commercial et non commercial.
4. Tester différents dosages entre données scolaires, données françaises générales et données synthétiques.
5. Mesurer les gains après chaque palier.
6. Rechercher les éventuelles régressions.
7. Comparer les modèles candidats.
8. Conserver les meilleurs modèles selon des critères définis à l'avance.

Étudier notamment :

- L'ajout progressif des véritables écritures d'enfants.
- L'équilibrage des niveaux scolaires.
- L'équilibrage des styles d'écriture.
- Les augmentations réalistes reproduisant les photographies de cahiers.
- Les ombres, le flou, les perspectives et les réglures.
- La reconnaissance des caractères accentués.
- Les nombres, unités et symboles mathématiques.
- La réduction des erreurs sur les passages difficiles.

Ne pas augmenter inutilement la taille des modèles.

8. Priorité aux cas pédagogiquement critiques

Le taux d'erreur global ne suffit pas.

Analyser séparément :

- Les nombres.
- Les dates.
- Les unités de mesure.
- Les signes mathématiques.
- Les fractions.
- Les exposants.
- Les négations.
- Les noms propres.
- Les légendes de schémas.
- Les mots scientifiques.

Exemples d'erreurs particulièrement graves :

- 12 transformé en 72.
- + transformé en −.
- cm transformé en m.
- Omission de « ne » ou « pas ».
- Confusion entre rayon et diamètre.
- Modification d'une formule mathématique.

Le moteur doit signaler les incertitudes plutôt que corriger ou inventer silencieusement.

9. Objectifs de performance

Ces objectifs constituent des cibles expérimentales, pas des résultats acquis.

Indicateur| Objectif
CER sur écritures scolaires françaises inconnues| ≤ 5 %
Objectif avancé| ≤ 3 %
WER sur manuscrit scolaire| ≤ 15 %
Objectif avancé WER| ≤ 10 %
Temps de traitement sur smartphone| ≤ 10 s par page après chargement
Coût de calcul côté serveur| 0 € par page en mode local
Transmission des photographies| Aucune
Taille totale des composants OCR| Maintenir ou réduire

Ne pas sacrifier la fiabilité des nombres et symboles pour atteindre un meilleur CER moyen.

Documenter les résultats par niveau scolaire, par corpus et par scripteur lorsque les droits le permettent.

10. Tests de non-régression

Rejouer les tests existants de SQOCR-001.

Tester les deux nouveaux candidats sur :

- Les anciennes pages de référence.
- Les sept pages nouvelles du 1er janvier 2027.
- Les écritures françaises adultes mises de côté.
- Les corpus scolaires étrangers déjà utilisés.
- De véritables écritures scolaires françaises jamais vues pendant l'entraînement.
- Les documents imprimés.
- Les documents mixtes.
- Les PDF.
- Les photographies dégradées.

Conserver un ensemble de test final indépendant, non consulté lors de la sélection des modèles.

Ne pas remplacer un modèle de référence si le candidat présente une régression significative sans l'expliquer.

11. Confidentialité et licences

- Aucun document personnel d'élève dans GitHub.
- Aucune collecte automatique depuis SoccaQuiz.
- Aucune transmission des copies à une IA externe non autorisée.
- Aucun contournement des conditions d'accès.
- Vérification des noms, signatures, métadonnées et autres identifiants résiduels.
- Entraînement local privilégié.
- Traçabilité complète des corpus et modèles.
- Aucun financement ou abonnement payant sans autorisation de Yannick.

Lorsque des droits nécessitent une confirmation, préparer une demande d'autorisation destinée au laboratoire concerné, sans l'envoyer automatiquement.

Poursuivre en parallèle les travaux sur les corpus déjà autorisés.

12. Livrables

Créer un lot dédié :

"echanges/sqocr/SQOCR-002-v1.0/"

Produire au minimum :

- PROMPT-SQOCR-002.md
- SOURCES-CORPUS.md
- LICENCES.md
- CORPUS-COMMERCIAL.md
- CORPUS-NON-COMMERCIAL.md
- ENTRAINEMENTS.md
- BENCHMARK.md
- ERREURS-CRITIQUES.md
- MODELES.md
- SUIVI.md
- RAPPORT-FINAL.md
- Scripts de préparation des données.
- Scripts reproductibles d'entraînement.
- Scripts d'évaluation.
- Manifestes de provenance.
- Empreintes des modèles produits.
- Instructions de reproduction.

Conserver les données volumineuses et les poids hors du dépôt selon les conventions existantes.

13. Organisation GitHub

Vérifier l'état réel de la PR #220 avant de commencer.

Créer de préférence une branche dédiée :

"lot/SQOCR-002-v1.0"

Si la PR #220 n'est pas fusionnée, organiser proprement la dépendance entre les deux lots et documenter la stratégie choisie.

Ne pas fusionner de PR.

Ne pas publier de nouveau modèle en production sans validation de Yannick.

Actualiser le pilotage SoccaQuiz selon les conventions du dépôt.

14. Rapport final attendu

Présenter un tableau comparatif comprenant :

- Ancien modèle commercial.
- Nouveau modèle commercial.
- Ancien modèle non commercial.
- Nouveau modèle non commercial.

Pour chacun, préciser :

- Corpus utilisés.
- Nombre de lignes.
- Nombre de scripteurs distincts.
- CER et WER.
- Résultats sur les élèves inconnus.
- Erreurs pédagogiquement critiques.
- Temps d'entraînement.
- Taille du modèle.
- Performances sur smartphone réellement mesurées.
- Coûts.
- Licences et réserves.
- Régressions éventuelles.

Recommander objectivement les meilleurs candidats.

15. Consigne d'exécution

Engage immédiatement la mission.

Commence par le corpus ÉMA, qui constitue la piste nouvelle la plus prometteuse pour le modèle non commercial, et recherche simultanément des corpus scolaires compatibles avec la filière commerciale.

Exécute autant d'expérimentations que possible de manière autonome et gratuite.

Ne sollicite Yannick qu'en cas de décision indispensable, de dépense potentielle ou d'autorisation nécessaire.

Ne te limite pas à une étude documentaire : prépare les données autorisées, entraîne réellement les modèles, réalise les tests et livre les résultats mesurés.

Ne présente jamais une performance supposée comme une performance mesurée.

L'objectif stratégique reste de rendre SoccaQuiz progressivement indépendant des IA externes pour la reconnaissance des leçons scolaires.
