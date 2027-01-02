#!/usr/bin/env python3
"""Refuse un manifeste commercial qui cite un corpus non commercial, incertain, ou un poids d'origine non commerciale."""
import json, os, re, sys
ICI = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(ICI, '..', 'manifestes')
INTERDITS = ['bressay', 'rimes', 'éma', 'mathwriting', 'smhd', 'drawedumath', 'crohme', 'nist', 'mathnet', 'iam']
ADMIS = re.compile(r'^(CC BY 4\.0|MIT|AFL 3\.0|Apache-2\.0|polices .*)$')
def verifier(c, n):
    e = []
    for x in c['corpus']:
        if any(re.search(r'\b' + i + r'\b', x['corpus'].lower()) for i in INTERDITS): e.append('corpus interdit : ' + x['corpus'])
        if not ADMIS.match(x['licence']): e.append('licence non admise : ' + x['corpus'] + ' (' + x['licence'] + ')')
    nc = {s['sha256'] for s in n['etapes']} | {n['depart']['sha256']}
    for s in [c['depart']] + c['etapes']:
        if s['sha256'] in nc: e.append('poids non commercial : ' + s.get('poids', s.get('nom', '')))
    return e
if __name__ == '__main__':
    L = lambda f: json.load(open(os.path.join(D, f), encoding='utf8'))
    c, n = L('commercial.json'), L('non-commercial.json'); e = verifier(c, n)
    piege = dict(c, corpus=c['corpus'] + [{'corpus': 'BRESSAY', 'licence': 'CC BY 4.0'}])
    assert verifier(piege, n), 'le contrôle ne détecte pas BRESSAY'
    print('\n'.join(e) or 'Filière commerciale : aucun corpus ni poids non commercial.'); sys.exit(bool(e))
