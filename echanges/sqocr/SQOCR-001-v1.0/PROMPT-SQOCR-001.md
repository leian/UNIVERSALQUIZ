# SOCCAQUIZ — SQOCR-001 v1.0

## Mission : création d'un moteur d'intelligence artificielle spécialisé dans la reconnaissance optique de caractères

### 1. Contexte

- Projet : SoccaQuiz.
- Dépôt de référence : https://github.com/leian/UNIVERSALQUIZ
- Propriétaire et décisionnaire final : Yannick.
- Architecture et coordination : ChatGPT.
- Responsable de cette mission : Claude.
- Nouveau moteur expérimental : **SQOCR — SoccaQuiz Optical Character Recognition**.
- Branche proposée : `lot/SQOCR-001-v1.0`.
- Dossier de livraison proposé : `echanges/sqocr/SQOCR-001-v1.0/`.

Consulte intégralement les instructions AGENTS.md, les contrats techniques et l'état réel du dépôt avant toute intervention.

### 2. Objectif stratégique

SoccaQuiz doit progressivement réduire sa dépendance aux intelligences artificielles externes.

L'objectif est de créer un moteur OCR spécialisé capable de transformer une photographie de leçon scolaire en texte structuré et fidèle au document original.

Il ne s'agit pas de développer une IA générative généraliste, mais une intelligence artificielle légère, spécialisée et maîtrisée par SoccaQuiz.

SQOCR devra, à terme, pouvoir alimenter les mécanismes de génération de quiz et les autres moteurs SoccaQuiz.

### 3. Contraintes impératives

- Aucun abonnement supplémentaire pour les familles.
- Aucun compte externe supplémentaire.
- Aucune clé API nécessaire pour le fonctionnement local.
- Aucun coût de reconnaissance par page en fonctionnement local.
- Objectif de fonctionnement à 50 000 utilisateurs.
- Budget global SoccaQuiz cible : 20 € par mois maximum.
- Priorité absolue à l'exécution sur l'appareil du parent.
- Compatibilité recherchée avec Android, iOS, Windows et macOS.
- Compatibilité avec l'architecture web existante.
- Fonctionnement hors connexion après installation ou mise en cache des composants nécessaires, si techniquement possible.
- Confidentialité des documents scolaires.
- Aucune transmission automatique des photographies à un service externe.
- Aucune collecte automatique des leçons des utilisateurs pour l'entraînement.
- Respect des licences du code, des modèles, des poids et des corpus.
- Aucune dépense payante sans autorisation de Yannick.
- Aucune modification de la production.
- Aucune fusion de Pull Request sans autorisation de Yannick.

### 4. Phase 1 — Étude des technologies existantes

Identifier et comparer les meilleures solutions OCR disponibles, notamment :

- PaddleOCR et ses modèles mobiles pour le français.
- PyLaia RIMES de Teklia, spécialisé dans l'écriture manuscrite française.
- TrOCR.
- Tesseract et Tesseract.js.
- Kraken.
- Toute autre solution pertinente identifiée pendant l'étude.

Cette liste n'est pas restrictive.

Pour chaque solution, vérifier :

- La qualité de reconnaissance du français.
- La reconnaissance des textes imprimés.
- La reconnaissance des écritures manuscrites.
- La compatibilité avec les écritures scolaires.
- La taille réelle des modèles.
- Les besoins en mémoire et en puissance de calcul.
- Les performances sur smartphone.
- La possibilité de conversion au format ONNX.
- La compatibilité avec WebAssembly et WebGPU.
- Les possibilités de quantification et de compression.
- Les possibilités d'entraînement complémentaire.
- Les licences et les conditions réelles de redistribution.
- Les coûts de fonctionnement.
- La pérennité de la technologie.

Vérifier les informations auprès des sources officielles et documenter les références.

Ne pas présumer qu'un modèle est adapté aux écritures d'enfants simplement parce qu'il reconnaît les écritures manuscrites d'adultes.

### 5. Phase 2 — Constitution du corpus SQOCR

Constituer progressivement un corpus de référence d'au moins 100 documents scolaires, comprenant notamment :

- Des leçons manuscrites.
- Des leçons imprimées.
- Des documents associant manuscrit et texte imprimé.
- Des cahiers Seyès.
- Des écritures cursives.
- Des écritures irrégulières.
- Des photographies inclinées.
- Des problèmes d'éclairage et des ombres.
- Des photographies légèrement floues.
- Des titres et passages soulignés.
- Des tableaux et listes.
- Des fractions et expressions mathématiques.
- Des caractères accentués.
- Des symboles scientifiques.
- Des schémas légendés.
- Des PDF contenant du texte natif ou des images numérisées.

Couvrir plusieurs disciplines et niveaux scolaires, notamment les cycles 2, 3 et 4.

Pour chaque document, constituer une transcription de référence vérifiée manuellement.

Séparer strictement :

- Le corpus d'entraînement.
- Le corpus de validation.
- Le corpus de test indépendant.

Éviter que les documents d'un même scripteur apparaissent dans plusieurs ensembles lorsque cela risque de fausser les résultats.

