# Parcours SoccaQuiz du 14 décembre 2026

## UX-001 · constat avant modification

Base GitHub 7ef561c, aucune PR ouverte lors du contrôle. Chrome vierge en production, hauteur 820, largeurs 320, 360, 375, 390, 430, 768 et 1280. Aucun débordement du document sur les trois entrées publiques. La racine demande un lien reçu par mail, /parent/ un lien parent ou Google, /connexion/ demande prénom et classe avant Google. Aucun compte réel utilisé. Les écrans privés ci-dessous proviennent du code et des scénarios de tests.

| Actuel | Cible de la plaquette et adaptation |
|---|---|
| site/index.html, démarrage, attente, réessai, site supprimé, ancienne appli, cache | A ou 1 à la racine vierge. Conserver les liens directs et les favoris enfant |
| site/connexion, formulaire, attente, erreur et reprise | 1 découverte puis 2–3 chez Google. Les comptes visibles dépendent de Google |
| relais/coque-fin.js, connexion puis appairage parent, invitation collée, appareil inconnu, conseil installation | 4a–b après validation du compte. Le relais réserve déjà le profil a même sans prénom. Renseigner cette place avec apiClasse et apiRenommerEnfant |
| moteur/tableau-de-bord, sélection famille, résultats, périodes, matière, joueur, détail, maîtrise, suppression, signalements et corrections | 5 et 6, profil courant, création, partage et progrès |
| Quiz, tester, supprimer, copier entre profils, proposer à la communauté, bibliothèque filtrée, aperçu et ajout | 5, 9. Distinguer le quiz exemple des créations |
| Réglages, compte, changement, sortie, mail et Gmail, niveau, longueur, apparence, saison, profils, invitations, appareils, adresses, Drive, remise à zéro, suppression, aide | 5 et 9, conserver les réglages et rapprocher le lien personnel |
| src/page-ajouter, classe, nombre, copies aux autres, clé Gemini, appareil photo, fichiers, vignettes, retrait, génération, relecture, avertissements | 6–9, guider selon le profil, garder les états réels et les tentatives |
| Autre IA, partage de fichiers si possible, consignes, sites, retour, presse-papiers, saisie de secours, refus et import | 7–9, distinguer la manipulation externe du mode automatique |
| Maths locales, niveau, notion, format, aide, aperçu et enregistrement | Alternative sans IA absente de la plaquette, à conserver |
| moteur/index, liste, recherche, filtres, révisions, défi, semaine, badges, album, accessoires, curiosités | 10–11, accès direct sans créer de compte ni imposer un sas |
| moteur/commun, énoncé, réponse, correction, explication, signalement, suite, bilan, récompenses et retour | 12–13, garder les moteurs et la synchronisation |

### Flux réel avant intervention

- Adresse enfant → site → état du profil et cache local → catalogue → quiz → partie en attente ou enregistrée → résultats et statistiques parent. Le lien désigne la famille et éventuellement e, sans nom de quiz. Le catalogue se renouvelle en ligne, une copie hors ligne peut être ancienne.
- Connexion → état aléatoire en session → code OAuth drive.file → relais → recherche de famille, création Drive ou récupération. Un prénom inconnu envoyé lors de la reconnexion peut ajouter un profil. Éviter tout prénom dans cette requête. One Tap seul ne fournit pas le code et l’accès Drive hors ligne attendus ici. Aucun changement de portée.
- Invitation → appareil appairé → clé locale contrôlée par le relais → page parent. La présence de la clé ne prouve pas sa validité. Ne jamais inclure cette clé dans un partage.
- Photos → Gemini avec clé ou IA externe puis import → apiAjouterQuiz → fichier et renouvellement du catalogue. Le retour fournit titre, nombres et avertissements, sans champ matière garanti. Un partage ouvert ou une copie ne prouvent aucune réception.
- Graphisme conservé dans docs/themes, docs/polices, docs/illustrations, docs/icone*, appli/icone*, moteur/commun. Les illustrations de la plaquette ne servent pas de ressources.

### Inventaire des contrôles et états identifiables dans les sources initiales

