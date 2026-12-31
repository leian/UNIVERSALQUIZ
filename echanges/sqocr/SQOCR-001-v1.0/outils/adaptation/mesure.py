"""Lecture des lignes réelles et mesure par page. Les pages réelles restent dans $TRAVAIL, jamais dans le dépôt."""
import json,sys,cv2,numpy as np,torch,unicodedata,subprocess
from reseau import *
D=json.load(open(TR+'reel/etiq.json')) if os.path.exists(TR+'reel/etiq.json') else []
IM={}
def inv(G,H,W=None):
    k=H/G.shape[0]; G=G if H==G.shape[0] else cv2.resize(G,(max(8,int(G.shape[1]*k)),H),interpolation=cv2.INTER_AREA)
    h=np.cumsum(np.bincount(G.ravel(),minlength=256)); n=G.size; noir=int(np.searchsorted(h,.01*n)); fond=max(noir+30,int(np.searchsorted(h,.5*n))-6)
    return np.clip((fond-G.astype(np.float32))/(fond-noir),0,1)
def decode(P):
    k=P.argmax(-1); s=[A[c] for c,p in zip(k,[0]+list(k[:-1])) if c and c!=p]; return unicodedata.normalize('NFC',''.join(s)).strip()
@torch.no_grad()
def lire(n,L,H=96,m=16):
    n.eval(); o={}
    for l in L:
        if l['f'] not in IM: IM[l['f']]=cv2.cvtColor(cv2.imread(TR+'reel/lignes/'+l['f']),cv2.COLOR_BGR2GRAY)
        x=inv(IM[l['f']],H); x=np.pad(x,((0,0),(m,m))); t=torch.from_numpy(x)[None,None].expand(1,3,-1,-1)
        o[l['f']]=decode(n.forward_train(t)[0][0,:,0].T.softmax(-1).numpy())
    return o
def cer(T,tag=''):
    json.dump(T,open(TR+'reel/lu%s.json'%tag,'w')); return json.loads(subprocess.run(['node',LOT+'outils/adaptation/mesurer.mjs',TR+'reel/lu%s.json'%tag],capture_output=True,text=True).stdout)
if __name__=='__main__':
    n=modele()
    for H in map(int,sys.argv[1:]): print(H,cer(lire(n,D,H)))