Utiliser exclusivement des documents dont l'utilisation est autorisée et respecter la confidentialité des données personnelles.

Si les documents scolaires réels nécessaires ne sont pas disponibles, utiliser temporairement des données autorisées ou synthétiques, clairement identifiées comme telles.

Ne jamais présenter des résultats synthétiques comme des résultats obtenus sur de véritables cahiers d'enfants.

### 6. Phase 3 — Comparaison expérimentale

Construire un banc d'essai reproductible permettant d'évaluer les modèles sur les mêmes documents.

Mesurer au minimum :

- CER : taux d'erreur sur les caractères.
- WER : taux d'erreur sur les mots.
- Taux de lignes omises.
- Erreurs affectant les nombres.
- Erreurs affectant les symboles mathématiques.
- Respect de l'ordre des paragraphes.
- Temps de reconnaissance par page.
- Temps de chargement initial.
- Taille des composants téléchargés.
- Consommation maximale de mémoire.
- Robustesse aux photographies dégradées.
- Capacité à identifier les passages incertains.

Comparer séparément les résultats obtenus sur les documents imprimés, manuscrits et mixtes.

Si possible, comparer également les résultats à ceux d'un OCR fourni par une IA généraliste, sans engager de dépenses ni transmettre de documents personnels non autorisés.

Ne jamais inventer de résultats de tests.

### 7. Phase 4 — Développement du prototype SQOCR

Développer un prototype indépendant de SoccaQuiz reproduisant la chaîne suivante :

1. Import d'une photographie ou d'un PDF.
2. Détection du document.
3. Redressement de la perspective.
4. Correction de l'orientation.
5. Amélioration du contraste et réduction du bruit.
6. Détection des zones de texte.
7. Segmentation en lignes et paragraphes.
8. Reconnaissance optique des caractères.
9. Reconstruction de la structure du document.
10. Identification des passages incertains.
11. Restitution du texte structuré.

Étudier l'intérêt d'une architecture hybride utilisant deux modèles complémentaires :

- Un modèle léger pour les textes imprimés.
- Un modèle spécialisé dans les écritures manuscrites françaises.

La sélection du modèle doit, dans la mesure du possible, être automatique.

Ne charger les composants lourds que lorsqu'ils sont nécessaires.

Traiter les PDF contenant du texte natif par extraction directe lorsque cela évite un OCR inutile.

### 8. Phase 5 — Interface du prototype

Créer une interface expérimentale simple, adaptée aux smartphones et respectant la charte graphique SoccaQuiz.

Elle doit permettre :

- De photographier une leçon.
- D'importer une image ou un PDF.
- De lancer automatiquement la reconnaissance.
- D'afficher le texte reconnu.
- De signaler visuellement les passages incertains.
- De comparer la photographie et le texte reconnu.
- De consulter les performances techniques.
- De comparer plusieurs moteurs OCR pendant la phase expérimentale.

Aucune configuration technique ne doit être nécessaire pour le parent.

L'objectif final est que le parent puisse simplement photographier une leçon, sans avoir à choisir un moteur ni à effectuer de copier-coller.

### 9. Phase 6 — Préservation de la fiabilité pédagogique

SQOCR ne doit pas interpréter la leçon à la place de l'enseignant.

Le moteur doit :

- Préserver le contenu original.
- Ne pas inventer les mots manquants.
- Ne pas corriger silencieusement les affirmations de la leçon.
- Préserver les noms propres.
- Préserver les nombres, dates, unités et symboles.
- Signaler les passages illisibles.
- Distinguer une reconnaissance certaine d'une reconnaissance incertaine.
- Ne pas considérer automatiquement un mot inconnu comme erroné.

Toute éventuelle correction orthographique doit être distinguée de la transcription originale et rester réversible.

La fidélité pédagogique est prioritaire sur la fluidité du texte.

### 10. Phase 7 — Contrat de sortie

Proposer un format JSON documenté, versionné et adaptable aux mécanismes existants de SoccaQuiz, comprenant notamment :

- Le texte intégral reconnu.
- La structure du document.
- Les titres et paragraphes.
- Les zones de texte et leurs coordonnées.
- Les passages incertains.
- Les scores de confiance, lorsque disponibles.
- Les avertissements.
- Le modèle utilisé et sa version.
- Le temps de traitement.
- Les éventuels problèmes de reconnaissance.

Distinguer la transcription brute, le texte restructuré et les éventuelles suggestions de correction.

Étudier l'interconnexion future avec :

- SQKE.
- SQLQ.
- SQPE.
- SQCE.
- SQGE.
- Les mécanismes de création de quiz existants.

Ne modifier aucun de ces moteurs dans le cadre de SQOCR-001.

### 11. Phase 8 — Entraînement spécialisé

Uniquement après comparaison des modèles existants, déterminer s'il est pertinent d'adapter un modèle préentraîné aux spécificités de SoccaQuiz.

Étudier :