Les identifiants incluent les éléments générés par gabarit. Les libellés variables, boîtes natives et écrans Google restent à vérifier en situation.
- **site/index.html** · charge, demarrage, msg, reessayer, supprime, supprime-icone, supprime-reessayer, supprime-texte, supprime-titre
- **site/connexion/index.html** · attente, classe, deja, f, formulaire, prenom, probleme, recommencer, texte-attente, texte-probleme
- **site/parent/index.html** · astuce, astuce-installer, astuce-ok, astuce-texte, charge, code-invit, coller, demarrage, detail, msg, reessayer
- **moteur/tableau-de-bord.html** · actions, adresses, aide-etat, aide-form, aide-mail, aide-msg, ajouter-enfant, bib-classe, bib-liste, bib-mat, bouton-aide, box-compte-parent, box-famille, box-mascotte, box-parents, box-renommer, box-suppr, choix-classe, choix-genre, choix-mascotte, choix-parpartie, choix-saison, classe, compte-parent-changer, compte-parent-identite, compte-parent-quitter, compte-parent-statut, contenu, copier-invit, enfant-msg, enreg-classe, enreg-genre, enreg-mascotte, enreg-parpartie, enreg-saison, envoyer-lien, etat, famille, famille-reglages, fjoueur, fjoueur-wrap, fmat, g-danger, g-enfant, g-famille, g-soccaquiz, gerer, info-lien, lien-enfant, liste-quiz, maj, mascotte-zone, nb-bib, nb-quiz, nouvel-classe, nouvel-enfant, o-bibliotheque, o-quiz, o-reglages, o-resultats, onglets, p-bibliotheque, p-quiz, p-reglages, p-resultats, parents, pastille-maj, periode, prop-etat, raz-recharger, renommer-enfant, renommer-go, renommer-msg, renommer-zone, saison, sig-rq, signalements, suppr, suppr-confirmation, suppr-go, suppr-mot, suppr-msg, suppr-site
- **src/page-ajouter.html** · autre-ia, barre-retour, classe, classe-info, classe-saisie, coller-creer, coller-retour, copie-ok, copier, creer, fermer-retour, g-avec-cle, g-camera, g-changer, g-cle, g-coller, g-creer, g-enregistrer, g-manuel, g-photos, g-resultat, g-sans-cle, g-vider, g-vignettes, gemini, ia-nom, maj, maths-aide, maths-aide-active, maths-apercu, maths-classe, maths-creer, maths-format, maths-info, maths-local, maths-nb, maths-notion, maths-options, maths-preparer, maths-resultat, nb, ouvrir-ia, p-camera, p-photos, p-vider, p-vignettes, partage, partage-autre, partage-info, partage-sites, partager, pour-qui, reponse, resultat, retour, secours
- **moteur/index.html** · alb-info, album, cote, curiosites, espace-parent, filters, foot, list, poses, pour-toi, q, recompenses, salut, semaine, serie, socca
- **moteur/commun/moteur-quiz.js** · ans-input, fam-0, fam-1, hint-btn, hint-text, mq-q-texte, mq-q-titre, voix-note
- **moteur/commun/recompenses.js** · capy-description, capy-title

### Commandes, fenêtres et messages par situation

