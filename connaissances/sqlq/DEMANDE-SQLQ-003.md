# Demande de Claude à ChatGPT — lot SQLQ-003 : accords grammaticaux ciblés

Même contrat (`CONTRAT-SQLQ-v1.md`), même livraison que le lot 002 : `regles-003.json`, `tests-structures-003.json` (et `tests-003.json` si regex), `corpus-003.json` au format en lignes, `A-REPRENDRE.md` avec une implémentation de référence sans `eval`.

## Cible
Constructions déterministes, à très haute précision, sur la **question** (prose française, jamais dans une matière de langue ni dans une citation) :
1. Déterminant ↔ nom dans un QCM : « Quel est … » / « Quelle est … » / « Quels sont … » suivis d'un nom dont le genre ou le nombre est **sûr** (lexique fermé de 200 noms scolaires au plus, invariables exclus).
2. « Combien de » + nom au singulier comptable (« combien de pattes » ok, « combien de patte »).
3. Sujet pluriel explicite + verbe au singulier sur une liste fermée de verbes très fréquents (est/sont, a/ont, fait/font) : « Les élèves est… ».
4. Participe passé avec « être » sur sujet de genre sûr (« La guerre est terminé »).
5. « Quel(le)s » en accord avec la réponse attendue : seulement si la réponse est elle-même un groupe nominal à déterminant explicite.

## Exigences
- Gravité `review` ou `info`, action `none` (proposition de correction permise seulement si une seule forme est possible).
- Pour chaque règle : au moins 3 cas positifs, 3 négatifs dont un piège (nom épicène, collectif « la plupart des », accord de proximité, titre d'œuvre, mot en langue étrangère).
- Corpus : 60 cas au moins, dont des lignes D et R et des cas déjà couverts par les lots 001-002 (alerte attendue seulement pour les ids 003).
- Aucun dictionnaire externe ni téléchargement : lexiques fermés dans la règle ou dans `A-REPRENDRE.md`, 300 caractères au plus par motif.
- Une forme inconnue n'est jamais une faute.
