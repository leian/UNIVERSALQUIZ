# banc maths : ev_maths.py [sortie=f.json] poids…   ; une seule écriture de référence (× = x, espaces ignorés), jamais de correction
import os; TR=os.environ["TRAVAIL"].rstrip("/")+"/"
import sys,pickle,json,re,os,collections
os.environ.setdefault('ALPHA3','1'); import torch; torch.set_num_threads(int(os.environ.get('FILS','2')))
ARGS=sys.argv[1:]; sys.argv=sys.argv[:1]
from ev import *; from rapidfuzz.distance import Levenshtein as Lv; import cv2
POIDS=[a for a in ARGS if '=' not in a]; SORTIE=dict(a.split('=') for a in ARGS if '=' in a).get('sortie')
E_=float(os.environ.get('ETIRE','1')); MAX=int(os.environ.get('MAX','250')); D=TR+'n3/'
def n_(t): return re.sub(r'\s','',unicodedata.normalize('NFC',t)).replace('×','x').replace('⋅','.').replace('·','.').replace('−','-').replace('’',"'")
def L_(f): return pickle.load(open(D+f,'rb'))
J={'eleves':'draw-test.pkl','bhmsds':'bh-test.pkl','mw-val':'mw-val.pkl','mw-test':'mw-test.pkl','allemand':'de.pkl','nist':'nist-test.pkl','crohme':'crohme-test.pkl','smhd':'smhd-test.pkl'}
J={k:v for k,v in J.items() if os.path.exists(D+v) and (not os.environ.get('JEUX') or k in os.environ['JEUX'].split(','))}
J={k:[y for i,y in enumerate([x for x in L_(v) if x[2].shape[1]<=1600]) if i%40==7] if k=='allemand' else L_(v) for k,v in J.items()}
if __name__=='__main__':
  R={}
  for nom in POIDS:
    n=modele(); S=[torch.load(a) for a in nom.split('+')]; n.load_state_dict({k:sum(s[k] for s in S)/len(S) if v.is_floating_point() else v for k,v in S[0].items()}); n.eval()
    for j,Z in J.items():
        e=k=ok=0; L=[]; Z=Z[::max(1,len(Z)//MAX)]
        with torch.no_grad():
            for _,i,g,t in Z:
                if E_!=1: g=cv2.resize(g,(int(g.shape[1]*E_),80))
                x=np.pad(inv(g,80),((0,0),(16,16))); P=n.forward_train(torch.from_numpy(x)[None,None].float().expand(1,3,-1,-1))[0][0,:,0].T
                p=P.softmax(1).max(1); q=p.values[p.indices>0]; c=float(q.min()) if len(q) else 0
                r=decode(P.numpy()); a,b=n_(t),n_(r); e+=Lv.distance(a,b); k+=len(a); ok+=a==b; L.append([str(i),t,r,round(c,3)])
        R[f'{nom}|{j}']=L; m=[l for l in L if n_(l[1])!=n_(l[2])]; sil=sum(l[3]>=.5 for l in m)
        print(nom,j,len(Z),'CER',f'{e/k:.1%}','lignes exactes',f'{ok/len(Z):.1%}','fausses',len(m),'dont sûres d elles',sil,flush=True)
  if SORTIE: json.dump(R,open(SORTIE,'w'),ensure_ascii=False)
