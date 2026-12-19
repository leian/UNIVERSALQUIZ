# Skills de projet SoccaQuiz

Source canonique : les cinq dossiers `soccaquiz-*` de ce répertoire. Claude Code lit les copies identiques sous `.claude/skills/`. Les références et scripts restent dans le dépôt, sans duplication.

- Codex : invoquer le Skill par son nom (par exemple `$soccaquiz-moteurs`).
- Claude Code : `/soccaquiz-moteurs`, après ouverture du dépôt sur la branche contenant les Skills.
- Tout agent avec accès GitHub : lire explicitement le SKILL.md de la source canonique si la découverte native n'est pas disponible.

Modifier uniquement la source, exécuter `python3 outils/synchroniser-skills.py --write`, puis `python3 outils/synchroniser-skills.py` (contrôle sans écriture). Ne pas installer ces Skills personnels globalement : ils sont spécifiques au dépôt. L'ajout d'un Skill exige de mettre à jour la liste NAMES du script.

Les Skills complètent AGENTS.md, CLAUDE.md, les contrats et les cahiers des charges ; ils ne changent aucune autorisation. Ne pas modifier les exemplaires Claude à la main.

Pour une mission référencée dans le tableau, utiliser aussi `soccaquiz-pilotage` à la préparation et à la livraison : mettre à jour uniquement le chantier concerné avec les preuves disponibles et la prochaine action si le mandat le permet. Sinon, transmettre les champs proposés. Voir `pilotage/README.md`.