| Contexte | Commandes, choix et états observables dans le code initial |
|---|---|
| Ouvrir le site | Chargement, site lent, hors ligne, réessayer, site supprimé, suppression de l’icône, qui révise, reprise de la bibliothèque, ancienne application et sortie du cadre |
| Se connecter | Prénom, classe de PS à terminale ou adulte, commencer, se reconnecter, aide, confidentialité, préparation, retour expiré ou dans un autre onglet, annulation, refus, erreur réseau et recommencer |
| Appareil parent | Lien ou code d’invitation, ouvrir, installer, OK, appareil non reconnu, lien déjà utilisé, reconnexion, aide, changer de compte ou se déconnecter |
| Résultats | Période, matière, joueur, actualiser, attente, aucune partie, détail, notions, calcul des niveaux, suppression avec confirmation, erreur d’enregistrement, réessayer et envoi différé |
| Quiz et catalogue | Créer, tester sans compter, partager une copie, supprimer, restaurer via Drive, proposer, voir toutes les classes, filtrer, aperçu, ajouter, mise à jour, absence de fichier et refus de doublon |
| Profil | Sélectionner, ajouter, renommer, collision de prénom, classe, questions par partie, tenue, allure, décoration de saison, activer ou couper l’enregistrement sur cet appareil |
| Famille et accès | Ouvrir le site enfant, écrire un mail ou ouvrir Gmail, copier le lien, inviter l’autre parent ou un autre appareil, renommer et retirer, adresses et dossier Drive, accès réservé au propriétaire |
| Aide et zone sensible | Question et adresse de réponse, diagnostic, signalement et suivi, recharger, choix de ce qui sera effacé, saisie de confirmation, annuler, supprimer un profil ou le dernier site, continuer avec le profil restant |
| Gemini | Ouvrir AI Studio, obtenir, coller, saisir, vérifier ou changer la clé. Photos par caméra ou galerie, retrait, compression, génération, attente et repli entre modèles, contrôle, enregistrement, clé refusée, quota ou réponse incomplète |
| Assistant externe | Partage des fichiers si disponible, ouverture de Claude, ChatGPT, Mistral ou Grok, copie des consignes, barre de retour, plus tard, coller et créer, aide au collage manuel, validation, sélection des illustrations, avertissements, jouer ou revenir |
| Jouer | Difficulté, son, partie, défi en famille et deux joueurs, paires, lecture normale ou lente, micro et autoévaluation, indice, afficher ou masquer le schéma, choix, saisie, déplacement, effacement, validation, correction, explication, entraînement sans note et question suivante |
| Interrompre ou finir | Continuer ou quitter, signaler avec explication facultative, annuler ou envoyer, score, détail des erreurs, défi, récompenses, rejouer, début du quiz et retour à SoccaQuiz |

## UX-002 à UX-007 · parcours proposé

1. Ouverture navigateur sans requête → dernier contexte parent vérifié par le serveur ou découverte. Un lien enfant explicite, une page précise et le démarrage autonome de l’application enfant gardent leurs propres routes. L’appareil révoqué renvoie au mécanisme de reconnexion. La sortie et le changement de compte restent sous Réglages, Mon compte.
2. Découverte → Continuer avec Google → sélecteur officiel → retour avec état vérifié → recherche ou installation par le relais sans prénom ni classe → appairage. L’écran de retour ne suppose plus que le dossier est forcément nouveau.
3. Propriétaire du seul profil vide sans création personnelle → bienvenue → classe ou adulte puis prénom → rechargement du tableau de bord. La classe et le prénom sont deux écritures existantes. Si la seconde échoue, vérifier la classe déjà enregistrée avant de réessayer. L’accès au compte reste disponible. Un profil nommé ne repasse pas par ce formulaire.
4. Tableau de bord → compte, premier quiz hors exemple, partage repliable, onglets existants. La première partie apparaît dans Résultats. Aucune case « livré » déduite du presse-papiers.
5. Destinataire courant et changement si plusieurs → classe, longueur et autres destinataires → choix 2A ou 2B → photos par le mécanisme de la méthode. Les boutons de retour gardent les champs de la page. Changer de profil recharge sa page, donc le faire avant la saisie.
6. Gemini → clé si nécessaire, photos, requête, vérification, enregistrement. Seuls les changements d’étape font avancer la barre, le temps écoulé reste visible. Assistant externe → transmission des consignes et photos selon les capacités du navigateur → réponse copiée → retour et import ou saisie de secours. Les erreurs ne valident pas un quiz.
7. Succès → titre, destinataire, matière si ligne T, questions et illustrations réelles → partage natif ou copie, puis aperçu, autre quiz ou retour. L’adulte peut copier son propre lien. Le tableau de bord conserve aussi les options de courrier. Après une annulation, aucun envoi n’est affirmé.
8. Lien enfant → bibliothèque, filtres, choix, partie, explication, bilan et récompenses → retour par SoccaQuiz. Serveur joignable → résultats parent. Les parties hors ligne dépendent de la synchronisation existante.

### Écarts et décisions éventuelles

