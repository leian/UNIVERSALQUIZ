# Modèles

Même architecture que SQOCR-001 : PP-OCRv6 small HTR, 173 signes, lignes de 80 points, 6,2 Mo en 16 bits. Dans le prototype, ils prennent la place de `htr-adapte.onnx`. Poids **hors dépôt** : `/mnt/project-files/sqocr/sqocr-002/`.

| | Commercial **KC** | Non commercial **H10** |
|---|---|---|
| Fichier | `htr-commercial-002.onnx` | `htr-non-commercial-002.onnx` |
| SHA-256 (navigateur) | `ce682dd0008db3f782d9654e6e56eda55196b9d0c6912b0d3a335fb064187cb0` | `3fdd23035e90b8d9077e12d24ae06c6ef79749ec4bbf3d660350d63d48de12ee` |
| SHA-256 (PyTorch) | `0170b4745bd0a3b3a76d430143f72d74b60eca5e6e9e2636b0f2a258a8f28b93` | `bb7b6680f07b7c8581c344957bad20c1062eecb0dc87f79f1f75b5211ac6d8f6` |
| Chaîne | Inria, K1, K2, K3, moyenne K1 et K3 | Inria, modèles de SQOCR-001 (dont C, E, F), G, H0, H9, H10 |
| Provenance | `manifestes/commercial.json` | `manifestes/non-commercial.json` |
| Statut | candidat ; **pas juridiquement sécurisé** | candidat, non publié |

## Anciens modèles
| Modèle | SHA-256 (navigateur) | Statut |
|---|---|---|
| F, ancien commercial | `5ba76d7148250f742231779fc289f1190a44c177dca2a196e1724d7869f19dd4` | **retiré de la filière commerciale** (BRESSAY) |
| G, ancien non commercial | `69373a4bf6c2a93643abeaf6f9c32b210ef5b9e1659f91d1932baa3eaf8ce4d3` | en service sur l'adresse d'essai jusqu'à décision de Yannick |

## Règles
- Aucun poids non commercial n'entre dans la filière commerciale. F, C et E comptent comme non commerciaux.
- Réserve non levée : le modèle de départ de l'Inria a appris sur IAM (non commercial) et sur des données privées.
- H10 a appris sur ÉMA (CC BY-NC-SA) : usage non commercial, mention du corpus. La question du partage à l'identique pour des poids publiés n'est pas tranchée (LICENCES.md).
- Aucune page privée n'a servi à apprendre.
