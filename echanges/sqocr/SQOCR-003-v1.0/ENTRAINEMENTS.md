# Entraînements réalisés

Tous sur le processeur de l'environnement de travail (4 cœurs, 16 Go), sans dépense. Images de ligne de 80 points de haut, 12 lignes par pas, AdamW, perte CTC, calcul en bf16. Commandes exactes : [`outils/file-entrainements.sh`](outils/file-entrainements.sh).

| Modèle | Filière | Départ | Pas | Dose de chaque corpus | But |
|---|---|---|---|---|---|
| **K4** | commerciale | KC | 2 400 | français 24 %, allemand 16 %, photos 13 %, maths synthétiques 11 %, enfants 10 %, BHMSDS 10 %, autres 8 %, synthétique 8 % | Lot commercial enrichi |
| **H11** | non commerciale | H10 | 2 400 | ÉMA 36 %, RIMES 9 %, allemand 8 %, français 7 %, photos 7 %, MathWriting 7 %, SMHD 7 %, enfants 5 %, maths synthétiques 5 %, autres 3 %, BHMSDS 3 %, synthétique 3 % | Lot non commercial enrichi |
| SK | commerciale | K4 | 900 | BHMSDS 45 %, maths synthétiques 40 %, rappel 15 % | Lecteur spécialisé maths |
| SH | non commerciale | H11 | 900 | MathWriting 50 %, maths synthétiques 22 %, BHMSDS 18 %, rappel 10 % | Lecteur spécialisé maths |
| PH | non commerciale | zéro | 3 000 | MathWriting 45 %, BHMSDS 30 %, maths synthétiques 25 % | Petit lecteur indépendant, 1,15 million de paramètres |

L'alphabet passe de 173 à 176 signes : ≤, ≥ et la barre de ≠. Les anciens poids sont complétés au chargement.

## Incidents
- Deux arrêts par manque de mémoire, quand des mesures tournaient pendant un entraînement. Mesures et entraînements sont désormais séparés ; la reprise se fait à la dernière sauvegarde.
- Un redémarrage de la machine. Les files ont repris sans perte de modèle.
