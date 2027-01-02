# Architecture hybride : le lecteur général lit la ligne ; les suites de signes mathématiques qu'il y voit sont relues par le lecteur spécialisé.
# usage : hybride.py sortie.json general.pt specialiste.pt  (variable PETIT_SPEC=1 pour le petit lecteur)
import os; TR=os.environ["TRAVAIL"].rstrip("/")+"/"
import os,sys,re,json,pickle; os.environ['ALPHA3']='1'; ARGS=sys.argv[1:]; sys.argv=sys.argv[:1]
import torch; torch.set_num_threads(int(os.environ.get('FILS','3')))
from ev_maths import *; import net
def charge(f,petit=False):
    if petit: os.environ['PETIT']='1'; import importlib; m=importlib.reload(net).modele(); del os.environ['PETIT']
    else: m=modele()
    m.load_state_dict(torch.load(f)); return m.eval()
M=re.compile(r'[0-9+\-=×÷·:/<>≤≥≠²³√().,%^x* ]')
def lit(n,g): # -> caractères [(c, confiance, colonne)], largeur en colonnes
    x=np.pad(inv(g,80),((0,0),(16,16)))
    with torch.no_grad(): P=n.forward_train(torch.from_numpy(x)[None,None].float().expand(1,3,-1,-1))[0][0,:,0].T.softmax(1)
    p,k=P.max(1); L=[]; av=0
    for t,(c,q) in enumerate(zip(k.tolist(),p.tolist())):
        if c and c!=av: L.append([A[c],q,t])
        av=c
    return L
def T(L): return unicodedata.normalize('NFC',''.join(c for c,_,_ in L)).strip()
def conf(L): return min((q for c,q,_ in L if c.strip()),default=0)
def moy(L): L=[q for c,q,_ in L if c.strip()]; return sum(L)/len(L) if L else 0
def zones(L): # suites de signes mathématiques contenant un chiffre ou un opérateur
    Z=[];i=0
    while i<len(L):
        if not M.fullmatch(L[i][0]): i+=1; continue
        j=i
        while j<len(L) and M.fullmatch(L[j][0]): j+=1
        s=''.join(c for c,_,_ in L[i:j])
        if re.search(r'[0-9=+×÷<>]',s) and len(s.strip())>1: Z.append((i,j))
        i=j
    return Z
def hybride(g,L,spec,regle):
    w=g.shape[1]; R=list(L); nb=0
    for i,j in reversed(zones(L)):
        a=0 if i==0 else int((L[i-1][2]+L[i][2])/2*8)-16; b=w if j==len(L) else int((L[j-1][2]+L[j][2])/2*8)-8
        a=max(0,a); b=min(w,max(b,a+24)); S=lit(spec,g[:,a:b]); nb+=1
        if regle=='toujours' or moy(S)>moy(L[i:j]): R[i:j]=[[' ',1,0]]*(i>0 and L[i][0]==' ')+S+[[' ',1,0]]*(j<len(L) and L[j-1][0]==' ')
    return R,nb
if __name__=='__main__':
    sortie,gen,sp=ARGS; G=charge(gen); S=charge(sp,bool(os.environ.get('PETIT_SPEC'))); O={}
    J={k:v[::max(1,len(v)//200)] for k,v in J.items() if k in('eleves','nist','bhmsds','mw-test')}
    J['ema']=[('ema',o['id'] if 'id' in o else i,o['g'],o['t']) for i,o in enumerate(pickle.load(open(TR+'ema/ema.pkl','rb'))) if o['part']=='validation' and re.search(r'\d',o['t'])]
    for j,Z in J.items():
        C={}; nz=0
        for _,i,g,t in Z:
            L=lit(G,g); s=lit(S,g); h1,n1=hybride(g,L,S,'sûr'); h2,_=hybride(g,L,S,'toujours'); nz+=n1>0
            for nom,r in(('general',T(L)),('specialiste seul',T(s)),('hybride, plus sûr',T(h1)),('hybride, toujours',T(h2))):
                c=C.setdefault(nom,[0,0,0,0,0,0]); a,b=n_(t),n_(r); d=Lv.distance(a,b); c[0]+=d; c[1]+=len(a); c[2]+=a==b
                N=re.findall(r'\d+(?:[.,]\d+)?',t); m=re.findall(r'\d+(?:[.,]\d+)?',r)
                for x in N:
                    c[4]+=1
                    if x in m: m.remove(x)
                    else: c[3]+=1
        for nom,c in C.items(): print(j,len(Z),'|',nom,'| CER',f'{c[0]/c[1]:.1%}','| exactes',f'{c[2]/len(Z):.1%}','| nombres faux',f'{c[3]}/{c[4]}',f'{c[3]/max(1,c[4]):.1%}',flush=True); O[j+'|'+nom]=c
        print(j,'lignes relues',nz,'/',len(Z))
    json.dump(O,open(sortie,'w'),ensure_ascii=False)
