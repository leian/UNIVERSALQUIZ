# Demande SQCE-003 v0.3 · Améliorer l'observateur des saisies S

18 déc. 2026. Rédigée par Claude à la demande de Yan, actualisée par ChatGPT après #173 et #174, d'après la [contre-expertise de SQCE-002](AVIS-CLAUDE-SQCE-002.md) (§ 5, § 8 point 4). CC BY-NC 4.0 — SoccaQuiz (leian).

## Pourquoi

L'observateur de SQCE-002 (`echanges/sqce/SQCE-002-v0.2/observer.mjs`, PR #170 fusionnée comme étude documentaire, sans activation) est sain dans sa forme (pur, sans oracle, sans score) mais trop peu sensible : sur les 57 cas inédits de Claude, le moteur historique avant #174 accepte **10 réponses à tort** et l'observateur n'en signale qu'**une**. Il déclare en outre « conforme » des réponses dont la casse est fausse. Yan décide de **poursuivre l'observateur** (décision 4 de l'avis) ; #147 est fermée sans fusion, #170 archivée hors application, #173 (édition) et #174 (tolérances) sont fusionnées. POLITIQUE.md reste une proposition. Le moteur actuel doit rester inchangé.

## Ce qui est attendu

1. **Casse (anomalie 4).** Ne plus jamais déclarer `conforme` une saisie qui ne diffère de la référence que par la casse (`fe` pour `Fe`, `CO` pour `Co`). Abstention par défaut ; étiquette dédiée (par ex. `casse`) seulement si la consigne rend la casse évaluée sans ambiguïté (symbole chimique, unité, sigle).
2. **Numéros romains (anomalie 1).** Signaler une saisie effectivement acceptée (codes 1, 3 sur la référence historique ; 1, 3, 4 sur main) dont un numéro romain, ou un ordinal romain (`XVIIIe`), diffère de celui de la référence : Louis XIV / XV pour Louis XVI, Henri VI pour Henri IV, XVIIe pour XVIIIe siècle. Après #174, ces coquilles sont normalement refusées : ne pas signaler comme acceptation erronée un refus réel.
3. **Réponse tronquée (anomalie 2).** Signaler une saisie acceptée égale à la référence privée d'un mot qui porte le sens demandé par la consigne : `chat` pour `un chat` avec « Écris en lettres ». Ne pas confondre avec l'article facultatif d'une consigne qui ne l'évalue pas.
4. **Langues autres que l'anglais (anomalie 3).** Signaler une coquille tolérée (code 3) lorsque la consigne demande une traduction ou une réponse en espagnol, allemand ou autre langue étrangère (`grasias` pour `gracias`). L'observateur ne reçoit pas la matière : il ne peut s'appuyer que sur la consigne. Après #174, ne pas signaler une coquille déjà refusée. Le code 4 (juste avec message d'accent) ne doit pas être traité comme un refus ; respecter les accents français permis par Yan, sans confondre les homophones.
5. **Motif juste (anomalie 5).** `amies` pour `des amies` (consigne « féminin pluriel ») doit être étiqueté `article` (ou s'abstenir), jamais `genre`. Consigne combinée (anomalie 6, `chevaux` pour `les chevaux`) : `article` ou abstention.
6. **Aucune fausse alerte** sur les saisies justes acceptées : `I dont like milk`, `carre`, `chromosone`, `mitochondries` (cas `+` du corpus inédit) doivent rester sans alerte. Aucune nouvelle fausse alerte sur l'oracle de 300 cas de SQCE-002.

## Deux références de correction (mise à jour après #174)

- **Historique gelée** : arbre `90d84a5` de SQCE-002 avant #174, corpus de 57 cas et oracle de 300 cas inchangés. Reproduire les sorties historiques à l’identique avec v0.2 ; comparer v0.3 à codes historiques identiques. Ne pas réécrire les anciennes mesures.
- **Actuelle** : partir de `main` après fusion de #170, #172, #173 et #174 ; enregistrer le SHA exact de départ. Recalculer les codes avec le vrai import et la vraie correction. Le code 4 est compté juste par le moteur, le code 2 faux. Adapter le harnais de recette dans le nouveau dossier, notamment les extractions de fonctions et la classification des codes ; ne pas modifier les fichiers historiques ni le moteur. Utiliser les informations de langue réellement présentes dans le quiz côté moteur ; l’observateur reçoit exclusivement le contrat gelé. Contrôler la parité avec le vrai moteur (et pas uniquement une extraction de fonctions).
- Comparer v0.2 et v0.3 sur les mêmes entrées et codes dans chaque référence, distinguer les verdicts changés par #174 des améliorations de l’observateur. Rapporter séparément les faux positifs/négatifs du moteur et les alertes justes/fausses, abstentions, couverture et durées de l’observateur. Un cas désormais refusé à juste titre n’est pas une alerte manquée.
- Conserver les annotations historiques et documenter les désaccords pédagogiques éventuels avec les décisions de Yan (article facultatif hors consigne explicite, accents français permis sauf homophones). Ne pas reclasser un cas après avoir vu les résultats pour améliorer les taux. Si une annotation est incompatible avec une décision explicite, présenter aussi une mesure sur les cas compatibles, avec justification, sans effacer le résultat brut.

## Recette exigée

- **Corpus inédit de Claude (57 cas)** : rejouer [`inedit.mjs`](contre-expertise-002/inedit.mjs) contre le nouvel observateur. Objectif historique : au moins **9 des 10** acceptations à tort signalées, **0** fausse alerte, aucun `conforme` sur une casse différente. Sur main, objectif ≥ 90 % des acceptations à tort résiduelles signalées (arrondi au supérieur si dénominateur non nul), zéro fausse alerte observée ; si aucune acceptation à tort ne subsiste, indiquer non applicable, pas 100 %. Joindre la sortie complète et le diff avec [`inedit-resultats.txt`](contre-expertise-002/inedit-resultats.txt).
- **Oracle de 300 cas (SQCE-002)** : rejouer `recette.mjs` ; publier pour v0.2 et v0.3 les vraies alertes, fausses alertes, abstentions et la couverture, avec dénominateurs, sur les deux références.
- **Nouveau corpus inédit (au moins 150 cas)**, rédigé et **commité avant** toute modification de l'observateur (l'ordre des commits fait foi), couvrant romains, casse, langues étrangères, troncatures, consignes combinées, dates, nombres et distracteurs dans un même quiz. Mesures v0.2 / v0.3 dessus pour les deux références, sans retoucher le corpus après coup. Zéro nouvelle fausse alerte sur l'oracle, zéro fausse alerte sur le nouveau corpus ; documenter les limites sans prétendre à une généralisation.
- Tests du dépôt : `node tests/sqce-001.test.mjs`, `node tests/sqge/recette-aud066.mjs`, `node tests/test.mjs`, constructions `build/` et `build-site/` identiques à la base.

## Contraintes inchangées

L'observateur ne reçoit pas l'oracle (seulement `type, q, ans, explicites, val, code`), ne conserve rien, ne retourne aucun score, reste une fonction pure et absente des livrables applicatifs. Déterministe, local, sans IA ni réseau. Aucune modification de la correction (`moteur-quiz.js`, `bonneSaisie`, `coquille`), de `src/Code.gs`, de SQGE, des données ni des scores. Pas de verdict fondé sur la seule absence d'un terme dans un lexique.

## Hors périmètre

Ne pas rouvrir ni modifier #147, #170, #173 ou #174. Aucun changement de tolérance, d’édition, d’origine des variantes en production, de format, de correction, de scores, de politique (`POLITIQUE.md` non validée), activation ou intégration applicative. Toute nouvelle décision de ce type relève d’un lot séparé et d’un accord explicite de Yan.
