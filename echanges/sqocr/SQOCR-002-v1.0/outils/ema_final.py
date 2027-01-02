import os,sys; TR=os.environ['TRAVAIL'].rstrip('/')+'/'; ICI=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[ICI,ICI+'/../../SQOCR-001-v1.0/outils/adaptation'] # $TRAVAIL : dossier de travail hors dépôt
import pickle,collections,re,random,cv2,numpy as np,sys; pass; from eleves import *
R=[o for o in pickle.load(open(TR+'ema/brut.pkl','rb')) if part(eleve(o['cle']))!='apprentissage']+pickle.load(open(TR+'ema/brut2.pkl','rb')); st=collections.Counter(); ok=[]
for o in R: o['eleve']=eleve(o['cle']); o['part']=part(o['eleve'])
n=lambda t:re.sub(r'\W+','',t.lower()); V=collections.defaultdict(set)
for o in R: V[n(o['t'])].add(o['eleve'])
for o in R:
    if dactylo(o['page']): st['page dactylographiée']+=1; continue
    if len(n(o['t']))>12 and len(V[n(o['t'])])>=4: st['consigne ou texte commun']+=1; continue
    m=len(o['t']); lim=0 if m<8 else .15 if m<14 else .36 if m<20 else .5
    if o['d']>lim and o['mode']=='lu': st['association peu sûre']+=1; continue
    if o['rature']>.3: st['trop raturée']+=1; continue
    ok.append(o)
# phrases communes entre test/validation et apprentissage : ôtées de l'apprentissage
H={n(o['t']) for o in ok if o['part']!='apprentissage' and len(n(o['t']))>12}; av=len(ok); ok=[o for o in ok if not(o['part']=='apprentissage' and n(o['t']) in H)]; st['phrase aussi dans un test']=av-len(ok)
print(st,len(ok))
for p in('apprentissage','validation','final'):
    L=[o for o in ok if o['part']==p]; print(p,len(L),'élèves',len({o['eleve'] for o in L}),collections.Counter(niveau(o['eleve']) for o in L),'écart moyen G',round(np.average([o['d'] for o in L],weights=[len(o['t']) for o in L]),3))
pickle.dump(ok,open(TR+'ema/ema.pkl','wb'))
if __name__=='__main__':
    rg=random.Random(3); B=[(0,.05),(.05,.15),(.15,.25),(.25,.36),(.36,.5)]; T=[o for o in ok if o['part']=='apprentissage']; H=[]
    for a,b in B:
        Q=[o for o in T if a<=o['d']<b+.001 and o['g'].shape[1]<1100]; print(a,b,len(Q))
        for o in rg.sample(Q,7):
            k=np.full((84,1100),255,np.uint8); k[:80,:o['g'].shape[1]]=o['g']; H.append(k); print('  ',len(H),o['f'],o['d'],o['t'])
    cv2.imwrite(TR+'v1.png',np.hstack([np.vstack(H[:18]),np.vstack((H[18:]+[np.full((84,1100),255,np.uint8)]*18)[:18])]))
