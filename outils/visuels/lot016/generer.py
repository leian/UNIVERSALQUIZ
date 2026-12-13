"""Construit des exercices importables avec le même fond pour les quatre langues."""
import json
from pathlib import Path
racine = Path(__file__).parent
sources = json.loads((racine.parent / 'lot016.json').read_text(encoding='utf8'))
lexique = {ligne.split('|')[0]: ligne.split('|')[1:] for ligne in
           (racine / 'lexique.txt').read_text(encoding='utf8').splitlines()}
assert set(lexique) == {s['id'] for s in sources}
(racine / 'quiz').mkdir(exist_ok=True)
for langue, nom in enumerate(['anglais', 'espagnol', 'italien', 'allemand']):
    for numero, theme in enumerate(['À la maison et à l’école', 'Sorties et activités', 'Le monde autour de nous']):
        matiere = 'anglais' if langue == 0 else 'autre'
        lignes = [f'T|{nom.capitalize()} · {theme}|Retrouve les mots sur les images.|{matiere}|🌍|⭐']
        for i, fiche in enumerate(sources[numero*10:numero*10+10]):
            cle = fiche['id']
            zones = fiche['zones']
            mots = lexique[cle][langue].split(';') if langue else [z[1] for z in zones]
            assert len(set(mots)) == len(mots) == len(zones)
            paires = '|'.join(z[0]+'='+mot for z,mot in zip(zones,mots))
            exp = ' · '.join(mot+' — '+z[2].split('« ')[1].split(' »')[0] for z,mot in zip(zones,mots))
            lignes.extend([f'## {lexique[cle][0]}|🌍',f'F|img{i}|bibli:{cle}',
                           f'E|Place les mots en {nom} sur le dessin.|{paires}|{exp}|sch=img{i}'])
        (racine/'quiz'/f'{nom}-{numero+1}.txt').write_text('\n'.join(lignes+['FIN','']), encoding='utf8')
