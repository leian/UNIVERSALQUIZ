# Tolérances de correction du moteur · impact mesuré (v2)

18 déc. 2026. Décision 3 de l'avis de Claude sur SQCE-002 (`/mnt/project-files/sqce/AVIS-CLAUDE-SQCE-002.md`), autorisée par Yan, puis règle précisée par Yan le même jour : « chat ou un chat fonctionne, de même école ou ecole, pomme = la pomme, par contre Louis XIV et Louis XVI c'est une faute ». **Change des scores : ne pas fusionner sans nouvel accord explicite de Yan.** Un push sur `main` qui touche `moteur/` ou `src/` republie le relais et app.soccaquiz.fr : la fusion active le changement pour toutes les familles.

## Ce qui change

| Règle | Avant | Après | Où |
|---|---|---|---|
| Numéro romain | « Louis XIV » accepté (coquille) pour « Louis XVI », « Henri VI » pour « Henri IV », « XVIIe » pour « XVIIIe siècle » | refusé : aucune faute de frappe tolérée quand la réponse ou la saisie contient un numéro romain en capitales (mot entier ; « Le », « Ce », « L’eau » n'en sont pas) | `coquille()` de `moteur-quiz.js` |
| Accents en français et dans les textes à trous | « ecole » pour « école » : faux, « Attention à l'orthographe » | **juste** (code 4), avec « Attention aux accents : ça s'écrit école » ; reste faux quand l'accent change le mot (a / à, ou / où, la / là, sur / sûr, du / dû… liste `HOMO_ACC`) | `egal()` / `comparer()` du moteur |
| Faute de frappe en espagnol, allemand… | « grasias » accepté pour « gracias » (matière ramenée à `autre`) | refusé : langue déclarée gardée dans le quiz (`langueEtrangere`) ; anciens quiz : langue reconnue au titre d'un quiz `autre` ou à la question (« en espagnol ») | `regles()` / `coquille()` du moteur, `langueEtrangere_()` du serveur |

Inchangé, comme le veut Yan : « chat » = « un chat », « pomme » = « la pomme » (article facultatif). Apostrophe, espace, trait d'union oubliés en français (« jai », « jemangeais ») : toujours faux avec le message, comme avant (Yan n'a parlé que des accents). Hors français et hors trous, les accents étaient déjà tolérés.

## Mesure avant / après (vrai serveur `build/Code.gs` + vraie correction du moteur)

`node echanges/sqce/tolerances-moteur/mesure.mjs <main construit> <branche construite> [quiz.txt…]` ; sortie complète : `mesure-resultats.md`.

| Corpus | Essais | Acceptés à tort (oracle de l'avis) | Verdicts changés |
|---|---|---|---|
| A. Corpus inédit de la contre-expertise | 57 | 10 → 5 | 5 |
| B. Oracle de 300 essais (SQCE-002 v0.2) | 300 | 26 → 27 | 3 |
| C. Quiz existants (16 de la bibliothèque + 8 des fichiers du projet, souvent les mêmes) | 15 801 | — | 104 (54 saisies différentes, 42 questions) |

### Accepté → refusé (liste complète)

| Corpus | Consigne | Référence | Saisie |
|---|---|---|---|
| A | Quel roi fut guillotiné en 1793 ? | Louis XVI | Louis XIV |
| A | Quel roi fut guillotiné en 1793 ? | Louis XVI | Louis XV |
| A | Quel siècle a vu la Révolution française ? | XVIIIe siècle | XVIIe siècle |
| A | Quel roi signa l’édit de Nantes ? | Henri IV | Henri VI |
| A | Traduis « merci » en espagnol. | gracias | grasias |
| B | Quel roi de France était surnommé le Roi-Soleil ? | Louis XIV | Louis XVI |

Aucun cas sur les quiz existants.

### Refusé → accepté

Tous dus aux accents, en français ou dans un texte à trous :
- B : « ecole » pour « école », « la foret » pour « la forêt » (l'oracle de l'avis les notait faux ; la règle de Yan les veut justes, d'où 26 → 27).
- C : 104 essais, par exemple « denouement », « peripeties », « curiosite », « conte de fees », « ecrivait », « commencaient », « placais », « paralleles » (trou de maths), « nicoise » (trou), « Pour sauver son pere ». Liste exhaustive dans `mesure-resultats.md`, partie C.

## Restes (hors de ce lot)

- Acceptés à tort encore présents dans le corpus A : « amies » pour « des amies », « chevaux » pour « les chevaux », « chat » pour « un chat » (article facultatif voulu par Yan), « fe » pour « Fe », « CO » pour « Co ».
- Espagnol et allemand : le serveur déduit encore « casa » de « la casa ».

## Tests

- `tests/sqce-tolerances.test.mjs` (4 tests, lancé par `tests/test.mjs` après la construction) : romains, article facultatif, accents (saisie et trous, homophones, apostrophes), langues (création, aller-retour en lignes, anciens quiz).
- Aide (`aide.html` de `leian/soccaquiz.fr`) : PR à fusionner en même temps.
