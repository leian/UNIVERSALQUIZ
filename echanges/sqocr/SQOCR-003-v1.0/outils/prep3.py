"""Découpe les pages synthétiques en lignes, voisines visibles comme sur une vraie photo."""
import os; TR=os.environ["TRAVAIL"].rstrip("/")+"/"
import json,numpy as np,random,cv2,pickle,sys
from multiprocessing import Pool
S=TR+'n3/syn/'; V=json.load(open(S+'v.json'))
def page(v):
    r=random.Random(v['k']); n=S+f"{v['k']:04d}"; I=cv2.imread(n+'.png',0); m={c:cv2.imread(n+c+'.png',0) for c in 'pi'}; o=[]
    for i,(t,b) in enumerate(zip([q[0] for q in v['T']],v['Y'])):
        K=m['p' if i%2==0 else 'i']; x0,y0,x1,y1=[int(q*1.5) for q in b]; ya=max(0,y0-40); Z=K[ya:y1+40]<140
        # bande de la ligne seule : les voisines de même parité sont à 96 px de css
        ys=np.where(Z.any(1))[0]; xs=np.where(Z.any(0))[0]
        if len(xs)<4: continue
        h=ys[-1]-ys[0]+1; u=r.uniform(-.12,.18)*h; w=r.uniform(-.12,.18)*h
        a=max(0,int(ya+ys[0]-u)); z=min(I.shape[0],int(ya+ys[-1]+1+w)); g=max(0,int(xs[0]-r.uniform(-1,12))); d=min(I.shape[1],int(xs[-1]+r.uniform(0,14)))
        if z-a<14 or d-g<10: continue
        c=I[a:z,g:d]; k=80/c.shape[0]*r.uniform(.8,1.15); W=int(c.shape[1]*k)
        if W<16 or W>1300 or W/8<len(t)*1.25: continue
        o.append((cv2.resize(c,(W,80),interpolation=cv2.INTER_AREA),t))
    return o
if __name__=='__main__':
    with Pool(4) as p: R=[x for o in p.imap_unordered(page,V,8) for x in o]
    pickle.dump(R,open(TR+'n3/synmath.pkl','wb')); print(len(R),np.mean([a.shape[1] for a,_ in R]))
