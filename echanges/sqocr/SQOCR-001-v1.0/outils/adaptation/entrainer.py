import os,re,zlib,sys,time,random,pickle,json,numpy as np,cv2,torch
from reseau import *; from mesure import *
# CORPUS_LIGNES : corpus.pkl (corpus.py, ecole.py, photos.py). ENFANTS : cz.pkl (enfants.py). RIMES : rimes.pkl (rimes.py). GRAINE : tirage.
# usage : entrainer.py nom depart|- lots taille lr [pages de test,…|-] [part réelle]
FR=('Copiste-d-un-jour','cremma-wikipedia','moonshines','CREMMA-AN-TestamentDePoilus','peraire-ground-truth','CREMMA-MSS-20','dataset-celestine-doniau-danest')
COTE=('Copiste-d-un-jour','cremma-wikipedia','gnhk'); PHOTO=('ecole','gnhk')
nom,dep,N,B,lr=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),float(sys.argv[5]); tests=sys.argv[6].split(',') if len(sys.argv)>6 else []; part=float(sys.argv[7]) if len(sys.argv)>7 else 0
GR=int(os.environ.get('GRAINE','1')); rg=random.Random(GR); ng=np.random.default_rng(GR); torch.manual_seed(1)
ix={c:i for i,c in enumerate(A)}
def cod(t):
    t=unicodedata.normalize('NFC',t); o=[]
    for c in t:
        for x in ([c] if c in ix else unicodedata.normalize('NFD',c)):
            if x in ix: o.append(ix[x])
    return o
