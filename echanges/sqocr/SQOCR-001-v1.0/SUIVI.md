# Suivi

## Réalisé
| Phase | État |
|---|---|
| 1. Étude | faite, sources dans `ETUDE-COMPARATIVE.md` |
| 2. Corpus | 108 pages synthétiques ; 10 pages réelles privées. Corpus réel de 100 pages : non constitué |
| 3. Banc | fait ; IA généraliste non mesurée, Android mesuré sur 2 pages |
| 4. Prototype | fait, 11 étapes ; redressement de feuille présent mais désactivé |
| 5. Interface | faite, vue en format téléphone et ordinateur dans Chrome |
| 6. Fidélité | faite ; des erreurs muettes subsistent |
| 7. Contrat | `sqocr/1.0` proposé ; interconnexions étudiées, aucun moteur modifié |
| 8. Entraînement | essai court et gratuit fait, voir `ADAPTATION.md` ; SQOCR-002 non lancé |
| 9. 50 000 utilisateurs | étudié |

Tests du 31 décembre 2026 : 28 sur 28 réussis (`node --test tests/*.test.mjs`).

## Décisions techniques
- Alphabet réduit au français et poids sur 16 bits : lecture identique, lecteur principal 3,5 fois plus petit (21,2 à 6,1 Mo).
- Redressement de feuille désactivé : 1,8 % d'erreurs sans, 3,1 % avec (validation synthétique).
- Double lecture activée sous 0,97 de confiance ; seuils 0,93 et « toujours » aussi mesurés (87 et 92 % d'erreurs signalées, contre 90 %).
- Aucun dictionnaire ni modèle de langue.

## Anomalies rencontrées et corrigées
- Dictionnaire PP-OCRv5 décalé d'une position : premières mesures jetées.
- Tesseract recevait des pages tournées : comparaison refaite sur la page remise à l'endroit.
- Une police figurait à la fois en entraînement et en test : corpus refait.
- Colonnes mêlées : ordre de lecture réécrit.
- Le second lecteur recevait des images trop peu contrastées : contraste étiré, erreurs de 28,7 à 22,1 % sur le manuscrit.

- L'ancienne page restait affichée après une mise à jour en ligne : le réseau passe désormais avant la copie locale pour la page et le code.

## Blocages
- iPhone : inaccessible. Android : premier essai fait par Yannick, voir `BENCHMARK.md`.
- IA généraliste : envoi de cahiers d'élève non autorisé.
- Hugging Face sert ses gros fichiers depuis un hôte variable selon la région : l'installation peut demander un second essai.

## Hors dépôt
Composants (environ 150 Mo), photos réelles et transcriptions. Aucun fichier de production, aucun moteur et aucun workflow n'ont été modifiés.
