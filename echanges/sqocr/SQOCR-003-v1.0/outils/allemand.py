# german_handwriting -> lignes de 80 points. (source, n° , image, texte)
import os; TR=os.environ["TRAVAIL"].rstrip("/")+"/"
import pyarrow.parquet as pq,cv2,numpy as np,pickle,collections
from multiprocessing import Pool
def un(i):
    R=[];st=collections.Counter()
    for b in pq.ParquetFile(TR+f'n3/de/{i}.parquet').iter_batches(batch_size=100,columns=['image','text']):
        for x in b.to_pylist():
            st['n']+=1; t=(x['text'] or '').strip()
            if not t: st['sans texte']+=1; continue
            g=cv2.imdecode(np.frombuffer(x['image']['bytes'],np.uint8),0); k=80/g.shape[0]
            if g.shape[0]<24: st['trop petite']+=1; continue
            g=cv2.resize(g,(max(8,int(g.shape[1]*k)),80),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC); R.append(('allemand',f'{i}-{len(R)}',g,t))
    return R,st
if __name__=='__main__':
    with Pool(4) as p: Z=p.map(un,range(8))
    R=[r for a,_ in Z for r in a]; print(sum((s for _,s in Z),collections.Counter()),len(R),'textes différents',len({r[3] for r in R})); pickle.dump(R,open(TR+'n3/de.pkl','wb'))
    w=[r[2].shape[1] for r in R]; print(np.percentile(w,[5,50,95]))
    L=[]
    for r in R[::len(R)//26]: print(len(L),r[1],r[3][:100]); g=r[2][:,:1500]; f=np.full((84,1500),255,np.uint8); f[:80,:g.shape[1]]=g; L.append(f)
    cv2.imwrite(TR+'p1.png',np.vstack(L))
