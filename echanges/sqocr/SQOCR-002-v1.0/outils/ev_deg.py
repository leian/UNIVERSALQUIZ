import os,sys; TR=os.environ['TRAVAIL'].rstrip('/')+'/'; ICI=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[ICI,ICI+'/../../SQOCR-001-v1.0/outils/adaptation'] # $TRAVAIL : dossier de travail hors dépôt
# Lignes de validation dégradées comme une photo médiocre (mêmes dégradations pour tous les modèles) : flou, faible contraste, ombre, basse définition, bruit.
import sys; MODELES=sys.argv[1:]; sys.argv=['x','validation']
from ev_ema import *; ng=np.random.default_rng(5)
def deg(g):
    h,w=g.shape; k=ng.uniform(.45,.65); g=cv2.resize(cv2.resize(g,None,fx=k,fy=k,interpolation=cv2.INTER_AREA),(w,h)); g=cv2.GaussianBlur(g,(0,0),ng.uniform(.8,1.5)).astype(np.float32)
    o=cv2.resize(ng.uniform(.6,1,(2,max(2,w//300))).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC); return np.clip((90+g*.55)*o+ng.normal(0,5,g.shape),0,255).astype(np.uint8)
I=[deg(o['g']) for o in Z]
for nom in MODELES:
    R=lire_tout(charge(nom),I); d=sum(Lv.distance(N(r),N(o['t'])) for o,r in zip(Z,R)); print('DEGRADE',nom,'CER %.4f'%(d/sum(len(N(o['t'])) for o in Z)),flush=True)
