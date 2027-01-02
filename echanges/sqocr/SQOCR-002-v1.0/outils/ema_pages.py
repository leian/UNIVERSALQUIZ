import os,sys; TR=os.environ['TRAVAIL'].rstrip('/')+'/'; ICI=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[ICI,ICI+'/../../SQOCR-001-v1.0/outils/adaptation'] # $TRAVAIL : dossier de travail hors dépôt
import re,sys,os,json,subprocess,cv2,glob; pass
from ema_paires import S,T
from multiprocessing import Pool
O=TR+'ema/pages/'; os.makedirs(O,exist_ok=True)
def un(a):
    n,k,p=a; f=f'{O}{n:04d}'; r=[]
    if p.lower().endswith('.pdf'):
        subprocess.run(['pdftoppm','-r','220','-gray','-jpeg','-jpegopt','quality=92','-scale-to','2600',p,f],check=False); L=sorted(glob.glob(f+'-*.jpg'))
    else:
        g=cv2.imread(p,0); 
        if g is None: return []
        q=min(1,2600/max(g.shape)); g=cv2.resize(g,None,fx=q,fy=q,interpolation=cv2.INTER_AREA); cv2.imwrite(f+'.jpg',g,[1,92]); L=[f+'.jpg']
    return [dict(id=os.path.basename(x)[:-4],fichier=os.path.basename(x),cle=k,source=p[len(TR+'ema/data/'):]) for x in L]
J=[]
for k in sorted(S):
    if k not in T: continue
    v=S[k]; st={os.path.splitext(x)[0] for x in v if x.lower().endswith('.png')}
    for p in sorted(v):
        if p.endswith('.pdf') and os.path.splitext(p)[0] in st: continue # même scan en double
        if re.search(r'GER[A-Z]* 2',p) and not any(q in os.path.basename(p) for q in('-EC-','-BEC-')): continue
        if re.search(r'GER[A-Z]* 1',p) and '-EC' not in p: continue
        J.append((len(J),k,p))
if __name__=='__main__':
    with Pool(4) as x: R=[r for l in x.imap(un,J,4) for r in l]
    json.dump(R,open(TR+'ema/pages.json','w')); print(len(J),len(R))
