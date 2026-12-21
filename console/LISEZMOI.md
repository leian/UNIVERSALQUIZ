# Console SoccaQuiz (compte soccaquiz@gmail.com)

Une seule page pour tout gérer, réservée au compte soccaquiz, rangée en onglets :

- **Pilotage** (accueil) : chantiers, priorités, responsables, critères de validation, PR et état de la Recette SoccaQuiz.
- **Propositions** : les quiz envoyés par les familles avec « Proposer ». « Relire et publier » ouvre le texte (modifiable), l'aperçu des questions, le titre, la matière, les classes, puis publie dans la bibliothèque. « Refuser » les range à part. « Coller un quiz reçu par mail » sert pour ceux arrivés par mail.
- **Bibliothèque** : les quiz publiés, à modifier ou retirer (ceux qui l'ont déjà ajouté le gardent). « Ajouter un quiz à la main » pour un quiz que tu as fait toi-même.
- **Invitations** : l'envoi des mails d'invitation (remplace l'ancien projet « Envoi des invitations »).
- **Liens** : toutes les adresses utiles du projet, rangées par thème, et le raccourci pour recopier le code de la console.
- **Statistiques** : familles inscrites, enfants, appels à Google Drive, compteurs anonymes.
- **Récompenses** : prompts ChatGPT pour les récompenses de chaque niveau (socca à habiller et accessoires des petits, album d'autocollants du primaire, nouvelle posture du collège, cabinet de curiosités du lycée et des adultes) et outil pour placer les accessoires sur la socca de chaque allure.
- **Mascottes** : prompts ChatGPT pour redessiner une mascotte, un costume de saison (par classe) ou une posture du collège, au féminin, au masculin ou neutre.
- **Réglages** : le jeton GitHub et la réception directe des propositions.

## Mise en place (une seule fois, sur ordinateur, environ 10 minutes)

### 1. Le projet
1. Dans une fenêtre privée (ou le profil Brave soccaquiz), ouvre **script.google.com** avec **soccaquiz@gmail.com**, puis **Nouveau projet**. Renomme-le « Console SoccaQuiz ».
2. Remplace tout le contenu de `Code.gs` par [`console/Code.gs`](https://github.com/leian/UNIVERSALQUIZ/blob/main/console/Code.gs) (bouton « Copy raw file »), puis enregistre.
3. ⚙️ **Paramètres du projet** → coche **Afficher le fichier manifeste « appsscript.json »**, reviens sur l'éditeur et remplace le contenu de `appsscript.json` par [`console/appsscript.json`](https://github.com/leian/UNIVERSALQUIZ/blob/main/console/appsscript.json).

### 2. Le déploiement « Console » (ta page)
1. **Déployer → Nouveau déploiement** → type **Application web**. Description `Console`, Exécuter en tant que **Moi**, Accès **Seulement moi** → **Déployer**.
2. Autorise : « Examiner les autorisations » → soccaquiz → **Paramètres avancés** → **Accéder à Console SoccaQuiz (non sécurisé)** → **Autoriser**. C'est ton propre script : il envoie les invitations, range les propositions dans un tableau de ton Drive et écrit dans le dépôt GitHub avec le jeton que tu lui donnes.
3. Copie l'**URL de l'application web** et mets-la en favori (ordinateur et téléphone, connecté à soccaquiz).

### 3. Le jeton GitHub (pour publier)
Ouvre la console → **Réglages** et suis les 5 étapes affichées. En résumé : jeton « Fine-grained », limité au dépôt `leian/UNIVERSALQUIZ`, permission **Contents : Read and write** seulement. La console le vérifie avant de l'enregistrer.

### 4. Le déploiement « Propositions » (réception directe)
1. Dans le même projet : **Déployer → Nouveau déploiement** → Application web. Description `Propositions`, Exécuter en tant que **Moi**, Accès **Tout le monde** → **Déployer**.
2. Copie son adresse, puis dans la console → **Réglages** → « Réception directe des propositions » → colle-la → **Activer**.

Les sites des familles affichent alors « Envoyer à SoccaQuiz » dans la fenêtre « Proposer » (d'ici une minute, sans nouvelle version). Cette adresse ne sert qu'à recevoir les quiz : ouverte par quelqu'un d'autre que toi, elle n'affiche qu'une phrase et un lien vers SoccaQuiz. Seul le texte du quiz et la classe sont gardés : ni nom, ni adresse, ni adresse IP. Garde-fous : 20 envois par tranche de 10 minutes, 300 propositions en attente au plus, doublons écartés.

### 5. L'ancien projet « Envoi des invitations »
Une fois l'onglet Invitations essayé (« M'envoyer un essai »), tu peux archiver son déploiement : projet « Envoi des invitations » → **Déployer → Gérer les déploiements** → **Archiver**.

## Mettre à jour
Quand `console/Code.gs` change : recolle-le, enregistre, puis **Déployer → Gérer les déploiements** et, pour **chacun des deux** déploiements (Console et Propositions) : ✏️ → Version : **Nouvelle version** → **Déployer**. Les adresses ne changent pas.

## En cas de souci
- « Le jeton GitHub est refusé ou a expiré » : crée un nouveau jeton (mêmes réglages) et colle-le dans Réglages.
- Plusieurs comptes Google ouverts dans le navigateur : la console peut afficher une page vide ou « Impossible d'ouvrir le fichier ». Utilise la fenêtre privée ou le profil soccaquiz.
- Le tableau des propositions (« SoccaQuiz – Propositions ») est dans le Drive de soccaquiz ; le bouton « Ouvrir le tableau » y mène.

## Bilan du relais (onglet Statistiques) et remise à zéro

- **Relier la console au relais** (une fois) : Réglages → « Bilan du relais » → **Créer un jeton** → **Copier**. Puis Cloudflare (compte soccaquiz) → Workers & Pages → `soccaquiz-relais` → **Settings** → **Variables and Secrets** → **Add** : type **Secret**, nom `JETON_CONSOLE`, valeur = le jeton → Deploy. Revenir dans la console → **Enregistrer** (la console vérifie que le relais reconnaît le jeton).
- **Problèmes fréquents** : tout est expliqué dans la console, Réglages → « Bilan du relais » → « En cas de souci » (nom déjà existant, Variable au lieu de Secret, jeton non reconnu, « Introuvable » sur l'adresse du relais, changer ou retirer le jeton).
- **Ne jamais supprimer ni modifier `CLE_CHIFFREMENT`** dans Cloudflare : les données de toutes les familles deviendraient illisibles.
- **Remettre les compteurs à zéro** : Statistiques → « Remettre à zéro… » → confirmation (Annuler / Oui). La feuille « Statistiques » est renommée en archive (rien n'est effacé) ; le bloc « Familles inscrites » ne change pas (familles réellement inscrites dans le relais).

## Appels à Google Drive (onglet Statistiques)

Le bloc « Appels à Google Drive » montre les appels à l'API Drive faits par le relais pour toutes les familles (projet Google Cloud `soccaquiz`), **comptés par le relais lui-même** (tables `usage_jour` et `usage_minute` de la base D1, totaux seulement) et lus avec le bilan (même jeton `JETON_CONSOLE`) : appels sur 30 jours, moyenne par jour, pointe par minute sur 24 h, refus pour quota (erreur 429). À comparer avec les limites du niveau « Standard » (gratuit) des API Workspace, en vigueur le 1er avril 2027 (onglet Liens → « Quotas de l'API Drive »).

Pourquoi pas Cloud Monitoring (essayé le 25 nov. 2026) : Google exige un compte de facturation (carte bancaire) sur le projet pour lire ces chiffres, même gratuits — contraire à la règle « coût nul ». L'API Cloud Monitoring activée dans le projet `soccaquiz` peut être désactivée.

`autoriserConsole` (à exécuter dans l'éditeur) : exige toutes les autorisations du manifeste — Google ne redemande pas tout seul un accès ajouté après coup — et écrit dans le journal d'exécution celles qui sont réellement accordées.

## Pilotage du projet
Le nouvel onglet lit `pilotage/chantiers.json` sur la branche main et les PR publiques de GitHub, via le client serveur existant. Aucun appel IA, nouveau scope OAuth, accès aux données familles ou bouton de fusion. Les informations de chantier sont déclaratives, les PR et leur recette sont observées séparément. Une fusion ne valide ni une recette réelle ni la production.
À l'ouverture, sur demande et toutes les 15 minutes tant que l'onglet est visible, le tableau demande une actualisation ; cache de 15 minutes, demandes forcées espacées d'une minute. En cas d'échec, la dernière lecture disponible est datée et signalée ancienne (cache Apps Script conservé jusqu'à 6 h, sous réserve d'éviction) ; sans cache, message d'indisponibilité. Une permission GitHub insuffisante ou une CI introuvable produit « non vérifiée » ou « absente », jamais un succès. La CI est contrôlée pour les PR ouvertes suivies uniquement, sur leur SHA actuel et le workflow recette.yml. Les autres PR ouvertes sont proposées sans contrôle CI ; la liste est bornée.
Le plafond est de 24 PR distinctes (25 chantiers et 24 000 caractères inchangés). Un rafraîchissement peut nécessiter jusqu’à 50 lectures GitHub, avec le cache et la temporisation existants. Avant d’ajouter une 13e PR distincte au manifeste main, installer et déployer cette version de Code.gs sur les deux déploiements : l’ancienne version refuserait le manifeste. Voir `pilotage/README.md` pour maintenir le manifeste. La mise à jour nécessite de recopier Code.gs après fusion et de mettre à jour les deux déploiements, comme indiqué ci-dessus. Tester l'accès réservé, le fonctionnement avec le jeton actuel, l'actualisation et l'état de la réception des propositions.

### Vues Moteurs et Missions IA (PILOTAGE-003/004)
Le sélecteur Pilotage (Chantiers / Moteurs / Missions IA) affiche les cinq fiches déclaratives et les missions liées aux lignes du manifeste. Un prompt peut être copié ou sélectionné ; il ne lance aucun agent. Les états des missions sont déclaratifs et une preuve est exigée pour une mission entamée, livrée ou bloquée. Les instructions et l'outil local des Skills figurent dans `pilotage/README.md`. Aucun appel supplémentaire à GitHub ou aux IA, ni changement d'autorisations.
