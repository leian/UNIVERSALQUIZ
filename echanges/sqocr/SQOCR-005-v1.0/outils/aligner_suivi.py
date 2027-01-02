# Textes sans retour à la ligne (lettres familiales) : retrouve dans la transcription humaine le passage écrit sur chaque ligne découpée. Le texte gardé vient toujours de l'édition, jamais de la machine.
import sys,json,pickle,collections,cv2,os,re,html; sys.path.insert(0,'/tmp/tr'); D,S0=sys.argv[1:3]; sys.argv=sys.argv[:1]
from ema_aligner import passage,bonne,n,Lv
P=json.load(open(D+'/pages.json')); X=json.load(open(D+'/xml.json')); st=collections.Counter(); R=[]; vus={}
def texte(t):
    t=re.search(r'<body>(.*)</body>',t,re.S)[1]; t=re.split(r'<head xml:id="(?:Notes|Notice|Pour_citer)',t)[0]; t=re.sub(r'<!--.*?-->','',t,flags=re.S); t=re.sub(r'\s+',' ',t)
    t=re.sub(r'<head\b.*?</head>|<p xml:id="letter-subtitle">.*?</p>','',t); t=re.sub(r'\s*<hi rend="sup">\s*<ref [^>]*cite_note.*?</ref>\s*</hi>(\s*(?=[,.;:!?]))?','',t); t=re.sub(r'\s*</?hi[^>]*>\s*',lambda m:'' if 1 else '',t)
    t=re.sub(r'</p>|<br ?/?>',' ',t); t=html.unescape(re.sub(r'<[^>]+>','',t)); t=re.sub(r'\[[^\]]*\]|\((?:\?|illisible)\)','\ufffd',t); t=re.sub(r' +([.,])',r'\1',t); return re.sub(r'\s+',' ',t.replace('’',"'").replace('\u00a0',' ').replace('\u2010','-')).strip()
T={k:texte(v) for k,v in X.items()}
for v in P:
    j=f'{D}/j/{v["id"]}.json'
    if not os.path.exists(j): continue
    S=[dict(s,lu=max(s['deux'],key=lambda d:d['confiance'])['texte']) for s in json.load(open(j)) if s['deux']]; st['pages']+=1; st['lignes découpées']+=len(S); z=T[v['lettre']]
    for s in S:
        r=n(s['lu'])
        if len(r)<12: st['courtes']+=1; continue
        d,a,b=passage(r,z); t=z[a:b]
        if d>(.25 if len(r)<18 else .36): st['association peu sûre']+=1; continue
        y=n(t); e=3
        if Lv.distance(r[:e],y[:e])>1 or Lv.distance(r[-e:],y[-e:])>1: st['bord de ligne incertain']+=1; continue
        if not bonne(t) or '\ufffd' in t: st['signe inconnu ou illisible']+=1; continue
        # l'édition corrige parfois l'orthographe : si les deux lecteurs lisent le même mot, absent du texte édité, la ligne est écartée
        m=[set(re.findall(r'[^\W\d_]{3,}',n(x['texte']))) for x in s['deux']]
        if len(m)>1 and (m[0]&m[1])-set(re.findall(r'[^\W\d_]+',y)): st['orthographe peut-être corrigée']+=1; continue
        k=(v['lettre'],y)
        if k in vus: st['doublon']+=1; continue
        g=cv2.imread(f'{D}/l/{s["f"]}',0); q=80/g.shape[0]; w=int(g.shape[1]*q)
        if w<16 or w/8<len(t)*1.02 or w>1900: st['forme']+=1; continue
        vus[k]=1; R.append(dict(main=v['main'],lettre=v['lettre'],page=v['id'],enfant=v.get('enfant'),annee=v.get('annee'),f=s['f'],g=cv2.resize(g,(w,80),interpolation=cv2.INTER_AREA),t=t,d=d,mode='lu')); st['gardées']+=1
pickle.dump(R,open(S0,'wb')); print(dict(st)); print('mains',len({r['main'] for r in R}),'enfants',sum(bool(r['enfant']) for r in R))