- La plaquette sépare les photos et le choix de méthode. Les deux méthodes utilisent des traitements distincts et le partage de fichiers dépend du navigateur. Les fusionner ou conserver un brouillon après fermeture demanderait un choix de produit. Aucun brouillon persistant ajouté.
- Le premier profil est réservé par le relais après OAuth. L’interface complète ce profil sans en ajouter un second. Le compte affiché est celui fourni au propriétaire par le serveur. Un invité n’obtient pas cette adresse. Les choix pour les autres profils utilisent la mascotte officielle du niveau, sans inventer de variante personnalisée absente des données.
- Le lien reste valable tant que la famille et le profil existent. Les codes d’invitation parent sont distincts et à usage unique. Aucun QR code, suivi de réception, nouveau mode de connexion ou envoi automatique ajouté. Une rotation individuelle du lien enfant nécessiterait un contrat séparé.
- Le module de maths locales reste masqué selon le réglage de la branche de départ. Le code de cette alternative est conservé. Les cinq moteurs, les formats, les droits et le stockage restent inchangés.
- Les écrans Google réels, la sélection d’un compte et les fenêtres système ne sont pas reproduits. Les captures locales sont issues de Chrome automatisé, avec identité fictive et réponses simulées. La miniature de test utilise l’icône du dépôt.

## UX-008 · recette réelle à confier à Work ou à Yan

Sur un environnement autorisé servant la même révision du site et du relais, utiliser uniquement deux comptes de recette A et B et des leçons factices. Conserver les preuves privées, masquer adresses, URL personnelles et codes. Ne publier ni capture Google ni trace de navigation privée. Aucun envoi à un tiers. Noter pour chaque cas le navigateur, la largeur, le résultat et l’écart.

| Cas de la mission | Action et résultat attendu |
|---|---|
| 1–4 | Ouvrir la racine en navigation vierge, puis avec un et plusieurs comptes Google connectés. Observer le choix proposé par Google, annuler, refuser, reprendre. Après appairage, rouvrir la racine et retrouver le profil sans écran intermédiaire. |
| 5–8 | A neuf → prénom et niveau après connexion uniquement. Fermer puis revenir avant saisie, terminer. Reconnecter A sans doublon. Passer à B, essayer retour arrière, ancien onglet et clé révoquée. Aucune donnée privée de A dans B. |
| 9–10 | Ajouter un autre profil et basculer. Contrôler identité, quiz, résultats, thème et aperçu. Créer un profil adulte, vérifier l’absence de consignes destinées à l’enfant dans le partage de succès. |
| 11–14 | Photographier une page fictive, ajouter une photo, retirer puis reprendre. Tester clé refusée, hors ligne et retour en ligne. Tester un vrai assistant externe, revenir, importer une réponse tronquée puis complète. Comparer nombres et matière au quiz joué. |
| 15–18 | Ouvrir puis annuler le partage natif. Copier le lien personnel. L’ouvrir sur un second appareil sans session Google. Vérifier prénom, absence de commandes privées, explication après erreur, récompense et résultat après actualisation du parent. L’aperçu parent ne doit rien enregistrer. |
| 19–22 | Créer un autre quiz, rouvrir le premier lien en ligne et vérifier les deux titres et l’isolation des profils. Vérifier un lien mal formé et un ancien lien déjà désactivé sans supprimer de données. Revoir bibliothèque, filtres, personnalisation, aide, compte et gestion des appareils. |
| 23 | Vérifier les sept largeurs, clavier virtuel, orientation, retour, focus au clavier, lecteur d’écran et zoom. Vérifier le partage sur téléphone physique et la reprise de l’application installée. |

Arrêter et signaler toute confusion de compte, perte de données, demande de nouveaux droits ou écriture hors de l’environnement de recette. Ne pas fusionner ni publier. Une fusion sur main peut déclencher le workflow du relais. Coordonner la version des pages embarquées et de la coquille statique.

### Vérifications locales du 14 décembre

