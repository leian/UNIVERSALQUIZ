# Inventaire des sources (2 janvier 2027)

« Identifié » ne veut pas dire « récupéré ». Les nombres de lignes préparées sont dans [STATISTIQUES.md](STATISTIQUES.md).

## Les quatre sources demandées
| Source | Constat vérifié | État |
|---|---|---|
| [Historical Postcards Dataset](https://doi.org/10.57745/GELGHH) | 4 293 cartes, fonds Image'Est, vers 1899-1930, Licence Ouverte Etalab 2.0. Selon la [notice B2FIND](https://b2find.eudat.eu/dataset/edf02b7a-74f0-5c40-a143-933f3b259389) (v1.1), seul le texte **imprimé** est transcrit ; le manuscrit est annoncé « pour de futures versions ». Un [projet étudiant](https://github.com/EkiaND/historical-postcards-dataset) cite une v2.0 de 2026, non lue | **Non récupéré** : entrepôt en maintenance (erreur 503, deux essais le 2 janvier) |
| [Greetings From!](https://huggingface.co/datasets/biglam/greetings-from-postcards) ([Zenodo](https://zenodo.org/records/10005566)) | 2 469 lignes d'adresse, dont 1 250 corrigées à la main. Les autres portent « * » ou « @ » | **Récupéré** : 230 zones d'adresse francophones, 562 lignes corrigées |
| [Europeana Transcribe](https://europeana.transcribathon.eu/) | 2 402 pages françaises à transcription terminée, 244 dossiers, 40 163 lignes. Surtout des lettres et carnets de 1914-1918 | **Récupéré en partie** : 348 pages de 164 dossiers, 3 pages par dossier au plus |
| [Corpus 14](https://huggingface.co/datasets/datasets-CNRS/corpus14) | 1 793 textes, 1 076 pages ayant leur image, 17 scripteurs avec images sur les 37 annoncés, 25 627 lignes | **Récupéré** ; 251 pages découpées, 40 au plus par scripteur |

**Europeana, enfants et école** : 25 dossiers citent des enfants et 9 l'école, dans leur description. Aucun n'est un échange scolaire contemporain.

**Greetings From!, étude sur 102 000 cartes** : seules les 500 images annotées sont publiées. Ni les 102 000 images ni d'autres transcriptions n'ont été trouvées ([article](https://ceur-ws.org/Vol-3558/paper6180.pdf)).

## Cinquième source trouvée
| Source | Constat vérifié | État |
|---|---|---|
| [S'écrire au XIXe siècle. Une correspondance familiale](https://zenodo.org/records/5810596) (EHESS, C. Dauphin et D. Poublan) | 3 248 lettres transcrites par des chercheuses, 6 499 images. README de l'archive : **Licence Ouverte 2.0** pour les textes et les images, sauf une liste de lettres du Muséum (droits réservés). Contient des lettres écrites par deux enfants de la famille | **Récupéré en partie**, lettres du Muséum exclues. **Seule source de ce lot utilisable dans les deux filières** |

## Autres pistes examinées
| Source | Constat | Suite |
|---|---|---|
| [ANKO, cartes postales suisses](https://aclanthology.org/L18-1038/) | Surtout en allemand | Écartée |
| [Cartes postales des Archives municipales de Sèvres](https://www.data.gouv.fr/datasets/cartes-postales-anciennes-des-archives-municipales) et autres jeux de data.gouv.fr | Notices et vues, pas de transcription du manuscrit | Écartées |
| [Photographies de la région parisienne](https://github.com/AlZorba/cartes_postales) | Légendes de photos, pas de correspondance | Écartée |
| RIMES | Lettres françaises contemporaines | Déjà dans la filière non commerciale |

**Aucune carte postale française contemporaine, de vacances ou d'enfant, avec image, transcription et licence claire, n'a été trouvée.**
