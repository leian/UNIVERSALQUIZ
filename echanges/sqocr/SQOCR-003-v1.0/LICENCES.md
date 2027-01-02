# Licences et réserves

Lecture faite par Claude, sans valeur d'avis juridique. Pour chaque corpus : fiche, README et fichiers de l'archive relus, et le texte le plus strict retenu.

## Filière commerciale : deux ajouts seulement
| Corpus | Licence lue | Où |
|---|---|---|
| German Handwriting | AFL 3.0 | README du dépôt, révision `f08067881aafb8ad50f0ca14c1e57314438b79a2` |
| BHMSDS | MIT, © 2019 wblachowski | fichier LICENSE, révision `07d208e41923b061e338c241e59daacdd2752d53` |

- AFL 3.0 permet l'usage commercial et demande de garder les mentions d'origine.
- Réserve légère : la fiche allemande ne décrit pas l'accord des 15 personnes.
- **Réserve principale maintenue** : le modèle de départ de l'Inria a appris sur IAM (recherche non commerciale) et sur des données privées. **La filière commerciale n'est pas juridiquement sécurisée.**

## NIST SD19 : exclu de tout apprentissage
Le téléchargement est gratuit. Mais le catalogue fédéral renvoie à la [licence générale du NIST](https://www.nist.gov/open/license) tout en parlant d'un accès public restreint et payant, et le NIST peut garder un droit d'auteur sur ses « Standard Reference Data ». La licence est donc traitée comme incertaine. Ces chiffres servent seulement à **mesurer** ; aucun poids ne les a vus.

## Filière non commerciale
| Corpus | Licence lue | Obligations |
|---|---|---|
| MathWriting | CC BY-NC-SA 4.0 (Google), révision `d0a406be8326d3b482b5fa8c3a5a2144e7723e13` | attribution, non commercial, partage à l'identique |
| SMHD, version lignes | CC BY-NC 4.0 (RMIT) | attribution, non commercial |
| DrawEduMath | CC BY-NC 4.0 et règles d'usage responsable, révision `f79b4a30f397d6b7a02d9ebe9b6c5a9735dfecfd` | test seulement ; aucune image ni transcription publiée |

Les poids non commerciaux restent sous **CC BY-NC-SA 4.0**, comme en SQOCR-002 (ÉMA). MathWriting a la même licence : pas de conflit. CROHME, annoncé en CC BY-NC-SA 3.0, n'a pas été utilisé ; la version 3.0 permet une adaptation sous une version ultérieure de la même licence, donc la 4.0 conviendrait.

## Attribution à ajouter au modèle non commercial
- MathWriting : Gervais, Fadeeva, Maksai, *MathWriting: A Dataset For Handwritten Mathematical Expression Recognition*, Google Research (CC BY-NC-SA 4.0).
- SMHD : Nisa, Thom, Ciesielski, Tennakoon, RMIT University, doi 10.25439/rmt.24419986.v1 (CC BY-NC 4.0).
- German Handwriting, FH-SWF (AFL 3.0) ; BHMSDS, wblachowski (MIT).
- Celles de SQOCR-002 restent dues (ÉMA, RIMES, BRESSAY, corpus CC BY).

## Garde-fous contre un nouvel incident BRESSAY
1. Une dose non nulle est nécessaire pour qu'un corpus soit chargé ; les commandes exactes sont dans ENTRAINEMENTS.md.
2. `outils/verifier-filieres.py` refuse un manifeste commercial qui cite un corpus non commercial ou un poids d'origine non commerciale.
3. Départs séparés : KC d'un côté, H10 de l'autre.
