# Avis de Claude · lot SQCE-005 v0.5 (PR #177, tête aa9a176)

19 déc. 2026. Contre-expertise indépendante. Aucune fusion, aucune activation.

## Contrôles rejoués

- **Périmètre.** Depuis 1ab05bd (#176), seul `echanges/sqce/SQCE-005-v0.5/` change (9 fichiers). Aucun fichier de moteur, serveur, données, SQGE, workflow ni des dossiers SQCE-003 et SQCE-004. `observer.mjs` reste une fonction pure sans import.
- **Gel.** 6e00db7 ne contient que `corpus-inedit-003d.txt`, inchangé jusqu'à la tête ; SHA-256 conforme au rapport (`0b2635…a7a4`). Les 22 sondes de Claude ouvrent le corpus, dans l'ordre, signes inchangés.
- **Recette.** Arbres 90d84a5 et 2cc5cdb construits à part, recette rejouée (Chrome) : `decisions.tsv` identique à l'octet, `mesures.md` identique hors durées. Les 691 anciens essais gardent leurs colonnes v0.2 à v0.4 et la v0.5 ne change aucune de leurs étiquettes. Seuils Claude : 9/10 historique, 4/4 actuel arbitré.
- **Sondes de l'avis v0.4.** Sortie v0.4 reproduite à l'octet ; v0.5 : 0 fausse alerte, 0 discutable, 5 vraies alertes sur les deux arbres (masse `M` devenue abstention, comme le rapport le dit).
- **Non-régression.** `build/` et `build-site/` identiques à 2cc5cdb ; SQCE-001 réussit ; CI de la tête verte (Playwright ordinateur et mobile ; Moteur, données et relais).

## Sondes inédites (22 cas, contre-expertise-005/)

| Famille | Résultat v0.5 (deux arbres) |
|---|---|
| Sigles lexicalisés hors liste : `covid`, `pacs`, `sicav`, `modem`, `zup`, `led` | **6 fausses alertes `casse`** |
| Sigle lexicalisé avec « en majuscules » explicite : `sida` | abstention (alerte attendue) |
| Unités et éléments nommés : `H`, `Ko`, `w`, `NA`, `CO`, `°c`, `ω`, `Onu` en majuscules exigées | 8 vraies alertes |
| Litre, microlitre, grandeurs `v`/`i`, jour `J`, `marianne` | abstention, correct |
| Micromètre en mu grec `μm` pour `µm` | refusé par le moteur (code 0), hors observateur |

Grammalecte (dictionary-fr 3.0.0) écrit lui-même `pacs`, `sicav` et `modem` en minuscules : la vérification du lot s'est limitée aux sept mots de la demande.

## Avis

Lot conforme à la demande et reproductible. Mais une liste fermée de sigles lexicalisés reste toujours en retard sur l'usage : le critère « zéro fausse alerte » retombe à 6/6 sur des sigles non recensés. Seule une règle qui ne dépend pas d'une liste tient ce critère. Décision de Yan demandée (garder la liste en l'élargissant, ou abstention sur tout sigle en minuscules sauf « en majuscules » explicite). Observateur non intégrable en l'état.

SoccaQuiz (leian) — CC BY-NC 4.0.
