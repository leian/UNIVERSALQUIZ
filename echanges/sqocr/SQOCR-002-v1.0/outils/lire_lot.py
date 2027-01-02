import os,sys; TR=os.environ['TRAVAIL'].rstrip('/')+'/'; ICI=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[ICI,ICI+'/../../SQOCR-001-v1.0/outils/adaptation'] # $TRAVAIL : dossier de travail hors dépôt
# lit toutes les lignes découpées avec un modèle. usage : lire_lot.py poids.pt sortie.json dossier
import sys,os,json; from mesure import *
n=modele(); n.load_state_dict(torch.load(sys.argv[1])); n.eval(); O=sys.argv[3]; out=json.load(open(sys.argv[2])) if os.path.exists(sys.argv[2]) else {}
F=sorted(f for f in os.listdir(O) if f not in out); X=[]
for f in F:
    g=cv2.imread(O+'/'+f,0)
    if g is None or min(g.shape)<8: continue
    X.append((f,inv(g,80)[:,:2400]))
X.sort(key=lambda a:a[1].shape[1])
with torch.no_grad(), torch.autocast('cpu',torch.bfloat16):
    for i in range(0,len(X),16):
        b=X[i:i+16]; W=max(x.shape[1] for _,x in b)+32; T=torch.zeros(len(b),1,80,W)
        for k,(_,x) in enumerate(b): T[k,0,:,16:16+x.shape[1]]=torch.from_numpy(x)
        o=n.forward_train(T.expand(-1,3,-1,-1),torch.tensor([x.shape[1]+32 for _,x in b])); P,l=o[0],o[1]
        for k,(f,_) in enumerate(b): out[f]=decode(P[k,:,0,:int(l[k])].T.float().numpy())
json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False); print(len(out))
