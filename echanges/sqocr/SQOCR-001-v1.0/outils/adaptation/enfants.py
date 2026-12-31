# Écritures d'enfants tchèques sur tablette (DiaGraMo, https://zenodo.org/records/21236910, CC BY 4.0) → lignes d'entraînement
# 1. python enfants.py lire <poids.pt>   : tracés → lignes, lues par le modèle actuel (ENFANTS/tsk*.json extraits de l'archive)
# 2. python enfants.py aligner           : phrase attendue retrouvée, découpe en mots, lignes recomposées par enfant
# Les phrases dictées ou copiées viennent de tests protégés : elles ne sont pas dans le dépôt.
# Les placer dans TR/cz-phrases.json : { "copy-3": [...], "copy-4": [...], "dictation-3": [...], "dictation-4": [...] }
import sys,os; TR=os.environ.get('TRAVAIL','./travail').rstrip('/')+'/'
import json,glob,numpy as np,cv2,os
def traits(f):
    d=json.load(open(f))['data']; x,y,s,p=[np.array(d[k],float) for k in('x','y','pen_status','pressure')]; y=-y
    on=(s>0.5)&(p>0); T=[];i=0
    while i<len(on):
        if on[i]:
            j=i
            while j<len(on) and on[j]: j+=1
            if j-i>1: T.append((np.stack([x[i:j],y[i:j]],1),p[i:j]))
            i=j
        else: i+=1
    return T
def rendre(T,ech=6,m=2,ep=3):
    P=np.concatenate([t[0] for t in T]); a=P.min(0)-m; b=P.max(0)+m
    im=np.full((int((b[1]-a[1])*ech)+1,int((b[0]-a[0])*ech)+1),255,np.uint8)
    for t,p in T: cv2.polylines(im,[np.round((t-a)*ech*16).astype(np.int32)],False,0,ep,cv2.LINE_AA,4)
    return im
def lignes(T):
    P=np.concatenate([t[0] for t in T]); W=np.ptp(P[:,0])
    L=[[T[0]]]
    for i,t in enumerate(T[1:],1):
        l=L[-1]; q=np.concatenate([a[0] for a in l]); my=np.median(np.concatenate([a[0] for a in l[-6:]])[:,1]); mx=max(a[0][:,0].max() for a in l[-6:])
        nx=np.concatenate([a[0] for a in T[i:i+4]])
        if t[0][:,0].mean()<mx-0.12*W and np.median(nx[:,1])-my>4.5: L.append([t])
        else: l.append(t)
    return L

