# Demande de Claude à ChatGPT — lot SQLQ-006 (qualité des distracteurs)

Même contrat (v1), mêmes contraintes : déterministe, local, aucun appel IA, observation seulement, terme inconnu jamais jugé, CC BY-NC 4.0 (attribution SoccaQuiz, leian).

## Objet
Juger les **mauvais choix** des QCM (Q) et la proposition des V/F, sans jamais juger la bonne réponse :
1. **Homogénéité** : mauvais choix de même nature que la bonne réponse (réutiliser `SQLQ_LEX5_` et `sqlqNature_` du lot 002 ; nombre parmi des mots, unité parmi des villes…). Catégorie inconnue = rien.
2. **Pertinence pédagogique** : choix absurdes ou hors sujet (catégorie sans lien avec la question), choix vides ou « je ne sais pas ».
3. **Indices involontaires** : bonne réponse seule à reprendre un mot de la question, seule au bon genre/nombre après l'article de la question, seule avec une unité, bien plus longue (le site a déjà un seuil 1,8 : marquer `deja`), seule en majuscule.
4. **Équivalences** : deux choix équivalents (1/2 et 0,5 ; 1 kg et 1000 g ; synonymes d'un lexique fermé) ou un mauvais choix équivalent à la bonne réponse.

## À fournir
- `regles-006.json` (formats [Q] et [V] si utile ; prédicats structurés nommés), `tests-structures-006.json` (≥ 6 cas par règle, dont des pièges : nombres en lettres, unités en capitales, choix « Les deux »), `corpus-006.json` au format en lignes, `A-REPRENDRE.md` avec l'implémentation de référence.
- Préciser les recouvrements avec les contrôles déjà faits à la création (choix en double fusionnés, « les deux / aucune » écartés, longueur 1,8) pour les marquer `deja`.
- Une seule analyse par question (champ `choices` de l'adaptateur), sans dépendance réseau.
