# SQCE-002 v0.1 — Audit de la correction textuelle

SoccaQuiz (leian), CC BY-NC 4.0. Étude hors production sur main 97240bd.

## Rejeu

Depuis la racine, lancer `node tests/sqce-001.test.mjs` puis `node echanges/sqce/SQCE-002-v0.1/audit.mjs`. Aucun paquet à installer. L’audit extrait les fonctions du moteur commun et appelle bonneSaisie sur 28 entrées S construites en mémoire. Les codes 1 et 3 donnent le point, 0 et 2 le refusent. Le code 2 indique un écart de forme en mode strict, le 3 une coquille admise. Les assertions caractérisent la version de départ. Les revoir si le barème évolue.

## Diagnostic et priorités

1. **Coquilles qui changent le sens.** Dans moteur/commun/moteur-quiz.js, coquille admet une édition sur un mot de sept lettres ou plus, avec initiale identique, hors contexte strict ou linguistique et si la saisie ne figure pas parmi les autres réponses connues du quiz. Électron → élection et poisson → poison obtiennent 3. Ajouter poison comme distracteur ramène le résultat à 0. Une vraie faute de frappe comme photosyntèse reste admise. Les pluriels cellules et chats ont un traitement différent lié à la longueur du singulier.
2. **Article évalué.** La comparaison peut ignorer l’article même en français strict. Le moteur accepte the cat pour a cat quand la consigne vise l’article, et maison pour la maison en copie du groupe nominal. À l’import S, normaliserQuestion_ ajoute aussi des formes sans article français. Une fois la liste enrichie, l’origine de ces variantes est perdue. Prévoir une décision explicite à la création pour les nouvelles consignes ciblées avant de modifier la correction. Préserver les anciens quiz.
3. **Variantes de sens.** Un codage et le codage passent déjà pour codage. Symbole nécessite une validation contextuelle. September 4th, Ça va bien et squelette ne passent dans les trois exemples que si la variante est déclarée. Préférer des listes explicites adaptées à chaque question ou un QCM si une réponse courte perd une information importante. Éviter la simple inclusion de mots.
4. **Garde-fous.** Le test confirme le respect du signe, la contrainte de chiffres et la distinction entre liste libre et ordre demandé. Garder les tests numériques SQCE-001 indépendants.

## Prototype et limites

observer.mjs signale deux paires lexicales fermées et deux amorces de consigne. Il ne modifie ni les données ni le score. Les 4 signaux sur 28 saisies sont des cas ciblés, sans estimation de fréquence. Six contrôles supplémentaires vérifient les paires inversées, les réponses déjà refusées, les formes exactes et les variantes autorisées. Le prototype respecte toute variante explicite et ne peut donc pas isoler un article retiré automatiquement à l’import.

Étape proposée avant toute activation — tracer séparément les variantes fournies et déduites sur un jeu de tests d’import, élargir les contre-exemples par matière puis faire valider par Yan la politique de notation. Aucun branchement applicatif, test navigateur, compte enfant ou déploiement dans ce lot.