- L'entraînement complémentaire d'un modèle existant.
- L'adaptation aux écritures scolaires françaises.
- L'amélioration de la reconnaissance des accents et symboles.
- L'utilisation de données synthétiques.
- L'augmentation artificielle des données.
- La quantification.
- La compression des modèles.
- La réduction de la consommation de mémoire.

Évaluer le nombre de documents annotés et les ressources informatiques nécessaires.

Produire une estimation des coûts et des délais.

Privilégier les composants gratuits et les ressources disponibles.

Ne pas lancer d'entraînement nécessitant un financement sans accord préalable.

Ne pas créer un modèle entièrement nouveau si l'adaptation d'un modèle existant permet d'atteindre les objectifs.

### 12. Objectifs de validation

Les valeurs ci-dessous sont des cibles expérimentales, et non des performances présumées :

| Critère | Objectif initial |
|---|---|
| CER sur texte imprimé | ≤ 2 % |
| CER sur manuscrit scolaire | ≤ 8 % |
| CER sur manuscrit scolaire à terme | ≤ 5 % |
| Traitement sur smartphone intermédiaire | Idéalement moins de 10 secondes par page après chargement |
| Coût de calcul côté serveur en mode local | 0 € par page |
| Compte externe requis | Aucun |
| Transmission externe automatique | Aucune |
| Taille du modèle | La plus faible possible |

Mesurer aussi les erreurs critiques portant sur les nombres, les dates, les expressions scientifiques et mathématiques.

L'atteinte du CER cible ne suffit pas à valider le moteur si des erreurs pédagogiques critiques subsistent.

Documenter honnêtement chaque objectif atteint, non atteint ou non vérifiable.

### 13. Phase 9 — Passage à 50 000 utilisateurs

Étudier la faisabilité d'une utilisation à grande échelle :

- Hébergement des modèles.
- Distribution et mise en cache.
- Stockage sur l'appareil.
- Mises à jour des modèles.
- Compatibilité avec Cloudflare Pages, Workers et R2, selon leur pertinence.
- Coûts de bande passante.
- Gestion des appareils peu puissants.
- Stratégies de secours.
- Sécurité.
- Confidentialité.
- Maintenance à long terme.

Estimer les coûts mensuels pour 1 000, 10 000 et 50 000 utilisateurs, avec plusieurs hypothèses de fréquence d'utilisation.

Conserver Duck.ai, Gemini et les autres pistes externes comme solutions de secours potentielles, sans les rendre obligatoires.

### 14. Livrables attendus

Produire au minimum :

- `PROMPT-SQOCR-001.md` : le présent cahier des charges.
- `ETUDE-COMPARATIVE.md` : comparaison des technologies.
- `ARCHITECTURE.md` : architecture proposée.
- `CORPUS.md` : description et provenance des données.
- `BENCHMARK.md` : résultats réellement obtenus.
- `LICENCES.md` : licences et droits d'utilisation.
- `COUTS.md` : estimations économiques.
- `CONTRAT-SQOCR.md` : contrat technique et format de sortie.
- `SUIVI.md` : travaux réalisés, décisions et anomalies.
- `RAPPORT-FINAL.md` : bilan et recommandation.
- Le code source du prototype.
- Les tests automatisés.
- Les scripts d'évaluation reproductibles.
- Les instructions permettant de lancer le prototype.

Ne pas déposer de données personnelles, de secrets ou de fichiers volumineux incompatibles avec les conventions du dépôt.

### 15. Modalités d'exécution

Travaille de manière autonome et enchaîne les phases réalisables sans demander de validation intermédiaire inutile.

Parallélise les études indépendantes si les outils disponibles le permettent.

Consulte régulièrement l'état du dépôt et évite les conflits avec les autres chantiers.

Crée une Pull Request dédiée, sans la fusionner.

Ne déploie rien en production.

Ne présente jamais un test non exécuté comme réussi.

Si une contrainte technique empêche une phase, documente précisément le blocage et poursuis les autres travaux réalisables.

### 16. Critère final de réussite

À l'issue de SQOCR-001, Yannick doit disposer d'éléments techniques et mesurés permettant de décider entre :

- L'intégration directe d'un modèle OCR existant.
- L'adaptation d'un modèle préentraîné.
- Une architecture hybride imprimé/manuscrit.
- La poursuite d'un chantier d'entraînement spécialisé SQOCR-002.
- L'abandon motivé de certaines pistes techniquement ou économiquement non viables.

Priorité absolue : démontrer qu'un moteur OCR spécialisé, autonome et économiquement viable peut devenir une composante durable de SoccaQuiz.

Commence immédiatement par l'audit du dépôt, l'étude comparative des technologies et la réalisation d'un premier prototype.

Poursuis la mission aussi loin que possible sans interruption inutile.

Je recommande de ne pas lancer immédiatement un entraînement. Les premiers résultats de SQOCR-001 nous permettront de déterminer si celui-ci est réellement nécessaire ou si les modèles disponibles suffisent déjà à nos besoins.

Le chantier peut être mené indépendamment des expérimentations Duck.ai et des cinq moteurs existants.
