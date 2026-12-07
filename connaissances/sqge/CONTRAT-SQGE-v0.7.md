# SQGE v0.7 — addendum candidat

Différences v0.6 : domaine mm vers cm à coefficient a entier inchangé (1–120). Par bloc de dix coefficients, deux résidus parmi 1–9, tournants, donnent 10a mm ; les huit autres donnent 100a mm. Les résidus sont 1+(2d mod 9) et 1+((2d+1) mod 9), d=floor((a−1)/10). Les deux familles sont injectives et disjointes modulo 100, donc 4(hi−lo+1) consignes, permutation et tirage sans remise inchangés. Pour la plage complète, 96 multiples de 100 et 24 autres en mm vers cm. Les trois autres sens sont inchangés bit à bit hors version. Les bornes portent sur le coefficient, pas sur le nombre imprimé ; certains résultats mm vers cm sont désormais 10a. La moitié reste Q/N sans changement. Tests de construction de référence désalignée, invariant de cardinalité échantillonné. Modèles version 7, aucune activation.

# SQGE v0.6 — addendum candidat

Différences v0.5 : trois confusions d’ordre de grandeur explicitement autorisées jusqu’à 10v (et v/10 vers le bas), nombres visibles toujours autorisés, chiffre 0–9. Tirage uniforme d’une valeur structurelle admissible, complément générique si possible ; proximité satisfaite par l’un ou l’autre choix. Règles lues dans le modèle de la demande, invariant de cardinalité. Justifications propres aux classes sans modification des bornes. Version 6 ; aucune activation. La moitié n’a qu’une confusion structurelle admissible : exception de variété acceptée explicitement, sans inventer d’erreur documentée.

# SQGE v0.5 — addendum candidat

Différences v0.4 : priorité aux confusions structurelles admissibles, exception au plafond pour les nombres visibles, proximité conservée. Les voisins numériques ne sont pas des confusions documentées ; moitié du voisin pair est classée générique par prudence. Le résultat de a+b en soustraction reste plafonné lorsqu’il ne figure pas dans l’énoncé : il n’est pas un nombre visible. Chiffre 10–9 999, quatre rangs, domaine virtuel et permutation affine bijective (première consigne dépend de graine modulo capacité), tirage sans remise ; double 2–120, borne ronde. Pas de nouvelle confusion du double faute de source documentaire. Modèles version 5, classes indicatives, aucun changement de production.

# SQGE v0.4 — addendum candidat

Différences v0.3 : version 4, dix modèles ; deux distracteurs déterministes bornés, dont au moins un proche ; chiffre via R, double et conversions de longueur entières ; justification indicative par classe. Source intégrée inactive, marqueurs conservés. Pour chiffre min/max bornent la valeur du nombre (10 à 199), capacité somme des longueurs décimales, rang indexé depuis unités. Pour conversion min/max bornent le coefficient entier de base, quatre directions, divisions à partir de multiples exacts. Pour ces deux modèles seul le premier paramètre est borné par la classe, pas le rang ni la direction. Les unités N sont obligatoires pour les conversions et rectangles. Le reste du contrat demeure.

# SQGE v0.3 — addendum candidat

Différences v0.2 : modèles version 3 ; unité cm/cm² dans la valeur N des rectangles ; longueur strictement supérieure à largeur ; trois types R supplémentaires (addition, soustraction, division) injectés sans second calcul ; classe facultative (bornes indicatives, valeurs explicites prioritaires, classe inconnue refusée) ; enums uniques. La permutation déterministe et la graine par exercice restent inchangées. Le catalogue et le référentiel sont versionnés dans l'instantané. Intégration inactive après validation de Yan, activation séparée.

# SQGE v0.2 — addendum candidat

Différences : modèle version 2 (ancien v1 refusé), domaine multiplication ordonné, permutation fixe sans remise et Mulberry32 initialisé par mix32, source R injectée, catalogue strict, instantané SHA-256, graine par exercice, gabarits R pour les trois nouveaux calculs. Classes indicatives, pas de sélection par niveau dans le prototype. Aucun changement de production. Les références BO sont en verification_only, aucun texte redistribué. Les bornes sont des propositions pédagogiques à valider.

## Base v0.1 conservée (les différences ci-dessus priment)
SoccaQuiz Generation Engine. Licence CC BY-NC 4.0, attribution SoccaQuiz (leian).

## But et limites
Produire des exercices candidats sans IA, à partir d'une demande structurée explicite, d'un modèle validé et, le cas échéant, de connaissances SQKE publiées. Aucun appel réseau, IA, abonnement, stockage ou modification automatique des exercices. Le générateur n'est pas un lecteur de photos ni un interprète général de cours. Une notion inconnue, un niveau non établi, un support absent ou un modèle non validé donne non_couvert, jamais une réponse inventée. Aucun appel IA automatique en secours. Le choix de recourir à l'IA reste explicite.

## Architecture
1. Catalogue versionné de modèles : id, matière, notions, classes autorisées (à valider), formats, paramètres bornés, préconditions, capacités, provenance, preuve de calcul ou fait SQKE, explication, règles de distracteurs.
2. Sélection sur identifiants explicites ; ne pas déduire une notion sur une simple ressemblance textuelle. Une photo de leçon ne suffit pas à sélectionner un modèle. Première interface future : matière, notion, niveau, difficulté, quantité, format, graine.
3. Génération pure avec graine entière explicite, modèle versionné et instantané de données versionné. Même entrée et mêmes versions = même sortie. Pas de Math.random ni Date.now. Limites de nombre et de taille ; épuisement du domaine = refus explicite, pas de doublons ni de réduction silencieuse.
4. Sortie candidate en format SoccaQuiz existant, accompagnée de provenance technique. Réutiliser lireFormatLignes_, normaliserQuestion_, contradictions_, SQKE et SQLQ sans modifier leurs politiques. Aucun contrôle SQLQ positif ne prouve la justesse ; aucune absence d'alerte ne valide un fait. Pour les exercices calculables, vérification indépendante par invariants ou oracle.
5. Validation par Yan des modèles et données, puis intégration et recette par Claude, puis activation séparée. Phase 0 : aucun changement de production. Une future UI ne sauvegarde qu'après confirmation explicite du parent.

## Contrat prototype
Entrée {modele, version:1, format:"Q"|"N", nombre:1..20, graine: entier uint32, min?, max?}. Champs inconnus refusés. Les niveaux ne sont pas encore implémentés, aucune promesse de couverture scolaire. Sortie {statut:"candidat"|"non_couvert",raison,exercices:[{modele,version,parametres,ligne}]}. Le format N a tolérance zéro et unité imposée dans la consigne pour les rectangles (réponse numérique seule). Claude doit vérifier ce choix avec la correction réelle avant activation. Les distracteurs sont des valeurs distinctes et non égales à la solution ; leur qualité pédagogique reste à relire. Le prototype ne doit pas être publié.

## Familles futures
A : calculs, fractions, grandeurs, proportionnalité, géométrie ; B : faits SQKE munis d'un énoncé de question et d'une explication validés, variantes et confusions contrôlées ; C : lexiques et tables linguistiques validées ; D : schémas avec zones et libellés validés. Ne pas transformer automatiquement les phrases déclaratives SQKE en questions : créer des gabarits explicitement validés. Ne pas supposer que deux définitions différentes sont incompatibles. Les générateurs D/R actuels doivent être inventoriés et réutilisés, pas remplacés sans recette.
