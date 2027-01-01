import os,sys; TR=os.environ['TRAVAIL'].rstrip('/')+'/'; ICI=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[ICI,ICI+'/../../SQOCR-001-v1.0/outils/adaptation'] # $TRAVAIL : dossier de travail hors dépôt
# CER et WER par élève, niveau. usage : ev_ema.py validation|final poids…  (a+b = moyenne)
import sys,pickle,collections,re; P=sys.argv[1]; W=sys.argv[2:]; sys.argv=sys.argv[:1]; from mesure import *; from eleves import *; from rapidfuzz.distance import Levenshtein as Lv
Z=sorted([o for o in pickle.load(open(TR+'ema/ema.pkl','rb')) if o['part']==P],key=lambda o:o['g'].shape[1]); N=lambda t:unicodedata.normalize('NFC',t).replace('’',"'")
def charge(nom):
    n=modele()
    if nom!='-': L=[torch.load(a) for a in nom.split('+')]; n.load_state_dict({k:sum(l[k] for l in L)/len(L) if v.is_floating_point() else v for k,v in L[0].items()})
    n.eval(); return n
def lire_tout(n,I,H=80):
    o=[]
    with torch.no_grad(),torch.autocast('cpu',torch.bfloat16):
        for i in range(0,len(I),12):
            b=[inv(g,H) for g in I[i:i+12]]; X=torch.zeros(len(b),1,H,max(x.shape[1] for x in b)+32)
            for k,x in enumerate(b): X[k,0,:,16:16+x.shape[1]]=torch.from_numpy(x)
            r=n.forward_train(X.expand(-1,3,-1,-1),torch.tensor([x.shape[1]+32 for x in b])); o+=[decode(r[0][k,:,0,:int(r[1][k])].T.float().numpy()) for k in range(len(b))]
    return o
if __name__=='__main__':
    for nom in W:
        n=charge(nom); R=lire_tout(n,[o['g'] for o in Z],96 if nom=='-' else 80); E=collections.defaultdict(lambda:[0,0,0,0])
        for o,r in zip(Z,R):
            a,b=N(r),N(o['t']); d=Lv.distance(a,b); w=Lv.distance(a.split(),b.split())
            for k in('tout',niveau(o['eleve']),'@'+o['eleve']): e=E[k]; e[0]+=d; e[1]+=len(b); e[2]+=w; e[3]+=len(b.split())
        q=sorted(v[0]/v[1] for k,v in E.items() if k[0]=='@'); print(nom,P,'lignes',len(Z),'élèves',len(q),'CER %.4f WER %.4f'%(E['tout'][0]/E['tout'][1],E['tout'][2]/E['tout'][3]),'médiane élève %.3f pire décile %.3f'%(q[len(q)//2],q[int(len(q)*.9)]),{k:round(v[0]/v[1],3) for k,v in E.items() if k[0]!='@' and k!='tout'},flush=True)
        json.dump([(o['f'],o['t'],r) for o,r in zip(Z,R)],open(TR+'ema/r-%s-%s.json'%(P,re.sub(r'\W','_',nom)),'w'),ensure_ascii=False)
