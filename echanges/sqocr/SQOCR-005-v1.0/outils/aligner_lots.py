# Associe les lignes découpées aux lignes transcrites par des humains (texte jamais produit par la machine). usage : aligner_lots.py dossier sortie.pkl
import sys,json,pickle,collections,cv2,os,re; sys.path.insert(0,'/tmp/tr'); D,S0=sys.argv[1:3]; sys.argv=sys.argv[:1]
from ema_aligner import page,bonne
P=json.load(open(D+'/'+(os.environ.get('PAGES') or 'pages.json'))); T=json.load(open(D+'/textes.json')); st=collections.Counter(); R=[]; vus={}
nn=lambda t:re.sub(r'\W+','',t.lower())
for v in P:
    j=f'{D}/j/{v["id"]}.json'
    if not os.path.exists(j): continue
    S=[dict(s,lu=max(s['deux'],key=lambda d:d['confiance'])['texte']) for s in json.load(open(j)) if s['deux']]; st['pages']+=1; st['lignes découpées']+=len(S)
    if not S or not T.get(v['lettre']): continue
    L=[(a,a,r) for a,r in T[v['lettre']]]+[('','',0)]
    for f,t,d,mode,rat in page(v,S,L):
        st['associées']+=1; m=len(t); lim=0 if m<8 else .15 if m<14 else .36 if m<20 else .5
        if not bonne(t): st['écartées : illisible ou signe inconnu']+=1; continue
        if d>lim and mode=='lu': st['écartées : association peu sûre']+=1; continue
        if rat>.3: st['écartées : raturées']+=1; continue
        k=(v['lettre'],nn(t)); 
        if k in vus and m>12 and R[vus[k]]['d']<=d: st['écartées : doublon']+=1; continue
        g=cv2.imread(f'{D}/l/{f}',0); q=80/g.shape[0]; w=int(g.shape[1]*q)
        if w<16 or w/8<len(t)*1.02 or w>1900: st['écartées : forme']+=1; continue
        vus[k]=len(R); R.append(dict(main=v['main'],lettre=v['lettre'],page=v['id'],f=f,g=cv2.resize(g,(w,80),interpolation=cv2.INTER_AREA),t=t,d=d,mode=mode)); st['gardées']+=1
pickle.dump(R,open(S0,'wb')); print(dict(st)); print('mains',len({r['main'] for r in R}),collections.Counter(r['main'] for r in R).most_common(20))
