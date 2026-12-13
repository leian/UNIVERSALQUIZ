"""Contrôle les nouveaux supports sans dépendance au réseau."""
from itertools import combinations
from pathlib import Path
import json
import math
import re
from PIL import Image

root = Path(__file__).resolve().parents[1]
doc = root / 'docs/illustrations'
items = json.loads((doc / 'index.json').read_text(encoding='utf8'))['items']
index = {x['id']: x for x in items}
assert len(index) == len(items)
vus = set()
nb = 0
for numero, nombre in [(14, 57), (15, 57), (16, 30)]:
    lot = root / f'outils/visuels/lot{numero:03}.json'
    fiches = json.loads(lot.read_text(encoding='utf8'))
    assert len(fiches) == nombre
    for fiche in fiches:
        ident = fiche['id']
        assert ident not in vus
        vus.add(ident)
        item = index[ident]
        assert item['classesCibles'] == fiche['classes']
        assert set(item['classes']) == {'6e', '5e', '4e', '3e'}
        assert item['credit'] == fiche['credit'] == dict(licence='CC BY-NC 4.0', auteur='SoccaQuiz (leian)', fichier='')
        assert item['image'] == fiche['source']
        with Image.open(doc / item['image']) as image:
            image.load()
            assert image.size == (item['w'], item['h'])
        zones = item['zones']
        assert len({z[0] for z in zones}) == len(zones) == len(fiche['zones'])
        points = []
        for z, source in zip(zones, fiche['zones']):
            assert z[:3] == source[:3] and re.fullmatch('[a-z0-9-]{1,30}', z[0]), ident
            assert 15 <= len(z[2]) <= 160
            for x, y, r in [z[3:6]] + (z[6] if len(z) == 7 else []):
                h = 100 * item['h'] / item['w']
                y = y * h / 100
                assert 0 < r <= min(x, 100-x, y, h-y), (ident, z[0])
                points.append((z[0], x, y, r))
        for (u, x, y, r), (v, a, b, s) in combinations(points, 2):
            assert u == v or math.hypot(x-a, y-b) >= r+s, (ident, u, v)
        nb += len(points)
print(len(vus), 'images vérifiées,', nb, 'points contrôlés')
