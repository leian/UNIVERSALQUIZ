#!/usr/bin/env python3
"""Intègre des visuels libres de droits à la bibliothèque d'illustrations (images + zones cliquables).
Usage : python3 outils/integrer-visuel.py <spec.json> <dossier des fichiers sources> [--apercu <dossier>]
spec.json : liste de { id, titre, matiere, classes, mots, source (nom du fichier), rotation (0/90), largeur,
  credit: { licence, auteur, fichier (page Commons ; liste pour un montage ; '' pour un dessin original) }, zones: [[id, nom, définition, x%, y%, r%]] }
  x, y en % de l'image d'origine (avant rotation), r en % de sa largeur.
Écrit docs/illustrations/<id>.webp, met à jour index.json (v + 1), schemas.txt (liste lue par les IA) et credits.html.
       python3 outils/integrer-visuel.py --liste : refait seulement schemas.txt.
       python3 outils/integrer-visuel.py --groupes : recalcule les accès scolaires du catalogue."""
import json, os, subprocess, sys, html, math
from PIL import Image, ImageDraw
RACINE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
DOC = os.path.join(RACINE, 'docs', 'illustrations')


# Même découpage que les profils. Les deux graphies de seconde sont utilisées
# par les profils (2de) et le catalogue historique (2nde).
GROUPES = (
    ('PS', 'MS', 'GS'),
    ('CP', 'CE1', 'CE2', 'CM1', 'CM2'),
    ('6e', '5e', '4e', '3e'),
    ('2de', '2nde', '1re', 'Tle'),
)


def ouvrir_groupes(item):
    cibles = item.get('classesCibles', item.get('classes', []))
    acces = list(cibles)
    for groupe in GROUPES:
        if any(c in cibles for c in groupe):
            acces.extend(c for c in groupe if c not in acces)
    if acces != item.get('classes', []):
        item['classesCibles'] = cibles
        item['classes'] = acces
        return True
    return False


def ecrire_liste(idx):
    """docs/illustrations/schemas.txt : liste des schémas prêts lue par les IA (quiz plus illustré), une ligne par schéma."""
    lignes = ['Schémas prêts SoccaQuiz : nom [classes] : zones. Seulement pour un « Quiz illustré ».']
    for it in idx['items']:
        if it.get('type') == 'illustration': continue      # images posées par le site sur les questions, sans zone
        lignes.append('%s [%s] : %s' % (it['id'], ', '.join(it.get('classes') or ['toutes']), ', '.join(z[0] for z in it['zones'])))
    open(os.path.join(DOC, 'schemas.txt'), 'w', encoding='utf-8').write('\n'.join(lignes) + '\n')

def charger(chemin, largeur):
    if chemin.lower().endswith('.svg'):
        tmp = '/tmp/_iv.png'
        subprocess.run(['rsvg-convert', '-w', str(largeur), '-b', 'white', chemin, '-o', tmp], check=True)
        return Image.open(tmp).convert('RGB')
    im = Image.open(chemin)
    fond = Image.new('RGB', im.size, 'white')
    fond.paste(im.convert('RGBA'), mask=im.convert('RGBA').split()[3]); return fond

