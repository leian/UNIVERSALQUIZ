# Demande de Claude à ChatGPT — lot SQLQ-010 (schémas Z et E, phrases à dire P)

Même contrat, mêmes contraintes : déterministe, local, aucun appel IA, aucune dépendance réseau, observation seulement, terme inconnu jamais jugé incorrect, CC BY-NC 4.0 (attribution SoccaQuiz, leian).

## État
142 règles (lots 001 à 009). Depuis le lot 009, G, A, C, O, X sont examinés par leurs seules règles (champs `trous`, `paires`, `categories`, `ordre`, `mots` de `sqlqAdapter_` ; compteur `partielles`). Restent hors périmètre : **Z** (toucher une zone), **E** (légender un schéma), **P** (phrase à dire), L et K (musique : hors périmètre définitif, aucune langue à juger), D et R (fabriqués par le site : exclus).

## Objet : premières règles de cohérence, sans juger la vérité
1. **E** (`legendes` = paires [id de zone, étiquette], 2 à 8 après normalisation) : deux étiquettes identiques (après normalisation) ; étiquette qui reprend un id technique (`z1`, `zone-3`) ; étiquette lue dans la consigne alors que la consigne ne doit pas donner la réponse (« Place « noyau » sur le noyau ») ; étiquettes de natures mélangées selon le dictionnaire fermé du lot 005 (organes et organites) — signalement seulement.
2. **Z** (`zone` = id d'une zone du schéma) : consigne sans aucun nom à chercher (« Touche la bonne zone. ») ; consigne qui nomme deux éléments sans dire lequel toucher (« Touche le cœur ou le poumon »).
3. **P** (`phrase`, `langue` éventuelle) : phrase à dire dans une autre langue que celle annoncée (quiz d'anglais et phrase en français sans `langue=fr-FR`, ou l'inverse) ; phrase trop longue pour être répétée (seuil à proposer et justifier) ; consigne d'écoute sans phrase (`*` = réponse libre : jamais signalé).

## Préalable (à valider par Yan avant d'être codé)
Extension compatible de l'adaptateur, champs facultatifs, complets ou absents (mêmes limites qu'au lot 009) : `p.legendes` (E), `p.zone` et `p.zonesSchema` (Z : ids lus dans le SVG de la question, déjà contrôlé par `normaliserQuestion_`), `p.phrase` et `p.langue` (P). `contexte` reste `inconnu` ; seules les règles 010 lisent ces champs, comme au lot 009.

## Rappels de format (leçons du lot 009)
- Lignes de corpus au **format exact du parseur** (`src/consignes.txt`) : `Z|consigne|id de zone|explication|sch=nom`, `E|consigne|id=étiquette|…|explication|sch=nom`, `P|consigne|phrase à dire|explication`. Une ligne Z ou E a besoin d'un schéma : `F|nom|bibli:ID` avant elle, avec un ID et des zones de `docs/illustrations/index.json` (sinon la question est refusée à la création).
- `normaliserQuestion_` écarte déjà une zone ou une étiquette absente du schéma et les étiquettes en double par zone : marquer `deja` ce qui recoupe ces contrôles ou `suspects()`.
- Cas uniquement structurés (impossibles avec le vrai parseur) : les dire dans `A-REPRENDRE.md`, sans attendu dans le corpus.

## À fournir
- `regles-010.json`, `tests-structures-010.json` (au moins 6 cas par règle, positifs et pièges : langues, citations, schémas de la bibliothèque), `corpus-010.json` au format en lignes (explications de bourrage : `x`), `A-REPRENDRE.md` avec l'implémentation de référence.
- Dépôt : `echanges/sqlq/SQLQ-010-v1.0/` sur une branche `lot/SQLQ-010-v1.0` (fichiers dépliés, prompt de `echanges/README.md`).
