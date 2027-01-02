# NIST SD19, hsf_4 (lycéens) : chiffres isolés, test seulement (jamais d'apprentissage). Suites de 4 chiffres prises au hasard.
import os; TR=os.environ["TRAVAIL"].rstrip("/")+"/"
import zipfile,re,cv2,numpy as np,pickle,random
Z=zipfile.ZipFile('nistf/by_field.zip');r=random.Random(19);G={}
for n in Z.namelist():
    m=re.search(r'hsf_4/digit/3(\d)/.*png',n)
    if m: G.setdefault(m[1],[]).append(n)
def car(c):
    g=255-cv2.imdecode(np.frombuffer(Z.read(r.choice(G[c])),np.uint8),0);y=np.where(g.max(1)>99)[0];x=np.where(g.max(0)>99)[0];g=g[y[0]:y[-1]+1,x[0]:x[-1]+1];h=r.randint(38,46);return cv2.resize(g,(max(3,g.shape[1]*h//g.shape[0]),h),interpolation=cv2.INTER_AREA)
R=[]
for i in range(400):
    t=''.join(r.choice('0123456789') for _ in range(4));T=np.zeros((80,400),np.uint8);x=14
    for c in t: g=car(c);y=20+r.randint(-3,3);T[y:y+g.shape[0],x:x+g.shape[1]]=g;x+=g.shape[1]+r.randint(5,12)
    R.append(('nist',i,255-(T[:,:x+6]*.8).astype(np.uint8),t))
pickle.dump(R,open('nist-test.pkl','wb'));cv2.imwrite(TR+'n.png',np.vstack([np.pad(x[2][:,:220],((0,2),(0,max(0,220-x[2].shape[1])))) for x in R[:6]]));print([x[3] for x in R[:6]])
