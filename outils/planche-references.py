#!/usr/bin/env python3
"""Refait les « planches de références » à joindre à ChatGPT (console → onglet Mascottes).

  python3 outils/planche-references.py

Une image par allure : docs/themes/reference/planche-f.png, planche-m.png (plus de neutre),
15 cases nommées (Tête, 6 thèmes, 8 saisons). À relancer après chaque nouvelle mascotte publiée,
puis committer : ChatGPT ne peut pas ouvrir les liens, il ne voit que les images jointes.
"""
from PIL import Image, ImageDraw, ImageFont
import os
RACINE = os.path.join(os.path.dirname(__file__), '..')
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
font = ImageFont.truetype(F, 26) if os.path.exists(F) else ImageFont.load_default()
TH = [('petits', 'Petits'), ('lecteurs', 'Lecteurs'), ('explorateurs', 'Explorateurs'), ('college', 'Collège'),
      ('lycee-gothique', 'Lycée gothique'), ('parent', 'Parent')]
SA = [('noel', 'Noël'), ('hiver', 'Hiver'), ('paques', 'Pâques'), ('printemps', 'Printemps'), ('ete', 'Été'),
      ('rentree', 'Rentrée'), ('halloween', 'Halloween'), ('automne', 'Automne')]
REF = {'f': 'socca-f-nouvelle.png', 'm': 'socca-m.png', 'n': 'socca-n.png'}
TITRE = {'f': 'PLANCHE FÉMININ', 'm': 'PLANCHE MASCULIN', 'n': 'PLANCHE NEUTRE'}
HAUT = 56
C, L = 300, 44
for a in 'fm':   # plus de neutre (28 nov. 2026)
    suf = '' if a == 'n' else '-' + a
    t = lambda p: os.path.join(RACINE, 'docs', 'themes', p)
    cases = [('Tête', t('reference/' + REF[a]))] + [(n, t(k + suf + '/accueil.webp')) for k, n in TH] + \
            [('Saison : ' + n, t('saisons/' + k + suf + '/accueil.webp')) for k, n in SA]
    cols = 4; rows = (len(cases) + cols - 1) // cols
    out = Image.new('RGB', (cols * C, HAUT + rows * (C + L)), 'white'); d = ImageDraw.Draw(out)
    gros = ImageFont.truetype(F, 34) if os.path.exists(F) else font
    w = d.textlength(TITRE[a], font=gros); d.text(((cols * C - w) / 2, 10), TITRE[a], fill=(200, 16, 46), font=gros)
    for i, (lab, pth) in enumerate(cases):
        x = (i % cols) * C; y = HAUT + (i // cols) * (C + L)
        d.rectangle([x + 2, y + 2, x + C - 3, y + C + L - 3], outline=(200, 200, 200), width=2)
        if os.path.exists(pth):
            im = Image.open(pth).convert('RGBA'); im.thumbnail((C - 24, C - 24))
            out.paste(im, (x + (C - im.width) // 2, y + L + (C - im.height) // 2 - 6), im)
        w = d.textlength(lab, font=font); d.text((x + (C - w) / 2, y + 8), lab, fill=(40, 30, 26), font=font)
    sortie = t('reference/planche-' + a + '.png'); out.save(sortie, optimize=True); print('→', os.path.normpath(sortie))

# ---- toise (28 nov. 2026) : silhouettes des 6 âges côte à côte, pieds sur la même ligne ----
# Référence de PROPORTIONS pour ChatGPT (les mascottes actuelles ont toutes la même grosse tête : inutilisables pour ça).
# (thème, libellé, hauteur relative, hauteur en têtes, part des jambes) — mêmes valeurs que M_PROP de console/Code.gs.
TAILLE = [('petits', 'Petits', .50, 2, .25), ('lecteurs', 'Lecteurs', .60, 2.4, .28), ('explorateurs', 'Explorateurs', .70, 2.7, .31),
          ('college', 'Collège', .82, 3, .34), ('lycee-gothique', 'Lycée', .96, 3.4, .36), ('parent', 'Parent', .96, 3.4, .36)]
TH_T = {'f': 'TOISE FÉMININ — proportions', 'm': 'TOISE MASCULIN — proportions'}
H, CW, SOL = 640, 250, 80
# vraies têtes découpées dans les références (polygone autour de la part de socca), posées à la bonne taille sur chaque silhouette
TETE_POLY = {'f': ('socca-f-nouvelle.png', [(78, 78), (330, 26), (448, 40), (258, 276)]), 'm': ('socca-m.png', [(190, 18), (90, 270), (300, 270)])}
def tete_reelle(a):
    src, poly = TETE_POLY[a]
    im = Image.open(os.path.join(RACINE, 'docs', 'themes', 'reference', src)).convert('RGBA')
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon(poly, fill=255)
    o = Image.new('RGBA', im.size, (0, 0, 0, 0)); o.paste(im, (0, 0), m); return o.crop(o.getbbox())
JAUNE, TRAIT, CORPS = (247, 190, 60), (70, 40, 25), (200, 205, 215)
for a in 'fm':
    TETE = tete_reelle(a)
    out = Image.new('RGB', (CW * len(TAILLE), HAUT + H + SOL), 'white'); d = ImageDraw.Draw(out)
    gros = ImageFont.truetype(F, 30) if os.path.exists(F) else font
    w = d.textlength(TH_T[a], font=gros); d.text(((CW * len(TAILLE) - w) / 2, 12), TH_T[a], fill=(200, 16, 46), font=gros)
    y0 = HAUT + H
    d.line([(0, y0), (CW * len(TAILLE), y0)], fill=(150, 150, 150), width=3)
    petit = ImageFont.truetype(F, 18) if os.path.exists(F) else font
    for i, (k, nom, r, n, jb) in enumerate(TAILLE):
        cx = i * CW + CW // 2; Ht = H * r; h = Ht / n; top = y0 - Ht
        adulte = n >= 3.5
        hw = h * 1.05                                     # largeur de la socca
        ep = hw * {'petits': .58, 'lecteurs': .52, 'explorateurs': .52, 'college': .56, 'lycee-gothique': .62, 'parent': .68}[k]   # épaules (carrure d'adulte au parent)
        jambes = Ht * jb; tronc_b = y0 - jambes; tronc_h = top + h
        # repères de tête (graduations à gauche)
        for u in range(int(n) + 1):  # graduations par tête entière
            y = top + u * h; d.line([(cx - CW * .45, y), (cx - CW * .38, y)], fill=(170, 170, 170), width=2)
        # jambes et pieds
        jl = max(8, ep * .34)
        for sx in (-1, 1):
            x = cx + sx * ep * .28
            d.rounded_rectangle([x - jl / 2, tronc_b - 4, x + jl / 2, y0 - 6], radius=jl / 2, fill=CORPS, outline=TRAIT, width=2)
            d.ellipse([x - jl * .9 + sx * jl * .3, y0 - 14, x + jl * .9 + sx * jl * .3, y0], fill=CORPS, outline=TRAIT, width=2)
        # tronc (sous la tête) et bras
        d.rounded_rectangle([cx - ep / 2, tronc_h - 6, cx + ep / 2, tronc_b + 4], radius=min(18, ep / 3), fill=CORPS, outline=TRAIT, width=2)
        bl = jl * .8
        for sx in (-1, 1):
            x = cx + sx * (ep / 2 + bl / 2)
            d.rounded_rectangle([x - bl / 2, tronc_h, x + bl / 2, tronc_h + (tronc_b - tronc_h) * 1.0], radius=bl / 2, fill=CORPS, outline=TRAIT, width=2)
        # tête = part de socca (féminin : pointe en BAS ; masculin : pointe en HAUT)
        tt = TETE.resize((max(1, round(TETE.width * h / TETE.height)), round(h)), Image.LANCZOS)   # hauteur de la tête = 1 tête
        out.paste(tt, (round(cx - tt.width / 2), round(top)), tt)
        w = d.textlength(nom, font=font); d.text((cx - w / 2, y0 + 12), nom, fill=(40, 30, 26), font=font)
        lib = ('%g têtes · jambes %d %%' % (n, round(jb * 100))).replace('.', ',')
        w = d.textlength(lib, font=petit); d.text((cx - w / 2, y0 + 46), lib, fill=(110, 110, 110), font=petit)
    sortie = os.path.join(RACINE, 'docs', 'themes', 'reference', 'toise-' + a + '.png'); out.save(sortie, optimize=True); print('→', os.path.normpath(sortie))
