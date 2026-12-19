# PLAQUETTE-001 — fonctionnalités et parcours par groupes
Préparation du 19/12/2026, référence application 8f5bec0c153418d51876d7fd10c21817a2127e71. Objectif : plaquette A4 imprimable, recto-verso proposé pour conserver la lisibilité, source modifiable et inventaire détaillé complémentaire. Pas une publicité générique : chaque écran est rattaché à une fonction existante.

## Inventaire de départ à confirmer avec code + recette
| Public | Fonction / écran |
|---|---|
| Parent | Connexion Google, choix ou création profil, création quiz depuis photos/leçons, création automatique Gemini selon configuration ou IA externe, relecture/correction/édition, partage du lien au profil, bibliothèque, propositions, quiz et suivi |
| Parent | Tableau de bord : activité, résultats par matière/quiz, maîtrise, questions ratées, historique, profils, réglages, appareils/autre parent, compte, contrôle et gestion des données |
| Petits | Interface adaptée, quiz et progression, socca à habiller, récompenses selon disponibilité |
| Lecteurs | Révision adaptée, album/autocollants selon thème |
| Explorateurs | Révision, variété de questions, album/autocollants selon thème |
| Collège | Quiz illustrés et schémas interactifs selon le contenu, posture de mascotte selon disponibilité, suivi et révision |
| Lycée | Révisions adaptées, cabinet de curiosités selon thème |
| Adultes | Révisions en autonomie, vouvoiement, cabinet de curiosités selon thème |
Vérifier groupes/classifications et fonctions réellement disponibles dans les sources, ne pas annoncer QR code, SQGE masqué, observateurs SQCE non activés ou options en étude comme livrés. Inventorier tous les types de questions, accès, aides, erreurs/corrections et fonctions par groupe ; distinguer partagé/conditionnel/non disponible/à vérifier.

## Composition proposée
Recto : parcours parent sur smartphones (connexion/profil → photos → création/relecture → partage), puis suivi ; verso : parcours apprenant sur appareil distinct (accueil → choix de quiz → question illustrée et autres types → résultat/explications/progrès) et bande par groupe avec récompenses/mascottes. Chaque vignette a un libellé et une légende courte. Compléter par matrice exhaustive HTML consultable sans écraser la lisibilité A4. Pas de compte ni données famille réels ; fixtures de démonstration exclusivement.

## Ressources GitHub
- `site/connexion/index.html`, `site/parent/index.html`, `site/index.html`, `src/page-ajouter.html`, `moteur/index.html`, `moteur/tableau-de-bord.html`, `moteur/commun/themes.css`, `moteur/commun/recompenses.js`, `tests/playwright/soccaquiz.fixture.cjs`, `tests/playwright/recette.spec.cjs`.
- `docs/logo-soccaquiz.png`, `docs/themes/petits-f/accueil.webp`, `docs/themes/lecteurs-f/accueil.webp`, `docs/themes/explorateurs-f/accueil.webp`, `docs/themes/college-f/accueil.webp`, `docs/themes/lycee-gothique-f/accueil.webp`, `docs/themes/parent-f/accueil.webp` et leurs variantes masculines ; préférer les visuels officiels existants.
- `docs/illustrations/index.json`, `docs/illustrations/fleur-en-coupe.svg`, `docs/illustrations/organes-plante.svg` ; crédits origine/licence exacts.

## Exécution et validation
Produire un inventaire sourcé (fichier/écran, groupe, condition, preuve, statut) ; capturer les vrais écrans depuis fixture Playwright (ou recette de compte test autorisée, noms fictifs). Réutiliser captures et données pour ACCUEIL-001. A4 paysage ou portrait selon essais, texte lisible imprimé, logo/charte rouge-crème-or, pas de captures inventées. Source HTML/CSS maintenable et PDF issu de cette source, liens sans jetons, dates et versions. Valider chaque capture, libellé, type de quiz, accessibilité et couverture de la matrice avant décision de Yan.
