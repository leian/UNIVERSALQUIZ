# Complément 10 — ergonomie et accessibilité

Revue statique du 8 décembre 2026 : moteur/commun/moteur-quiz.js (3de49b2e95fcbe7d0587eaf23b5019486dc06d1f), badges.js (f9e4070221d281f981b3b40653b6e8ea78a40412), animations.js (0192078696e67f6f4fd6c620293b746b35454939), site/index.html, src/page-ajouter.html. Aucun test navigateur ou lecteur d'écran ; aucune mesure de contraste. Chemin supposé moteur/commun/style.css introuvable ; CSS global à inventorier.

| ID | Priorité | Preuve / action |
|---|---|---|
| AUD-082 | Haute | moteur-quiz.js 1492–1498 : parts SVG role=button tabindex=0 onclick sans gestion locale Enter/Espace ; écouteur global 2208 exclut role=button. Vérifier activation clavier et maintien focus (pas de data-f sur parts). |
| AUD-083 | Haute | badges.js 139–148 et moteur-quiz.js 1835–1851 : modales aria-modal et focus initial, pas de confinement explicite de Tab ni inert dans les blocs examinés ; tester navigation et fond inaccessible. |
| AUD-084 | Moyenne | badges.js 142–148 : fermeture par classe vide sans restauration explicite du focus déclencheur. Tester Escape et bouton fermer. |
| AUD-085 | Moyenne | moteur-quiz.js 1008–1019 et 1951–1953 : correction live region et annonce sr-only séparée ; risque de lecture doublée selon lecteur. |
| AUD-086 | Haute | moteur-quiz.js 1627 et 1935–1940 : champ de saisie avec placeholder mais sans label ou aria-label explicite dans gabarit ; tester nom accessible et association unité/consigne. |
| AUD-087 | Moyenne | moteur-quiz.js 1514–1521 : correction attendue 'la graduation en vert', boutons nommés par index, bornes visuelles séparées ; fournir repère textuel et état correct/incorrect accessibles sans couleur seule. |
| AUD-088 | Moyenne | animations.js 224 : vibrations dans condition sonsActifs ; proposer réglages indépendants et tester préférence réduite. |
| AUD-089 | Moyenne | animations.js 65–66,143–155 : mouvement réduit pris en compte ; badges.js CSS bp-pop sans règle équivalente locale ; vérifier règles globales, capybara et effets résiduels avant conclusion. |
| AUD-090 | Moyenne | moteur-quiz.js 2208–2220 : raccourci Entrée global sans garde explicite modale, hors boutons/liens ; tester focus hors modale et empêcher action de quiz quand dialogue actif. |

Recette proposée : clavier seul Tab/Maj+Tab/Entrée/Espace/Escape, lecteurs NVDA et VoiceOver, zoom 200/400 %, largeur 320 px, cibles tactiles, contraste mesuré, mouvement réduit, sons/vibrations, tous formats illustrés et audio. Vérifier WCAG 2.2 AA comme objectif proposé, pas certification. Les adaptations pédagogiques pour enfants restent à valider avec Yan. Aucune modification de production ni fusion.
