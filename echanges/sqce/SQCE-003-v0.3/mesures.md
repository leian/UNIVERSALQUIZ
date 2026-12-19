# Mesures sur les saisies synthétiques

Nouveau désigne les 195 cas bruts. Arbitré reprend ces mêmes essais avec les cinq décisions séparées de Yan. Les lignes compatibles excluent seulement les deux accents contestés (oracle 22 et 58). Voir RAPPORT.md. Durée médiane en µs par appel.

Base | Corpus | v | N | + | − | ? | FP moteur/− | FN moteur/+ | Admis | VP/FP moteur | Fausses/+ admis | Alertes ? | Omissions | Abst. | Couverture/admis | µs
---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---
historique | Claude | 0.2 | 57 | 8 | 48 | 1 | 10/48 | 4/8 | 14 | 1/10 | 0/4 | 0 | 9 | 11 | 3/14 | 0.704
historique | Claude | 0.3 | 57 | 8 | 48 | 1 | 10/48 | 4/8 | 14 | 9/10 | 0/4 | 0 | 1 | 5 | 9/14 | 0.993
historique | Oracle | 0.2 | 300 | 150 | 131 | 19 | 26/131 | 21/150 | 155 | 23/26 | 0/129 | 0 | 3 | 60 | 95/155 | 1.479
historique | Oracle | 0.3 | 300 | 150 | 131 | 19 | 26/131 | 21/150 | 155 | 21/26 | 0/129 | 0 | 5 | 69 | 86/155 | 2.310
historique | Nouveau | 0.2 | 195 | 88 | 102 | 5 | 70/102 | 6/88 | 157 | 0/70 | 0/82 | 0 | 70 | 55 | 102/157 | 2.170
historique | Nouveau | 0.3 | 195 | 88 | 102 | 5 | 70/102 | 6/88 | 157 | 63/70 | 0/82 | 0 | 7 | 32 | 125/157 | 1.768
historique | Arbitré | 0.2 | 195 | 88 | 97 | 10 | 65/97 | 6/88 | 157 | 0/65 | 0/82 | 0 | 65 | 55 | 102/157 | 1.491
historique | Arbitré | 0.3 | 195 | 88 | 97 | 10 | 65/97 | 6/88 | 157 | 63/65 | 0/82 | 0 | 2 | 32 | 125/157 | 1.860
historique | 003b | 0.2 | 57 | 26 | 26 | 5 | 18/26 | 0/26 | 49 | 0/18 | 3/26 | 0 | 18 | 9 | 40/49 | 1.106
historique | 003b | 0.3 | 57 | 26 | 26 | 5 | 18/26 | 0/26 | 49 | 18/18 | 0/26 | 0 | 0 | 31 | 18/49 | 1.708
historique | Compatible | 0.2 | 298 | 150 | 129 | 19 | 26/129 | 21/150 | 155 | 23/26 | 0/129 | 0 | 3 | 60 | 95/155 | 1.521
historique | Compatible | 0.3 | 298 | 150 | 129 | 19 | 26/129 | 21/150 | 155 | 21/26 | 0/129 | 0 | 5 | 69 | 86/155 | 2.242
actuelle | Claude | 0.2 | 57 | 8 | 48 | 1 | 5/48 | 4/8 | 9 | 1/5 | 0/4 | 0 | 4 | 6 | 3/9 | 0.356
actuelle | Claude | 0.3 | 57 | 8 | 48 | 1 | 5/48 | 4/8 | 9 | 4/5 | 0/4 | 0 | 1 | 5 | 4/9 | 0.449
actuelle | Oracle | 0.2 | 300 | 150 | 131 | 19 | 27/131 | 21/150 | 156 | 23/27 | 0/129 | 0 | 4 | 61 | 95/156 | 1.897
actuelle | Oracle | 0.3 | 300 | 150 | 131 | 19 | 27/131 | 21/150 | 156 | 20/27 | 0/129 | 0 | 7 | 71 | 85/156 | 2.235
actuelle | Nouveau | 0.2 | 195 | 88 | 102 | 5 | 45/102 | 5/88 | 128 | 0/45 | 0/83 | 0 | 45 | 26 | 102/128 | 1.124
actuelle | Nouveau | 0.3 | 195 | 88 | 102 | 5 | 45/102 | 5/88 | 128 | 40/45 | 0/83 | 0 | 5 | 26 | 102/128 | 1.496
actuelle | Arbitré | 0.2 | 195 | 88 | 97 | 10 | 40/97 | 5/88 | 128 | 0/40 | 0/83 | 0 | 40 | 26 | 102/128 | 1.016
actuelle | Arbitré | 0.3 | 195 | 88 | 97 | 10 | 40/97 | 5/88 | 128 | 40/40 | 0/83 | 0 | 0 | 26 | 102/128 | 1.681
actuelle | 003b | 0.2 | 57 | 26 | 26 | 5 | 18/26 | 0/26 | 49 | 0/18 | 3/26 | 0 | 18 | 9 | 40/49 | 1.177
actuelle | 003b | 0.3 | 57 | 26 | 26 | 5 | 18/26 | 0/26 | 49 | 18/18 | 0/26 | 0 | 0 | 31 | 18/49 | 1.729
actuelle | Compatible | 0.2 | 298 | 150 | 129 | 19 | 25/129 | 21/150 | 154 | 23/25 | 0/129 | 0 | 2 | 59 | 95/154 | 1.234
actuelle | Compatible | 0.3 | 298 | 150 | 129 | 19 | 25/129 | 21/150 | 154 | 20/25 | 0/129 | 0 | 5 | 69 | 85/154 | 1.689

## Seuils Claude v0.3

- historique — 9/10 (minimum 9) atteint
- actuelle — 4/5 (minimum 5) non atteint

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
