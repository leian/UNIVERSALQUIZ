#!/usr/bin/env python3
"""Mascottes de saison COMPOSÉES (28 nov. 2026) : mascotte de base du thème + accessoires de saison posés par-dessus.

  python3 outils/saisons.py planche <accessoires.png>   découpe la planche 4×4 de ChatGPT (ordre du catalogue)
                                                        → docs/themes/accessoires-saison/<id>.png, puis compose
  python3 outils/saisons.py composer                    recalcule les places automatiques (auto.json) et refait
                                                        docs/themes/saisons/<saison>-<thème>-<f|m>/{accueil,bravo}.webp
                                                        pour chaque saison dont tous les accessoires existent ;
                                                        met à jour DESSINS_PRETS_.saisons de src/Code.gs

Fichiers (docs/themes/accessoires-saison/, servis par GitHub Pages) :
  catalogue.json  liste des accessoires { id, saison, place: tete|cote, nom }
  auto.json       places calculées : { "<thème>-<allure>/<pose>": { "<id>": [cx, cy, largeur, rotation] } }
  reglages.json   corrections manuelles de la console (même forme ; remplacent auto.json accessoire par accessoire)
Coordonnées en pixels de la case 384 × 384 de la mascotte (y négatif = au-dessus de la case).
Une saison est activée sur le site seulement quand accueil ET bravo existent pour ce thème et cette allure.
Lancé aussi par .github/workflows/saisons.yml quand la console enregistre une correction.
"""
import json, os, re, sys
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__)); RACINE = os.path.dirname(ICI)
sys.path.insert(0, ICI)
from importlib import import_module
dp = import_module('decouper-planche')

T = os.path.join(RACINE, 'docs', 'themes')
ACC = os.path.join(T, 'accessoires-saison')
THEMES = ['petits', 'lecteurs', 'explorateurs', 'college', 'lycee-gothique', 'parent']
POSES = ['accueil', 'bravo']
CASE = 384
MOTIF = re.compile(r'^const DESSINS_PRETS_ = (\{.*\});$', re.M)


def lire(nom, defaut):
    p = os.path.join(ACC, nom)
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else defaut


def ecrire(nom, obj):
    with open(os.path.join(ACC, nom), 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=1, sort_keys=True); f.write('\n')


