# Modèle de prompt ChatGPT par lot (SQGE, SQKE, SQLQ)

Décision de Yan (7 déc. 2026) : à chaque lot, Claude dépose sur Git, dans la même PR que son retour, **la demande et le prompt**, puis donne à Yan **une seule adresse** à transmettre à ChatGPT :
`https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/<dossier>/PROMPT-<CHANTIER>-NNN.md`
(adresse valable une fois la PR fusionnée). Plus de copier-coller du prompt dans le chat.

## Variables à remplacer à chaque lot
| Variable | Exemple (SQGE-008) |
|---|---|
| `NNN` : numéro du lot demandé | 008 |
| `vX.Y` : version du lot demandé | v0.8 |
| `PREC` : lot précédent (retour, reprise, recette, catalogue) | 007 |
| `vPREC` : contrat en vigueur | v0.7 |
| Dossier Claude → ChatGPT | `connaissances/sqge/` (SQGE), `connaissances/sqlq/` (SQLQ), `connaissances/passation/` (SQKE) |
| Dossier de dépôt | `echanges/sqge/SQGE-NNN-vX.Y/` |
| Branche / titre de PR | `lot/SQGE-NNN-vX.Y` / « Lot SQGE-NNN vX.Y » |

Le prompt précédent n'est jamais réutilisable tel quel : partir du dernier `PROMPT-*.md`, changer les variables, les adresses de la section 1 et le contenu des sections 2 et 3.

## Structure (toujours la même)
```
# Prompt ChatGPT — lot <CHANTIER>-NNN vX.Y
Cadre : rôles (ChatGPT / Claude / Yan), contraintes permanentes du chantier.

## 1. LIRE  — adresses raw complètes : DEMANDE-NNN, RETOUR-CLAUDE-PREC, A-REPRENDRE-PREC,
              CONTRAT-vPREC, code intégré, catalogue PREC, recette-PREC.mjs, bloc R, echanges/README.md.
              « Si une adresse ne s'ouvre pas, dis-le et demande le fichier à Yan. »
## 2. DÉCISIONS DE YAN — toutes les décisions en vigueur du chantier (cf. CONTEXTE_PROJET.md).
## 3. FAIRE   — résumé des points de DEMANDE-NNN, hors périmètre.
## 4. DÉPOSER — dossier echanges/…/<LOT>-vX.Y/, fichiers décompressés, branche lot/…, PR vers main ;
              à défaut, zip remis à Yan.
## 5. TERMINE — message court pour Yan + phrase « Lot <CHANTIER>-NNN déposé dans echanges/, PR n ».
```

Décisions SQGE en vigueur (au lot 008) : rectangles carrés exclus ; N avec unité ; formulation de R (`exerciceR_` seule source) ; moitié = option A (QCM et N, distracteur « nombre lui-même » accepté) ; intégration et activation validées séparément.
