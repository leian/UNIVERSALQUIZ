# Retour de Claude — lot SQGE-002 v0.2 (SoccaQuiz Generation Engine)

Lot de ChatGPT (PR #51) relu, rejoué et confronté au vrai code. **Aucun changement de l'application** : le lot est rangé dans `connaissances/sqge/` (contrat, prototype, catalogue, schéma, tests, oracle inchangés ; `A-REPRENDRE.md` renommé `A-REPRENDRE-002.md`), la recette de Claude est dans `tests/sqge/recette-002.mjs` (non lancée par `tests/test.mjs`). Licence CC BY-NC 4.0 — SoccaQuiz (leian).

## 1. Verdict
Lot **conforme**, défaut du lot 001 corrigé (graines voisines), aucun second calcul (le vrai `exerciceR_` est injecté ; sans lui, refus `source_R`). Un point à corriger avant activation : **l'unité des réponses N de périmètre et d'aire** (§ 3.1). Rien à activer.

## 2. Recette (Node 22, `node construire.mjs && node tests/sqge/recette-002.mjs`)
| Contrôle | Résultat |
|---|---|
| Rejeu des 171 cas de `tests-002.json` avec le **vrai** `exerciceR_` (bloc `R-DEBUT … R-FIN` du moteur, extrait tel quel) | **171/171** : 32 générations, 12 refus, 100 graines, 12 distracteurs nommés, 15 catalogues invalides ; instantané et `graine` vérifiés sur chaque sortie |
| Sans `exerciceR_` injecté | refus `source_R` (aucune imitation) |
| Déterminisme | identique sur tous les cas |
| Oracle du lot (`oracle-002.mjs`) et oracle de Claude (relit aussi chaque distracteur nommé, longueur ≥ largeur) | **420/420** justes aux deux |
| Domaines complets | 121 + 190 + 190 + 20 couples **tous produits** dans chaque format, chaque ligne relue par les deux oracles ; pour **chaque paire de bornes** dont le domaine tient en 20 : taille exacte servie sans doublon, une de plus = `capacite` — **8 378 contrôles, 0 écart** |
| Graines voisines (format N, 5 exercices) | multiplication, périmètre, aire : **100/100** premières consignes différentes sur 0-99 **et** sur 1000-1099 ; moitié : 20/20 (= taille du domaine) ; suites de 5 : 100/100 partout |
| Une seule source | catalogue et schéma embarqués dans le prototype **identiques** à `modeles-002.json` et `schema-modeles-002.json` ; le fichier passe `valideCatalogue` |
| Empreinte du référentiel (`crypto` de Node sur les octets du dépôt) | `634be8a3…249a8` : **égale** à l'instantané du lot |
| Vrai parseur (`construireQuiz_` du `build/Code.gs`) | 32 quiz, **10/10 gardées et jouables**, 0 avertissement |
| SQLQ (156 règles) | **0 constat** (typ-006 du lot 001 disparu grâce à `’`) |
| Référentiel SQKE (`ecartsReferentiel`, 363 faits) | **0 signalement** |

## 3. Constats
1. **Unité des réponses N (à corriger)** : les lignes N de périmètre et d'aire donnent la valeur sans unité (`N|…|16|0|…`). Le parseur ne pose alors pas `unit`, et la correction du moteur (`egal`, `moteur/commun/moteur-quiz.js`, comparaison des nombres) accepte toute unité tapée par l'enfant : « 16 m » est compté juste pour un périmètre en cm, « 15 cm » pour une aire en cm². Avec la valeur `16 cm` / `15 cm²`, le parseur pose `unit` (vérifié par la recette : `{a:16, unit:'cm'}`), la correction accepte « 16 » et « 16 cm » et refuse « 16 m ». Les QCM et la multiplication ne sont pas concernés.
2. **Carrés présentés comme rectangles** : 16 des 420 lignes ont longueur = largeur (« rectangle de longueur 5 cm et de largeur 5 cm »). Juste mathématiquement, mais déroutant au CM1. **Décision de Yan (7 déc. 2026) : carrés exclus** (longueur > largeur, domaine 171), demandé dans `DEMANDE-SQGE-003.md`.
3. **Schéma** : deux `enum` contiennent un doublon (`capacite` : `triangulaire` ×2 ; `distracteurs` : `demi-perimetre` ×2). Sans effet, à nettoyer.
4. **Permutation fixe** : la première consigne ne dépend que de `graine mod taille du domaine` (graines 5 et 126 commencent par la même multiplication). Choix documenté par le lot, voulu et suffisant ; la suite diffère.
5. **Distracteurs** : tous testés un par un, toujours 2 choix faux distincts et positifs. « moitié du voisin pair » vaut v + 1 : nommé désormais, mais reste le plus faible des trois.
6. **Classes et sources BO** : les deux adresses mènent bien au BO n° 41 du 31 octobre 2024 (cycle 2) et au BO n° 16 du 17 avril 2025 (cycle 3) ; le site refuse la lecture automatique, donc **les bornes par classe ne sont pas confirmées** sur le texte. Elles restent indicatives (`verification_only`, aucune sélection par classe dans le prototype) ; une relecture humaine est nécessaire avant toute sélection par niveau.

## 4. Intégration (décision de Yan, 7 déc. 2026 : après le lot SQGE-003 ; activation séparée)
- `src/sqge.js` (module séparé, décision de Yan) : générateur du prototype, sans catalogue ni schéma recopiés ; `construire.mjs` y insère `modeles-002.json` validé (comme les règles SQLQ) et le bloc R (même extraction que `/*__EXERCICE_R__*/`), et vérifie le catalogue au build (catalogue refusé = construction bloquée).
- `tests/test-sqge.mjs` lancé par `tests/test.mjs` : rejeu des cas, oracle, graines voisines, identité.
- Aucune page ne l'appelle : rien ne change pour les familles tant que l'activation n'est pas décidée.
