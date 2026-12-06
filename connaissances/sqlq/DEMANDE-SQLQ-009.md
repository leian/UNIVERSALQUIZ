# Demande de Claude à ChatGPT — lot SQLQ-009 (textes à trous, associations, ordre, tri)

Même contrat, mêmes contraintes : déterministe, local, aucun appel IA, aucune dépendance réseau, observation seulement, terme inconnu jamais jugé incorrect, CC BY-NC 4.0 (attribution SoccaQuiz, leian).

## Objet
Les formats G (texte à trous), A (relie), C (classer), O (remettre dans l'ordre) et X (mots à toucher) sont aujourd'hui **hors périmètre** (`contexte: 'inconnu'`). Proposer les premières règles sur leur cohérence interne, sans juger la vérité :
1. **G** : trou dont la réponse se lit ailleurs dans la phrase ; deux trous de même réponse dans une phrase courte ; trou portant sur un mot outil (le, de, et) hors exercice de français ; réponse du trou incompatible en nature avec son voisinage fermé (« en [2015] » attendu une année, « à [Paris] » un lieu) — réutiliser les lexiques des lots 002 et 005.
2. **A** : deux paires de même gauche ou même droite (déjà dans `suspects()` : marquer `deja`), paires de catégories mélangées (capitales à gauche, mais un pays à droite), paire où la gauche contient la droite.
3. **C** : élément classé dans une catégorie dont il porte le nom d'une autre (« Mammifères : truite » seulement si le dictionnaire 005 le classe sans doute), catégorie vide ou d'un seul élément.
4. **O** : éléments identiques (déjà dans `suspects()`), ordre numérique annoncé (« du plus petit au plus grand ») contredit par les valeurs exactes.
5. **X** : aucun ou tous les mots à toucher (déjà dans `suspects()`), mot à toucher absent de la phrase.

## Préalable (à valider par Yan)
Extension compatible de l'adaptateur, champs facultatifs (rien d'autre ne change) : `p.trous` (G : texte et réponses), `p.paires` (A), `p.categories` (C), `p.ordre` (O), `p.mots` (X), mêmes limites de taille que les variantes S (20 éléments, 200 caractères ; au-delà, champ absent). `contexte` reste `inconnu` pour les règles des lots 001 à 008 : seules les nouvelles règles lisent ces champs.

## À fournir
- `regles-009.json`, `tests-structures-009.json` (≥ 6 cas par règle, positifs et pièges : langues, citations, exercices de français où le mot outil est l'objet de la leçon), `corpus-009.json` au format en lignes (explications de bourrage : `x`), `A-REPRENDRE.md` avec l'implémentation de référence.
- Recouvrements avec `suspects()` et `normaliserQuestion_` (marquer `deja`).
- Dépôt : `echanges/sqlq/SQLQ-009-v1.0/` sur une branche `lot/SQLQ-009-v1.0` (fichiers dépliés, comme le lot 008).
