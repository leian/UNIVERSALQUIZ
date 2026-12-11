# Complément 12 — dépendances et licences

8 décembre 2026. Décision Yan : tous les comptes existants sont des comptes de test, application non réellement utilisée. Réviser lot 12 : retrait des compatibilités historiques envisageable après inventaire et recette ; aucune suppression de compte ou donnée autorisée implicitement. Préserver contenus et tests utiles.

Sources : LICENSE.md (PolyForm Noncommercial 1.0.0), README.md, contrats SQGE v0.7 et SQLQ v1, référentiel SQKE, tests/playwright/package.json et lock, docs/illustrations/index.json, moteur/commun/moteur-quiz.js, docs/confidentialite.html. Comptage réel : 94 schémas, 69 crédits sans fichier source, 12 avec source, 13 sans crédit ; 73 CC0, 7 PD, 1 CC BY 4.0, 13 sans crédit. Métadonnées déclarées, non vérifiées chez les ayants droit.

| ID | Priorité | Preuve / action |
|---|---|---|
| AUD-099 | Haute | Twemoji chargé depuis jsDelivr @twemoji/svg@15.0.0 ; commentaire 'libre de droits' insuffisant. Vérifier licence graphique exacte et attribution effective, conserver notices ; pas de violation établie. |
| AUD-100 | Moyenne | README licence générale PolyForm noncommercial, contrats SQGE/SQLQ et SQKE CC BY-NC 4.0, illustrations licences distinctes. Cartographier périmètres et exceptions dans notices distribuées. |
| AUD-101 | Moyenne | 13 schémas sans champ credit, établir provenance et licence explicites ; ne pas supposer originaux. |
| AUD-102 | Moyenne | 12 schémas avec URL source, notamment subduction CC BY 4.0 domdomegg ; vérifier attribution visible, lien licence, indication de modifications et provenance effective. |
| AUD-103 | Moyenne | moteur-quiz.js 73 mention icônes style Lucide ISC ; établir si copies ou créations originales, vérifier notices de distribution applicables. |
| AUD-104 | Moyenne | Dépendances de runtime externes GitHub Pages/jsDelivr/Google/Cloudflare ; inventaire de disponibilité, versionnement et repli hors ligne. Twemoji version épinglée et repli emoji natif présents. |
| AUD-105 | Basse | lock Playwright racine ISC tandis que README PolyForm ; vérifier métadonnée du projet de tests, dépendances Playwright Apache-2.0 déclarées. |
| AUD-106 | Moyenne | Inventaire dépendances et licences non consolidé dans fichiers examinés ; produire SBOM et contrôle CI, inclure workflows, ressources, polices, licences données. AUD-006 divergence Playwright déjà recensée. |

Pas de scan CVE ni vérification juridique externe, pas de validation exhaustive des sources Wikimedia, pas de certification. Les fichiers package.json racine/tests/relais et docs/illustrations/README.md supposés ne sont pas trouvés ; le manifeste Playwright existe. Pas de modification de production ni fusion.
