# Prompt « schémas libres de droits » (à coller dans ChatGPT avec recherche web, ou Claude)

Rôle : tu aides à constituer une bibliothèque de schémas scolaires **libres de droits** pour une application gratuite de quiz (SoccaQuiz), destinée aux familles françaises. Tu cherches et tu vérifies ; tu ne dessines rien.

## Règles de licence (strictes)
1. Sources acceptées : **Wikimedia Commons** en priorité (aussi OpenClipart, Pixabay-vecteurs CC0, Smithsonian Open Access, NASA, NOAA, USGS pour les images d'agence américaine).
2. Licences acceptées, par ordre de préférence : **domaine public / CC0 / PD-self / PD-USGov** ; puis **CC-BY** (je mettrai le crédit) ; **jamais** CC-BY-SA, CC-BY-NC, CC-BY-ND, « fair use », ni image tirée d'un manuel, d'un site d'éditeur ou d'une capture.
3. La licence se lit **sur la page du fichier Commons** (encadré « Licence »), pas sur un article qui l'utilise. Si tu n'as pas pu ouvrir la page du fichier, écris « non vérifié » : n'invente jamais une licence ni une URL.
4. Préfère le **SVG** (vectoriel), sinon PNG d'au moins 1000 px de large. Préfère les **versions muettes** (sans légende) ou à légendes numérotées ; une version légendée en français ou en anglais reste acceptable si je peux la masquer (dis-le).
5. Pas de photo de personne identifiable, pas d'image trop chargée : un élève de la classe visée doit comprendre le schéma sans le cours.

## Ce qu'il faut trouver (programmes en vigueur 2026-2027 ; les nouveaux programmes de cycle 3 / cycle 4 ne changent pas ces notions)
Déjà faits, **ne pas les chercher** : cellule animale et végétale, volcan, organes de la plante, fleur en coupe, graine et germination, appareil digestif, appareil respiratoire, cœur et circulation, œil, oreille, squelette, dent.

**Cycle 3 — sciences et technologie (CM1, CM2, 6e)**
1. Changements d'état de l'eau (solide, liquide, gaz) — CM1-6e
2. Cycle de l'eau dans la nature — CM1-CM2
3. Système solaire (planètes dans l'ordre) — CM2-6e
4. Phases de la Lune — CM2-6e
5. Jour et nuit / saisons (Terre inclinée autour du Soleil) — CM2-6e
6. Chaîne et réseau alimentaire — CM1-6e
7. Cycle de vie d'un papillon, d'une grenouille et d'une poule (3 schémas) — CM1-CM2
8. Circuit électrique simple (pile, lampe, interrupteur) — CE2-CM2
9. Mélange et solution (dissolution du sel), si un schéma clair existe — CM2-6e
10. Articulation et muscles du bras (biceps, triceps) — 6e

**Cycle 4 — SVT, physique-chimie (5e, 4e, 3e)**
11. Photosynthèse (feuille, lumière, CO₂, O₂, eau) — 5e
12. Échanges gazeux dans l'alvéole pulmonaire — 5e
13. Cycle des roches, érosion, transport, sédimentation — 5e
14. Écosystème / réseau trophique forêt ou mare — 5e
15. Appareil reproducteur féminin et masculin (2 schémas, version simple) — 4e
16. Structure interne de la Terre (croûte, manteau, noyau) — 5e-4e
17. Tectonique des plaques : dorsale et subduction — 4e
18. Séisme : foyer, épicentre, ondes — 4e
19. Intestin grêle et villosité intestinale — 4e
20. ADN, chromosome, gène (du noyau à l'ADN) — 3e
21. Caryotype humain — 3e
22. Neurone et arc réflexe — 3e
23. Réaction immunitaire / vaccination (schéma simple) — 3e
24. Arbre de parenté (évolution) des vertébrés — 3e
25. Atome (modèle simple : noyau, électrons) — 3e
26. Lunettes / lentille : trajet de la lumière dans l'œil ou la lentille — 3e

## Format de réponse (un tableau, une ligne par schéma, rien d'autre avant)
`id` (minuscules et tirets, ex. cycle-de-leau) · `titre` · `classes` (ex. CM1, CM2, 6e) · `page du fichier Commons` (URL complète) · `licence` (nom exact lu sur la page) · `auteur` · `format et taille` · `muet ?` (oui / non / masquable) · `zones` : 5 à 8 parties à faire repérer, au format `id=nom : définition en 10 mots` (ids en lettres minuscules sans accent) · `alternative` (une 2e page Commons si la 1re est douteuse).
Si rien de satisfaisant n'existe pour un schéma, écris « rien de libre trouvé » : ne remplis pas la ligne avec un schéma douteux.

Termine par la liste des schémas où tu as des doutes sur la licence, avec la raison.

## Lot 2 (après ce premier tableau, sur demande) : cartes muettes
France régions et départements, fleuves et reliefs de France, Europe (pays et capitales), monde (continents et océans) : même règles, Commons uniquement (cartes `Blank map`, licence CC0 / PD).