def main():
    if sys.argv[1:] == ['--liste']:      # refaire seulement schemas.txt d'après index.json
        return ecrire_liste(json.load(open(os.path.join(DOC, 'index.json'), encoding='utf-8')))
    if sys.argv[1:] == ['--groupes']:
        chemin = os.path.join(DOC, 'index.json')
        with open(chemin, encoding='utf-8') as f:
            idx = json.load(f)
        changements = sum(ouvrir_groupes(it) for it in idx['items'])
        if changements:
            idx['v'] += 1
            with open(chemin, 'w', encoding='utf-8') as f:
                json.dump(idx, f, ensure_ascii=False, indent=1)
        return ecrire_liste(idx)
    spec = json.load(open(sys.argv[1], encoding='utf-8')); src = sys.argv[2]
    apercu = sys.argv[sys.argv.index('--apercu') + 1] if '--apercu' in sys.argv else None
    idx = json.load(open(os.path.join(DOC, 'index.json'), encoding='utf-8'))
    connus = {i['id'] for i in idx['items']}
    for s in spec:                          # licence des nouveaux schémas : CC BY-NC 4.0 (décision de Yan, 13 déc. 2026)
        c = s.get('credit') or {}
        if not c.get('licence') or not c.get('auteur'):
            sys.exit('%s : crédit absent ou incomplet (licence et auteur obligatoires)' % s['id'])
        if s['id'] not in connus and c['licence'] == 'CC0' and c['auteur'].startswith('SoccaQuiz') and '--cc0' not in sys.argv:
            sys.exit('%s : nouveau schéma en CC0 ; les nouveaux schémas SoccaQuiz sont en CC BY-NC 4.0 (forcer avec --cc0)' % s['id'])
    for s in spec:
        im = charger(os.path.join(src, s['source']), s.get('largeur', 1000))
        w0, h0 = im.size
        if im.width > 1000: im = im.resize((1000, round(im.height * 1000 / im.width)), Image.LANCZOS)
        k = im.width / w0
        zones = []
        for z in s.get('zones') or []:
            x, y, r = z[3] / 100, z[4] / 100, z[5] / 100
            if s.get('rotation') == 90: x, y = 1 - y, x          # quart de tour vers la droite
            plus = []
            for e in (z[6] if len(z) > 6 else []):          # autres points de la même zone : [x %, y %, r %]
                ex, ey = e[0] / 100, e[1] / 100
                if s.get('rotation') == 90: ex, ey = 1 - ey, ex
                plus.append([round(ex * 100, 1), round(ey * 100, 1), e[2]])
            zones.append([z[0], z[1], z[2], round(x * 100, 1), round(y * 100, 1), r] + ([plus] if plus else []))
        if s.get('rotation') == 90:
            im = im.rotate(-90, expand=True)
            for z in zones: z[5] = round(z[5] * (im.height if False else 1), 2)
        w, h = im.size
        # r : % de la largeur de l'image d'origine → % de la largeur finale
        conv = lambda r: round(((r * w0) / 100) * k / w * 100, 2)
        zones = [[z[0], z[1], z[2], z[3], z[4], conv(s['zones'][i][5])] + ([[[e[0], e[1], conv(e[2])] for e in z[6]]] if len(z) > 6 else []) for i, z in enumerate(zones)]
        im.save(os.path.join(DOC, s['id'] + '.webp'), 'WEBP', quality=84, method=6)
        item = {'id': s['id'], 'titre': s['titre'], 'matiere': s['matiere'], 'classes': s['classes'], 'mots': s['mots'],
                'image': s['id'] + '.webp', 'w': w, 'h': h, 'zones': zones, 'credit': s['credit']}
        # image d'illustration (personnage, lieu, objet) : sans zone, posée par le site au-dessus des questions qui la nomment
        if s.get('type') == 'illustration':
            if zones: sys.exit('%s : une illustration n\'a pas de zone' % s['id'])
            if len(s.get('mots') or []) < 2: sys.exit('%s : une illustration a au moins 2 mots déclencheurs' % s['id'])
            item['type'] = 'illustration'
            for k in ('montre', 'sauf'):      # ce que l'image fait voir (jamais posée si la question en parle) ; expressions à écarter
                if s.get(k): item[k] = s[k]
        elif not zones:
            sys.exit('%s : schéma sans zone (type « illustration » pour une image sans zone)' % s['id'])
        ouvrir_groupes(item)
        idx['items'] = [i for i in idx['items'] if i['id'] != s['id']] + [item]
        if apercu:
            os.makedirs(apercu, exist_ok=True)
            a = im.copy(); d = ImageDraw.Draw(a)
            for i, z in enumerate(zones):
                for j, (px, py, pr) in enumerate([(z[3], z[4], z[5])] + (z[6] if len(z) > 6 else [])):
                    cx, cy, r = px / 100 * w, py / 100 * h, pr / 100 * w
                    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(220, 0, 0), width=3); d.text((cx - 4, cy - 6), str(i + 1), fill=(220, 0, 0))
            a.thumbnail((900, 900)); a.save(os.path.join(apercu, s['id'] + '.png'))
        print(s['id'], w, h, os.path.getsize(os.path.join(DOC, s['id'] + '.webp')) // 1024, 'Ko', len(zones), 'zones')
    idx['v'] = idx.get('v', 1) + 1
    json.dump(idx, open(os.path.join(DOC, 'index.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    ecrire_liste(idx)
    # page de crédits
    lignes = []
    for it in idx['items']:
        c = it.get('credit')
        if not c: continue
        f = c.get('fichier') or []          # '' = dessin original ; liste = montage de plusieurs fichiers
        f = [f] if isinstance(f, str) else f
        src = ', '.join('<a href="%s">fiche Wikimedia Commons%s</a>' % (html.escape(u), ' %d' % (k + 1) if len(f) > 1 else '') for k, u in enumerate(f)) or 'Création SoccaQuiz'
        lignes.append('<tr><td>%s</td><td>%s</td><td>%s</td><td>%s</td></tr>' % (html.escape(it['titre']), html.escape(c['auteur']), html.escape(c['licence']), src))
    page = ('<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Crédits des illustrations – SoccaQuiz</title>'
            '<style>body{font:16px/1.5 system-ui,sans-serif;max-width:820px;margin:24px auto;padding:0 14px;color:#222}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #ddd;padding:6px 8px;text-align:left;vertical-align:top}</style>'
            '<h1>Crédits des illustrations</h1><p>Les images ci-dessous viennent de Wikimedia Commons (domaine public, CC0 ou licence libre, auteur et lien indiqués) ou ont été créées pour SoccaQuiz, en partie avec des outils d’intelligence artificielle. Les créations SoccaQuiz déjà publiées sont en <a href="https://creativecommons.org/publicdomain/zero/1.0/deed.fr">CC0</a>, sauf mention contraire dans le tableau ; les nouvelles sont sous <a href="https://creativecommons.org/licenses/by-nc/4.0/deed.fr">CC BY-NC 4.0</a> (attribution « SoccaQuiz (leian) », pas d’usage commercial). Les images sont recadrées, redimensionnées et complétées de zones cliquables ; les légendes sont retirées ou masquées pour le quiz.</p>'
            '<table><tr><th>Image</th><th>Auteur</th><th>Licence</th><th>Source</th></tr>' + ''.join(lignes) + '</table></html>')
    open(os.path.join(DOC, 'credits.html'), 'w', encoding='utf-8').write(page)
main()
