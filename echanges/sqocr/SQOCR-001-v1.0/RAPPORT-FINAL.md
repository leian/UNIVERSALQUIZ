# SQOCR-001 : rapport final

## Réponse courte
Un moteur de lecture local, gratuit et sans compte **fonctionne** dans le navigateur. Il est prometteur pour l'**imprimé net**, mais **pas encore fiable pour le cahier manuscrit** : 17,7 % de caractères faux, pour une cible de 8 %. Il ne doit pas alimenter seul la création de quiz.

**Mise à jour : après adaptation sur des corpus libres, ce taux tombe à 6,1 % sans avoir jamais vu l'écriture de l'élève, et à 7,6 % sur 46 autres mains françaises (lecteur seul).** Voir [ADAPTATION.md](ADAPTATION.md). Deux modèles sont tenus à jour, commercial et non commercial : [MODELES.md](MODELES.md). À confirmer sur des cahiers d'autres enfants.

## Les cinq décisions demandées
| Option | Constat mesuré | Recommandation |
|---|---|---|
| Intégrer un modèle existant | imprimé net 1,1 % (une page réelle), 0,8 % en synthétique | **oui pour l'imprimé et les PDF**, après une vingtaine de pages réelles |
| Adapter un modèle préentraîné | les deux modèles retenus sont adaptables, légers et sous Apache-2.0 | **oui, c'est la voie du manuscrit** |
| Hybride imprimé / manuscrit | l'aiguillage dégrade la lecture ; même un choix presque parfait resterait à 16,6 % | **non comme aiguillage, oui comme contrôle** : deux lecteurs font passer les erreurs signalées de 66 à 90 % |
| SQOCR-002, entraînement | essai court fait : 17,7 → 6,1 % (écriture inconnue, corpus libres) | **oui, à poursuivre** : 10 scripteurs et 40 pages |
| Abandons | Tesseract, PyLaia RIMES, TrOCR sur téléphone, quantification 8 bits, modèle créé de zéro | **abandonner**, motifs dans l'étude comparative |

## Ce qui est démontré
- Lecture dans Chrome sans aucun envoi, hors connexion après la première ouverture.
- 18,8 Mo à télécharger une fois (compressés), 0 € par page, 0 € d'hébergement estimé jusqu'à 50 000 familles.
- Les modèles ont été allégés d'environ la moitié ou plus sans perte mesurable.
- Le texte n'est jamais corrigé en silence et les doutes sont montrés au parent.

## Ce qui ne l'est pas
- **Durée sur téléphone** : 16,5 et 20,1 s par page sur l'Android de Yannick, pour une cible de 10 s. Le texte s'affiche maintenant avant la vérification ; gain à mesurer sur téléphone. iPhone non essayé (pic mémoire d'environ 800 Mo sur ordinateur).
- **Cahier manuscrit** : l'essai de Yannick sur téléphone confirme 57 % de mots faux sur une page pourtant très lisible. Mesuré avant adaptation.
- Une seule écriture d'élève, 10 pages réelles, transcriptions à faire vérifier.
- Des erreurs restent muettes : 4 mots à chiffres ou symboles sur les pages réelles.
- Fractions empilées, flèches manuscrites et légendes de schéma sont mal lues.
- Pas de comparaison avec une IA généraliste sur ces pages.

## Suite proposée
1. Yannick mesure le premier affichage sur son Android et vérifie quelques transcriptions.
2. Si la durée convient : proposer la lecture locale pour l'imprimé et les PDF, avec relecture par le parent.
3. Réunir 40 pages de 10 scripteurs, avec accord des familles, pour un essai court d'adaptation.
4. Décider de SQOCR-002 selon le résultat sur les élèves jamais vus. Chiffrage dans [COUTS.md](COUTS.md).

Gemini, Duck.ai et les autres parcours actuels restent disponibles.
