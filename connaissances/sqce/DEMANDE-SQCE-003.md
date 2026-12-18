# Demande SQCE-003 v0.3 · Améliorer l'observateur des saisies S

18 déc. 2026. Rédigée par Claude à la demande de Yan, d'après la [contre-expertise de SQCE-002](AVIS-CLAUDE-SQCE-002.md) (§ 5, § 8 point 4). CC BY-NC 4.0 — SoccaQuiz (leian).

## Pourquoi

L'observateur de SQCE-002 (`echanges/sqce/SQCE-002-v0.2/observer.mjs`, PR brouillon #170) est sain dans sa forme (pur, sans oracle, sans score) mais trop peu sensible : sur les 57 cas inédits de Claude, le moteur accepte **10 réponses à tort** et l'observateur n'en signale qu'**une**. Il déclare en outre « conforme » des réponses dont la casse est fausse. Yan décide de **poursuivre l'observateur** (décision 4 de l'avis) ; les autres décisions de l'avis restent en attente et sont hors périmètre.

## Ce qui est attendu

1. **Casse (anomalie 4).** Ne plus jamais déclarer `conforme` une saisie qui ne diffère de la référence que par la casse (`fe` pour `Fe`, `CO` pour `Co`). Abstention par défaut ; étiquette dédiée (par ex. `casse`) seulement si la consigne rend la casse évaluée sans ambiguïté (symbole chimique, unité, sigle).
2. **Numéros romains (anomalie 1).** Signaler une saisie acceptée (code 1 ou 3) dont un numéro romain, ou un ordinal romain (`XVIIIe`), diffère de celui de la référence : Louis XIV / XV pour Louis XVI, Henri VI pour Henri IV, XVIIe pour XVIIIe siècle.
3. **Réponse tronquée (anomalie 2).** Signaler une saisie acceptée égale à la référence privée d'un mot qui porte le sens demandé par la consigne : `chat` pour `un chat` avec « Écris en lettres ». Ne pas confondre avec l'article facultatif d'une consigne qui ne l'évalue pas.
4. **Langues autres que l'anglais (anomalie 3).** Signaler une coquille tolérée (code 3) lorsque la consigne demande une traduction ou une réponse en espagnol, allemand ou autre langue étrangère (`grasias` pour `gracias`). L'observateur ne reçoit pas la matière : il ne peut s'appuyer que sur la consigne.
5. **Motif juste (anomalie 5).** `amies` pour `des amies` (consigne « féminin pluriel ») doit être étiqueté `article` (ou s'abstenir), jamais `genre`. Consigne combinée (anomalie 6, `chevaux` pour `les chevaux`) : `article` ou abstention.
6. **Aucune fausse alerte** sur les saisies justes acceptées : `I dont like milk`, `carre`, `chromosone`, `mitochondries` (cas `+` du corpus inédit) doivent rester sans alerte. Aucune nouvelle fausse alerte sur l'oracle de 300 cas de SQCE-002.

## Recette exigée

- **Corpus inédit de Claude (57 cas)** : rejouer [`inedit.mjs`](contre-expertise-002/inedit.mjs) contre le nouvel observateur. Objectif : au moins **9 des 10** acceptations à tort signalées, **0** fausse alerte, aucun `conforme` sur une casse différente. Joindre la sortie complète et le diff avec [`inedit-resultats.txt`](contre-expertise-002/inedit-resultats.txt).
- **Oracle de 300 cas (SQCE-002)** : rejouer `recette.mjs` ; publier pour v0.2 et v0.3 les vraies alertes, fausses alertes, abstentions et la couverture, avec dénominateurs.
- **Nouveau corpus inédit (au moins 150 cas)**, rédigé et **commité avant** toute modification de l'observateur (l'ordre des commits fait foi), couvrant romains, casse, langues étrangères, troncatures, consignes combinées, dates, nombres et distracteurs dans un même quiz. Mesures v0.2 / v0.3 dessus, sans retoucher le corpus après coup.
- Tests du dépôt : `node tests/sqce-001.test.mjs`, `node tests/sqge/recette-aud066.mjs`, `node tests/test.mjs`, constructions `build/` et `build-site/` identiques à la base.

## Contraintes inchangées

L'observateur ne reçoit pas l'oracle (seulement `type, q, ans, explicites, val, code`), ne conserve rien, ne retourne aucun score, reste une fonction pure et absente des livrables applicatifs. Déterministe, local, sans IA ni réseau. Aucune modification de la correction (`moteur-quiz.js`, `bonneSaisie`, `coquille`), de `src/Code.gs`, de SQGE, des données ni des scores. Pas de verdict fondé sur la seule absence d'un terme dans un lexique.

## Hors périmètre

Corriger les tolérances du moteur (romains, « un », langues), l'édition des variantes déduites, `POLITIQUE.md`, le sort de #147 et #170 : décisions de Yan encore en attente.
