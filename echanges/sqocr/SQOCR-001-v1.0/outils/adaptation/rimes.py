# RIMES 2011, lignes (https://zenodo.org/records/10805048, CC BY-NC 4.0) ; les courriers « eval » officiels servent seulement à la mesure
import os,re,glob,pickle,random,cv2,numpy as np
TR=os.environ.get('TRAVAIL','./travail').rstrip('/')+'/'; B=TR+'rimes/x/RIMES-2011-Lines/'
def net(t): return re.sub(r'\s+([.,])',r'\1',re.sub(r'\s+',' ',t)).strip()
O=[];T=[]
for f in sorted(glob.glob(B+'Transcriptions/*.txt')):
    k=os.path.basename(f)[:-4]; t=net(open(f,encoding='utf-8').read()); g=cv2.imread(B+'Images/'+k+'.jpg',0)
    if g is None or not t or '¤' in t: continue
    w=int(g.shape[1]*80/g.shape[0]); g=cv2.resize(g,(w,80),interpolation=cv2.INTER_AREA)
    if 60<w<=1900: (T if k.startswith('eval') else O).append((k.split('_')[0],g,t,0))
pickle.dump((O,T),open(TR+'rimes.pkl','wb')); print('entraînement',len(O),'mesure',len(T),'courriers',len({x[0] for x in T}),'caractères',sorted(set(''.join(x[2] for x in O)))[:130])
random.seed(1); H=[]
for k,g,t,_ in random.sample(O,10): print(t); H.append(cv2.copyMakeBorder(g[:,:1200],0,5,0,max(0,1200-g.shape[1]),cv2.BORDER_CONSTANT,value=128))
cv2.imwrite(TR+'apercu-rimes.png',np.vstack(H))
