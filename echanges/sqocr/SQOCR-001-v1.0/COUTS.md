# Coûts

Tarifs lus le 31 décembre 2026 : [Pages](https://developers.cloudflare.com/pages/functions/pricing/), [limites de Pages](https://developers.cloudflare.com/pages/platform/limits/), [R2](https://developers.cloudflare.com/r2/pricing/).

## Ce que télécharge une famille, une seule fois
| Composant | Brut | Compressé |
|---|---|---|
| ONNX Runtime (WASM) | 14,9 Mo | 3,8 Mo |
| Détection | 5,0 Mo | 3,6 Mo |
| Lecteur principal | 6,1 Mo | 5,7 Mo |
| Second lecteur (si nécessaire) | 6,2 Mo | 5,7 Mo |
| **Total** | **32,3 Mo** | **18,8 Mo** |

Le calcul se fait ensuite sur l'appareil : **0 € par page**, quelle que soit la fréquence.

## Coût mensuel de fonctionnement
| Familles | Pages lues par mois (2 / 8 / 30 par famille) | Calcul serveur | Pages (statique) | R2 (variante) |
|---|---|---|---|---|
| 1 000 | 2 000 / 8 000 / 30 000 | 0 € | 0 € | 0 € |
| 10 000 | 20 000 / 80 000 / 300 000 | 0 € | 0 € | 0 € |
| 50 000 | 100 000 / 400 000 / 1 500 000 | 0 € | 0 € | 0 € |

- **Cloudflare Pages** : requêtes statiques gratuites et illimitées, 25 Mio par fichier. Notre plus gros fichier fait 14,2 Mio.
- **R2** : 10 Go, 10 millions de lectures et sortie gratuites chaque mois. Cas défavorable : 50 000 familles qui retéléchargent 6 fichiers **chaque semaine** (Safari peut vider le stockage d'un site non ouvert depuis 7 jours) = 1,2 million de lectures, toujours gratuit.
- **Trafic** : 50 000 premières installations = environ 0,95 To, puis autant à chaque changement complet de modèles. Aucun coût facturé d'après ces pages. Réserve : à ce volume, Cloudflare peut juger l'usage inhabituel ; R2 est alors la voie prévue pour les fichiers lourds.
- **Workers** : inutiles. Aucun quota commun n'est consommé.

Le budget de 20 € par mois est donc tenu avec une marge entière. À titre de comparaison, une IA serveur calculée le 28 décembre pour 10 000 familles et 2 à 3 quiz par jour revenait à 380 à 4 340 € par mois. Attention : SQOCR ne remplace que la **lecture** de la photo, pas la rédaction du quiz.

## SQOCR-002 : estimation (hypothèses, non mesurées)
| Poste | Estimation |
|---|---|
| Corpus | 400 pages d'environ 80 scripteurs : 300 pour l'entraînement (6 000 à 7 500 lignes), 100 pour la validation et le test |
| Annotation | 8 à 10 min par page en corrigeant une prélecture, soit 55 à 65 h de travail humain |
| Repère | PyLaia a été entraîné sur 10 188 lignes ; l'article HTR annonce des premiers gains dès 40 à 80 lignes |
| Calcul | modèle de 3 millions de paramètres, quelques heures de carte graphique par essai |
| Dépense | 0 € visé avec des quotas gratuits ; de l'ordre de 10 à 30 € en location, **soumis à accord préalable** |
| Délai | 4 à 8 semaines, dont l'essentiel pour recueillir et relire les pages |

Étape courte recommandée avant tout engagement : 10 scripteurs et 40 pages, pour voir si la courbe d'erreurs descend.
