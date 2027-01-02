import os,sys; TR=os.environ['TRAVAIL'].rstrip('/')+'/'; ICI=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[ICI,ICI+'/../../SQOCR-001-v1.0/outils/adaptation'] # $TRAVAIL : dossier de travail hors dépôt
# Mesure par copie entière : chaque ligne transcrite est cherchée dans tout ce que le modèle a lu sur la copie (lignes manquées comprises).
# usage : ev_pages.py validation|final poids…
import sys; PART=sys.argv[1]; MODELES=sys.argv[2:]; sys.argv=['x','validation']
from ev_ema import *; from ema_aligner import lignes,X as MARQUE; from ema_paires import T; from rapidfuzz import fuzz; import statistics as st
def rangees(S):
    S=sorted(S,key=lambda s:np.mean([q[1] for q in s['quad']])); h=st.median([abs(s['quad'][3][1]-s['quad'][0][1]) for s in S]) if S else 1; R=[]
    for s in S:
        y=np.mean([q[1] for q in s['quad']])
        if R and y-R[-1][0]<.5*h: R[-1][1].append(s)
        else: R.append([y,[s]])
    return [s for _,r in R for s in sorted(r,key=lambda s:s['quad'][0][0])]
Dc={}
for v in json.load(open(TR+'ema/pages.json')):
    e=eleve(v['cle'])
    if part(e)==PART and not dactylo(v['id']): Dc.setdefault((tuple(v['cle']),e),[]).append([s['f'] for s in rangees(json.load(open(TR+f'ema/j/{v["id"]}.json')))])
F=[f for P in Dc.values() for p in P for f in p]; I={f:cv2.imread(TR+'ema/l/'+f,0) for f in F}; F=sorted((f for f in F if I[f] is not None and min(I[f].shape)>=8),key=lambda f:I[f].shape[1]/I[f].shape[0])
for nom in MODELES:
    n=charge(nom); R=dict(zip(F,lire_tout(n,[I[f][:,:I[f].shape[0]*30] for f in F]))); E=collections.defaultdict(lambda:[0,0,0])
    for (c,e),P in Dc.items():
        r=' '.join(R.get(f,'') for p in P for f in p).replace('’',"'"); r=re.sub(r'\s+',' ',r)
        for p in T[c]:
            for a,b,rat in lignes(p):
                if MARQUE in b or len(a)<6 or rat>.3 or re.match(r'^\S*-\d{4}-\S*$',a) or not r: continue
                z=fuzz.partial_ratio_alignment(a,r); q=r[z.dest_start:z.dest_end] if len(r)>len(a) else r; d=min(Lv.distance(a,q),Lv.distance(a,q.strip()))
                for k in('tout',niveau(e)): E[k][0]+=d; E[k][1]+=len(a); E[k][2]+=d/len(a)>.5
    print('PAGES',nom,PART,'copies',len(Dc),'CER %.4f'%(E['tout'][0]/E['tout'][1]),'lignes introuvables',E['tout'][2],{k:round(v[0]/v[1],3) for k,v in E.items() if k!='tout'},flush=True)
    json.dump(R,open(TR+'ema/p-%s-%s.json'%(PART,re.sub(r'\W','_',nom)),'w'),ensure_ascii=False)
