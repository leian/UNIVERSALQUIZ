# Retour de Claude — lot SQGE-003 v0.3 (SoccaQuiz Generation Engine)

Lot de ChatGPT (PR #53) relu, rejoué et confronté au vrai code. Le lot est rangé dans `connaissances/sqge/` (contrat, prototype, catalogue, schéma, tests, oracle inchangés ; `A-REPRENDRE.md` renommé `A-REPRENDRE-003.md`) ; recette de Claude : `tests/sqge/recette-003.mjs` (non lancée par `tests/test.mjs`). **Intégration inactive** préparée (§ 4) : rien ne change pour les familles. Licence CC BY-NC 4.0 — SoccaQuiz (leian).

## 1. Verdict
Lot **conforme**. Les trois demandes du lot 002 sont tenues (unité des réponses N, rectangles stricts, enums uniques) et les trois modèles R (addition, soustraction, division) passent par le vrai `exerciceR_` sans second calcul. La recette a trouvé **un défaut du moteur, hors SQGE** : la bonne réponse d'aire tapée avec son unité (« 160 cm² ») est refusée (§ 3.1). Deux points à reprendre au lot 004 : distracteurs de QCM trop faciles (§ 3.2) et bornes par classe à relire (§ 3.4). Rien à activer.

## 2. Recette (Node 22, `node construire.mjs && node tests/sqge/recette-003.mjs`, 35 s)
| Contrôle | Résultat |
|---|---|
| Rejeu des 552 cas de `tests-003.json` avec le **vrai** `exerciceR_` | **552/552** : 513 demandes (24 refus : 10 classe, 4 paramètres, 3 bornes, 3 capacité, 3 modèle/format, 1 demande), 23 distracteurs nommés, 15 catalogues invalides, 1 test d'enums |
| Réutilisation d'`exerciceR_` | sans R : refus `source_R` pour les 4 modèles R ; R dont la consigne diffère : refus `source_R` ; 1 appel de R par exercice, du bon type ; `exerciceR_` du moteur et celui recopié dans `build/Code.gs` : même sortie sur les 4 × 841 couples 2-30 |
| Déterminisme | identique sur tous les cas |
| Oracle du lot et oracle de Claude (écrit sans le prototype : formulation de R, unité, explication, distracteurs nommés, choix sans unité) | **993/993** justes aux deux ; 5 lignes fausses (sondes) refusées par les deux |
| Domaines complets | 121 + 171 + 171 + 20 + 841 + 435 + 121 couples **tous produits** dans chaque format ; pour chaque paire de bornes dont le domaine tient en 20 : taille exacte sans doublon, une de plus = `capacite`, domaine vide = `capacite` — **26 324 contrôles, 0 écart** |
| Graines voisines (N, 5 exercices) | **100/100** premières consignes sur 0-99 et 1000-1099 pour les six modèles ; moitié 20/20 (= taille du domaine) ; suites de 5 : 100/100 partout |
| Classe facultative | 30 couples modèle × classe : exercices dans les bornes de la classe ; valeurs explicites prioritaires ; hors domaine global = `bornes` ; classe absente du modèle ou inconnue (CP, « ce1 », vide) = `classe` |
| Une seule source | catalogue et schéma du prototype **identiques** aux fichiers ; aucun doublon d'enum ; SHA-256 du référentiel sur les octets du dépôt : `634be8a3…249a8`, **égal** à l'instantané (confirmé par `crypto`) |
| Vrai parseur (`construireQuiz_`) | 56 quiz de 10 : **10/10 gardées et jouables**, 0 avertissement |
| Vraie correction (`MoteurQuiz.comparer`, moteur chargé tel quel) | périmètre : « 52 » et « 52 cm » justes, « 52 m », « 52 mm », « 52 cm² », « 53 cm » faux ; aire : « 160 » juste, « 160 cm », « 160 m »… faux, **mais « 160 cm² » faux aussi** (§ 3.1) |
| SQLQ (156 règles) | **0 constat** |
| Référentiel SQKE (363 faits) | **0 signalement** |
| Rectangles | 0 ligne avec longueur ≤ largeur ; QCM : choix toujours sans unité |

## 3. Constats
1. **Défaut du moteur (hors SQGE) : « cm² » refusé.** `nombre()` de `moteur/commun/moteur-quiz.js` ramène l'unité tapée à `cm2`, mais `egal()` la compare à `forme(q.unit)` = `cm²`. Toute réponse N dont l'unité porte un exposant (cm², m², cm³…) est donc refusée si l'enfant écrit l'unité ; sans unité, elle est acceptée. Touche aussi les quiz existants. Correction d'une ligne côté Claude (même conversion `²`→`2`, `³`→`3` sur `q.unit`), soumise à Yan à part : c'est un changement de production. Rien à changer côté ChatGPT.
2. **Distracteurs de QCM trop faciles.** Seuls les deux premiers distracteurs nommés servent (`faux.slice(0, 2)`) : addition = a × b (« 30 + 25 » → 750) et le premier terme ; division = dividende et diviseur ; soustraction = a + b et a. Les confusions les plus plausibles (v ± 1, double du premier terme) ne sortent presque jamais. Justes, mais l'élève élimine sans calculer. À reprendre au lot 004.
3. **Formulation** : celle de R, inchangée (« Calcule : 25 − 18 », explication « 25 − 18 = 7. ») ; division posée a × b ÷ a, dividende calculé seulement pour contrôler la consigne. Soustraction a = b donne 0 : voulu, à garder en tête pour le CE1.
4. **Classes** : bornes indicatives, sources BO en `verification_only`, non confirmées sur le texte (le site du BO refuse la lecture automatique). Les bornes des trois nouveaux modèles (addition 2-10 au CE1… 2-30, soustraction idem, division 2-5 au CE2… 2-12) restent à relire par Yan avant toute sélection par niveau.
5. **Permutation fixe** : la première consigne ne dépend que de `graine mod capacité` (choix documenté, inchangé).

## 4. Intégration inactive (décisions de Yan du 7 déc. 2026 : module séparé, après le lot 003)
- `src/sqge.js` : générateur du prototype 003, repris à l'identique (noms en `_`, donc jamais appelable depuis une page Apps Script), **sans données recopiées** : `construire.mjs` y insère `connaissances/sqge/modeles-003.json` et `schema-modeles-003.json` (« / » échappés) et l'empreinte du référentiel calculée sur ses octets, valide le catalogue (refusé = construction bloquée) et recopie le tout dans `build/Code.gs` à la place de `/*__SQGE__*/`. `exerciceR_` est celui déjà recopié dans `Code.gs` (bloc R du moteur) : aucune autre copie.
- `tests/test-sqge.mjs`, lancé par `tests/test.mjs` : aucun appel de `sqgeGenerer_` dans `src/`, `moteur/`, `site/`, `appli/`, `relais/` ni dans `build/Code.gs` ; **même sortie que le prototype et que `tests-003.json` sur les 552 cas** ; sans R = `source_R` ; données embarquées = fichiers ; jamais « // ».
- **Activation** (page, action, interface parent) : validation distincte de Yan, non demandée ici.
