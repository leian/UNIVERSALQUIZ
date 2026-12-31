"""Ajoute (une seule fois) GNHK et les écritures françaises du XXe siècle de HTR-United. Pages dans $TRAVAIL/tel."""
from corpus import *; import pyarrow.parquet as pq
def al(x): return alto(x)
def gn(a):
    f,i=a; P=pq.ParquetFile(f); o=[]
    r=P.read_row_group(i).to_pylist()
    for z in r:
        I=cv2.imdecode(np.frombuffer(z['image']['bytes'],np.uint8),0); G={}
        for w in json.loads(z['annotations']): G.setdefault(w['line_idx'],[]).append(w)
        for L in G.values():
            if any(w['type']!='H' or re.search('%',w['text']) for w in L): continue
            q=[np.array([[w['polygon']['x%d'%k],w['polygon']['y%d'%k]] for k in range(4)],float) for w in L]; W=sorted(zip(q,[w['text'] for w in L]),key=lambda p:p[0][:,0].mean()); t=ok(' '.join(b for _,b in W))
            if not t: continue
            c=np.array([p.mean(0) for p,_ in W]); k=np.polyfit(c[:,0],c[:,1],1)[0] if len(W)>1 else np.arctan2(W[0][0][1,1]-W[0][0][0,1],W[0][0][1,0]-W[0][0][0,0])
            if abs(k)>.45: continue
            a=np.arctan(k); Q=np.array([[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]]); Z=np.vstack([p for p,_ in W])@Q.T; h0=np.median([np.ptp((p@Q.T)[:,1]) for p,_ in W])
            x0,x1=Z[:,0].min(),Z[:,0].max(); y0,y1=np.percentile(Z[:,1],[4,96]); w,h=int(x1-x0),int(y1-y0)
            if h<16 or w<20 or h>h0*1.9: continue
            M=np.array([[np.cos(a),-np.sin(a),x0*np.cos(a)-y0*np.sin(a)],[np.sin(a),np.cos(a),x0*np.sin(a)+y0*np.cos(a)]]); d=cv2.warpAffine(I,M,(w,h),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
            if bon(d,t): o.append(('gnhk',str(int(re.sub(r'\D','',z['filename'])))+z['filename'][:6],h80(d),t))
    return o
J=[]
for s in('CREMMA-AN-TestamentDePoilus','peraire-ground-truth','CREMMA-MSS-20','dataset-celestine-doniau-danest'): J+=[(s,x) for x in glob.glob(T+s+'/**/*.xml',recursive=True) if 'METS' not in x]
K=[(f,i) for f in glob.glob(T+'gn/*.pq') for i in range(pq.ParquetFile(f).num_row_groups)]
with Pool(4) as p: N=[x for o in p.imap_unordered(al,J,4) for x in o]+[x for o in p.imap_unordered(gn,K) for x in o]
R=pickle.load(open(TR+'corpus.pkl','rb')); pickle.dump(R+N,open(TR+'corpus.pkl','wb'))
random.seed(2); H=[]
for s in dict.fromkeys(x[0] for x in N):
    Z=[x for x in N if x[0]==s]; print(s,len(Z),'lignes',len({x[1] for x in Z}),'feuillets')
    for x in random.sample(Z,6 if s=='gnhk' else 3): b=np.full((84,1400),255,np.uint8); w=min(1400,x[2].shape[1]); b[:80,:w]=x[2][:,:w]; H.append(b); print('  ',x[3][:80])
cv2.imwrite(TR+'apercu-photos.png',np.vstack(H))
