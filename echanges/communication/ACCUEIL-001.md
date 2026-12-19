# ACCUEIL-001 — refonte de soccaquiz.fr
Préparation 19 décembre 2026. Dépôt cible leian/soccaquiz.fr, main de0532234ef61014e68e15c60f0bd614df19474f. Application de référence leian/UNIVERSALQUIZ, main 8f5bec0c153418d51876d7fd10c21817a2127e71. Ne pas modifier le parcours fonctionnel ni déployer avant validation de Yan.

## Audit initial
`index.html` présente le logo, la promesse, un bouton Commencer, quatre étapes très textuelles, un bloc anglais et les liens légaux. Point fort : simplicité et informations Google/Drive explicites. Limites observées dans le code : pas de capture d'écran, très peu de démonstration concrète, pas de présentation par public ou âge, pas de chemin visuel photo → quiz → révision. La page publique n'a pas pu être ouverte par l'outil de recherche : comparaison du code, pas une recette visuelle en production.

## Benchmark du 19/12
- [Duolingo](https://en.duolingo.com/) : bénéfice immédiatement compréhensible, action principale et accès compte existant, mascotte et progression visibles.
- [Kahoot — familles](https://kahoot.com/fr/home/kids-and-parents/) : usages familiaux, illustration des interfaces par tranche d'âge.
- [Quizlet](https://quizlet.com/) : exemples concrets d'outils de révision et découverte par action.
- [Knowunity — aide parents](https://knowunity.com/help/parents/what-is-knowunity-and-how-does-it-help-my-child) : séparation de la valeur enfant/parent, limites explicites.
- [NN/g — Homepage Design](https://www.nngroup.com/articles/homepage-design-principles/) : proposition claire, exemples, action et simplicité. [WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/) : contraste, navigation clavier et cibles tactiles. Prendre ces principes, pas leurs interfaces, assets, textes ou marques.

## Trois directions à maquettiser (mobile en premier)
A — **Le parcours en images (recommandé)** : « Une photo de leçon. Des quiz pour réviser. » Photo de cours fictif sur smartphone → quiz illustré sur tablette distincte, CTA « Commencer avec Google » ou accès à l'application via route actuelle, aperçu démo sans données réelles si faisable. Trois étapes : photographier, créer/partager, réviser/suivre. Deux sections pour parent et apprenant, bande par niveaux, confidentialité et FAQ, rappel CTA. Logo rouge, crème, doré ; vraie mascotte en accent.
B — **Les espaces par public** : deux vues parent / apprenant avec captures réelles, bénéfices adaptés, parcours commun en dessous. Plus exhaustif, mais risque de fragmenter la promesse d'entrée. Ne pas inventer de connexion enfant sans lien.
C — **La démonstration d'abord** : une question illustrée fictive réellement jouable, suivie de l'explication du service. Impact immédiat, mais coût de maintenance supérieur. Démo statique, locale, accessible et sans IA ni données ; prévoir repli visuel. Ne pas créer de second moteur de quiz.

## Livrables et critères
Trois wireframes desktop/mobile, comparatif et choix Yan avant développement ; réutiliser les captures de PLAQUETTE-001, le logo `logo-120.png` du site, les mascottes `docs/themes/{petits,lecteurs,explorateurs,college,lycee-gothique,parent}-{f,m}/accueil.webp` (sélection effective) et dessins originaux existants, par exemple `docs/illustrations/fleur-en-coupe.svg`. Respecter les crédits et vérifier les droits. Préserver la connexion officielle, aides, politique de confidentialité FR/EN, contact, licence, code source, title/meta/canonical. Ne pas inventer de témoignages, statistiques, garanties, gratuité de fournisseurs tiers, ou fonctionnalités. Ne pas modifier l'OAuth. Adapter le discours : « vous » adultes, « tu » enfants, neutre non identifié. Test clavier/focus, texte alternatif, contraste WCAG AA, cibles principales 44 px, responsive 320/390/768/1440, pas de scroll horizontal, budget d'images et Lighthouse mesuré (pas d'objectif fictif atteint). Vérifier sur appareil réel et tous les liens ; pas de modification en production sans accord.
