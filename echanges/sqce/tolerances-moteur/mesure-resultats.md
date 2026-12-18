
### A. Corpus inédit de la contre-expertise

57 essais. Acceptés à tort (FP) : 10 → 5. Refusés à tort (FN) : 4 → 4. Verdicts changés : 5.

| matière | consigne | référence | saisie | oracle | avant | après |
|---|---|---|---|---|---|---|
| histoire | Quel roi fut guillotiné en 1793 ? | Louis XVI | Louis XIV | - | coquille | refusé |
| histoire | Quel roi fut guillotiné en 1793 ? | Louis XVI | Louis XV | - | coquille | refusé |
| histoire | Quel siècle a vu la Révolution française ? | XVIIIe siècle | XVIIe siècle | - | coquille | refusé |
| histoire | Quel roi signa l’édit de Nantes ? | Henri IV | Henri VI | - | coquille | refusé |
| espagnol | Traduis « merci » en espagnol. | gracias | grasias | - | coquille | refusé |

### B. Oracle de 300 essais (SQCE-002 v0.2)

300 essais. Acceptés à tort (FP) : 26 → 27. Refusés à tort (FN) : 21 → 21. Verdicts changés : 3.

| matière | consigne | référence | saisie | oracle | avant | après |
|---|---|---|---|---|---|---|
| francais | Quelle est l’orthographe du nom du lieu où vont les écoliers ? | école | ecole | - | accent (refusé) | accent (juste) |
| francais | Recopie le groupe nominal « la forêt » (nom seul également admis). | la forêt;forêt | la foret | - | accent (refusé) | accent (juste) |
| histoire | Quel roi de France était surnommé le Roi-Soleil ? | Louis XIV | Louis XVI | - | coquille | refusé |

### C. Quiz existants (24 fichiers)

- anglais-listen-and-repeat.txt : 72 essais, 0 verdict(s) changé(s)
- anglais-moody-moods.txt : 86 essais, 0 verdict(s) changé(s)
- autre-les-specialites-nicoises.txt : 388 essais, 1 verdict(s) changé(s)
  | trou | La daube à la [niçoise] est une spécialité locale. | niçoise | nicoise | accent (refusé) | accent (juste) |
