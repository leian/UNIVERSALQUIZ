import os; TR=os.environ["TRAVAIL"].rstrip("/")+"/"
import pyarrow.parquet as pq,cv2,numpy as np,pickle,random,sys; sys.path.insert(0,TR+'n3'); from latex import *
from multiprocessing import Pool
def un(a):
    b,s,idn=a; g=cv2.imdecode(np.frombuffer(b,np.uint8),0); r=random.Random(idn); f=int(np.median(g)); u=int(g.shape[0]*r.uniform(.05,.3))+2; w=int(g.shape[0]*r.uniform(.05,.3))+2
    g=cv2.copyMakeBorder(g,u,w,4,4,cv2.BORDER_CONSTANT,value=f); k=80/g.shape[0]; W=int(g.shape[1]*k)
    if W<16 or W>1400: return None
    return ('mathwriting',idn,cv2.resize(g,(W,80),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC),s)
if __name__=='__main__':
    for part in('train0','val','test'):
        T=pq.read_table(TR+f'n3/mw/{part}.parquet',columns=['image','latex','sample_id']); L=T['latex'].to_pylist(); D=T['sample_id'].to_pylist(); J=[]
        for i,l in enumerate(L):
            s=convertir(l)
            if s and scolaire(s): J.append((T['image'][i].as_py()['bytes'],s,D[i]))
        with Pool(4) as p: R=[x for x in p.imap(un,J,64) if x]
        print(part,len(L),'sous-ensemble',len(J),'gardées',len(R),[x[3] for x in R[:12]]); pickle.dump(R,open(TR+f'n3/mw-{part}.pkl','wb'))
