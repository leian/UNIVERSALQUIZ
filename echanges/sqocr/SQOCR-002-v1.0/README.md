# SQOCR-002 v1.0 : écritures scolaires françaises

**Commencer par [RAPPORT-FINAL.md](RAPPORT-FINAL.md).** Rien ici n'est utilisé par SoccaQuiz ni publié. L'architecture (double lecture locale dans le navigateur) est celle de [SQOCR-001](../SQOCR-001-v1.0/README.md) ; seuls les poids du second lecteur changent.

| Document | Contenu |
|---|---|
| [PROMPT-SQOCR-002.md](PROMPT-SQOCR-002.md) | mission de Yannick |
| [SOURCES-CORPUS.md](SOURCES-CORPUS.md), [LICENCES.md](LICENCES.md) | corpus examinés, droits |
| [CORPUS-COMMERCIAL.md](CORPUS-COMMERCIAL.md), [CORPUS-NON-COMMERCIAL.md](CORPUS-NON-COMMERCIAL.md) | données de chaque filière |
| [ENTRAINEMENTS.md](ENTRAINEMENTS.md) | entraînements réalisés |
| [BENCHMARK.md](BENCHMARK.md), [ERREURS-CRITIQUES.md](ERREURS-CRITIQUES.md) | mesures |
| [MODELES.md](MODELES.md) | modèles, empreintes, historique |
| [DEMANDES-AUTORISATION.md](DEMANDES-AUTORISATION.md) | courriers préparés, **non envoyés** |
| `manifestes/` | provenance de chaque filière |
| `outils/` | scripts |

## Reproduire
Aucune donnée ni aucun poids n'est dans le dépôt. `TRAVAIL` est un dossier local hors dépôt. Préparer d'abord l'environnement et les corpus de SQOCR-001 (`../SQOCR-001-v1.0/outils/adaptation/`). Il faut 16 Go de mémoire, 4 cœurs, environ 20 Go de disque ; pas de carte graphique.

```
export TRAVAIL=/chemin/hors/depot ONEDNN_PRIMITIVE_CACHE_CAPACITY=64 MALLOC_ARENA_MAX=2
cd outils
# 1. ÉMA : mettre la liste des fichiers (API Hugging Face, révision du manifeste) dans $TRAVAIL/ema/arbre.json
python telecharger-ema.py && python ema_pages.py
node lire.mjs $TRAVAIL/ema/pages.json $TRAVAIL/ema/pages $TRAVAIL/ema 0/1     # découpe en lignes
# 2. Association aux transcriptions. Validation et test : lecture par G. Apprentissage : relecture par H0.
python lire_lot.py G.pt  $TRAVAIL/ema/lu-G.json  $TRAVAIL/ema/l
python ema_aligner.py $TRAVAIL/ema/lu-G.json  $TRAVAIL/ema/brut.pkl
python ema_aligner.py $TRAVAIL/ema/lu-H0.json $TRAVAIL/ema/brut2.pkl          # lignes d'apprentissage seulement
python ema_final.py
# 3. Entraînement : réglages exacts dans ENTRAINEMENTS.md
DOSE=… python entrainer.py NOM depart.pt PAS 12 TAUX
# 4. Mesures
python ev_ema.py validation A.pt B.pt ; python ev_pages.py final A.pt ; python critiques.py $TRAVAIL/ema/r-validation-A_pt.json
```
Export pour le navigateur : `exporter.py` puis `compacter-poids.py` de SQOCR-001. Les scripts versionnés sont ceux exécutés, avec deux changements : les chemins passent par `TRAVAIL` et les noms de personnes des dossiers d'ÉMA sont remplacés par des empreintes (équivalence vérifiée sur les 841 pages).
