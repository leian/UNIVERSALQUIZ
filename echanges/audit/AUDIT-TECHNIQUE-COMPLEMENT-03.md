# Complément 03 — confidentialité et données personnelles

Revue statique du 8 décembre 2026. Sources main : docs/confidentialite.html (blob 48b956afd637907c87e843ce0190f9ed6443b715), relais/coque-fin.js (3aaa14e398dd3c0cb826c6b334d1d60547d20e89, lignes 1–410), site/_headers, site/index.html 70–175 et site/parent/index.html (lot précédent). Pas de contrôle des paramètres Cloudflare réels ni de comptes familiaux.

Protections : AES-GCM clé 32 octets et IV aléatoire 12 octets, scope drive.file, réponses API no-store, stockage durable des tableaux dans Drive, agrégats usage sans identifiant de famille, suppression D1 et mémoire prévue. Ce n'est pas une certification RGPD.

| ID | Priorité | Preuve / action |
|---|---|---|
| AUD-020 | Haute | relais/coque-fin.js demande_ branche ctx.revoquer (~245–260) : mise à la corbeille via drive_ sans contrôle de r.ok ; exception journalisée puis suite de suppression. Tester 403/429/500 et panne réseau ; ne pas annoncer complet si non confirmé. |
| AUD-021 | Haute | revoquerFamille_ (~284–286) ignore statut HTTP et exceptions ; ligne D1 supprimée ensuite, risque de perdre la possibilité de retenter. Concevoir procédure de reprise minimale, bornée et validée avant correction. |
| AUD-022 | Haute | traiter_ journalise stack et renvoie message brut ; jsonOk_ et lireFichier_ incorporent un extrait du corps d'erreur Google. Risque de divulgation non démontré. Tester erreurs fictives contenant identifiants, données ou secrets factices ; réponses publiques génériques et logs filtrés. |
| AUD-023 | Moyenne | MEMOIRE_ Map et chargerMagasin_ réutilisent magasin selon rev sans TTL explicite ni plafond observé dans ce module ; durée de vie du Worker non contractuelle. Définir durée et taille bornées, tester éviction et suppression. |
| AUD-024 | Moyenne | connexion_ : SHA-256 de 'soccaquiz|' + email, préfixe public fixe ; pseudonymisation et non anonymisation, risque de rapprochement en cas de fuite. Étudier HMAC avec secret et migration compatible, sans changement de base immédiat. |
| AUD-025 | Moyenne | site/index.html 76–111 : localStorage pour état, quiz et profils vus (prénom/classe) ; site/parent/index.html conserve la clé. Politique décrit surtout clé locale. Inventorier stockage hors ligne, rétention, purge locale après suppression et sur appareil partagé. |
| AUD-026 | Moyenne | site/_headers : no-referrer sur parent, mais pas de CSP, nosniff ni politique de permissions dans ce fichier. Vérifier en-têtes effectifs et compatibilité iframe/audio/micro avant déploiement. Lié à AUD-010. |
| AUD-027 | Moyenne | docs/confidentialite.html §3,7 : formulations absolues sur effacement, absence d'information restante, enfants ne fournissant pas de données. Le texte décrit pourtant réponses et scores ; préciser données produites en jouant, corbeille, copies locales, journaux/sauvegardes selon paramètres réels, et accès techniques. |
| AUD-028 | Basse | version anglaise omet certains détails français sur nombre d'enfants, agrégats et conditions Gemini. Harmoniser après validation factuelle. |

Tests proposés : suppression conserver/mettre à la corbeille, erreurs Drive et révocation, échec D1, reprise et confirmation, données factices dans erreurs, mémoire TTL et purge navigateur, vérification des en-têtes effectifs. Ne tester aucun compte réel. Ne pas modifier le code de production dans la PR audit. Les politiques de rétention, migration HMAC, éventuelle reprise de suppression et rédaction publique doivent être validées par Yan. Paramètres de journaux et sauvegardes non accessibles ; aucun test dynamique exécuté. Les conclusions juridiques et conditions des prestataires ne sont pas vérifiées dans ce lot.
