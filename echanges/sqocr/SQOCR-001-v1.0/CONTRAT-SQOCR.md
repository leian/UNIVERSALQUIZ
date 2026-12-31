# Contrat de sortie `sqocr/1.0` (proposition)

Fabriqué et contrôlé par `prototype/moteur/contrat.mjs` (`construireDocument`, `verifierContrat`). Un ajout de champ garde la version 1.x ; un retrait ou un changement de sens passe en 2.0.

```json
{
  "contrat": "sqocr/1.0",
  "moteur": { "nom": "SQOCR", "version": "0.1.0-experimental", "modeles": ["PP-OCRv6-small/fr257/f16"] },
  "document": { "type": "image", "pages": 1 },
  "transcription_brute": "Le gaz O2 est\nindispen-\nsable.",
  "texte_structure": "Le gaz O2 est indispensable.",
  "suggestions": [],
  "pages": [{
    "numero": 1, "largeur": 2100, "hauteur": 2800, "source": "ocr",
    "preparation": { "quarts_de_tour": 1, "feuille_redressee": false, "eclairage_uniformise": true, "nettete": 310 },
    "lignes": [{ "id": "p1-l1", "texte": "Le gaz O2 est", "confiance": 0.94, "ecriture": "manuscrite_probable", "modele": "PP-OCRv6-small/fr257/f16", "coordonnees": [[120,300],[900,302],[900,360],[120,358]] }],
    "blocs": [{ "id": "p1-b1", "type": "paragraphe", "lignes": ["p1-l1"], "texte": "…", "cesures": [{ "brut": "indispen-/sable", "recolle": "indispensable" }] }],
    "incertains": [{ "ligne": "p1-l1", "debut": 7, "fin": 9, "texte": "O2", "confiance": 0.93, "raison": "lecteurs_en_desaccord", "alternatives": [], "autre_lecture": "O₂" }],
    "avertissements": [], "problemes": []
  }],
  "bilan": { "mots": 6, "mots_incertains": 1, "part_incertaine": 0.167, "a_relire": true },
  "temps_ms": { "total": 7400, "pages": [], "fils": 4 }
}
```

## Trois textes distincts
| Champ | Contenu |
|---|---|
| `transcription_brute` | les lignes telles que lues, dans l'ordre de lecture |
| `texte_structure` | mêmes caractères, lignes réunies en paragraphes, césures refermées et tracées dans `cesures` |
| `suggestions` | corrections éventuelles d'un **autre** moteur. Toujours vide à la sortie de SQOCR |

## Valeurs
- `source` : `ocr` ou `texte_natif` (confiance `null`, aucun passage incertain).
- `type` de bloc : `titre`, `paragraphe`, `liste`, `tableau` (avec `rangees`).
- `ecriture` : `imprimee_probable`, `manuscrite_probable`, `inconnue`. Indicatif : déduit de la confiance, pas d'un détecteur dédié.
- `raison` : `illisible`, `nombre_ou_symbole`, `lecture_douteuse`, `lecteurs_en_desaccord`.
- `debut` et `fin` : positions en points de code Unicode dans la ligne.
- `avertissements` : `image_floue`, `image_petite`, `orientation_incertaine`, `zones_non_lues:N`, `pages_non_lues:N`, `controle_indisponible`.
- `problemes` : `aucun_texte`. `bilan.a_relire` : page vide, problème, ou plus de 15 % de mots incertains.
- Garanties contrôlées : aucune ligne perdue ou répétée dans les blocs, passages incertains bien placés, confiances entre 0 et 1.
- La confiance n'est **pas** une probabilité d'exactitude : une erreur peut rester non signalée.

## Interconnexions étudiées (aucun moteur modifié)
| Moteur | Apport possible | Règle à respecter |
|---|---|---|
| Création de quiz (`page-ajouter.html`, `apiAjouterQuiz`) | envoyer `texte_structure` à l'IA au lieu des photos : moins de données envoyées, texte relu par le parent | ne jamais envoyer un document `a_relire` sans validation |
| SQKE (connaissances) | rapprocher un nombre incertain d'un fait connu | proposer dans `suggestions`, ne pas remplacer |
| SQLQ (langue) | contrôler les questions créées à partir du texte | ne pas l'appliquer à la leçon : une citation peut contenir une faute |
| SQGE (exercices sans IA) | reconnaître un thème (tables, conversions) et proposer un générateur | aucune question tirée d'un passage incertain |
| SQCE (correction des réponses) | aucun lien direct | ses tolérances ne doivent pas masquer une erreur de lecture |
| SQPE (parcours) | aucun lien direct ; éventuellement la matière et le thème du document | aucune donnée de lecture conservée |
