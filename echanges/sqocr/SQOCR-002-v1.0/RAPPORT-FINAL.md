# SQOCR-002 v1.0 : rapport final (2 janvier 2027)

## En bref
- **Non commercial (H10) : net progrès.** Sur 48 écoliers et collégiens français jamais vus, 9,4 % de caractères faux au lieu de 12,1 %, et 32 % de mots faux au lieu de 39,5 %. Au primaire : 6,7 %. Gain sur 52 élèves sur 55, sans régression au-delà du seuil fixé.
- **Commercial (KC) : mis en conformité, sans progrès.** 13,0 % contre 12,8 %. L'ancien modèle avait appris sur BRESSAY, réservé à un usage non commercial : il fallait le refaire.
- **Cible de 5 % non atteinte**, ni celle de 15 % de mots faux, ni celle de 10 s sur téléphone (aucune mesure nouvelle).

## Tableau comparatif
| | Ancien commercial (F) | **Nouveau commercial (KC)** | Ancien non commercial (G) | **Nouveau non commercial (H10)** |
|---|---|---|---|---|
| Corpus | adultes français, étrangers, photos, enfants tchèques, **BRESSAY** | les mêmes sans BRESSAY, avec TIME US | ceux de F et RIMES | ceux de G et **ÉMA** |
| Lignes réelles | environ 34 700 | environ 32 000 | environ 45 800 | environ 53 500 |
| Élèves français appris | 0 | 0 | 0 | 164 (7 689 lignes) |
| **Écoliers et collégiens inconnus (48) : caractères** | 12,8 % | 13,0 % | 12,1 % | **9,4 %** |
| **Les mêmes : mots** | 41,1 % | 42,3 % | 39,5 % | **32,2 %** |
| Primaire inconnu (29) | 10,1 % | 10,5 % | 9,6 % | **6,7 %** |
| Nombres faux (test final) | 40,8 % | 38,0 % | 38,6 % | **32,1 %** |
| Négations fausses (test final) | 31,8 % | 36,1 % | 31,8 % | **27,8 %** |
| Élève privé, pages du 1er janvier, moteur complet | 6,6 % | 7,0 % | 6,5 % | **5,3 %** |
| Entraînement ajouté | | environ 3 h | | environ 3 h 10 |
| Taille à télécharger | 18,8 Mo | 18,8 Mo | 18,8 Mo | 18,8 Mo |
| Téléphone | 20,1 et 16,5 s (anciennes mesures) | non mesuré | | non mesuré |
| Coût | 0 € | 0 € | 0 € | 0 € |
| Licence | inutilisable pour la vente | réserve Inria (IAM) à lever | non commercial | non commercial (ÉMA, RIMES, BRESSAY) |
| Régressions | | élève privé +1,0 et +0,4 ; adultes +0,5 | | adultes +0,5 ; photos +0,5 (sous le seuil) |

Détail par niveau et par jeu : [BENCHMARK.md](BENCHMARK.md). Catégories sensibles : [ERREURS-CRITIQUES.md](ERREURS-CRITIQUES.md).

## Objectifs
| Cible | Résultat H10 | Atteint |
|---|---|---|
| Caractères ≤ 5 % sur élèves inconnus | 9,4 % (primaire 6,7 %) | non |
| Mots ≤ 15 % | 32,2 % | non |
| ≤ 10 s par page sur téléphone | non mesuré | inconnu, peu probable |
| 0 € et aucune transmission | oui | oui |
| Taille maintenue | oui | oui |
| 10 000 lignes scolaires françaises | 10 805 préparées, 7 689 apprises | en partie |
| 20 000 lignes et plus | aucun corpus accessible | non |

## Ce qui limite
1. **La durée d'apprentissage** : les erreurs baissaient encore à la dernière étape (9,6 puis 8,5 puis 8,2 %), mais de moins en moins.
2. **L'écriture du collège et du lycée**, plus rapide : 12,9 et 26,7 %.
3. **Les matières** : ÉMA est en français. Maths, unités et légendes sont presque absentes.
4. **Les droits** : Scoledit, Scolinter et Limoges sans licence trouvée ; demandes prêtes, non envoyées ([DEMANDES-AUTORISATION.md](DEMANDES-AUTORISATION.md)). RésolCo et Mirror Writing injoignables depuis l'environnement.

## Recommandation
1. **Adopter H10 comme modèle non commercial de référence** et le mettre sur l'adresse d'essai, à la place de G, après accord de Yannick. L'essayer sur son téléphone : durée et fidélité.
2. **Garder KC comme seul modèle commercial admissible**, sans l'utiliser pour une vente tant que la réserve sur le modèle Inria n'est pas levée. F ne doit plus servir à cet usage.
3. **Ne pas encore brancher l'OCR manuscrit sur la création de quiz sans relecture** : un nombre sur trois est mal lu sur des élèves inconnus.
4. Pour continuer, la voie la plus utile est d'obtenir des copies d'élèves de plusieurs classes et matières, avec accord, surtout en maths et en sciences.
