# Sources examinées (2 janvier 2027)

## Utilisées
| Source | Constat vérifié | Emploi |
|---|---|---|
| [German Handwriting, FH-SWF](https://huggingface.co/datasets/fhswf/german_handwriting) | 10 854 lignes, 15 personnes, transcriptions exactes sur les lignes relues, papier quadrillé ou ligné et tablette. Le README annonce AFL 3.0, sans autre restriction. Il ne dit ni l'âge des scripteurs ni l'accord des personnes | **Les deux filières** |
| [BHMSDS](https://github.com/wblachowski/bhmsds) | 27 000 signes isolés, 18 catégories, licence MIT, « quelques personnes ». Chiffres de style européen | **Les deux filières**, sous forme de calculs composés |
| [MathWriting, images](https://huggingface.co/datasets/deepcopy/MathWriting-human) | CC BY-NC-SA 4.0, partitions officielles gardées. Tracés de tablette, pas de photos de papier. Un tiers de l'apprentissage téléchargé, expressions de niveau scolaire seulement | **Non commercial** |
| [SMHD, version lignes](https://doi.org/10.25439/rmt.24419986.v1) | CC BY-NC 4.0, 9 103 images, 480 documents, lycéens et étudiants écrivant en anglais. Ratures marquées « # ». Transcriptions parfois corrigées ou approchées | **Non commercial**, petite dose |
| [DrawEduMath](https://huggingface.co/datasets/Heffernan-WPI-Lab/DrawEduMath) | CC BY-NC 4.0 et règles d'usage responsable. Descriptions d'enseignants, **pas de transcription ligne à ligne** | **Test seulement** : 127 extraits de 54 copies transcrits à la main par Claude |
| [NIST SD19](https://www.nist.gov/srd/nist-special-database-19), partition hsf_4 | Téléchargement gratuit. Chiffres de lycéens américains. Conditions de réutilisation contradictoires (voir LICENCES.md) | **Test seulement** |

## Non utilisées
| Source | Constat | Suite |
|---|---|---|
| [MathWriting+](https://doi.org/10.5281/zenodo.15091575) | Mêmes expressions que MathWriting, avec la structure (fractions, exposants, indices). CC BY-NC-SA 4.0, 1,1 Go | Pas téléchargé : il ne sert qu'à un lecteur qui rend la structure, alors que le nôtre rend une ligne de texte |
| [MathNet57789](https://huggingface.co/datasets/Heffernan-WPI-Lab/MathNet57789) | Accès donné à la main à un compte identifié | Demande à faire par Yannick. Aucune transcription annoncée |
| [CROHME 2016](https://tc11.cvc.uab.es/datasets/ICFHR-CROHME-2016_1) | Hôte ouvert par Yannick, mais le serveur présente un certificat incomplet : la connexion n'est pas vérifiable. Aucune licence lue sur la page ; la mission annonce CC BY-NC-SA 3.0 | Pas téléchargé : la vérification n'a pas été désactivée. MathWriting couvre le même besoin |
| [IBM UB-2](https://buffalo.edu/cubs/research/datasets.html) | 200 personnes, pages en français, transcription par ligne. Accès par courriel, aucune licence publiée | Demande préparée. **Meilleure piste française trouvée** |
| [IRONOFF](https://ieeexplore.ieee.org/document/791823/) | Mots et caractères français, Nantes, 1999. Aucune page de diffusion ni licence trouvée | Demande préparée |
| [Children Handwritings Database, IRISA](https://www-intuidoc.irisa.fr/children-handwritings-database/) | 147 enfants, 27 000 lettres isolées sur tablette, recherche seulement | Écarté : lettres isolées |
| [KIHT-children, IRISA](https://www-shadoc.irisa.fr/kiht-children-dataset/) | 41 enfants, stylo à capteurs, recherche seulement, formulaire | Écarté : pas d'images |
| [Handwriting Homework](https://huggingface.co/datasets/XinyueZhou/Handwriting_Homework_dataset) | Accès sur demande, contenu et licence non lisibles | Non utilisé |
| [Math Notes, HumynLabs](https://huggingface.co/datasets/HumynLabs/English-Handwritten-Math-Notes-Dataset) | CC BY 4.0, aucune transcription | Non utilisé |
| [OpenHand-Synth](https://zenodo.org/records/18759951) | Écriture synthétique, CC BY 4.0 | Écarté : nos lignes synthétiques suffisent |

À surveiller : le [projet ANR TranScript](https://anr.fr/Projet-ANR-26-CE38-2595) prévoit des bases d'écriture d'élèves du CP à la terminale, destinées aux chercheurs.

## Blocages de SQOCR-002 réexaminés
| Source | État le 2 janvier 2027 |
|---|---|
| Mirror Writing | Entrepôt toujours « en maintenance ». Aucune copie officielle ailleurs trouvée |
| RésolCo | Site joignable seulement en `http`, toujours hors de portée. L'[article de 2024](https://www.shs-conferences.org/articles/shsconf/pdf/2024/06/shsconf_e-calm2024_01002.pdf) annonce une diffusion par Ortolang ou Nakala, sans lien vers les scans |
| Scoledit, Scolinter | Aucune licence nouvelle trouvée |
| Limoges | Aucune condition nouvelle trouvée |

Belgique, Suisse, Québec, Luxembourg : aucun corpus d'élèves avec images et transcriptions trouvé (Hugging Face, Zenodo, HTR-United, recherche générale).

**Aucune nouvelle écriture d'élève français utilisable n'a été trouvée.** C'est toujours ce qui manque le plus.