- Chrome, Node 24.24.0 et Playwright 1.65.2 verrouillé par le dépôt. Les tests de démarrage passent (5), ainsi que la construction du site et du relais, les 64 contrôles du relais et le pilote fleur. Le scénario du relais vérifie notamment le premier profil sans prénom, son passage en adulte et deux créations accessibles par le lien initial.
- Playwright final, 86 réussites sur 86 (43 ordinateur et 43 mobile) en 8,9 minutes, deux workers. Les premières passes avaient révélé une interruption du faux serveur et des sélecteurs de test à préciser. La fermeture attend désormais les requêtes en cours. Les contrôles de largeur couvrent la découverte, le profil, le tableau de bord, la création, le partage et la liste enfant. Ils ne constituent pas une certification d’accessibilité.
- 17 captures mobiles locales, hors dépôt public. Pour les reproduire après construction, définir SQ_UX sur un dossier de sortie absolu puis lancer la recette Playwright avec les options `--project=mobile -g UX-00 --workers=1`. Les fichiers graphiques de la recette proviennent de docs et des icônes de l’application.
- Sous Windows, tests/test.mjs a été lancé dans une copie à fins de ligne LF, car nombres-stricts recherche une séquence littérale. Le faux Drive utilise désormais les utilitaires de chemins natifs, SQKE vérifie le rejet d’une jonction sur Windows, et la variante sans partage fixe explicitement cette capacité du navigateur. Les assertions sont conservées. SQLQ a dépassé son seuil sous charge, puis a mesuré 33,60 ms seul et 39,20 ms dans la dernière suite pour 100 questions (seuil 50 ms).
- La dernière exécution complète de node tests/test.mjs se termine avec le code 0. Un clic sur la carte du quiz en mode classique dans tests/test-appli.mjs avait dépassé le délai lors d’une exécution précédente. Le test seul puis la suite entière sans exécution concurrente passent, sans modification de ce test. Les 86 scénarios Playwright finaux passent sans nouvelle tentative.
- Recette manuelle authentifiée et essai physique à deux appareils non effectués. Aucune validation de Yan, fusion ou publication à cette étape.

## Création guidée et partage · base cd8f67b

La PR #151 avait déjà ajouté le profil initial, deux raccourcis vers les méthodes et le partage du lien personnel. Dans la page de création, ces raccourcis faisaient défiler un seul document. Les deux méthodes avaient chacune leur sélection de photos. Après publication, « Créer un autre quiz » revenait en haut du même formulaire.

| Écran | Fonctions reprises et décisions |
| --- | --- |
| Destinataire | Le serveur fournit la famille au chargement, avec le profil courant, la classe et le dossier graphique officiel selon l’âge, l’allure et la tenue. Un seul profil ouvre les leçons directement. Un adulte supplémentaire reste sélectionnable. Le tableau de bord existant gère le premier profil sans prénom. |
| Leçons | Caméra arrière, galerie multiple, réduction JPEG, limite et messages de fichiers illisibles, miniatures, retrait global. Le retrait individuel et le déplacement vers la gauche agissent sur la même liste pour les deux méthodes. L’import de texte autorise zéro photo. |
| Création | Classe, 20/30/40 questions et copies à d’autres profils sous Paramètres. Gemini conserve la clé, les modèles de secours, les délais, la relecture, les étapes réelles et les erreurs. Claude, ChatGPT, Mistral et Grok conservent les liens préremplis, la copie des consignes, le partage de fichiers si compatible, le bandeau de retour, le collage et la saisie de secours. Les sites externes demandent toujours de joindre les images à la main. |
| Publication | Formats en lignes et JSON, illustrations automatiques, contrôles et raccourcissement inchangés. Le serveur renvoie aussi l’icône et la matière normalisées. La dernière étape exige une réponse positive et une page enregistrée. Elle présente les nombres réels, avertissements, conseils SQLQ et copies aux autres profils. Aucune durée inventée. |
| Partage | Lien permanent du profil, partage système et copie de secours, essai du quiz, nouvelle création et retour parent. Le profil adulte propose son propre lien. Aucun envoi automatique ni QR code. |

La sélection se fait dans le contexte du profil, par identifiant interne. Dans l’application, le changement de destinataire demande la page du profil choisi et vérifie l’identifiant retourné avant de mettre à jour l’adresse et le contexte parent. Les pages, la réponse, la méthode et le nombre de questions passent en mémoire au cadre suivant. La classe et les copies dépendent du destinataire. Une nouvelle création recharge un formulaire vierge. L’ancien accès Apps Script autonome change de profil par navigation complète. Le brouillon ne traverse pas cette navigation ni un rechargement du navigateur.

Le verrou du formulaire empêche les doubles clics. Il ne garantit pas une opération unique si la connexion se coupe après l’écriture côté serveur et que le parent renvoie sa demande. Vérifier le catalogue en cas de réponse perdue. Aucun changement de stockage, de format de quiz, de consignes ni des cinq moteurs. La carte Maths sans IA reste masquée conformément à la décision du 13 décembre.

