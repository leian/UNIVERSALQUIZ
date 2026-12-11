# Complément 07 — récompenses, badges et progression

Revue statique du 8 décembre 2026 : moteur/commun/badges.js (f9e4070221d281f981b3b40653b6e8ea78a40412), moteur-quiz.js (3de49b2e95fcbe7d0587eaf23b5019486dc06d1f, 310–365, 1000–1045, 1900–2197), animations.js (0192078696e67f6f4fd6c620293b746b35454939, 115–245), suivi.js (0911de5b18273adc0f07a58031870a54be4703cc). Aucun test navigateur. Les recommandations pédagogiques sont des propositions, non des conclusions d'étude utilisateur.

| ID | Priorité | Preuve / action |
|---|---|---|
| AUD-057 | Moyenne | moteur-quiz.js 2090–2094 et TONS 310–315 : message chapitre maîtrisé dès 85 % sur une partie, alors que maîtrise serveur exige plusieurs jours. Distinguer réussite de partie et maîtrise durable. |
| AUD-058 | Moyenne | badges.js noter et moteur-quiz.js renderResult : badge à 100 % d'une partie normale, indépendamment de longueur, difficulté, indices et couverture du quiz. Décision pédagogique : conserver badge de réussite, distinguer maîtrise. |
| AUD-059 | Moyenne | badges.js chargerLocal/chargerDistant fusionnent par ajout seulement ; suppression d'une partie sur serveur peut laisser badge historique local. Définir si récompense acquise reste permanente ou suit historique, tester deux appareils et RAZ. |
| AUD-060 | Moyenne | animations.js etatPoses : somme de tous scores sauf duel ; entraînement erreurs, répétitions identiques et révisions peuvent débloquer postures. Ce n'est pas nécessairement un bug : choisir entre effort et maîtrise, afficher clairement. |
| AUD-061 | Moyenne | suivi.js : file limitée aux 50 dernières parties et historique local aux 300 dernières ; perte silencieuse possible au-delà de 50 hors ligne, et stockage indisponible limité à mémoire de page. Lié à lot résultats. Tester saturation et avertissement. |
| AUD-062 | Haute | suivi.js envoyer : HTTP 400 retiré de file sans avertissement ; historique local reste, potentiellement récompense locale mais aucun résultat distant. Distinguer échec permanent, succès et attente, tester avec réponses fictives. |
| AUD-063 | Moyenne | moteur-quiz.js renderQuestion : C.indicesVisibles affiche indice sans appeler montrerIndice ; vérifier si réponses aidées sont correctement marquées dans enregistrer. Lien AUD-036. |
| AUD-064 | Basse | animations.js etatPoses filtre les ressources disponibles avant attribution des seuils selon rang ; ajout/retrait d'une image peut déplacer les seuils de postures existantes. Tester catalogue évolutif. |
| AUD-065 | Moyenne | badges.js aide : décrit 7/10 et 9/10 mais ne précise pas pondération 0,5 des indices ; aligner aide et logique de maîtrise, y compris seuil des jours réussis. |

Tests proposés : 3/3 vs 20/20, indice visible, suppression/RAZ multi-appareils, 51 parties hors ligne, HTTP 400 et stockage plein, aperçu parent, changement catalogue de poses, mouvement réduit. Collections accessoires/autocollants/cabinet et effets sur l'apprentissage non audités intégralement. Conserver les récompenses ludiques distinctes des indicateurs de maîtrise. Aucun changement de production, aucune fusion.
