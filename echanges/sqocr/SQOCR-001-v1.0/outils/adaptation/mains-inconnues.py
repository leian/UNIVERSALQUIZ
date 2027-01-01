# mesure sur les mains françaises mises de côté (jamais vues) : CER simple
import sys,re,zlib,pickle; JEU=('gnhk',) if sys.argv[1]=='photos' else (sys.argv[1],) if sys.argv[1] in('enfants','rimes') else ('Copiste-d-un-jour','cremma-wikipedia'); sys.argv[1:]=[a for a in sys.argv[1:] if a not in('photos','enfants','rimes')]; from mesure import *
def dist(a,b):
    p=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        c=[i]
        for j,y in enumerate(b,1): c.append(min(p[j]+1,c[-1]+1,p[j-1]+(x!=y)))
        p=c
    return p[-1]
Z=[]
for s,m,c,t in pickle.load(open(TR+'corpus.pkl','rb')):
    num=re.findall(r'\d+',m) or ['0']; cle='-'.join(num[:2]) if s.startswith('cremma') else num[0]
    if s in JEU and zlib.crc32((s+cle).encode())%10==0: Z.append((s+cle,c,t))
Z=Z[::3] if JEU[0]=='gnhk' else Z[::2]; N=lambda t:unicodedata.normalize('NFC',t).replace('’',"'")
if JEU==('enfants',): Z=[(e,g,t) for e,g,t,_ in pickle.load(open(TR+'cz.pkl','rb'))[0] if zlib.crc32(e.encode())%10==0]
if JEU==('rimes',): Z=[(e,g,t) for e,g,t,_ in pickle.load(open(TR+'rimes.pkl','rb'))[1]][::2]
for nom in sys.argv[1:]:
    n=modele(); nom!='-' and n.load_state_dict({k:sum(torch.load(a)[k] for a in nom.split('+'))/len(nom.split('+')) if v.is_floating_point() else v for k,v in torch.load(nom.split('+')[0]).items()}); n.eval(); H=96 if nom=='-' else 80; e=k=0; M={}
    with torch.no_grad():
        for s,c,t in Z:
            x=np.pad(inv(c,H),((0,0),(16,16))); r=decode(n.forward_train(torch.from_numpy(x)[None,None].float().expand(1,3,-1,-1))[0][0,:,0].T.numpy()); d=dist(N(r),N(t)); e+=d; k+=len(t); a=M.setdefault(s,[0,0]); a[0]+=d; a[1]+=len(t)
    q=sorted(a/b for a,b in M.values()); print(nom,'lignes',len(Z),'mains',len(M),'CER',round(e/k,4),'médiane par main',round(q[len(q)//2],3),'pire décile',round(q[int(len(q)*.9)],3),flush=True)
