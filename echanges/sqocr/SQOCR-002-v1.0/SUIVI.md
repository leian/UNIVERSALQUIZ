# Suivi SQOCR-002

- Départ : 1er janvier 2027. PR #220 (SQOCR-001) ouverte, non fusionnée. La branche `lot/SQOCR-002-v1.0` part donc de `lot/SQOCR-001-v1.0` et sa PR la vise. Si #220 est fusionnée, la PR est à rediriger vers `main`.
- Critères fixés **avant** tout entraînement :
  1. Choix entre candidats sur la seule **validation** ÉMA (41 élèves), à égalité départagé par les autres jeux.
  2. **Test final** ÉMA (55 élèves : deux classes entières de CM1-CM2 et de 3e, la classe de 2de, et des élèves tirés dans les autres classes) lu une seule fois, à la fin, par les seuls modèles retenus et leurs références.
  3. Régression jugée significative : plus de 0,5 point de caractères faux sur un des autres jeux (élève du 1er janvier, mains françaises, photos, imprimé, mixte), ou hausse des erreurs sur les nombres. Elle doit être expliquée, sinon la référence reste en place.
  4. Le test final n'entre dans aucun réglage.
- 2 janvier 2027, 0 h 14 UTC : choix figé, KC et H10. Le test final a ensuite été lu une seule fois par modèle retenu et par référence. Aucun réglage n'a suivi.
- Incidents : mémoire insuffisante à 460 pas (programme corrigé) ; redémarrage de la machine pendant la prolongation commerciale (reprise au pas 800).
- 2 janvier 2027 : H10 publié sur l'adresse d'essai avec l'accord de Yannick, contrôle dans Chrome réussi.
- Reste à faire : mesure sur téléphone, RésolCo et Mirror Writing.
