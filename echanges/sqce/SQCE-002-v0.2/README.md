# SQCE-002 v0.2 · Correction des saisies textuelles

SoccaQuiz (leian) · CC BY-NC 4.0. Étude locale, réservée à la contre-expertise. Aucun chargement par l’application.

La [mission](PROMPT-SQCE-002.md) porte sur les questions S. Le [rapport](RAPPORT.md) relie les décisions du moteur aux propositions pédagogiques et aux alertes. Le [suivi](SUIVI.md) indique ce qui reste à valider.

## Rejouer depuis la racine

```sh
D=echanges/sqce/SQCE-002-v0.2
node construire.mjs
node "$D/recette.mjs"
```

Node seul suffit. La construction fournit le vrai Code.gs assemblé. La recette vérifie les instantanés et les invariants avant de chronométrer. Pour rééditer les trois sorties après examen des écarts, ajouter `--produire` puis vérifier le diff. Aucun accès réseau, compte, modèle ou paquet externe pour cette recette.

- [Corpus source](corpus.txt) et [guide d’annotation](ORACLE.md). Le numéro est la position de l’essai, de 1 à 300.
- [Import et édition](import.mjs), [variantes observées](variantes.md), [observateur pur](observer.mjs) et [tests](recette.mjs).
- [Décisions par essai](decisions.tsv), [mesures par groupe](mesures.md) et [non-régression](RECETTE.md).
- [Politique proposée](POLITIQUE.md) et [passation à Claude](A-REPRENDRE.md).

Les données sont des exemples originaux synthétiques préparés avec Codex pour ce lot. Les paires imposées viennent de la mission. Les extraits de moteur sont lus localement dans le dépôt. Aucune saisie personnelle ni ressource tierce redistribuée.
