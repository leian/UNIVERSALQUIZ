# Recette Playwright de SoccaQuiz

Depuis la racine d’UNIVERSALQUIZ, avec Node.js 22 ou plus récent.

```sh
cd tests/playwright
npm ci
npx playwright install chromium
npm test
npm run report
```

Sous Linux, utiliser `npx playwright install --with-deps chromium` si les bibliothèques système de Chromium manquent. La variable `CHROME` permet d’utiliser un Chromium déjà installé.

La commande construit l’application depuis les sources du dépôt. Chaque test démarre le simulateur Google existant sur un port local libre, dans un répertoire Drive temporaire supprimé à la fin. Les requêtes externes du navigateur sont bloquées. Le scénario A-001 suit le vrai lien « Tester » et Playwright redirige l’adresse enfant vers le simulateur local en conservant les paramètres et le fragment.

| Recette | Vérification |
| --- | --- |
| SQ-ACC-001 | Écran d’invitation, autorisation et persistance de la clé de l’appareil |
| SQ-PRO-001 | Création et renommage d’un profil, sélection entre deux profils et isolation des quiz |
| Partage entre profils | Copie d’un quiz vers un autre profil, refus du doublon et résultat enregistré uniquement pour le profil qui joue |
| Suppression d’un quiz partagé | Annulation sans effet, suppression de la copie chez le destinataire, conservation de son résultat et du quiz sur le profil d’origine |
| SQ-PRO-002 | Changement de classe conservé après réouverture |
| SQ-QUI-001 | Rejet d’un texte libre et d’un quiz à une seule question |
| SQ-QUI-002/005 | Import de cinq questions, recherche avec et sans résultat, quiz retrouvé après rechargement |
| SQ-JEU-001 / SQ-PED-001 | Correction affichée avec son explication, score 4/5, reprise de la seule erreur |
| Historique parent | Meilleur score, dernier score et moyenne sur deux parties, niveau acquis et détail dépliable avec la réponse donnée et la correction |
| Partie hors connexion | Résultat conservé à la fin du quiz, synchronisation au retour du réseau avec onglet ouvert ou après réouverture, sans doublon au rechargement |
| Deux quiz hors connexion | Envoi des deux scores sans doublon après fermeture des onglets. Chaque résultat conserve son quiz d’origine. |
| Confirmation réseau perdue | Nouvelle tentative avec le même identifiant après un enregistrement déjà reçu, puis vérification d’une seule partie dans l’historique |
| Envoi depuis deux onglets | Deux envois du même identifiant au retour du réseau, un seul résultat conservé dans le suivi parent |
| Isolation hors connexion | Chaque profil conserve sa propre file. Si les deux profils ont joué hors ligne, chacun envoie son score à la réouverture. |
| Révision des erreurs | Partie de révision à 1/1, badge toujours verrouillé et deux parties distinctes dans l’historique parent |
| Filtre par période | Horloge navigateur avancée de 8 puis 31 jours pour vérifier la disparition des parties hors période et leur retour avec un filtre plus large |
| SQ-JEU-002 / SQ-RES-001 | Saisie vide, majuscules, espaces, variante et erreur, puis vérification des scores et de l’historique du jour pour deux matières, puis toutes matières confondues |
| SQ-RES-002 / A-001 | Aperçu parent à 5/5 sans résultat ni récompense. Partie enfant à 5/5 avec badge et une seule partie enregistrée dans le suivi |
| Quiz mixte | QCM à trois choix, vrai/faux et réponse numérique acceptée dans la tolérance annoncée |
| Exercices interactifs | Texte à trous avec variante acceptée, sélection de mots avec correction détaillée, remise en ordre avec retrait d’un choix |
| Schémas de la bibliothèque | Import du SVG du dépôt, rejet d’une zone inconnue, correction du toucher et pose de deux légendes. Le placement est vérifié au centre du noyau, sous le nucléole. |
| Association et classement | Réaffectation d’une paire, déplacement d’un mot entre deux catégories et correction d’un classement erroné |
| Sortie de partie | « Continuer » conserve la question et le score. « Quitter » retourne à la liste sans enregistrer la partie. |

Chaque scénario s’exécute en Chromium sur ordinateur et en émulation Pixel 7. Le rapport HTML contient les traces et captures pour les échecs. Le parcours OAuth Google réel, Gemini, les autres formats spécialisés et la synchronisation entre appareils réels sont hors de la couverture de cette suite.

```sh
npm test -- --project=ordinateur --grep A-001
```
