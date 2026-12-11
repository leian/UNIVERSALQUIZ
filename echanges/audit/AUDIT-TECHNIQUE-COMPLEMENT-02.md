# Complément 02 — authentification et autorisations (8 décembre 2026)

Revue statique de main : src/Code.gs (1–150, 2450–2620, blob 7ec7315024ef617bf683a08783e2ed067f7d76c6), site/connexion/index.html (70–145), site/parent/index.html (65–200), src/appsscript.json, relais/construire.mjs, relais/coque-fin.js (290–380). Aucun accès aux comptes ni test en production.

Protections observées : state OAuth aléatoire vérifié côté navigateur, scope drive.file, invitations ordinaires hachées et expirant après 24h, consommation sous verrou, clés hachées, contrôle propriétaire pour invitation et retrait d'autres appareils, chiffrement du jeton relais. Ne pas assimiler ces observations à une certification.

| ID | Priorité de revue | Preuve et action |
|---|---|---|
| AUD-013 | Moyenne | site/connexion/index.html:89–120 et relais/coque-fin.js:290–300 : aucun challenge/verifier PKCE dans le parcours lu. Étudier compatibilité avec client OAuth confidentiel, sans présumer un détournement. |
| AUD-014 | Haute | src/Code.gs:2500–2514, 2567–2590 : reconnaitre_ peut réécrire la liste CLES pour actualiser vu ; retrait et renommage réécrivent également la liste. Risque de perte de mise à jour concurrente dans Apps Script ; vérifier séparément la sérialisation du relais (PR 70). Test de révocation simultanée avec données fictives. |
| AUD-015 | Haute | src/Code.gs: choisirEnfant_ (lignes 85–105) retombe sur le premier enfant si id inconnu. Comportement statique confirmé ; impact sur écritures à vérifier. Distinguer id absent (compatibilité) et id explicite invalide (refus envisagé). Tester suppression de profil et requête retardée. |
| AUD-016 | Moyenne | reconnaitre_ ne contrôle pas d'expiration maximale de clé ; définir avec Yan une politique adaptée aux familles, pas de révocation massive automatique. |
| AUD-017 | Moyenne | appairer_ conserve les 20 dernières clés via slice(-20). Tester et documenter le retrait silencieux du plus ancien appareil, notamment propriétaire. |
| AUD-018 | Haute | Précise AUD-009 : actionParent_ et apiPourEnfant utilisent une résolution dynamique api*, relais/construire.mjs expose les fonctions correspondantes. Inventorier et tester toutes les actions par rôle avant toute proposition d'allowlist. Aucun contournement démontré. |
| AUD-019 | Basse | README décrit deux publications Google alors que l'en-tête Code.gs et le parcours relais examiné décrivent une publication et des appareils reconnus ; documenter les architectures historiques et actuelles. |

Tests proposés : rôles propriétaire/parent/enfant, clé absente/révoquée, invitation expirée/rejouée, profil inconnu ou supprimé, concurrence de révocation, limite d'appareils. Utiliser uniquement des fixtures locales. Revue non exhaustive ; aucun test dynamique exécuté. Aucun changement de production. Les références AUD-018 et AUD-009 sont liées et ne doivent pas être comptées comme deux failles indépendantes.
