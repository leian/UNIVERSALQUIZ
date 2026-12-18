# Mesures sur les saisies synthétiques

Les lignes compatibles excluent seulement les deux accents contestés (oracle 22 et 58). Voir RAPPORT.md. Durée médiane en µs par appel.

Base | Corpus | v | N | + | − | ? | FP moteur/− | FN moteur/+ | Admis | VP/FP moteur | Fausses/+ admis | Alertes ? | Omissions | Abst. | Couverture/admis | µs
---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---
historique | Claude | 0.2 | 57 | 8 | 48 | 1 | 10/48 | 4/8 | 14 | 1/10 | 0/4 | 0 | 9 | 11 | 3/14 | 1.299
historique | Claude | 0.3 | 57 | 8 | 48 | 1 | 10/48 | 4/8 | 14 | 10/10 | 0/4 | 0 | 0 | 4 | 10/14 | 1.322
historique | Oracle | 0.2 | 300 | 150 | 131 | 19 | 26/131 | 21/150 | 155 | 23/26 | 0/129 | 0 | 3 | 60 | 95/155 | 2.294
historique | Oracle | 0.3 | 300 | 150 | 131 | 19 | 26/131 | 21/150 | 155 | 25/26 | 0/129 | 0 | 1 | 65 | 90/155 | 3.253
historique | Nouveau | 0.2 | 195 | 88 | 102 | 5 | 70/102 | 6/88 | 157 | 0/70 | 0/82 | 0 | 70 | 55 | 102/157 | 2.582
historique | Nouveau | 0.3 | 195 | 88 | 102 | 5 | 70/102 | 6/88 | 157 | 63/70 | 0/82 | 0 | 7 | 32 | 125/157 | 2.828
historique | Compatible | 0.2 | 298 | 150 | 129 | 19 | 26/129 | 21/150 | 155 | 23/26 | 0/129 | 0 | 3 | 60 | 95/155 | 1.910
historique | Compatible | 0.3 | 298 | 150 | 129 | 19 | 26/129 | 21/150 | 155 | 25/26 | 0/129 | 0 | 1 | 65 | 90/155 | 2.951
actuelle | Claude | 0.2 | 57 | 8 | 48 | 1 | 5/48 | 4/8 | 9 | 1/5 | 0/4 | 0 | 4 | 6 | 3/9 | 0.609
actuelle | Claude | 0.3 | 57 | 8 | 48 | 1 | 5/48 | 4/8 | 9 | 5/5 | 0/4 | 0 | 0 | 4 | 5/9 | 0.800
actuelle | Oracle | 0.2 | 300 | 150 | 131 | 19 | 27/131 | 21/150 | 156 | 23/27 | 0/129 | 0 | 4 | 61 | 95/156 | 1.903
actuelle | Oracle | 0.3 | 300 | 150 | 131 | 19 | 27/131 | 21/150 | 156 | 24/27 | 0/129 | 0 | 3 | 67 | 89/156 | 2.917
actuelle | Nouveau | 0.2 | 195 | 88 | 102 | 5 | 45/102 | 5/88 | 128 | 0/45 | 0/83 | 0 | 45 | 26 | 102/128 | 1.581
actuelle | Nouveau | 0.3 | 195 | 88 | 102 | 5 | 45/102 | 5/88 | 128 | 40/45 | 0/83 | 0 | 5 | 26 | 102/128 | 2.086
actuelle | Compatible | 0.2 | 298 | 150 | 129 | 19 | 25/129 | 21/150 | 154 | 23/25 | 0/129 | 0 | 2 | 59 | 95/154 | 1.904
actuelle | Compatible | 0.3 | 298 | 150 | 129 | 19 | 25/129 | 21/150 | 154 | 24/25 | 0/129 | 0 | 1 | 65 | 89/154 | 2.790

## Changements de code entre les deux bases

Corpus | ID | Référence | Saisie | Signe | Avant | Après
---|---|---|---|---|---|---
Claude | 1 | Louis XVI | Louis XIV | - | 3 | 0
Claude | 3 | Louis XVI | Louis XV | - | 3 | 0
Claude | 4 | XVIIIe siècle | XVIIe siècle | - | 3 | 0
Claude | 7 | Henri IV | Henri VI | - | 3 | 0
Claude | 16 | gracias | grasias | - | 3 | 0
Oracle | 22 | école | ecole | - | 2 | 4
Oracle | 58 | la forêt | la foret | - | 2 | 4
Oracle | 234 | Louis XIV | Louis XVI | - | 3 | 0
Nouveau | 2 | Louis XIII | Louis XII | - | 3 | 0
Nouveau | 5 | Charles X | Charles IX | - | 3 | 0
Nouveau | 8 | Henri II | Henri III | - | 3 | 0
Nouveau | 11 | Benoît XVI | Benoît XIV | - | 3 | 0
Nouveau | 14 | Louis XV | Louis IV | - | 3 | 0
Nouveau | 17 | XXe siècle | XIXe siècle | - | 3 | 0
Nouveau | 18 | XXe siècle | XX siècle | ? | 3 | 0
Nouveau | 20 | XVe siècle | XVIe siècle | - | 3 | 0
Nouveau | 21 | XVe siècle | XV siècle | ? | 3 | 0
Nouveau | 23 | XIe siècle | XIIe siècle | - | 3 | 0
Nouveau | 24 | XIe siècle | XI siècle | ? | 3 | 0
Nouveau | 26 | VIIIe siècle | VIIe siècle | - | 3 | 0
Nouveau | 27 | VIIIe siècle | VIII siècle | ? | 3 | 0
Nouveau | 29 | XVIIIe siècle | XIIIe siècle | - | 3 | 0
Nouveau | 30 | XVIIIe siècle | XVIII siècle | ? | 3 | 0
Nouveau | 77 | mariposa | maripoa | - | 3 | 0
Nouveau | 78 | mariposa | mariposas | - | 3 | 0
Nouveau | 80 | ventana | ventaa | - | 3 | 0
Nouveau | 81 | ventana | ventanas | - | 3 | 0
Nouveau | 86 | chocolate | chocolae | - | 3 | 0
Nouveau | 87 | chocolate | chocolates | - | 3 | 0
Nouveau | 89 | biblioteca | bibliotea | - | 3 | 0
Nouveau | 90 | biblioteca | bibliotecas | - | 3 | 0
Nouveau | 92 | Elefant | Elefat | - | 3 | 0
Nouveau | 95 | Schmetterling | Schmetterlig | - | 3 | 0
Nouveau | 98 | Computer | Computr | - | 3 | 0
Nouveau | 101 | Flasche | Flasce | - | 3 | 0
Nouveau | 104 | Fenster | Fenstr | - | 3 | 0
Nouveau | 192 | elefante | elefente | - | 3 | 0
Nouveau | 193 | Zeitung | Zeitong | - | 3 | 0
Nouveau | 195 | cinéma | cinema | + | 2 | 4
