# Supports de communication — maintenance
Trois chantiers suivis dans `pilotage/chantiers.json` : [ACCUEIL-001](ACCUEIL-001.md), [PLAQUETTE-001](PLAQUETTE-001.md), [ARCHITECTURE-001](ARCHITECTURE-001.md). Les cahiers sont des missions préparées, pas des livraisons finales. Priorité P1 ; SQCE P0 inchangé. Pas de nouvelle source concurrente de pilotage.

## Production coordonnée
1. Inventaire des fonctions et architecture à partir de main ; utiliser fixtures et ressources Github existantes.
2. Captures anonymisées mutualisées (une capture référencée par écran, groupe et SHA ; réutiliser dans accueil et plaquette fonctionnelle).
3. Trois propositions d'accueil distinctes à valider avant modification du dépôt séparé leian/soccaquiz.fr.
4. Deux plaquettes (sources éditables HTML/CSS et exports PDF A4) ; version actuelle, date et SHA affichés. Proposition de chemins finaux `docs/communication/fonctionnalites.html`, `fonctionnalites.pdf`, `architecture.html`, `architecture.pdf`, inventaire `fonctionnalites.json`, ressources `docs/communication/captures/` ; confirmer lors de la production. N'ajouter aux chemins publics que documents sans données personnelles ou secrets.
5. Intégrer dans la console une vue « Documentation » (ou rubrique dédiée dans Liens) : ouvrir version en ligne et PDF, version/SHA et date de revue ; afficher si à revoir ou non publié. Aucun lien mort : ne l'activer qu'après présence et validation des documents ; ne pas écrire sur GitHub ni appeler une IA depuis cette vue. Les trois lignes du pilotage renvoient déjà à leurs cahiers quand cette PR est fusionnée.

## Règle de maintenance
Chaque PR modifiant un écran, une fonctionnalité, groupe, accès, route, stockage, ou un visuel utilisé : ajouter un contrôle d'impact documentaire au bilan ; mettre à jour seulement les sources concernées, recapturer les écrans impactés, régénérer les exports de façon déterministe (impression Chromium), relire à taille réelle et mettre à jour date/SHA. Si non mandaté, signaler « à revoir » dans la ligne du chantier. Relecture trimestrielle proposée, et à chaque changement majeur ; pas de périodicité automatisée sans accord. Références, crédits, liens, licences et vérification de concordance source/PDF à maintenir. Éviter la duplication du texte de la vitrine dans les deux plaquettes : l'inventaire et les captures vérifiés sont réutilisés.
