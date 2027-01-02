# Mission reçue de Yannick (2 janv. 2027), sans changement de fond

Titre : « Enrichissement des modèles OCR par les corpus SWIKO et CSVD ». Le numéro SQOCR-004 a été ajouté par Claude. Mise en forme resserrée.

1. **Objectif.** Poursuivre le chantier OCR local en étudiant, récupérant et exploitant, lorsque les autorisations le permettent, deux corpus d'écritures de véritables élèves. Respecter AGENTS.md, repartir de l'état réel, ne rien refaire, conserver les deux filières.
2. **SWIKO (Suisse).** Examiner la documentation et les conditions ; identifier les manuscrits en français ; compter pages, lignes, mots, scripteurs ; trouver l'accès officiel aux scans et transcriptions ; vérifier si CC BY 4.0 couvre les images et l'entraînement commercial ; récupérer les données autorisées ; sinon préparer une demande en français (ifm-kfm@unifr.ch).
3. **CSVD (Maroc).** Retrouver la publication (doi 10.1109/ICOTEN52080.2021.9493438), les fichiers, les versions ultérieures, le format, les licences ; récupérer seulement l'autorisé ; sinon demander aux auteurs (hamida.93s@gmail.com) séparément les droits commerciaux et non commerciaux.
4. **Séparation stricte des deux modèles.** Règles impératives :
   - Ne jamais assimiler un corpus accessible gratuitement à un corpus librement exploitable.
   - Vérifier séparément les licences des images, transcriptions, annotations, modèles préentraînés et poids résultants.
   - Ne pas intégrer les données dont les droits restent incertains.
   - Respecter les autorisations relatives aux productions de mineurs.
   - Exclure les informations personnelles identifiantes.
   - Éviter toute contamination du modèle commercial par des données réservées aux usages non commerciaux.
   - Ne pas réutiliser de poids entraînés sur des données incompatibles avec la licence du modèle commercial.
   - Ne pas contourner les restrictions d'accès.
5. **Préparation.** Normalisation, segmentation en lignes ou mots, association images et transcriptions, conservation des accents, ponctuations et fautes, déduplication, contrôle, codes anonymes, séparation par scripteur, traçabilité. Étudier éventuellement des lignes synthétiques à partir de mots du même scripteur, sans les confondre avec des lignes authentiques.
6. **Entraînements, si les données sont disponibles et autorisées.** Référence ; SWIKO seul ; CSVD seul ; les deux ; proportions. Par filière. Ne pas remplacer automatiquement les modèles disponibles.
7. **Évaluation.** CER, WER, accents, écritures cursives, scriptes et mixtes, mots scolaires et scientifiques, scripteurs inconnus, vraies photos de cahiers, taille, temps, mémoire, compatibilité mobile. Garder le jeu de test existant. Vérifier que les écritures d'écoliers français ne se dégradent pas.
8. **Contraintes.** OCR local, aucun appel obligatoire à une IA externe, aucune dépense nouvelle, aucun service payant sans autorisation, aucun secret dans GitHub, performances mobiles et confidentialité préservées, parcours utilisateur inchangé sans nécessité démontrée.
9. **Livrables.** Inventaire, licences, scripts reproductibles, statistiques réelles, configurations, résultats comparatifs, modèles candidats si aboutis, demandes d'accès, documentation et pilotage, PR dédiée.
10. **Autonomie.** Avancer au maximum possible ; ne transmettre à Yannick que les actions nécessitant son intervention ; un corpus inaccessible ne bloque pas l'autre. Ne jamais présenter des données identifiées comme récupérées, ni des entraînements prévus comme réalisés. Ni fusion ni production sans sa validation.
