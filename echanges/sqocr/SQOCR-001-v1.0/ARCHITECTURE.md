# Architecture

## Chaîne
| Étape | Mise en œuvre | Fichier |
|---|---|---|
| 1. Import | photo, image, PDF (10 pages au plus) | `lecture.mjs` |
| PDF avec texte | extraction directe par pdf.js, aucun OCR | `lecture.mjs` |
| 2 et 3. Feuille et perspective | présents, **désactivés** : ils dégradent la lecture (mesuré). Chaque ligne est redressée séparément | `image.mjs` |
| 4. Orientation | forme des lignes pour le quart de tour, confiance de lecture pour le demi-tour | `moteur.mjs` |
| 5. Contraste et bruit | éclairage uniformisé, netteté mesurée | `image.mjs` |
| 6. Zones de texte | PP-OCRv6 det small | `detection.mjs` |
| 7. Lignes, paragraphes | colonnes, titres, listes, tableaux, césures | `structure.mjs` |
| 8. Lecture | deux lecteurs, voir ci-dessous | `reconnaissance.mjs`, `moteur.mjs` |
| 9 à 11. Structure, doutes, restitution | contrat `sqocr/1.0` | `contrat.mjs` |

Tout s'exécute dans un fil séparé du navigateur (`ouvrier.mjs`). Aucune photo ne sort de l'appareil ; un test vérifie qu'aucune requête externe n'est émise.

## Double lecture
1. Le lecteur principal (PP-OCRv6 small) lit chaque ligne.
2. Si sa confiance est inférieure à 0,97, le second lecteur (PP-OCRv6 HTR, entraîné sur du manuscrit) relit la ligne. Il n'est téléchargé et chargé qu'à la première ligne concernée.
3. La lecture la plus sûre est gardée, sans retouche.
4. Le texte s'affiche dès la fin de l'étape 1 ; copie et enregistrement attendent la fin de la vérification.
5. Chaque mot sur lequel ils diffèrent est signalé, avec l'autre lecture.

**Pourquoi pas un aiguillage imprimé / manuscrit ?** Il a été mesuré et il est moins bon : confier les lignes manuscrites au modèle manuscrit fait passer les erreurs de 18,9 à 22,0 %. Même un choix presque parfait ligne par ligne resterait à 16,6 %. L'intérêt du second lecteur est ailleurs : il **révèle les erreurs** du premier.

## Règles de fidélité
- Aucun dictionnaire, aucun modèle de langue, aucune correction : une faute de la leçon reste une faute.
- `suggestions` existe dans le contrat mais n'est jamais remplie par la lecture.
- Un nombre, une date ou une formule est jugé plus sévèrement qu'un mot.
- Second lecteur indisponible : la page est lue et l'avertissement `controle_indisponible` le dit.

## Intégration future dans SoccaQuiz (non faite)
- La page `app.soccaquiz.fr` est déjà servie en fichiers statiques par Cloudflare Pages : le moteur s'y poserait dans un dossier à part, chargé au premier « Prendre une photo ».
- En-têtes nécessaires pour plusieurs cœurs : `Cross-Origin-Opener-Policy: same-origin` et `Cross-Origin-Embedder-Policy: require-corp`. À limiter à une page dédiée : ils bloqueraient les images et cadres externes du reste de l'appli (connexion Google comprise). Sans eux, un seul cœur est utilisé.
- Mises à jour : un nom de fichier par version de modèle, ancien cache effacé par le service worker.

## Appareils faibles et secours
| Cas | Réponse |
|---|---|
| Mémoire insuffisante (pic mesuré à environ 790 Mo sur ordinateur) ou échec | lecteur principal seul, puis photo réduite, puis parcours actuels |
| Page trop incertaine (`bilan.a_relire`) | relecture demandée, ou parcours actuels |
| Secours externes | Gemini avec la clé de la famille, Duck.ai, applis d'IA : conservés, jamais obligatoires, jamais lancés sans geste du parent |

## Sécurité et maintenance
- Composants vérifiés par empreinte à l'installation, sans CDN tiers à l'exécution.
- Le texte lu est une donnée non fiable : affiché par `textContent`, jamais comme du HTML.
- Entretien estimé : mise à jour d'ONNX Runtime et de pdf.js une à deux fois par an, banc relancé avant chaque changement de modèle.
