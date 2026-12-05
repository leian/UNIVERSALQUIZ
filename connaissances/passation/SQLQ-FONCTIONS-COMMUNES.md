# Fonctions du moteur réutilisables par le futur moteur linguistique SQLQ

Recensement (5 déc. 2026) de ce qui existe dans SoccaQuiz et pourrait servir à un moteur de langues sans être réécrit. Pour chaque fonction : où elle est, ce qu'elle fait, et ce qu'il faudrait pour la partager.

## Directement réutilisables
| Fonction | Fichier | Rôle | Pour SQLQ |
|---|---|---|---|
| `comparer`, `bonneSaisie` | `moteur/commun/moteur-quiz.js` | correction d'une saisie : accents exigés ou tolérés, articles (the/a/an en anglais), faute d'une lettre, énumération dans le désordre | cœur de la correction ; prévoir des articles par langue (der/die/das, el/la…) |
| `langueLue`, `direPhrase` | idem | lecture à voix haute, choix de la voix selon la langue, attente des voix sur Android | tel quel |
| `relaisMicro` et `docs/parler.html` | idem | reconnaissance vocale hors du cadre Google, transcriptions alternatives | tel quel (exercice « dis la phrase ») |
| `sansEcoute_` | bloc `R-DEBUT…R-FIN` du moteur, recopié dans `Code.gs` | corrige « le mot entendu » quand il n'y a pas de son | tel quel |
| `memeQuestion`, `tirer` | moteur | doublons écartés, une question par fait (`g`) | tel quel |
| `versAutreForme`, `varier`, `leurres`, `banque` | moteur | autre forme d'une question, mauvais choix, banque de mots | les leurres doivent rester dans la même langue et la même catégorie grammaticale |
| `faitsEnQuestions_` | `src/Code.gs` | lignes D → QCM, QCM inverse, vrai/faux, Relie ; formulations « Que veut dire / Comment dit-on » | déjà bilingue ; c'est la base du vocabulaire |
| `normaliserQuestion_`, `construireQuiz_`, `contradictions_` | `src/Code.gs` | contrôles à la création, contradictions entre questions | tel quel |
| `lireFormatLignes_`, `lignesDeQuiz_` | `src/Code.gs` | format en lignes, aller-retour | tel quel |
| `suspects`, `verifierAveugle`, `notionsSansQuestion` | `src/page-ajouter.html` | lignes douteuses, contre-vérification à l'aveugle, notions oubliées | « traduction devinable par ressemblance » existe déjà ; les seuils de distance sont à régler par langue |
| `lireLot`, `textes`, `existants`, `corriger` | `outils/sqke.mjs` | importateur strict de lots, unicité, politiques de correction | à généraliser : ajouter des politiques `texte-langue` (accents, casse, articles, variantes orthographiques) |

## À séparer avant de partager
| Partie | Problème | Proposition |
|---|---|---|
| `sans()`, `toks()`, `net()` de `ecartsReferentiel()` | règles françaises et mathématiques mêlées (unités, π, coordonnées, mots vides) | découper en **noyau commun** (accents, élisions, pluriels, mots vides par langue, comparaison par ensembles de mots, choix du fait le plus proche, CONTRASTES / HYPOTHESES / négation) et **extensions** (maths : nombres et unités ; SQLQ : lemmes, conjugaisons) |
| `CONTRASTES`, `HYPOTHESES`, `STOP` | tables en dur dans le code | les mettre dans le référentiel (par matière ou par langue), versionnées avec les lots |
| `nombreStrict_` / `nombre()` / `net()` | trois grammaires des nombres | une seule, dans `moteur/commun/`, recopiée côté serveur comme `exerciceR_` (bloc `R-DEBUT…R-FIN`) |
| Contrat v1.0 (`connaissances/schema/`) | des champs propres aux maths (`unite`, politique `numerique`) | contrat v1.1 avec `domaine` (`maths` ou `langue`), champs de langue (`langue`, `lemme`, `genre`, `registre`) et confusions typées (faux ami, accord, conjugaison) |

## Spécifique aux maths (non mutualisable)
`poly()` (expressions littérales), les puissances, les opérations à un mot, les fractions ordonnées, les coordonnées, π, les unités composées et les arrondis à mi-distance.

## Ordre conseillé
1. Sortir `ecartsReferentiel()` dans `moteur/commun/referentiel.js` avec ses sondes (recommandations 1 et 2 du bilan).
2. Y isoler le noyau commun, puis les extensions maths.
3. Seulement ensuite, définir l'extension SQLQ et le contrat v1.1. **Rien n'est lancé sans l'accord de Yan.**
