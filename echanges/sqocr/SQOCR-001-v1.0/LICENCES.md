# Licences

| Composant | Usage | Licence | Redistribution par SoccaQuiz |
|---|---|---|---|
| PP-OCRv6 small, détection et lecture (PaddleOCR, extraits de `rapidocr`) | principal | Apache-2.0 | oui, avec licence, attribution et mention des modifications |
| PP-OCRv6 small HTR (B. Kiessling, ALMAnaCH, Inria ; [Zenodo](https://zenodo.org/records/21788405)), conversion ONNX Magn1mf | second lecteur | Apache-2.0 | oui, mêmes conditions |
| ONNX Runtime Web 1.31.1 | calcul | MIT | oui |
| pdf.js 6.5.438 | PDF | Apache-2.0 | oui |
| PP-OCRv5 mobile | comparaison | Apache-2.0 | non utilisé |
| Tesseract.js 7 et données françaises | comparaison | Apache-2.0 | non utilisé |
| PyLaia RIMES (Teklia) | comparaison | MIT pour les poids, entraînés sur RIMES (CC BY-NC 4.0) | non utilisé |
| Polices @fontsource du corpus | génération | libres (OFL ou Apache), non déposées ici | sans objet |

## Modifications à déclarer
Alphabets réduits au français (257 et 173 classes) et poids stockés sur 16 bits. Le modèle d'essai `htr-adapte` a été réentraîné par SoccaQuiz sur des lignes synthétiques et réelles : polices `@fontsource` sous OFL 1.1 ou Apache-2.0, liste de mots `an-array-of-french-words` sous MIT, textes du dépôt. Il a aussi appris sur Copiste d'un jour (BAnQ), CREMMA Wikipedia, Moonshines, BRESSAY, ScaDS.AI, GNHK, Testaments de Poilus, Péraire, CREMMA Manuscrits du 20e, Doniau-Danest et DiaGraMo (CC BY 4.0, attribution obligatoire) et School Notebooks EN (MIT), ainsi que RIMES 2011 (CC BY-NC 4.0). **Ce modèle est donc réservé à un usage non commercial.** Liens et détails : `ADAPTATION.md`. Aucun fichier de modèle n'est déposé dans ce dépôt.

## Points d'attention
- **RIMES** ([Zenodo](https://zenodo.org/records/10805048)) : CC BY-NC 4.0. Utilisé depuis le 1er janvier 2027 sur décision de Yannick : réservé au modèle non commercial. Un modèle commercial, sans RIMES, est tenu à jour en parallèle.
- **Données d'entraînement du modèle HTR** : l'auteur publie les poids sous Apache-2.0 à partir de nombreux corpus. Nous nous appuyons sur cette licence, sans avoir audité chaque corpus. Sa fiche cite la base IAM (recherche non commerciale) et des données privées : point à confirmer avant toute vente, voir [MODELES.md](MODELES.md).
- **Indra OCR, handwriting-reader** : conditions restrictives, écartés.
- **Photos d'élèves** : l'accord des parents ne vaut que pour l'usage décrit. L'écriture est une donnée personnelle.
- La licence du code de ce lot suit celle du dépôt.
