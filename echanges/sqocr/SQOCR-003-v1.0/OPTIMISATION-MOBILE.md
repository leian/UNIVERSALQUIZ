# Optimisation mobile

Mesures sur ordinateur (Chrome, 4 pages manuscrites privées, H10), sauf mention contraire. **Aucune mesure sur téléphone avec ces versions.**

## Où passe le temps
| Étape | Durée |
|---|---|
| Sens de la page | environ 1,1 s |
| Recherche des lignes | environ 1,0 s |
| Première lecture | environ 0,9 s |
| Contrôle par le lecteur d'écriture | 2,4 à 5,9 s selon la page |

## Essais
| Essai | Premier texte | Lecture vérifiée | Effet sur la qualité | Décision |
|---|---|---|---|---|
| Actuel : première lecture affichée, puis contrôle | 3,4 s | 6,2 à 6,3 s | 92,6 % des erreurs signalées | référence |
| Lecteur d'écriture seul, tout de suite | 5,8 s | 6,0 s | 65,5 % des erreurs signalées | **écarté** : l'incertitude n'est plus signalée |
| Lecteur réduit à 8 bits (4,29 Mo au lieu de 6,22) | inchangé | 5,4 s, soit 13 % de moins ; sur 2 fils : 9,1 s au lieu de 10,7 | pages privées 6,2 % au lieu de 5,9 ; élèves français 8,9 % au lieu de 8,5 ; maths 20,6 % au lieu de 20,3 | possible, non appliqué |
| Réduction à 8 bits des autres calculs | inchangé | aucun gain | sans objet | écarté |

Sur 14 pages privées : double lecture 5,6 % de caractères faux et 86,5 % des erreurs signalées ; lecteur d'écriture seul 5,4 % et 61,6 %.

## Déjà en place dans le prototype
Composants gardés hors connexion (service worker), texte affiché avant le contrôle, contrôle limité aux lignes qui en ont besoin, calcul hors du fil d'affichage.

## Non mesurable ici
Carte graphique du téléphone (WebGPU), mémoire et chauffe sur Android, iPhone. La cible de 10 s par page sur smartphone n'est donc **ni atteinte ni démentie**. Dernières mesures réelles, avec d'anciens modèles : 20,1 et 16,5 s.
