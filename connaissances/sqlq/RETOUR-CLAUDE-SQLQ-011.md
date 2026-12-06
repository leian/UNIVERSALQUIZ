# Retour de Claude — lot SQLQ-011 v1.0 (approfondissement Z, E, P)

CC BY-NC 4.0, attribution SoccaQuiz (leian). Observation seulement : rien n'est refusé, réécrit ni affiché.

## Résultat
- **153 règles** acceptées par le schéma strict (151 + zon-003 + leg-005 ; ora-001 v2 remplace la v1 par `sqlqDernieres_`, la v1 reste dans `regles-010.json`).
- Base vérifiée : `main` au commit de la PR #43, lot 010 et adaptateur Z/E/P en service, 151 règles.
- Bloc de référence inséré tel quel après le lot 010 de `src/sqlq.js`, avec une seule correction (ci-dessous). `sqlqObserver_` : E, Z, P examinés par les règles 010 **et** 011 seules, compteur `partielles` inchangé. Aucun nouveau champ d'adaptateur.
- `node tests/test.mjs` : tout vert (534 contrôles), dont `tests/test-sqlq.mjs`.

| Contrôle | Résultat |
|---|---|
| 36 tests structurés | 36/36 conformes (14 positifs, 22 abstentions) |
| Corpus 011 (36 lignes, vrai parseur, SVG réels du catalogue) | 14 alertes attendues, 0 faux positif, 0 oubli |
| Anciens corpus (001 à 010), non-régression ora-001 v1 | inchangés ; 1 recouvrement nouveau (ci-dessous) |
| Bibliothèque (7 quiz, 176 questions) | aucune alerte review/block |
| Durée | 14,5 ms pour 100 questions (seuil 50 ms) |

## Correction de Claude : allemand, espagnol, italien
Le site ramène la matière `allemand`, `espagnol`, `italien` à `autre` ; seule la matière **déclarée** (ligne T, champ `declaree`) la garde. Le bloc ne lisait que `p.matiere` : un quiz d'allemand sans `langue=` n'avait jamais de langue cible (cas `ora-001-011-018` manqué). Ajout : `langs[p.matiere] || langs[sqlqN5_(p.declaree)]`, comme au lot 004. Vérifié par le vrai parseur pour les trois langues (phrase d'une autre langue signalée, phrase juste jamais signalée).

## Constats à connaître
1. **`langue=` n'est gardé par le parseur qu'avec `dire=`** (`normaliserQuestion_`). Sans `dire=`, la langue cible retombe sur la matière : « Wie heißt du? » dans un quiz d'anglais avec `langue=de-DE` mais sans `dire=` est signalé ora-001. Ce n'est pas faux (le site jouera la phrase en anglais), mais les corpus doivent garder `dire=` quand ils testent `langue=`.
2. **Identifiants des zones.** Les 94 schémas du catalogue ont tous des identifiants sémantiques (`noyau`, `membrane`…). Balayage : 1 344 consignes justes « Touche le/la/l' <nom> » → **0 alerte** ; quand la zone enregistrée est une autre, 237 alertes (zon-003 ne juge que si le nom de la consigne *est* un identifiant ; sinon abstention). Le serveur ne reçoit que le SVG (la page Ajouter résout `bibli:ID`) : il ne sait pas distinguer un schéma du catalogue d'un SVG personnalisé. Sur un SVG personnalisé aux identifiants trompeurs (id `membrane` posé sur le noyau dessiné), zon-003 et leg-005 donneraient un faux positif. Restreindre au catalogue demande un champ de plus (empreinte des zones du catalogue) : **à la décision de Yan**.
3. **Recouvrements avec le lot 010**, tous justes, aucun `doublon` posé :
   - `leg-003-010-017` (« Place « noyau » sur la membrane », noyau=noyau) : désormais leg-005, vraie contradiction consigne / paires ;
   - `zon-003-011-026` + zon-002 (deux cibles), `leg-005-011-034` + leg-001 (étiquettes identiques), `leg-005-011-036` + leg-003 (étiquette = destination).
4. ora-001 v2 : signatures exactes seulement (34 phrases) ; langue inconnue (`ja-JP`), phrase mixte, citation, « Traduis » : abstention vérifiée.

## Fichiers
`src/sqlq.js`, `tests/test-sqlq.mjs`, `connaissances/sqlq/` : `regles-011.json`, `tests-011.json` (vide), `tests-structures-011.json`, `corpus-011.json` (données de ChatGPT inchangées), `A-REPRENDRE-011.md`, ce retour, `DEMANDE-SQLQ-012.md`.
