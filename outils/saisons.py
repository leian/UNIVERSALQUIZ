#!/usr/bin/env python3
"""Mascottes de saison COMPOSÉES (28 nov. 2026) : mascotte de base du thème + accessoires de saison posés par-dessus.

  python3 outils/saisons.py planche <accessoires.png>   découpe la planche 4×4 de ChatGPT (ordre du catalogue)
                                                        → docs/themes/accessoires-saison/<id>.png, puis compose
  python3 outils/saisons.py composer                    recalcule les places automatiques (auto.json) et refait
                                                        docs/themes/saisons/<saison>-<thème>-<f|m>/{accueil,bravo,encouragement,reflexion}.webp
                                                        pour chaque saison dont tous les accessoires existent ;
                                                        met à jour DESSINS_PRETS_.saisons de src/Code.gs

Fichiers (docs/themes/accessoires-saison/, servis par GitHub Pages) :
  catalogue.json  liste des accessoires { id, saison, place: tete|cote, nom }
  auto.json       places calculées : { "<thème>-<allure>/<pose>": { "<id>": [cx, cy, largeur, rotation] } }
  reglages.json   corrections manuelles de la console (même forme ; remplacent auto.json accessoire par accessoire ;
                  largeur négative = accessoire retiré de cette image, sa taille est gardée pour le remettre)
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
POSES = ['accueil', 'bravo', 'encouragement', 'reflexion']
CASE = 384
MOTIF = re.compile(r'^const DESSINS_PRETS_ = (\{.*\});$', re.M)


def lire(nom, defaut):
    p = os.path.join(ACC, nom)
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else defaut


def ecrire(nom, obj):
    with open(os.path.join(ACC, nom), 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=1, sort_keys=True); f.write('\n')


def planche(chemin):
    """découpe par objets (taches reliées) : chaque objet va à la case où tombe son centre ;
    un bout d'objet voisin qui déborde dans une case n'est donc plus pris avec (scipy nécessaire)"""
    import numpy as np
    from scipy import ndimage
    cat = lire('catalogue.json', None)['accessoires']
    im = dp.fond_transparent(Image.open(chemin)); W, H = im.size
    a = np.array(im)[:, :, 3] > 40
    lab, n = ndimage.label(ndimage.binary_dilation(a, iterations=6))
    cases = {}
    for k, sl in enumerate(ndimage.find_objects(lab), 1):
        if sl is None: continue
        cy, cx = (sl[0].start + sl[0].stop) / 2, (sl[1].start + sl[1].stop) / 2
        if (sl[0].stop - sl[0].start) * (sl[1].stop - sl[1].start) < 600: continue
        cases.setdefault(int(cy * 4 // H) * 4 + int(cx * 4 // W), []).append(k)
    px = np.array(im); fait = 0
    for i, acc in enumerate(cat):
        ks = cases.get(i)
        if not ks: print('  case vide pour', acc['id']); continue
        garde = np.isin(lab, ks) & a
        ys, xs = np.where(garde)
        c = px.copy(); c[~garde] = 0
        o = Image.fromarray(c[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
        o.thumbnail((512, 512), Image.LANCZOS)
        o.save(os.path.join(ACC, acc['id'] + '.png'), optimize=True); fait += 1
    print('✓', fait, 'accessoires découpés')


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
    h = H * .30; larg = min(h * ar, CASE * .40); h = larg / ar
    bas = range(int(y1 - H * .32), y1)                       # jambes et pieds : l'objet se pose à leur droite
    droite = max((x for y in bas for x in range(x0, x1) if px[x, y]), default=x1)
    return [round(droite + 6 + larg / 2), round(y1 - h / 2), round(larg), 0]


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
                        if p[2] > 0: places.append((a, p))            # largeur négative = retiré de cette image (console)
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
            if {'accueil', 'bravo'} <= poses and s not in l: l.append(s)
        ordre = [x for x in dict.fromkeys(a['saison'] for a in cat)]
        l.sort(key=lambda s: ordre.index(s) if s in ordre else 99)
    if json.dumps(d, sort_keys=True) != avant:
        ligne = 'const DESSINS_PRETS_ = ' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';'
        open(code, 'w', encoding='utf-8').write(MOTIF.sub(lambda _: ligne, src, count=1))
        print('src/Code.gs : DESSINS_PRETS_.saisons mis à jour')
    print('✓', sum(len(v) for v in faites.values()), 'mascottes de saison composées (' + ', '.join(saisons) + ')' if saisons else '— aucune saison complète : il manque des accessoires')


def composer_une(base, places):
    """mascotte + accessoires ; si un accessoire dépasse de la case (haut ou côtés), l'ensemble est réduit,
    centré et posé en bas de la case"""
    calques = []
    bx = base.getbbox() or (0, 0, CASE, CASE)
    g, h, d, b = bx
    for a, (cx, cy, larg, rot) in places:
        im = Image.open(os.path.join(ACC, a['id'] + '.png')).convert('RGBA')
        im = im.resize((max(1, round(larg)), max(1, round(larg * im.height / im.width))), Image.LANCZOS)
        if rot: im = im.rotate(-rot, resample=Image.BICUBIC, expand=True)
        x, y = round(cx - im.width / 2), round(cy - im.height / 2)
        calques.append((im, x, y)); g, h, d, b = min(g, x), min(h, y), max(d, x + im.width), max(b, y + im.height)
    W, H = d - g, b - h
    grand = Image.new('RGBA', (W, H), (0, 0, 0, 0)); grand.paste(base, (-g, -h), base)
    for im, x, y in calques: grand.paste(im, (x - g, y - h), im)
    k = min(1, (CASE - 8) / max(W, H))
    if k < 1: grand = grand.resize((max(1, round(W * k)), max(1, round(H * k))), Image.LANCZOS)
    out = Image.new('RGBA', (CASE, CASE), (0, 0, 0, 0))
    out.paste(grand, ((CASE - grand.width) // 2, CASE - 4 - grand.height), grand)
    return out


if __name__ == '__main__':
    if len(sys.argv) >= 3 and sys.argv[1] == 'planche':
        planche(sys.argv[2]); composer()
    elif len(sys.argv) == 2 and sys.argv[1] == 'composer':
        composer()
    else:
        print(__doc__); sys.exit(1)