import pickle,unicodedata as U,re,random,zlib,itertools
from rapidfuzz import fuzz; from rapidfuzz.distance import Levenshtein as Lv
PH=json.load(open(TR+"cz-phrases.json")) if os.path.exists(TR+"cz-phrases.json") else {}
def sans(t): return U.normalize('NFC',U.normalize('NFD',t).replace('\u030c','').replace('\u030a',''))
def caron(t): # petit trait en V ou petit rond, au-dessus
    p=t[0]; w,h=np.ptp(p,axis=0); 
    if w>5 or h>4 or w<.7: return False
    m=p[len(p)//4:3*len(p)//4+1,1].max(); v=m-max(p[0,1],p[-1,1])>.3*max(h,.6) and h>.4
    r=np.hypot(*(p[0]-p[-1]))<.35*max(w,h) and w<3 and h<3 and h>.8
    return v or r
def haut(t,l):
    x=t[0][:,0].mean(); q=[a[0] for a in l if a is not t]
    if not q: return False
    q=np.concatenate(q); v=q[abs(q[:,0]-x)<12]
    return len(v)>10 and t[0][:,1].max()<np.median(v[:,1])-.3
def ref(task,r):
    b=(9,None); q=sans(r).replace('- ',' ')
    for a,c in itertools.product(PH[task],repeat=2):
        for s in ({sans(a),sans(a)+' '+sans(c)} if a!=c else ()):
            if len(q)>len(s)+4: continue
            al=fuzz.partial_ratio_alignment(q,s); i,j=al.dest_start,al.dest_end
            G=[0]+[k+1 for k,x in enumerate(s) if x==' ']; E=[k for k,x in enumerate(s) if x==' ']+[len(s)]
            for i2 in sorted(G,key=lambda k:abs(k-i))[:2]:
                for j2 in sorted(E,key=lambda k:abs(k-j))[:2]:
                    if j2>i2:
                        d=Lv.distance(q,s[i2:j2])/(j2-i2)
                        if d<b[0]: b=(d,s[i2:j2])
    return b
def mots(l,t):
    M=t.split(); K=len(M); B=sorted((s[0][:,0].min(),s[0][:,0].max(),i) for i,s in enumerate(l)); 
    if K<2: return None
    g=[];mx=B[0][1]
    for k in range(1,len(B)):
        g.append((B[k][0]-mx,k)); mx=max(mx,B[k][1])
    g=sorted((x for x in g),reverse=True)
    if len(g)<K-1 or g[K-2][0]<.8 or (len(g)>K-1 and g[K-2][0]<1.25*max(g[K-1][0],.4)): return None
    c=[0]+sorted(k for _,k in g[:K-1])+[len(B)]; o=[[l[B[i][2]] for i in range(a,b)] for a,b in zip(c,c[1:])]
    w=[np.ptp(np.concatenate([s[0] for s in x])[:,0]) for x in o]; u=sum(w)/sum(map(len,M))
    if any(not .45<a/len(m)/u<2.2 for a,m in zip(w,M)): return None
    return list(zip(o,M))
def aligner():
    R=pickle.load(open(TR+'cz-lignes.pkl','rb')); rg=random.Random(5); out=[]; W={}; dd=[]; nc=0
    for f,l,r in R:
        e=f.split('_')[0]; task=re.search(r'(copy|dictation)-\d',f)[0]; d,t=ref(task,r) if len(r)>5 else (9,None); dd.append(d)
        if d>.42: continue
        c=[s for s in l if not (caron(s) and haut(s,l))]; nc+=len(l)-len(c)
        if not c: continue
        out.append((e,rendre(c,6,ep=rg.choice([2,3,3,4])),t,round(d,2)))
        m=mots(c,t)
        if m:
            y=np.median(np.concatenate([s[0] for s in c])[:,1]); 
            for o,t2 in m:
                x0=min(s[0][:,0].min() for s in o); W.setdefault(e,[]).append(([(s[0]-[x0,y],s[1]) for s in o],t2))
    comp=[]
    for e,L in W.items():
        for _ in range(min(14,len(L)//3)):
            k=rg.sample(L,min(len(L),rg.randint(3,7))); x=0;T=[]
            for o,_t in k: T+=[(p+[x,0],q) for p,q in o]; x+=max(p[:,0].max() for p,_ in o)+rg.uniform(2,6)
            comp.append((e,rendre(T,6,ep=rg.choice([2,3,3,4])),' '.join(t for _,t in k),None))
    dd=np.array(dd); print('lignes',len(R),'gardées',len(out),'signes ôtés',nc,'écarts',np.percentile(dd[dd<1],[25,50,75]).round(2),'enfants',len({o[0] for o in out}),'mots',sum(map(len,W.values())),'composées',len(comp))
    pickle.dump((out,comp),open(TR+'cz.pkl','wb'))
def relire(poids):
    from mesure import inv,decode,modele
    import torch
    n=modele(); n.load_state_dict(torch.load(poids)); n.eval()
    F=[f for k in('copy-3','copy-4','dictation-3','dictation-4') for f in sorted(glob.glob(TR+f'enf/cz/*{k}*'))]
    from concurrent.futures import ThreadPoolExecutor
    R=[]; import pickle,time; t0=time.time()
    for i,f in enumerate(F):
        T=traits(f)
        if not T: continue
        for l in lignes(T):
            if sum(np.ptp(a[0][:,0]) for a in l)<8: continue
            g=rendre(l,6,ep=3); 
            if g.shape[1]<60 or g.shape[0]<20: continue
            x=np.pad(inv(g,80),((0,0),(16,16)))
            if x.shape[1]>2200: continue
            with torch.no_grad(): r=decode(n.forward_train(torch.from_numpy(x)[None,None].float().expand(1,3,-1,-1))[0][0,:,0].T.numpy())
            R.append((os.path.basename(f),l,r))
        if i%80==3: print(i,f[-40:],round(time.time()-t0),[r[2] for r in R[-5:]],flush=True)
    pickle.dump(R,open(TR+'cz-lignes.pkl','wb')); print(len(R))
if sys.argv[1]=='lire': relire(sys.argv[2])
else: aligner()
