# Les deux modèles de lecture manuscrite

Décision de Yannick, 1er janvier 2027 : tenir à jour **deux modèles** à chaque nouveau développement.

| | Commercial | Non commercial |
|---|---|---|
| Fichier (hors dépôt) | `htr-commercial.onnx` | `htr-non-commercial.onnx` |
| Version actuelle | F | G (F prolongé avec RIMES) |
| Corpus ajoutés par SoccaQuiz | licences CC BY 4.0, MIT et lignes synthétiques | les mêmes, plus RIMES (CC BY-NC 4.0) |
| Adresse d'essai | non | oui |

## Mesures comparées (caractères faux, écritures ou pages jamais vues)
| Jeu | Commercial | Non commercial |
|---|---|---|
| Élève, 7 premières pages, moteur complet | 6,2 % | 6,1 % |
| **Élève, 7 pages nouvelles du 1er janvier, moteur complet** | **6,6 %** | **6,5 %** |
| dont 4 pages de rédaction | 2,9 à 5,3 % | 2,7 à 5,3 % |
| dont histoire et maths | 7,9 à 15,6 % | 7,9 à 15,0 % |
| 46 mains françaises, lecteur seul | 8,1 % | 7,6 % |
| 100 courriers RIMES, lecteur seul | 9,0 % | 7,5 % |
| 35 photos en anglais, lecteur seul | 12,3 % | 12,2 % |
| 28 enfants tchèques, lecteur seul (mêmes phrases qu'à l'entraînement) | 15,4 % | 12,2 % |

Mots faux sur les pages nouvelles : 28,3 % et 27,3 %. Ces pages n'ont servi à aucun choix de modèle : c'est la mesure la plus honnête à ce jour, mais toujours **une seule élève**. Transcriptions faites par Claude, à relire.

Pour cette élève, les deux modèles se valent. RIMES aide surtout sur l'écriture d'adultes.

## Essai privé : apprendre l'écriture de l'élève
Les deux modèles ont été prolongés de 250 pas avec 140 lignes de ses anciennes pages, puis mesurés sur les 7 pages nouvelles : 6,6 → **5,7 %** (commercial) et 6,5 → **6,1 %** (non commercial). Mots faux : 24,4 % et 25,5 %. Le gain est réel mais modeste. Ces versions restent privées et ne sont pas publiées.

## Règles
1. Tout nouveau corpus est classé avant usage. Licence non commerciale, réservée à la recherche ou incertaine : jamais dans le modèle commercial.
2. Le modèle commercial ne part jamais des poids du modèle non commercial, même par moyenne. Le sens inverse est permis.
3. `entrainer.py` n'utilise RIMES que si la variable `RIMES` est donnée : ne jamais la donner pour le modèle commercial.
4. Les deux modèles sont mesurés sur les mêmes jeux, et les deux colonnes ci-dessus sont mises à jour ensemble.
5. Les pages d'élèves ne servent qu'à la mesure ou à des essais privés. Aucun modèle publié ne les a apprises.

## Réserve sur le modèle commercial
**Correction du 1er janvier 2027 : ce modèle F ne doit pas servir à un usage commercial.** Il a appris sur BRESSAY. La fiche Zenodo de BRESSAY annonce CC BY 4.0, mais le fichier `README.md` livré dans son archive dit : « may be used for non-commercial research and teaching purposes only ». La restriction la plus stricte est retenue. Le modèle est reconstruit sans ce corpus dans SQOCR-002.

« Commercial » décrit les corpus **ajoutés par SoccaQuiz**. Le modèle de départ de l'Inria est publié sous Apache-2.0, qui autorise l'usage commercial. Mais [sa fiche](https://zenodo.org/records/21788405) cite, parmi ses données d'entraînement, la base IAM, réservée à la recherche non commerciale, et des données privées. Avant toute vente, faire confirmer ce point par l'auteur ou un juriste.