def planche(chemin):
    cat = lire('catalogue.json', None)['accessoires']
    im = dp.fond_transparent(Image.open(chemin))
    W, H = im.size; n = 0
    for i, a in enumerate(cat):
        x, y = i % 4, i // 4
        c = im.crop((x * W // 4, y * H // 4, (x + 1) * W // 4, (y + 1) * H // 4))
        b = c.getbbox()
        if not b or (b[2] - b[0]) * (b[3] - b[1]) < 400:
            print('  case vide pour', a['id']); continue
        c = c.crop(b); c.thumbnail((512, 512), Image.LANCZOS)
        c.save(os.path.join(ACC, a['id'] + '.png'), optimize=True); n += 1
    print('✓', n, 'accessoires découpés')


def auto_place(base, a, img):
    """place calculée : couvre-chef sur le haut de la tête, objet posé au sol à droite"""
    m = img.getchannel('A').point(lambda v: 255 if v > 40 else 0)
    bb = m.getbbox() or (0, 0, CASE, CASE)
    x0, y0, x1, y1 = bb; H = y1 - y0; cxb = (x0 + x1) / 2
    px = m.load(); ar = img_acc_ratio(a)
    if a['place'] == 'tete':
        bande = range(int(cxb - (x1 - x0) * .22), int(cxb + (x1 - x0) * .22))
        top = next((y for y in range(y0, y1) if sum(1 for x in bande if 0 <= x < CASE and px[x, y]) >= 3), y0)
        feminin = base.split('/')[0].endswith('-f')
        prof = top + int(H * (.07 if feminin else .17))
        cx = int(cxb); g = d = cx
        while g > 0 and px[g - 1, prof]: g -= 1
        while d < CASE - 1 and px[d + 1, prof]: d += 1
        larg = max(40, (d - g) * (1.05 if feminin else 1.6))
        h = larg / ar
        return [round((g + d) / 2), round(prof - h / 2 + h * .12), round(larg), 0]
    h = H * .34; larg = min(h * ar, CASE * .42); h = larg / ar
    cx = min(x1 - larg * .15, CASE - larg / 2)
    return [round(cx), round(y1 - h / 2), round(larg), 0]


RATIOS = {}
def img_acc_ratio(a):
    if a['id'] not in RATIOS:
        im = Image.open(os.path.join(ACC, a['id'] + '.png')); RATIOS[a['id']] = im.width / im.height
    return RATIOS[a['id']]


def composer():
    cat = lire('catalogue.json', None)['accessoires']
    dispo = [a for a in cat if os.path.exists(os.path.join(ACC, a['id'] + '.png'))]
    reg = lire('reglages.json', {}); auto = {}
    saisons = []
    for s in dict.fromkeys(a['saison'] for a in cat):
        lot = [a for a in cat if a['saison'] == s]
        if all(a in dispo for a in lot): saisons.append(s)
    faites = {}
    for th in THEMES:
        for al in 'fm':
            for pose in POSES:
                f = os.path.join(T, th + '-' + al, pose + '.webp')
                if not os.path.exists(f): continue
                cle = th + '-' + al + '/' + pose; base = Image.open(f).convert('RGBA')
                auto[cle] = {a['id']: auto_place(cle, a, base) for a in dispo}
                for s in saisons:
                    places = []
                    for a in (x for x in cat if x['saison'] == s):
                        p = (reg.get(cle) or {}).get(a['id']) or auto[cle][a['id']]
                        places.append((a, p))
                    sortie = os.path.join(T, 'saisons', s + '-' + th + '-' + al)
                    os.makedirs(sortie, exist_ok=True)
                    composer_une(base, places).save(os.path.join(sortie, pose + '.webp'), 'WEBP', quality=88)
                    faites.setdefault(th + '-' + al, {}).setdefault(s, set()).add(pose)
    ecrire('auto.json', auto)
    # DESSINS_PRETS_.saisons : saison activée quand accueil et bravo existent
    code = os.path.join(RACINE, 'src', 'Code.gs'); src = open(code, encoding='utf-8').read()
    d = json.loads(MOTIF.search(src).group(1)); avant = json.dumps(d, sort_keys=True)
    for k, ss in faites.items():
        l = d['saisons'].setdefault(k, [])
        for s, poses in ss.items():
            if set(POSES) <= poses and s not in l: l.append(s)
        ordre = [x for x in dict.fromkeys(a['saison'] for a in cat)]
        l.sort(key=lambda s: ordre.index(s) if s in ordre else 99)
    if json.dumps(d, sort_keys=True) != avant:
        ligne = 'const DESSINS_PRETS_ = ' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';'
        open(code, 'w', encoding='utf-8').write(MOTIF.sub(lambda _: ligne, src, count=1))
        print('src/Code.gs : DESSINS_PRETS_.saisons mis à jour')
    print('✓', sum(len(v) for v in faites.values()), 'mascottes de saison composées (' + ', '.join(saisons) + ')' if saisons else '— aucune saison complète : il manque des accessoires')


def composer_une(base, places):
    """mascotte + accessoires ; si un accessoire dépasse en haut, l'ensemble est réduit pour tenir dans la case"""
    calques = []; haut = 0
    for a, (cx, cy, larg, rot) in places:
        im = Image.open(os.path.join(ACC, a['id'] + '.png')).convert('RGBA')
        im = im.resize((max(1, round(larg)), max(1, round(larg * im.height / im.width))), Image.LANCZOS)
        if rot: im = im.rotate(-rot, resample=Image.BICUBIC, expand=True)
        x, y = round(cx - im.width / 2), round(cy - im.height / 2)
        calques.append((im, x, y)); haut = min(haut, y)
    marge = -haut + 4 if haut < 4 else 0
    grand = Image.new('RGBA', (CASE, CASE + marge), (0, 0, 0, 0)); grand.paste(base, (0, marge), base)
    for im, x, y in calques: grand.paste(im, (x, y + marge), im)
    if not marge: return grand
    k = CASE / grand.height; petit = grand.resize((round(CASE * k), CASE), Image.LANCZOS)
    out = Image.new('RGBA', (CASE, CASE), (0, 0, 0, 0)); out.paste(petit, ((CASE - petit.width) // 2, 0), petit)
    return out


if __name__ == '__main__':
    if len(sys.argv) >= 3 and sys.argv[1] == 'planche':
        planche(sys.argv[2]); composer()
    elif len(sys.argv) == 2 and sys.argv[1] == 'composer':
        composer()
    else:
        print(__doc__); sys.exit(1)
