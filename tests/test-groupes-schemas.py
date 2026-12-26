"""Contrôle du catalogue publié et de l'intégration des futurs schémas."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
from PIL import Image

racine = Path(__file__).resolve().parents[1]
doc = racine / 'docs/illustrations'
outil = racine / 'outils/integrer-visuel.py'
groupes = [set(g.split()) for g in (
    'PS MS GS', 'CP CE1 CE2 CM1 CM2', '6e 5e 4e 3e', '2de 2nde 1re Tle')]
index = json.loads((doc / 'index.json').read_text(encoding='utf8'))
liste = (doc / 'schemas.txt').read_text(encoding='utf8').splitlines()[1:]
schemas = [i for i in index['items'] if i.get('type') != 'illustration']      # illustrations absentes de schemas.txt
assert len(liste) == len(schemas)
for item, ligne in zip(schemas, liste):
    cibles = set(item.get('classesCibles', item['classes']))
    attendu = cibles.union(*(g for g in groupes if g & cibles))
    assert set(item['classes']) == attendu and len(item['classes']) == len(attendu), item['id']
    assert ligne.startswith(item['id'] + ' [' + ', '.join(item['classes']) + '] : '), item['id']

with tempfile.TemporaryDirectory() as tmp:
    base = Path(tmp)
    cible = base / 'docs/illustrations'
    cible.mkdir(parents=True)
    script = base / 'outils/integrer-visuel.py'
    script.parent.mkdir()
    script.write_bytes(outil.read_bytes())
    fichier = cible / 'index.json'
    fichier.write_text('{"v":1,"items":[]}')
    Image.new('RGB', (100, 100)).save(base / 'test.png')
    spec = [{'titre': 'Test', 'matiere': 'maths', 'mots': ['test'], 'zones': [['a','A','Centre',50,50,5]], 'id': 'test', 'classes': ['CM2', '6e'],
             'source': 'test.png', 'credit': {'licence': 'CC BY-NC 4.0',
             'auteur': 'SoccaQuiz (leian)', 'fichier': ''}}]
    (base / 'lot.json').write_text(json.dumps(spec))
    subprocess.run([sys.executable, script, base / 'lot.json', base], check=True)
    avant = fichier.read_bytes()
    item = json.loads(avant)['items'][0]
    assert item['classesCibles'] == ['CM2', '6e']
    assert set(item['classes']) == groupes[1] | groupes[2]
    subprocess.run([sys.executable, script, '--groupes'], check=True)
    assert fichier.read_bytes() == avant
print('Groupes scolaires et intégration validés')
