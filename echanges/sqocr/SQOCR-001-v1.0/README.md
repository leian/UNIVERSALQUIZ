# SQOCR-001 v1.0 : lecture locale des leçons (expérimental)

**Commencer par [RAPPORT-FINAL.md](RAPPORT-FINAL.md).** Rien ici n'est utilisé par SoccaQuiz ni publié pour les familles.

## Lancer le prototype
Prérequis : Node 22, Python 3 avec `numpy` et `onnx` (`pip install numpy onnx`), Chrome.

```
cd echanges/sqocr/SQOCR-001-v1.0
node outils/installer.mjs            # télécharge et contrôle les composants (environ 150 Mo sur le disque, hors Git)
node outils/serveur.mjs              # puis ouvrir http://localhost:8787/
```
`installer.mjs` accepte le chemin de Python en argument. Chaque fichier est vérifié par son empreinte SHA-256 (`outils/composants.json`).

Sur un téléphone, `http://<adresse du PC>:8787/` ouvre la page, mais sans hors connexion ni calcul sur plusieurs cœurs : le navigateur les réserve aux adresses `https` et à `localhost`. Sur Android, `adb reverse tcp:8787 tcp:8787` puis `http://localhost:8787/` donne le vrai comportement.

## Tests et mesures
```
export PLAYWRIGHT=<dossier de playwright-core>      # Chrome : /usr/bin/google-chrome, ou variable CHROME
node --test tests/*.test.mjs                         # 28 tests : 19 sans modèle, 9 parcours dans Chrome
POLICES=<dossier @fontsource> node outils/generer-corpus.mjs /tmp/syn
node evaluation/banc.mjs /tmp/syn sortie.json --moteur sqocr+htr --ensemble test
node evaluation/deux-lecteurs.mjs <corpus> htr sortie.json
node evaluation/memoire.mjs <image> 4
```
Moteurs du banc : `sqocr`, `sqocr+htr` (défaut du prototype), `ppocrv5`, `tesseract`. PyLaia : `outils/convertir-pylaia.py`, comparaison seulement.

## Contenu
| Dossier | Rôle |
|---|---|
| `prototype/` | page, lecture d'images et de PDF, fil de calcul, `moteur/` (image, détection, lecture, structure, contrat) |
| `outils/` | installation, allègement des modèles, corpus synthétique, serveur local |
| `evaluation/` | mesures, bancs, résultats bruts (`resultats/`) |
| `tests/` | tests automatisés |

Documents : [étude comparative](ETUDE-COMPARATIVE.md), [architecture](ARCHITECTURE.md), [corpus](CORPUS.md), [mesures](BENCHMARK.md), [essai d'adaptation](ADAPTATION.md), [les deux modèles](MODELES.md), [licences](LICENCES.md), [coûts](COUTS.md), [contrat](CONTRAT-SQOCR.md), [suivi](SUIVI.md), [cahier des charges](PROMPT-SQOCR-001.md).
