# Préparation des données

## Trois sortes de transcription, jamais confondues
| Sorte | Où | Emploi |
|---|---|---|
| Humaine | Corpus 14, lettres familiales, Europeana (source « manual » seulement) | Texte de référence |
| Machine corrigée par une personne | Greetings From!, lignes sans « * » ni « @ » | Texte de référence, après un contrôle supplémentaire |
| Machine seule | Lignes « * » et « @ », pages Europeana lues par machine | **Écartée** |

Aucune pseudo-transcription n'a été fabriquée ni utilisée. Notre lecteur sert seulement à retrouver **quelle** ligne humaine correspond à une image. Le texte gardé vient toujours de la transcription humaine.

## Étapes
1. Récupération : `c14_prep.py`, `gf_prep.py`, `tb_liste.py` puis `tb_prep.py`, `lf_prep.py` et `lf_flux.py` (une seule demande à Zenodo, lecture au fil de l'eau).
2. Détection des lignes par le moteur de SoccaQuiz (`ema_lire.mjs`, SQOCR-002), réduites à 80 points de haut.
3. Association : `aligner_lots.py` quand les retours à la ligne sont transcrits, `aligner_suivi.py` pour les lettres familiales, dont le texte est continu.
4. Filtres : ligne trop éloignée de sa transcription, illisible, raturée, signe inconnu, doublon dans la même lettre, longueur incompatible avec l'image.
5. Partage par scripteur ou par dossier : `jeux.py`. Un scripteur mis de côté n'est jamais dans l'apprentissage.

## Filtres propres à une source
- **Europeana** : 325 lignes sur 1 935 probablement imprimées (lues sans faute et avec assurance par le lecteur d'imprimé) retirées, puis les pages surtout imprimées. Ratures et passages douteux retirés.
- **Greetings From!** : 128 lignes sur 335 retirées, car le texte corrigé complète ou transforme l'adresse écrite (abréviation développée, « * » au milieu d'un nom).
- **Lettres familiales** : l'édition **corrige l'orthographe**. Vu à l'œil : « crocodil » écrit, « crocodile » édité. Un lecteur appris sur ces lignes apprendrait à corriger en silence, ce que nous refusons. Une ligne est donc retirée quand les deux lecteurs lisent le même mot et que l'édition en donne un autre. Ce filtre réduit le défaut sans le supprimer.
- **Corpus 14** : fautes d'origine conservées dans la transcription. Rien à corriger.

## Méthode proposée pour les cartes du Grand Est (non exécutée)
L'entrepôt est fermé pour maintenance et le manuscrit n'y est pas transcrit. Quand il rouvrira :
1. Lire le README et la licence dans l'archive, puis garder les seules zones « manuscrit » des annotations COCO ; les zones « timbre », « cachet » et « imprimé » servent à masquer le reste.
2. Découper les lignes et proposer une première lecture par K4 (filière commerciale). Cette lecture est une **proposition**, rangée à part et marquée « machine ».
3. Une personne corrige chaque ligne face à l'image. Seules les lignes validées changent de statut.
4. Une deuxième personne relit 10 % des lignes. Au-delà de 2 % de caractères différents, le lot est relu en entier.
5. Ordre de grandeur à mesurer sur les 50 premières lignes avant de décider : aucun temps n'est annoncé ici.