- autre-test-schemas-muets.txt : 98 essais, 0 verdict(s) changé(s)
- francais-claude-les-fractions.txt : 492 essais, 2 verdict(s) changé(s)
  | trou | Si on multiplie le numérateur et le dénominateur par un [mêm | même | meme | accent (refusé) | accent (juste) |
  | trou | Si on multiplie le numérateur et le dénominateur par un [mêm | égale | egale | accent (refusé) | accent (juste) |
- francais-l-imparfait-de-l-indicatif.txt : 1075 essais, 7 verdict(s) changé(s)
  | trou | Je [plaçais] les assiettes. (placer, imparfait) | plaçais | placais | accent (refusé) | accent (juste) |
  | qcm | « Chaque soir, il lisait une histoire. » Pourquoi l’imparfait ? | Pour une action répétée | Pour une action repetee | accent (refusé) | accent (juste) |
  | qcm | « Chaque soir, il lisait une histoire. » Pourquoi l’imparfait ? | Pour une action répétée | Pour une action répéteé | accent (refusé) | accent (juste) |
  | input | Imparfait de « écrire » avec « il » : il … | écrivait | ecrivait | accent (refusé) | accent (juste) |
  | qcm | Imparfait de « commencer » avec « ils » : ils … | commençaient | commencaient | accent (refusé) | accent (juste) |
  | input | Imparfait de « étudier » avec « vous » : vous … | étudiiez | etudiiez | accent (refusé) | accent (juste) |
  | qcm | Imparfait de « gémir » avec « je » : je … | gémissais | gemissais | accent (refusé) | accent (juste) |
- francais-le-schema-narratif-et-ses-5-etapes.txt : 1718 essais, 19 verdict(s) changé(s)
  | trou | Quand les frères tuent Barbe-Bleue, le problème est résolu : | dénouement | denouement | accent (refusé) | accent (juste) |
  | trou | « Le chevalier traverse la forêt, combat un loup puis franch | péripéties | peripeties | accent (refusé) | accent (juste) |
  | qcm | Pourquoi le départ de Barbe-Bleue est-il l’élément perturbateur ? | Il interdit une pièce et casse le calme | Il interdit une piece et casse le calme | accent (refusé) | accent (juste) |
  | input | L’épouse découvre les épouses précédentes de Barbe-Bleue. Les actions  | péripéties;les péripéties | peripeties | accent (refusé) | accent (juste) |
  | input | L’épouse découvre les épouses précédentes de Barbe-Bleue. Les actions  | péripéties;les péripéties | les peripeties | accent (refusé) | accent (juste) |
  | qcm | Cendrillon : le fils du roi donne un bal. Quelle étape est-ce ? | L’élément perturbateur | L’element perturbateur | accent (refusé) | accent (juste) |
  | qcm | Cendrillon va au bal grâce à sa marraine, puis perd sa pantoufle. Quel | Les péripéties | Les peripeties | accent (refusé) | accent (juste) |
  | input | Le prince retrouve Cendrillon grâce à la pantoufle de verre. Quelle ét | dénouement;le dénouement | denouement | accent (refusé) | accent (juste) |
  | input | Le prince retrouve Cendrillon grâce à la pantoufle de verre. Quelle ét | dénouement;le dénouement | le denouement | accent (refusé) | accent (juste) |
  | qcm | Le Petit Poucet : ses parents décident de perdre leurs enfants dans la | L’élément perturbateur | L’element perturbateur | accent (refusé) | accent (juste) |
  | qcm | La Belle accepte d’épouser la Bête, qui redevient un prince. Quelle ét | Le dénouement | Le denouement | accent (refusé) | accent (juste) |
  | qcm | « Il était une fois un roi et une reine qui vivaient heureux. » Que va | Un élément perturbateur va casser le calme | Un element perturbateur va casser le calme | accent (refusé) | accent (juste) |
  | qcm | « Un matin, un dragon enlève la princesse. » Quelle étape est-ce ? | L’élément perturbateur | L’element perturbateur | accent (refusé) | accent (juste) |
  | qcm | Que désigne « la situation initiale » ? | le début de l’histoire, quand tout est calme | le debut de l’histoire, quand tout est calme | accent (refusé) | accent (juste) |
  | qcm | Que désigne « l’élément perturbateur » ? | l’événement qui casse le calme et lance l’action | l’evenement qui casse le calme et lance l’action | accent (refusé) | accent (juste) |
  | qcm | De quoi s'agit-il : l’événement qui casse le calme et lance l’action ? | l’élément perturbateur | l’element perturbateur | accent (refusé) | accent (juste) |
  | qcm | Que désigne « les péripéties » ? | la série d’actions et d’aventures pour résoudre le problème | la serie d’actions et d’aventures pour resoudre le probleme | accent (refusé) | accent (juste) |
  | qcm | De quoi s'agit-il : la série d’actions et d’aventures pour résoudre le | les péripéties | les peripeties | accent (refusé) | accent (juste) |
  | qcm | De quoi s'agit-il : le moment où le problème est résolu ? | le dénouement | le denouement | accent (refusé) | accent (juste) |
- francais-les-monstres-dans-les-recits.txt : 1210 essais, 16 verdict(s) changé(s)
  | trou | Un monstre peut provoquer la peur, le [dégoût], la surprise  | dégoût | degout | accent (refusé) | accent (juste) |
  | trou | Un monstre peut provoquer la peur, le [dégoût], la surprise  | curiosité | curiosite | accent (refusé) | accent (juste) |
  | trou | Les histoires de monstres nous confrontent à nos propres [pe | différence | difference | accent (refusé) | accent (juste) |
  | trou | Le chat fait d’importants efforts pour surmonter sa [timidit | timidité | timidite | accent (refusé) | accent (juste) |
  | qcm | Qu’est-ce qu’un monstre ? | Un être très différent de ce qu’on connaît | Un etre tres different de ce qu’on connait | accent (refusé) | accent (juste) |
  | input | Quel nom donne-t-on au fait d’être monstrueux ? | monstruosité;la monstruosité | monstruosite | accent (refusé) | accent (juste) |
  | input | Quel nom donne-t-on au fait d’être monstrueux ? | monstruosité;la monstruosité | la monstruosite | accent (refusé) | accent (juste) |
  | qcm | Une géante effrayante soigne en secret les animaux blessés. Que cache  | Sa bonté | Sa bonte | accent (refusé) | accent (juste) |
  | qcm | Que doit surmonter le chat pour survivre ? | Sa méfiance et ses craintes | Sa mefiance et ses craintes | accent (refusé) | accent (juste) |
  | qcm | Au fil du film, qui le chat combat-il surtout ? | Lui-même | Lui-meme | accent (refusé) | accent (juste) |
  | input | Quel autre nom donne-t-on au conte merveilleux ? | conte de fées;conte de fée;un conte de fées | conte de fees | accent (refusé) | accent (juste) |
  | input | Quel autre nom donne-t-on au conte merveilleux ? | conte de fées;conte de fée;un conte de fées | conte de feés | accent (refusé) | accent (juste) |
  | input | Quel autre nom donne-t-on au conte merveilleux ? | conte de fées;conte de fée;un conte de fées | conte de fee | accent (refusé) | accent (juste) |
  | input | Quel autre nom donne-t-on au conte merveilleux ? | conte de fées;conte de fée;un conte de fées | conte de feé | accent (refusé) | accent (juste) |
  | input | Quel autre nom donne-t-on au conte merveilleux ? | conte de fées;conte de fée;un conte de fées | un conte de fees | accent (refusé) | accent (juste) |
  | input | Quel autre nom donne-t-on au conte merveilleux ? | conte de fées;conte de fée;un conte de fées | un conte de feés | accent (refusé) | accent (juste) |
- francais-quatre-contes.txt : 1561 essais, 8 verdict(s) changé(s)
  | trou | Avant de partir en voyage, Barbe-Bleue confie à sa femme tou | clés;clefs | cles | accent (refusé) | accent (juste) |
  | qcm | Qui sauve la femme de Barbe-Bleue ? | Ses deux frères | Ses deux freres | accent (refusé) | accent (juste) |
  | input | Quel défaut la morale de Barbe-Bleue critique-t-elle ? | curiosité;la curiosité | curiosite | accent (refusé) | accent (juste) |
  | input | Quel défaut la morale de Barbe-Bleue critique-t-elle ? | curiosité;la curiosité | la curiosite | accent (refusé) | accent (juste) |
  | qcm | Pourquoi l’appelle-t-on le Petit Poucet ? | Il n’était pas plus gros qu’un pouce | Il n’etait pas plus gros qu’un pouce | accent (refusé) | accent (juste) |
  | qcm | Quelle ruse le Petit Poucet invente-t-il la nuit ? | Il échange les bonnets et les couronnes | Il echange les bonnets et les couronnes | accent (refusé) | accent (juste) |
  | qcm | Pourquoi la Belle va-t-elle vivre chez la Bête ? | Pour sauver son père | Pour sauver son pere | accent (refusé) | accent (juste) |
  | qcm | Quelle question la Bête pose-t-elle chaque soir à la Belle ? | Voulez-vous être ma femme ? | Voulez-vous etre ma femme ? | accent (refusé) | accent (juste) |
- maths-claude-les-angles.txt : 1140 essais, 0 verdict(s) changé(s)
- maths-claude-position-de-deux-droites.txt : 341 essais, 1 verdict(s) changé(s)
  | trou | Deux droites sont [parallèles] quand elles ne se coupent pas | parallèles | paralleles | accent (refusé) | accent (juste) |
- maths-claude-premieres-notions-de-geometrie.txt : 1066 essais, 0 verdict(s) changé(s)
- sciences-les-constituants-d-un-melange.txt : 92 essais, 0 verdict(s) changé(s)
- sciences-melange-homogene-ou-heterogene.txt : 86 essais, 0 verdict(s) changé(s)
- sciences-realiser-des-melanges.txt : 172 essais, 0 verdict(s) changé(s)
- sciences-separer-les-constituants-d-un-melange.txt : 145 essais, 0 verdict(s) changé(s)
- 1-constituants-melange.txt : 92 essais, 0 verdict(s) changé(s)
- 2-homogene-heterogene.txt : 86 essais, 0 verdict(s) changé(s)
- 3-separer-constituants.txt : 145 essais, 0 verdict(s) changé(s)
- 4-realiser-melanges.txt : 172 essais, 0 verdict(s) changé(s)
- quiz-contes-de-fees.txt : 1561 essais, 8 verdict(s) changé(s)
  | trou | Avant de partir en voyage, Barbe-Bleue confie à sa femme tou | clés;clefs | cles | accent (refusé) | accent (juste) |
  | qcm | Qui sauve la femme de Barbe-Bleue ? | Ses deux frères | Ses deux freres | accent (refusé) | accent (juste) |
  | input | Quel défaut la morale de Barbe-Bleue critique-t-elle ? | curiosité;la curiosité | curiosite | accent (refusé) | accent (juste) |
  | input | Quel défaut la morale de Barbe-Bleue critique-t-elle ? | curiosité;la curiosité | la curiosite | accent (refusé) | accent (juste) |
  | qcm | Pourquoi l’appelle-t-on le Petit Poucet ? | Il n’était pas plus gros qu’un pouce | Il n’etait pas plus gros qu’un pouce | accent (refusé) | accent (juste) |
  | qcm | Quelle ruse le Petit Poucet invente-t-il la nuit ? | Il échange les bonnets et les couronnes | Il echange les bonnets et les couronnes | accent (refusé) | accent (juste) |
  | qcm | Pourquoi la Belle va-t-elle vivre chez la Bête ? | Pour sauver son père | Pour sauver son pere | accent (refusé) | accent (juste) |
  | qcm | Quelle question la Bête pose-t-elle chaque soir à la Belle ? | Voulez-vous être ma femme ? | Voulez-vous etre ma femme ? | accent (refusé) | accent (juste) |
- quiz-imparfait.txt : 1075 essais, 7 verdict(s) changé(s)
  | trou | Je [plaçais] les assiettes. (placer, imparfait) | plaçais | placais | accent (refusé) | accent (juste) |
  | qcm | « Chaque soir, il lisait une histoire. » Pourquoi l’imparfait ? | Pour une action répétée | Pour une action repetee | accent (refusé) | accent (juste) |
  | qcm | « Chaque soir, il lisait une histoire. » Pourquoi l’imparfait ? | Pour une action répétée | Pour une action répéteé | accent (refusé) | accent (juste) |
  | input | Imparfait de « écrire » avec « il » : il … | écrivait | ecrivait | accent (refusé) | accent (juste) |
  | qcm | Imparfait de « commencer » avec « ils » : ils … | commençaient | commencaient | accent (refusé) | accent (juste) |
  | input | Imparfait de « étudier » avec « vous » : vous … | étudiiez | etudiiez | accent (refusé) | accent (juste) |
  | qcm | Imparfait de « gémir » avec « je » : je … | gémissais | gemissais | accent (refusé) | accent (juste) |
- quiz-monstres-conte-merveilleux.txt : 1210 essais, 16 verdict(s) changé(s)
  | trou | Un monstre peut provoquer la peur, le [dégoût], la surprise  | dégoût | degout | accent (refusé) | accent (juste) |
  | trou | Un monstre peut provoquer la peur, le [dégoût], la surprise  | curiosité | curiosite | accent (refusé) | accent (juste) |
  | trou | Les histoires de monstres nous confrontent à nos propres [pe | différence | difference | accent (refusé) | accent (juste) |
  | trou | Le chat fait d’importants efforts pour surmonter sa [timidit | timidité | timidite | accent (refusé) | accent (juste) |
  | qcm | Qu’est-ce qu’un monstre ? | Un être très différent de ce qu’on connaît | Un etre tres different de ce qu’on connait | accent (refusé) | accent (juste) |
  | input | Quel nom donne-t-on au fait d’être monstrueux ? | monstruosité;la monstruosité | monstruosite | accent (refusé) | accent (juste) |
  | input | Quel nom donne-t-on au fait d’être monstrueux ? | monstruosité;la monstruosité | la monstruosite | accent (refusé) | accent (juste) |
  | qcm | Une géante effrayante soigne en secret les animaux blessés. Que cache  | Sa bonté | Sa bonte | accent (refusé) | accent (juste) |
  | qcm | Que doit surmonter le chat pour survivre ? | Sa méfiance et ses craintes | Sa mefiance et ses craintes | accent (refusé) | accent (juste) |
  | qcm | Au fil du film, qui le chat combat-il surtout ? | Lui-même | Lui-meme | accent (refusé) | accent (juste) |
  | input | Quel autre nom donne-t-on au conte merveilleux ? | conte de fées;conte de fée;un conte de fées | conte de fees | accent (refusé) | accent (juste) |
  | input | Quel autre nom donne-t-on au conte merveilleux ? | conte de fées;conte de fée;un conte de fées | conte de feés | accent (refusé) | accent (juste) |
  | input | Quel autre nom donne-t-on au conte merveilleux ? | conte de fées;conte de fée;un conte de fées | conte de fee | accent (refusé) | accent (juste) |
  | input | Quel autre nom donne-t-on au conte merveilleux ? | conte de fées;conte de fée;un conte de fées | conte de feé | accent (refusé) | accent (juste) |
  | input | Quel autre nom donne-t-on au conte merveilleux ? | conte de fées;conte de fée;un conte de fées | un conte de fees | accent (refusé) | accent (juste) |
  | input | Quel autre nom donne-t-on au conte merveilleux ? | conte de fées;conte de fée;un conte de fées | un conte de feés | accent (refusé) | accent (juste) |
- quiz-schema-narratif.txt : 1718 essais, 19 verdict(s) changé(s)
  | trou | Quand les frères tuent Barbe-Bleue, le problème est résolu : | dénouement | denouement | accent (refusé) | accent (juste) |
  | trou | « Le chevalier traverse la forêt, combat un loup puis franch | péripéties | peripeties | accent (refusé) | accent (juste) |
  | qcm | Pourquoi le départ de Barbe-Bleue est-il l’élément perturbateur ? | Il interdit une pièce et casse le calme | Il interdit une piece et casse le calme | accent (refusé) | accent (juste) |
  | input | L’épouse découvre les épouses précédentes de Barbe-Bleue. Les actions  | péripéties;les péripéties | peripeties | accent (refusé) | accent (juste) |
  | input | L’épouse découvre les épouses précédentes de Barbe-Bleue. Les actions  | péripéties;les péripéties | les peripeties | accent (refusé) | accent (juste) |
  | qcm | Cendrillon : le fils du roi donne un bal. Quelle étape est-ce ? | L’élément perturbateur | L’element perturbateur | accent (refusé) | accent (juste) |
  | qcm | Cendrillon va au bal grâce à sa marraine, puis perd sa pantoufle. Quel | Les péripéties | Les peripeties | accent (refusé) | accent (juste) |
  | input | Le prince retrouve Cendrillon grâce à la pantoufle de verre. Quelle ét | dénouement;le dénouement | denouement | accent (refusé) | accent (juste) |
  | input | Le prince retrouve Cendrillon grâce à la pantoufle de verre. Quelle ét | dénouement;le dénouement | le denouement | accent (refusé) | accent (juste) |
  | qcm | Le Petit Poucet : ses parents décident de perdre leurs enfants dans la | L’élément perturbateur | L’element perturbateur | accent (refusé) | accent (juste) |
  | qcm | La Belle accepte d’épouser la Bête, qui redevient un prince. Quelle ét | Le dénouement | Le denouement | accent (refusé) | accent (juste) |
  | qcm | « Il était une fois un roi et une reine qui vivaient heureux. » Que va | Un élément perturbateur va casser le calme | Un element perturbateur va casser le calme | accent (refusé) | accent (juste) |
  | qcm | « Un matin, un dragon enlève la princesse. » Quelle étape est-ce ? | L’élément perturbateur | L’element perturbateur | accent (refusé) | accent (juste) |
  | qcm | Que désigne « la situation initiale » ? | le début de l’histoire, quand tout est calme | le debut de l’histoire, quand tout est calme | accent (refusé) | accent (juste) |
  | qcm | Que désigne « l’élément perturbateur » ? | l’événement qui casse le calme et lance l’action | l’evenement qui casse le calme et lance l’action | accent (refusé) | accent (juste) |
  | qcm | De quoi s'agit-il : l’événement qui casse le calme et lance l’action ? | l’élément perturbateur | l’element perturbateur | accent (refusé) | accent (juste) |
  | qcm | Que désigne « les péripéties » ? | la série d’actions et d’aventures pour résoudre le problème | la serie d’actions et d’aventures pour resoudre le probleme | accent (refusé) | accent (juste) |
  | qcm | De quoi s'agit-il : la série d’actions et d’aventures pour résoudre le | les péripéties | les peripeties | accent (refusé) | accent (juste) |
  | qcm | De quoi s'agit-il : le moment où le problème est résolu ? | le dénouement | le denouement | accent (refusé) | accent (juste) |

Total quiz existants : 15801 essais, 104 verdict(s) changé(s).

{"inedit":{"n":57,"fpA":10,"fpB":5,"fnA":4,"fnB":4,"ch":5},"oracle":{"n":300,"fpA":26,"fpB":27,"fnA":21,"fnB":21,"ch":3},"existants":{"n":15801,"ch":104}}
