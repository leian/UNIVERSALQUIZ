# Vérification des licences

| Source | Images | Transcriptions | Modèle commercial | Modèle non commercial |
|---|---|---|---|---|
| Cartes du Grand Est | Etalab 2.0 annoncée, README non lu (site en maintenance) | Etalab 2.0 annoncée ; manuscrit non transcrit | Possible après lecture du README et transcription humaine | Idem |
| Lettres familiales, EHESS | Etalab 2.0, sauf lettres du Muséum | Etalab 2.0 | **Oui**, avec attribution | **Oui**, avec attribution |
| Greetings From! | CC BY-SA 4.0 | CC BY-SA 4.0 | **Non** | Essai seulement, réserve ci-dessous |
| Europeana Transcribe | Dossiers retenus : CC BY-SA 3.0 | Même droit que le document | **Non** | Essai seulement, réserve ci-dessous |
| Corpus 14 | CC BY-NC-SA 3.0 FR, sans licence distincte pour les fac-similés | CC BY-NC-SA 3.0 FR, écrite dans chaque fichier | **Jamais** | **Oui** |

## Points vérifiés
- **Lettres familiales.** Le README de l'archive a été lu, pas seulement la fiche Zenodo, qui affiche « CC BY 2.0 ». Il dit : textes et images « published under Open License 2.0 », sauf les fac-similés du Muséum national d'histoire naturelle. Ces lettres sont exclues par leur titre.
- **Europeana, droits par dossier** (2 402 pages) : 2 077 pages en CC BY-SA 3.0, 248 « pas de droit d'auteur, autres restrictions », 74 avec seulement la mention CC0 des métadonnées, 2 en CC BY-SA 2.0, 1 du domaine public. Une seule page est donc clairement libre pour la filière commerciale : elle ne justifie pas un entraînement. Les transcriptions faites par une machine sont écartées.
- **Accès Europeana** : export public de la page du document, sans compte, une demande par seconde au plus.

## Réserve sur le partage à l'identique (CC BY-SA)
Selon [l'analyse de Creative Commons](https://creativecommons.org/using-cc-licensed-works-for-ai-training-2/), l'obligation de partage à l'identique joue quand une œuvre adaptée est diffusée. Si des poids sont considérés comme une adaptation, ils devraient alors porter la même licence.

Nos poids non commerciaux contiennent déjà des corpus CC BY-NC-SA. Les deux licences demandent chacune d'être la licence du résultat : elles ne peuvent pas être respectées ensemble. Que des poids soient ou non une adaptation n'est pas tranché.

**Conséquence appliquée** : les modèles appris avec Greetings From! ou Europeana servent à mesurer. Ils ne sont ni diffusés ni proposés comme candidats sans décision de Yannick. Corpus 14, en CC BY-NC-SA comme ÉMA, ne pose pas ce problème.

## Attributions à reprendre si un modèle est diffusé
- « S'écrire au XIXe siècle. Une correspondance familiale », C. Dauphin et D. Poublan, EHESS, Centre de recherches historiques, Licence Ouverte 2.0, https://doi.org/10.5281/zenodo.5810596.
- Corpus 14, laboratoire Praxiling (CNRS, université Paul-Valéry Montpellier 3), CC BY-NC-SA 3.0 FR.

## Données personnelles
Les scripteurs sont désignés par un code. Aucun nom, aucune adresse et aucune transcription ne sont recopiés dans ce dépôt. Les lettres ont plus de cent ans, sauf quelques dossiers Europeana dont la date n'a pas été vérifiée une à une.
