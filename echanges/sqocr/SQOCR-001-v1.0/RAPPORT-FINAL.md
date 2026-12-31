# SQOCR-001 : rapport final

## Réponse courte
Un moteur de lecture local, gratuit et sans compte **fonctionne** dans le navigateur. Il est prometteur pour l'**imprimé net**, mais **pas encore fiable pour le cahier manuscrit** : 17,7 % de caractères faux, pour une cible de 8 %. Il ne doit pas alimenter seul la création de quiz.

## Les cinq décisions demandées
| Option | Constat mesuré | Recommandation |
|---|---|---|
| Intégrer un modèle existant | imprimé net 1,1 % (une page réelle), 0,8 % en synthétique | **oui pour l'imprimé et les PDF**, après essai sur téléphone et une vingtaine de pages réelles |
| Adapter un modèle préentraîné | les deux modèles retenus sont adaptables, légers et sous Apache-2.0 | **oui, c'est la voie du manuscrit** |
| Hybride imprimé / manuscrit | l'aiguillage dégrade la lecture ; même un choix presque parfait resterait à 16,6 % | **non comme aiguillage, oui comme contrôle** : deux lecteurs font passer les erreurs signalées de 66 à 90 % |
| SQOCR-002, entraînement | seul moyen identifié d'approcher 8 % | **à préparer, sans le lancer** : d'abord 10 scripteurs et 40 pages |
| Abandons | Tesseract, PyLaia RIMES, TrOCR sur téléphone, quantification 8 bits, modèle créé de zéro | **abandonner**, motifs dans l'étude comparative |

## Ce qui est démontré
- Lecture dans Chrome sans aucun envoi, hors connexion après la première ouverture.
- 18,8 Mo à télécharger une fois (compressés), 0 € par page, 0 € d'hébergement estimé jusqu'à 50 000 familles.
- Les modèles ont été allégés d'environ la moitié ou plus sans perte mesurable.
- Le texte n'est jamais corrigé en silence et les doutes sont montrés au parent.

## Ce qui ne l'est pas
- **Aucun essai sur un vrai téléphone.** Risques : durée en double lecture et mémoire (pic d'environ 790 Mo sur ordinateur).
- Une seule écriture d'élève, 10 pages réelles, transcriptions à faire vérifier.
- Des erreurs restent muettes : 4 mots à chiffres ou symboles sur les pages réelles.
- Fractions empilées, flèches manuscrites et légendes de schéma sont mal lues.
- Pas de comparaison avec une IA généraliste sur ces pages.

## Suite proposée
1. Yannick essaie le prototype sur son téléphone Android et vérifie quelques transcriptions.
2. Si la durée convient : proposer la lecture locale pour l'imprimé et les PDF, avec relecture par le parent.
3. Réunir 40 pages de 10 scripteurs, avec accord des familles, pour un essai court d'adaptation.
4. Décider de SQOCR-002 selon la baisse d'erreurs obtenue. Chiffrage dans [COUTS.md](COUTS.md).

Gemini, Duck.ai et les autres parcours actuels restent disponibles.