**26 déc. 2026 — copie vers plusieurs profils :** une panne de Drive ou de la lecture famille après l'enregistrement principal ne doit pas faire croire que le quiz principal a échoué. Les copies confirmées sont listées normalement ; une copie non confirmée ou un profil indisponible produit un avertissement visible dans le résultat existant, sans détail technique privé. En cas de confirmation perdue, vérifier le catalogue du profil avant de réessayer ; aucun renvoi automatique. Les huit cas simulés de `tests/importation-stricte.test.mjs` couvrent notamment une panne avant et après l'écriture secondaire, une famille indisponible, les destinations inconnues et le refus enfant. La reprise de la publication principale est traitée au deuxième incrément ci-dessous ; recette authentifiée à confirmer.

**26 déc. 2026 — identifiant de publication principale :** le formulaire génère un identifiant aléatoire de 128 bits par envoi. En cas de confirmation incertaine, il conserve en mémoire les arguments exacts et propose « Réessayer la publication » sans renvoyer les photos à Gemini. Un refus métier confirmé libère la tentative. Une réponse HTTP du pont peut correspondre à une écriture déjà effectuée : elle ne libère donc pas la tentative. Le serveur fixe l'identifiant et une empreinte SHA-256 des arguments dans l'identifiant interne de la ligne du quiz du profil courant, écrit en même temps que le contenu. Aucun stockage du brouillon dans le navigateur, aucune permission nouvelle, aucun changement des noms de page. La reprise retrouve cette ligne sous verrou ; un identifiant réutilisé avec d'autres arguments est refusé. Un nouvel identifiant permet une nouvelle publication du même texte. Une reprise ne relance pas les copies secondaires (vérifier leur présence). Après suppression du quiz ou perte totale du stockage, cette protection ne garantit pas la reprise : vérifier le catalogue avant de recréer. Les anciens clients sans identifiant conservent leur comportement. Les tests de stockage et de redémarrage du relais sont des simulations, pas une preuve de reprise sur Drive réel.

**26 déc. 2026 — contrôle après fermeture ou rechargement :** avant l'envoi, le navigateur enregistre uniquement l'identifiant aléatoire de publication et sa date, dans un espace distinct par profil (empreinte SHA-256 du lien et de l'identifiant de profil). Les marqueurs expirés (7 jours) sont éliminés lors de la consultation du journal du profil ; au plus 10 sont vérifiés par appel. La page de création interroge le serveur en lecture, sans renvoyer le quiz ni les photos, et affiche si la publication principale existe. Une absence de résultat n'est pas une preuve d'échec. Le parent peut vérifier à nouveau ou acquitter les marqueurs après contrôle des quiz et des copies. Aucun brouillon, aucun renvoi automatique et aucune restauration d'une leçon perdue. Le journal est facultatif : stockage inaccessible ou navigation privée peuvent empêcher la reprise après fermeture. Vérifier également sur un véritable appareil et compte de test.

### Captures à 390 × 844

Chromium mobile, profils fictifs et ressources officielles locales. La photo de démonstration est l’icône existante. Seul le haut des écrans 6 et 7 était visible dans la référence jointe. Les autres dispositions suivent le brief écrit.

| Parcours | Destinataire | Leçons | Méthode | Partage |
| --- | --- | --- | --- | --- |
| Plusieurs profils | [1](creation-quiz/long-1.png) | [2](creation-quiz/long-2.png) | [3](creation-quiz/long-3.png) | [4](creation-quiz/long-4.png) |
| Un profil | Sauté | [1](creation-quiz/court-1.png) | [2](creation-quiz/court-2.png) | [3](creation-quiz/court-3.png) |

Les tests utilisent un Drive temporaire et un serveur Google simulé. Les deux parcours vérifient les largeurs 320, 360, 375, 390, 430, 768 et 1280 px. La caméra reçoit un fichier de test, Gemini une réponse simulée, et le partage natif un substitut contrôlé. Sur appareil réel, reprendre la recette ci-dessus avec OAuth, Drive, photo de leçon anonyme, assistant externe, Gemini et ouverture du lien sur un deuxième appareil. Aucun compte réel ni destinataire externe utilisé.
