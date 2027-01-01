# Étude comparative (31 décembre 2026)

« Mesuré » : obtenu dans ce lot, voir [BENCHMARK.md](BENCHMARK.md). « Publié » : chiffre de l'auteur, sur ses données, non comparable d'une ligne à l'autre.

## Synthèse
| Solution | Imprimé français | Manuscrit | Taille | Navigateur | Licence | Décision |
|---|---|---|---|---|---|---|
| **PP-OCRv6 small** (PaddleOCR) | très bon (mesuré) | meilleur des modèles mesurés, insuffisant | 30 Mo publié, 11,2 Mo après allègement | ONNX, WASM (mesuré) | Apache-2.0 | **retenu, lecteur principal** |
| **PP-OCRv6 small HTR** (Kiessling, Inria) | moyen (mesuré) | proche du précédent, erreurs différentes (mesuré) | 13 Mo, 6,2 Mo allégé | ONNX, WASM (mesuré) | Apache-2.0 | **retenu, second lecteur de contrôle** |
| PP-OCRv5 mobile | correct (mesuré) | faible (mesuré) | 16,6 Mo (lecture seule) | ONNX, WASM (mesuré) | Apache-2.0 | dépassé par la v6 |
| Tesseract.js 7 | bon sur page nette (mesuré) | inutilisable (mesuré) | environ 4,6 Mo | natif WASM (mesuré) | Apache-2.0 | écarté |
| PyLaia RIMES (Teklia) | très faible (mesuré) | très faible sur nos cahiers (mesuré), bon sur RIMES (publié) | 21,4 Mo | converti en ONNX pour ce lot, WASM (mesuré) | MIT, données non commerciales | écarté |
| TrOCR français | non mesuré | CER publié 9,4 % (adultes) | 61,6 M de paramètres pour la plus petite version française | possible, lent | MIT pour la grande, non indiquée pour la petite | écarté pour le téléphone |
| Kraken | dépend du modèle | outil de référence pour l'entraînement | moteur Python | non, export ONNX du modèle | Apache-2.0 | **retenu pour SQOCR-002** |
| Indra OCR (Datalab) | non mesuré | non mesuré | serveur | non | RAIL-M, clause concurrents | écarté |

## Détails et sources
- **PP-OCRv6** : tailles et scores dans la [documentation PaddleOCR](https://paddleocr.dev/models). Manuscrit anglais publié : 67,8 % de lignes exactes (medium, 132,7 Mo), 61,1 % (small), 39,3 % (tiny, 6,3 Mo). La version tiny est donc trop faible et la medium trop lourde. 18 708 caractères, dont la majorité chinois : réduire la dernière couche à 257 classes utiles divise le lecteur par 1,7 **sans changer la lecture**. Entraînement complémentaire possible (PaddleOCR ou kraken).
- **Variante latine PP-OCRv5** : [latin_PP-OCRv5_mobile_rec](https://huggingface.co/PaddlePaddle/latin_PP-OCRv5_mobile_rec), 84,7 % de lignes exactes publié. Non mesurée : la v6 small couvre le français et devance la v5 mobile sur nos pages.
- **PP-OCRv6 HTR** : [Zenodo 21788405](https://zenodo.org/records/21788405), 3,24 M de paramètres, 44 langues. Français publié : CER 10,01 %, WER 20,27 %. Conversion ONNX reprise de [Magn1mf](https://huggingface.co/Magn1mf/pp-ocrv6-small-htr-onnx). L'[article](https://arxiv.org/pdf/2609.20064) rapporte des gains dès 40 à 80 lignes annotées.
- **PyLaia RIMES** : [Teklia/pylaia-rimes](https://huggingface.co/Teklia/pylaia-rimes), CER publié 4,53 % (3,47 % avec modèle de langue) sur des **lettres d'adultes**. Sur nos cahiers : 59,8 % d'erreurs. Notre conversion lit correctement des lignes propres en polices manuscrites, l'échec vient donc de l'écart entre les images d'entraînement et des photos de cahier. Son alphabet n'a ni « + », ni « × », ni « → », ni « ₂ ». C'est l'exemple même de la mise en garde du cahier des charges.
- **TrOCR** : [grande version française](https://huggingface.co/agomberto/trocr-large-handwritten-fr) CER publié 9,4 % ; [petite version](https://huggingface.co/personalizedrefrigerator/trocr-small-fr) sans licence indiquée. Ce type de modèle écrit la suite probable : il peut **inventer un mot plausible**, ce qui s'oppose à la fidélité demandée. Durée publiée par [de-htr-web](https://huggingface.co/naeyn/de-htr-web) : 2,1 s par ligne, soit environ une minute par page.
- **Preuves de faisabilité dans un navigateur** : [de-htr-web](https://huggingface.co/naeyn/de-htr-web) (allemand, 9,84 Mo, CER publié 8,57 %, 253 ms par ligne). [handwriting-reader](https://github.com/Smaail0/handwriting-reader) atteint 8,71 % sur RIMES avec 1,35 Mo, mais ses poids sont réservés à la recherche.
- **Tesseract** : stable et pérenne, conçu pour l'imprimé. Ne remet pas une page tournée à l'endroit avec le modèle français seul.
- **Écritures d'enfants** : aucun modèle trouvé n'est évalué sur des cahiers d'enfants français. ScolEdit et E:CALM sont des corpus de transcriptions, sans score de lecture ni licence claire pour notre usage.

## Exécution
| Point | Constat |
|---|---|
| ONNX | les trois lecteurs s'exécutent dans ONNX Runtime Web 1.31.1 (mesuré) |
| WebAssembly | 14,8 Mo, 3,8 Mo compressé ; plusieurs cœurs si la page envoie les en-têtes COOP et COEP |
| WebGPU | non mesuré. Le composant dépasse 25 Mio, limite par fichier de Cloudflare Pages |
| Quantification 8 bits | mesurée sur le lecteur principal : fichier 2 fois plus petit, mais plus d'erreurs et aucune accélération. Écartée |
| Poids sur 16 bits | taille divisée par 2, lecture inchangée. Retenue |
| Smartphone | mesuré sur l'Android de Yannick : 16,5 et 20,1 s par page, sans blocage. iPhone non mesuré |
| Pérennité | PaddleOCR et ONNX Runtime sont actifs ; une copie des poids chez SoccaQuiz évite toute dépendance |

Une IA généraliste n'a pas été comparée sur les pages réelles : elles contiennent les cahiers d'une élève et ne pouvaient pas être envoyées sans autorisation.
