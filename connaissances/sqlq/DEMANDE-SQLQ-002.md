# Demande de lot SQLQ-002 — structures interrogatives et nature des réponses

À l'attention de ChatGPT. Le cadre est le contrat SQLQ v1 (`CONTRAT-SQLQ-v1.md`, joint). Tout est en observation seulement.

## Objectif
Repérer les questions dont la **forme interrogative ne correspond pas à la nature de la réponse attendue**, c'est-à-dire là où un élève ne peut pas savoir quoi répondre ou peut défendre plusieurs réponses. Viser une haute précision plutôt que la quantité : **15 à 25 règles**, toutes en `review` (aucun `block`).

## Règles souhaitées
1. **Mot interrogatif ↔ nature de la réponse**. Par exemple :
   - « Quand » attend une date, une époque ou un moment, pas un lieu ;
   - « Où » attend un lieu ;
   - « Qui » attend une personne ou un groupe ;
   - « Combien » attend une quantité (nombre, nombre en lettres, ou nombre + unité) ;
   - « Pourquoi » attend une cause, avec ou sans « parce que » ;
   - « Comment » attend une manière ou un procédé ;
   - « Quel(le) est le nom » attend un nom.

   Pour chaque cas : le lexique minimal qui permet de reconnaître la nature de la réponse **sans IA** (dates, mois, siècles, prépositions de lieu, unités, pronoms…), avec ses limites.
2. **Question fermée / réponse ouverte** : « Est-ce que… ? », « … -t-il … ? » attendent Oui/Non ou Vrai/Faux. Une réponse en phrase est suspecte.
3. **Plusieurs bonnes réponses possibles** : « Cite un… », « Donne un exemple de… », « Un des… » en saisie libre S avec une seule réponse acceptée.
4. **Cohérence des choix d'un QCM** : choix de natures différentes (une date parmi des lieux, un nombre parmi des mots) ; distracteur identique à la question ; choix « toutes les réponses ».
5. **Négation dans la consigne** : « Lequel n'est pas… » avec plusieurs choix qui ne le sont pas non plus. Seulement si c'est détectable sans connaissance du monde, sinon l'écarter.

## Ce qu'il faut livrer
- `regles-002.json`, au schéma strict du contrat v1. Ids nouveaux `qst-NNN` / `nat-NNN`. Pas de `//` dans les expressions.
- `tests-002.json` et `tests-structures-002.json` : au moins **un cas déclencheur et deux contre-exemples par règle**.
- **`corpus-002.json`**, au format de `corpus-claude-001.json` : lignes réelles `Q|…`, `S|…`, `N|…`, `V|…`, avec `matiere` et `attendu`. Au moins 60 questions :
  - la moitié sont correctes et ne doivent rien déclencher ;
  - il faut des cas pièges : formules, citations, langues étrangères (anglais, espagnol), lignes D et R, nombres en lettres, unités.
- `A-REPRENDRE.md` : limites, faux positifs connus, exceptions par matière ou par format à transformer en fonctions dans `SQLQ_EXCEPTIONS_`.
- Rappel des enseignements du lot 001 :
  - l'apostrophe droite (typ-006) se déclenche sur environ 13 % des questions réelles, donc pas de règle typographique aussi fréquente ;
  - une réponse comme « Je ne sais pas » peut être une vraie traduction ;
  - toute règle de valeur doit tenir compte d'une forme imposée par la consigne.

## Hors périmètre
- La justesse des faits (c'est SQKE).
- La correction automatique et le blocage.
- Les formats G, O, A, C, X, Z, E, P, L, K : à inventorier dans un lot ultérieur, avec leurs cas.

Licence : CC BY-NC 4.0, attribution SoccaQuiz (leian). Ne pas publier sans validation du propriétaire.
