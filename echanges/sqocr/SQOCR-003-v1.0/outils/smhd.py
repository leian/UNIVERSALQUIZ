# SMHD version lignes (RMIT, CC BY-NC 4.0, non commercial seulement) ; séparation par document ; les ratures « # » ne sont pas transcrites
import os; TR=os.environ["TRAVAIL"].rstrip("/")+"/"
import zipfile,re,cv2,numpy as np,pickle,collections
Z=zipfile.ZipFile('smhd/SMHD-lines.zip');t=Z.read([n for n in Z.namelist() if n.endswith('/SMHD.txt') or n=='SMHD.txt'][0]).decode('utf8','replace')
T={a:b for a,b in re.findall(r'(\d{4}-\d{3}),\d+ (.*?)(?=\d{4}-\d{3},\d+|\Z)',t,re.S)}
P={n.split('/')[-1][:-4]:n for n in Z.namelist() if n.endswith('.png')};A=[];B=[];C=collections.Counter()
for k,v in T.items():
    if k not in P: C['image absente']+=1;continue
    r='#' in v; v=re.sub(r'\s+',' ',v.replace('#',' ')).strip(); v=re.sub(r' ([.,;:!?)])',r'\1',v).replace('( ','(')
    if len(v)<3: C['vide']+=1;continue
    g=cv2.imdecode(np.frombuffer(Z.read(P[k]),np.uint8),0)
    if g is None: C['illisible']+=1;continue
    g=cv2.resize(g,(max(40,int(g.shape[1]*80/g.shape[0])),80),interpolation=cv2.INTER_AREA)
    C['rature' if r else 'propre']+=1;(B if int(k[:4])%10==7 else A).append(('smhd',k,g,v))
pickle.dump(A,open('smhd-appr.pkl','wb'));pickle.dump(B,open('smhd-test.pkl','wb'));print(len(T),len(P),C,len(A),len(B),'documents',len({x[1][:4] for x in A}),len({x[1][:4] for x in B}))
S=A[::len(A)//14][:14];W=1500;cv2.imwrite(TR+'s.png',np.vstack([np.pad(x[2][:,:W],((0,2),(0,max(0,W-x[2].shape[1])))) for x in S]));print([x[3] for x in S])
