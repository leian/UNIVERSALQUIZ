# Licences et réserves

Lecture faite par Claude, sans valeur d'avis juridique.

## Correction : BRESSAY n'est pas utilisable commercialement
La [fiche Zenodo](https://zenodo.org/records/11637681) annonce CC BY 4.0. Le fichier `README.md` livré dans l'archive dit au contraire : « The BRESSAY dataset may be used for non-commercial research and teaching purposes only ». Les deux textes se contredisent ; le plus strict est retenu.

- L'ancien modèle commercial F avait appris 4 797 lignes de BRESSAY. **Il ne doit pas servir à un usage commercial.**
- Le nouveau modèle commercial repart du modèle Inria, sans aucun poids de C, E ou F, et sans BRESSAY.
- La filière non commerciale garde BRESSAY : SoccaQuiz est gratuit et éducatif. La diffusion des poids reste non commerciale.

Les fichiers de licence livrés avec les autres corpus ont été relus : aucune autre restriction trouvée.

## ÉMA
- Licence lue sur la fiche du compte CNRS de Hugging Face : CC BY-NC-SA 4.0. Le README précise que les scans sont anonymisés et recueillis après autorisation parentale. Page ORTOLANG non lue (hôte inaccessible).
- Aucune clause ne parle de l'entraînement d'une IA. L'usage non commercial, la copie et l'adaptation sont permis avec attribution et partage à l'identique.
- **Par prudence, les poids qui ont appris ÉMA sont traités comme une adaptation** : diffusion sous CC BY-NC-SA 4.0, avec la citation demandée : Catherine Boré, Marie-Noëlle Roubaud, Marie-Laure Elalouf, *Corpus ÉMA, écrits scolaires*, ORTOLANG, 2023, https://hdl.handle.net/11403/ema-ecrits-scolaires-1/v4 ; jamais d'usage commercial.
- Aucun scan, aucune ligne et aucune transcription ne sont copiés dans le dépôt.
- Lignes contenant un nom masqué (`#A_h#`) : écartées. Quelques prénoms peuvent rester dans des récits. Le modèle ne sort que ce qu'il lit sur l'image.

## Attribution à afficher avec le modèle non commercial
Corpus ÉMA, écrits scolaires (CC BY-NC-SA 4.0) ; RIMES (CC BY-NC 4.0) ; BRESSAY (non commercial) ; et les corpus CC BY 4.0 et MIT listés dans CORPUS-COMMERCIAL.md.

## Réserve maintenue sur la filière commerciale
Le modèle de départ de l'Inria est publié sous Apache-2.0, mais [sa fiche](https://zenodo.org/records/21788405) cite la base IAM (recherche non commerciale) et des données privées. **La filière commerciale n'est donc pas juridiquement sécurisée** tant que l'auteur ou un juriste ne l'a pas confirmé.

## Diffusion des poids H10
ÉMA est sous CC BY-NC-SA 4.0. Savoir si des poids appris sur ce corpus en sont une « adaptation », à partager sous la même licence, n'est pas tranché. Par prudence : diffusion non commerciale seulement, avec mention d'ÉMA, de RIMES et de BRESSAY. Ceci n'est pas un avis juridique.