nfd='\u0301' in ix; 
if nfd: cod0=cod; cod=lambda t:[ix[x] for x in unicodedata.normalize('NFD',t) if x in ix]
def alt(G,reel):
    h,w=G.shape; f=1 if not reel else .6
    if rg.random()<.8: # déformation souple
        k=rg.choice([24,40,70]); s=(max(2,h//k+2),max(2,w//k+2)); a=f*rg.uniform(.5,4.5)
        dx=cv2.resize(ng.normal(0,a,s).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC); dy=cv2.resize(ng.normal(0,a*.8,s).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)
        X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)); Y+= (X/w-.5)*rg.uniform(-6,6)*f; X+=(Y-h/2)*rg.uniform(-.25,.25)*f
        G=cv2.remap(G,X+dx,Y+dy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    if rg.random()<.35: G=(cv2.erode if rg.random()<.7 else cv2.dilate)(G,np.ones((2,2),np.uint8))
    if rg.random()<.5: G=cv2.GaussianBlur(G,(0,0),rg.uniform(.4,1.7 if not reel else 1))
    F=G.astype(np.float32)
    if rg.random()<.6: F+=cv2.resize(ng.normal(0,rg.uniform(3,14),(3,max(2,w//60))).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)
    F+=ng.normal(0,rg.uniform(0,9),F.shape)
    G=np.clip(F,0,255).astype(np.uint8)
    if rg.random()<.3: k=rg.uniform(.35,.8); G=cv2.resize(cv2.resize(G,None,fx=k,fy=k,interpolation=cv2.INTER_AREA),(w,h))
    k=rg.uniform(.85,1.18); return cv2.resize(G,(max(16,int(w*k)),h))
def reglure(G): # lignes de cahier ajoutées sous l'encre
    h,w=G.shape; F=np.full((h,w),255,np.float32); p=rg.uniform(11,34); y=rg.uniform(0,p); v=rg.uniform(150,225); q=0
    while y<h: F[int(y):int(y)+rg.choice([1,1,2])]=v-(35 if q%4==0 else 0); y+=p; q+=1
    if rg.random()<.7:
        x=rg.uniform(0,p*4)
        while x<w: F[:,int(x):int(x)+1]=v-10; x+=p*4
    return (G.astype(np.float32)*F/255).clip(0,255).astype(np.uint8)
S=[(g,cod(t)) for g,t in pickle.load(open(TR+'syn.pkl','rb'))]
RL=[]
CO=[]; HC=os.environ.get('CORPUS_LIGNES')
if HC:
    for s_,m_,c_,t_ in pickle.load(open(HC,'rb')):
        num=re.findall(r'\d+',m_) or ['0']; cle='-'.join(num[:2]) if s_.startswith('cremma') else num[0]
        if s_ in COTE and zlib.crc32((s_+cle).encode())%10==0: continue # mains françaises mises de côté
        if c_.shape[1]<=1500: CO.append((s_,(c_,cod(t_))))
    CF=[y for s_,y in CO if s_ in FR]; CE=[y for s_,y in CO if s_ not in FR and s_ not in PHOTO]; CP=[y for s_,y in CO if s_ in PHOTO]; print('corpus français',len(CF),'étrangers',len(CE),'photos',len(CP),flush=True)
EN=[]
if os.environ.get('ENFANTS'):
    for part_ in pickle.load(open(os.environ['ENFANTS'],'rb')):
        for e_,g_,t_,_ in part_:
            if zlib.crc32(e_.encode())%10==0: continue # enfants mis de côté
            k=80/g_.shape[0]; g_=cv2.resize(g_,(int(g_.shape[1]*k),80),interpolation=cv2.INTER_AREA)
            if 60<g_.shape[1]<=1500: EN.append((g_,cod(t_)))
    print('lignes enfants',len(EN),flush=True)
RI=[]
if os.environ.get('RIMES'):
    RI=[(g_,cod(t_)) for _,g_,t_,_ in pickle.load(open(os.environ['RIMES'],'rb'))[0] if g_.shape[1]<=1500]; print('lignes RIMES',len(RI),flush=True)
def pioche(L,m,w): return [(x[0],x[1]) for x in sorted(rg.sample(L,min(len(L),m*6)),key=lambda x:abs(x[0].shape[1]-w))[:m]]
if part:
    for l in D:
        if l['t'] and l['type']=='manuscrit' and l['page'] not in tests:
            g=cv2.cvtColor(cv2.imread(TR+'reel/lignes/'+l['f']),cv2.COLOR_BGR2GRAY); k=80/g.shape[0]; g=cv2.resize(g,(int(g.shape[1]*k),80),interpolation=cv2.INTER_AREA)
            if len(cod(l['t']))*1.1<g.shape[1]/8: RL.append((g,cod(l['t'])))
    print('lignes réelles',len(RL),'pages de test',tests,flush=True)
n=modele()
if dep!='-': n.load_state_dict(torch.load(dep))
dec=[p for p in n.parameters() if p.ndim>1]; nd=[p for p in n.parameters() if p.ndim<2]
opt=torch.optim.AdamW([{'params':dec,'weight_decay':.01},{'params':nd,'weight_decay':0}],lr=lr)
sch=torch.optim.lr_scheduler.OneCycleLR(opt,lr,total_steps=N,pct_start=.08)
def lots():
    I=[]
    while 1:
        if not I:
            J=rg.sample(range(len(S)),len(S)); I=[sorted(J[i:i+B*20],key=lambda k:S[k][0].shape[1]) for i in range(0,len(J),B*20)]; I=[b[i:i+B] for b in I for i in range(0,len(b)-B+1,B)]; rg.shuffle(I)
        b=[(S[k],0) for k in I.pop()]
        if RL:
            m=round(B*part); w=np.mean([x[0][0].shape[1] for x in b[m:]]) if m<B else 700; c=sorted(rg.sample(RL,min(len(RL),m*4)),key=lambda x:abs(x[0].shape[1]-w))[:m]; b=b[m:]+[(x,1) for x in c]
        if HC:
            w=b[-1][0][0].shape[1] if rg.random()<.4 else rg.uniform(500,1400); f=round(B*(.33 if EN else .42)); e=round(B*(.08 if EN else .12)); ph=round(B*(.17 if EN else .21)); en=round(B*.25) if EN else 0; ri=0
            if RI: f,ri,e,en,ph=[round(B*q) for q in (.25,.25,.08,.17,.17)]
            b=[(x,0) for x in pioche(CF,f,w)+pioche(CE,e,w)+pioche(EN,en,w)+pioche(RI,ri,w)+pioche(CP,ph,w)+pioche(rg.sample(S,400),B-f-e-ph-en-ri,w)]
            b=[((reglure(g),y),z) if i<f+e+en+ri and rg.random()<.6 else ((g,y),z) for i,((g,y),z) in enumerate(b)]
        yield b
t0=time.time(); pe=0; L=lots()
for it in range(N):
    b=[(inv(alt(g,r),80),y) for (g,y),r in next(L)]; W=max(x.shape[1] for x,_ in b)+32+24; X=torch.zeros(len(b),1,80,W)
    for i,(x,_) in enumerate(b): X[i,0,:,16:16+x.shape[1]]=torch.from_numpy(x)
    ln=torch.tensor([x.shape[1]+32 for x,_ in b]); n.train(); [m.eval() for m in n.modules() if isinstance(m,torch.nn.modules.batchnorm._BatchNorm)]
    with torch.autocast("cpu",torch.bfloat16): o,l,_=n.forward_train(X.expand(-1,3,-1,-1),ln)
    P=o.squeeze(2).permute(2,0,1).float().log_softmax(2)
    loss=torch.nn.functional.ctc_loss(P,torch.tensor([k for _,y in b for k in y]),l,torch.tensor([len(y) for _,y in b]),zero_infinity=True)
    opt.zero_grad(); loss.backward(); torch.nn.utils.clip_grad_norm_(n.parameters(),2.); opt.step(); sch.step(); pe=loss.item() if not it else .97*pe+.03*loss.item()
    if it%25==0: print(it,round(pe,3),round(time.time()-t0),'s',flush=True)
    if (it+1)%200==0 or it==N-1:
        torch.save(n.state_dict(),TR+f'{nom}.pt'); T=[l for l in D if l['type']=='manuscrit' and (not tests or l['page'] in tests)]; print('MESURE',it+1,cer(lire(n,T,80),nom),flush=True)
