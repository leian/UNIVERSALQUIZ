# T08 — Accessibilité

Validation explicite de Yan le 10 décembre 2026. PR #84 fusionnée : `f6b461e789b14e917bb614d6f11b0d2b5d311d43`. Commit testé `a41da84486eb08521450a3c9f773a36a5e3f35f8`, [recette #27](https://github.com/leian/UNIVERSALQUIZ/actions/runs/48494967770) réussie : moteur et relais, 24/24 tests ciblés, 74/74 Playwright, cinq contrôles de focus du dialogue Chrome. Les deux échecs précédents du scénario carte étaient liés à son ancien sélecteur img, adapté au rôle group.

Correctifs : Entrée globale, activation clavier SVG, focus du dialogue et restauration SVG, corrections textuelles, annulation des annonces obsolètes, mouvement réduit et vibrations. Les numéros de zones ne révèlent pas les réponses. Limites : pas de certification WCAG, pas de test réel de lecteur d'écran, couverture non exhaustive des effets sensoriels, déploiement production non vérifié.

Suite T09 : indices, révisions espacées, maîtrise, badges, cohérence entre appareils, postures, aides, tests. Branche distincte, fusion sur autorisation explicite seulement.
