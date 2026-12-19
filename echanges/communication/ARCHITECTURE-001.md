# ARCHITECTURE-001 — comprendre précisément SoccaQuiz
Préparation du 19/12/2026, référence 8f5bec0c153418d51876d7fd10c21817a2127e71. Plaquette A4 à deux niveaux : expliquer simplement le parcours sur recto, exposer les interactions techniques, rôles, stockage et limites sur verso. Vérifier la topologie actuelle avant publication ; l'ancien installateur Apps Script famille est historique, voir la lecture rapide de CLAUDE.md.

## Schéma de départ (à confronter aux routes et code actifs)
- Visiteur → soccaquiz.fr (vitrine, aide, confidentialité) → app.soccaquiz.fr/connexion/ (connexion Google du parent). L'apprenant utilise son propre lien de profil, pas le compte Google du parent.
- Parent → interface parent app.soccaquiz.fr : créer et gérer les profils/quiz, partager le lien, suivre les résultats ; accès authentifié/autorisé distinct.
- Apprenant → interface de révision app.soccaquiz.fr : quiz, réponses, corrections, progression ; droits de lecture/écriture limités au profil.
- La création utilise les leçons transmises au service IA choisi (Gemini si activé ou IA externe par le parent) puis les contrôles SoccaQuiz ; distinguer OCR, génération, validation, publication, correction locale et moteurs actifs/inactifs.
- Interfaces statiques Cloudflare Pages, relais Worker pour les opérations autorisées avec Google Drive ; données de quiz et résultats de la famille dans son Drive. Vérifier tokens/durée/stockage technique dans le code et politique actuelle ; ne pas prétendre que l'IA ne reçoit jamais les photos ou que rien n'est traité ailleurs.
- Bibliothèque et illustrations publiques GitHub Pages : ressources communes ; une proposition est envoyée volontairement à l'éditeur et n'est publiée qu'après modération.
- Éditeur → soccaquiz.fr/console, accès administrateur réservé, Apps Script (console/Code.gs) : pilotage, propositions, bibliothèque, statistiques, réglages et ressources. Distinguer déploiements Console vs Propositions (accès différent) ; aucune confusion avec espace parent.
- GitHub = code, ressources publiques, suivi/PR ; workflows publient application et relais. Ne pas inclure de secrets, clés, adresses de déploiement privées, liens de profils, données de test réelles.

## Sources de vérification
`site/connexion/index.html`, `site/parent/index.html`, `site/index.html`, `relais/construire.mjs`, `relais/coque-debut.js`, `relais/coque-fin.js`, `.github/workflows/relais.yml`, `.github/workflows/appli.yml`, `tests/test-relais.mjs`, `src/Code.gs`, `src/page-ajouter.html`, `moteur/commun/`, `docs/soccaquiz.json`, `docs/confidentialite.html`, `console/Code.gs`, `console/LISEZMOI.md`. Sur le dépôt vitrine leian/soccaquiz.fr : index.html et confidentialite.html. Ne pas utiliser relais-essai comme preuve de production.

## Livrables
Schéma des écrans et flux par rôle (fiche grand public) + diagramme technique lisible avec flèches légendées et sens précis (authentification, lecture/écriture, création, résultats, publication, ressources). Matrice utilisateur × page × droits × données × service. Vérifier scénario connexion Google, création, partage, révision, retour résultat, bibliothèque/proposition, console et mise à jour. Séparer contenu public et éventuels détails sensibles internes (ne jamais déposer de secrets, même internes au projet public). HTML/CSS modifiable et PDF imprimable, date/SHA source, registre des incertitudes. Contre-expertise indépendante Claude de la véracité, validation de Yan avant publication.
