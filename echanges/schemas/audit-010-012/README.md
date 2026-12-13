# SoccaQuiz — Provenance des schémas 010 à 012

Audit documentaire du 13 décembre 2026. **L’origine exclusivement libre des 160 images n’est pas établie.** Aucun constat de contrefaçon ne découle de ce manque de preuves.

[Registre individuel](registre.csv) · [Empreintes SHA-256 des pièces de travail](empreintes.sha256)

| Lot et version | Tracés par code, carte incluse | Planches générées ou adaptées | Montage incomplet dans les preuves | Total |
|---|---:|---:|---:|---:|
| [010](https://github.com/leian/UNIVERSALQUIZ/tree/d4f137a98f410442f144bbdbbf1745b97e98a9d1/echanges/schemas/010) | 14 | 29 | 1 | 44 |
| [011](https://github.com/leian/UNIVERSALQUIZ/tree/b54a4580f2996414523ad8cd03aea16e8e2b51a9/echanges/schemas/011) | 21 | 35 | 0 | 56 |
| [012](https://github.com/leian/UNIVERSALQUIZ/tree/62762d45dc48ba427d24ceefb5a9e591db9631c8/echanges/schemas/012) | 31 | 29 | 0 | 60 |
| Total | 66 | 93 | 1 | 160 |

## Décisions proposées

1. **010/07, attributs-animaux**. La partie inférieure gauche de la planche a changé. Le détail final correspond au fichier de travail ant.png. Son origine première et ses conditions de réutilisation restent inconnues. Retrouver la preuve ou redessiner cette partie indépendamment avant de revendiquer une provenance libre. Vérifier ensuite la zone tactile.
2. **010/44, foyers-mondiaux**. Le script p11.py lit land.json, identifié comme ne_110m_land. Le suivi cite [Natural Earth Land 1:110m](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/), dont les [conditions](https://www.naturalearthdata.com/about/terms-of-use/) indiquent le domaine public. Conserver cette mention distincte de CC0. [Réviz](https://www.revizapp.fr/fiches/6e/geographie/la-repartition-de-la-population-mondiale) est cité pour le choix des foyers. Aucune licence libre vérifiée pour cette fiche. Aucune reprise graphique de la fiche identifiée dans le script.
3. **Planches générées**. Conserver les prompts, versions, éventuelles références importées et droits associés. Pour 010/06, la bille isolée dans marble.png correspond visuellement à celle de la planche du parc. Pour 012/42, les coordonnées du tracé sont inscrites dans le script, sans référence géographique externe documentée.
4. **Catalogue**. Les 160 crédits déclarent SoccaQuiz et CC0 avec un champ fichier vide. Distinguer à l’avenir la déclaration de diffusion, le procédé de création, les sources tierces et les preuves. Ne présenter aucune entrée comme certifiée exclusivement libre sur la seule foi de ce champ.

## Méthode et limites

Les empreintes Git des 160 WebP locaux concordent avec celles des fichiers des trois versions liées ci-dessus. Chaque ligne du registre pointe vers la version contrôlée. Les scripts ont été rapprochés des numéros de sortie sans réexécution. Les images restantes ont été comparées à des découpes de 34 planches par écart moyen de couleurs sur vignettes de 42 × 28 pixels, puis examinées par paires. Ces indices ne démontrent ni la chaîne complète des transformations ni l’absence d’autres références. Les empreintes identifient les pièces locales, dont le contenu n’est pas publié avec cet audit.

Les programmes Éduscol mentionnés dans les suivis donnent un cadre pédagogique. Ils ne constituent pas une autorisation de réutiliser les illustrations de ces sites. Contrôle limité aux versions des lots, sans examen de la production, recherche inversée exhaustive ni accès aux données d’entraînement.

[CC0](https://creativecommons.org/publicdomain/zero/1.0/deed.fr) porte sur les droits que le déclarant peut abandonner et ne fournit pas de garantie générale. Les [conditions européennes d’OpenAI](https://openai.com/policies/eu-terms-of-use/) distinguent les droits sur les résultats entre les parties et les droits des tiers. Elles signalent aussi la possibilité de résultats similaires. Vérifier les conditions applicables au compte lors de la création. Cet audit ne vaut pas avis juridique.
