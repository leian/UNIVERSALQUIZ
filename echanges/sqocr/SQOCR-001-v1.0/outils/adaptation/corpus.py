"""Lignes de corpus libres placés dans $TRAVAIL/tel (voir ADAPTATION.md) : Copiste d'un jour, CREMMA Wikipedia, Moonshines, ScaDS.AI, BRESSAY."""
import os; TR=os.environ['TRAVAIL'].rstrip('/')+'/'; LOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/'
import glob,re,cv2,numpy as np,pickle,json,os,csv,random,unicodedata,sys
import xml.etree.ElementTree as ET
from multiprocessing import Pool
T=TR+'tel/'; A=set(json.load(open(LOT+'prototype/composants/alphabet-htr.json')))
def ok(t):
    t=re.sub(r'\s+',' ',t.replace('’',"'")).strip()
    if len(t)<2 or re.search(r'[<>¤]|imp_wiki|Retranscri|@@|##|\$\$|--|\?\?\?',t,re.I): return None
    return t if all(c in A or all(x in A for x in unicodedata.normalize('NFD',c)) for c in t) else None
def h80(c): k=80/c.shape[0]; return cv2.resize(c,(max(8,int(c.shape[1]*k)),80),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_LINEAR)
def bon(c,t): return c.shape[0]>14 and h80(c).shape[1]/8>len(t)*1.05 and h80(c).shape[1]<1900
def alto(f):
    src,xml=f; r=ET.parse(xml).getroot(); ns={'a':r.tag[1:].split('}')[0]}; n=r.find('.//a:fileName',ns).text; p=None
    for d in('jpg','data','.'):
        for q in(os.path.join(os.path.dirname(xml),n),os.path.join(T,src,d,n)):
            if os.path.exists(q): p=q
    I=cv2.imread(p,0) if p else None; o=[]
    if I is None: return o
    for L in r.iter('{%s}TextLine'%ns['a']):
        s=L.find('a:String',ns); b=L.get('BASELINE'); P=L.find('.//a:Polygon',ns)
        if s is None or not b or P is None: continue
        t=ok(s.get('CONTENT') or '')
        if not t: continue
        g=lambda z:np.array([float(v) for v in re.split(r'[ ,]+',z.strip())]).reshape(-1,2)
        B,P=g(b),g(P.get('POINTS')); v=B[-1]-B[0]; a=np.arctan2(v[1],v[0])
        if abs(a)>.35: continue
        R=np.array([[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]]); Q=(P-B[0])@R.T
        y0,y1=np.percentile(Q[:,1],[5,95]); x0,x1=Q[:,0].min(),Q[:,0].max(); w,h=int(x1-x0),int(y1-y0)
        if w<20 or h<14: continue
        M=np.array([[np.cos(a),-np.sin(a),B[0][0]+x0*np.cos(a)-y0*np.sin(a)],[np.sin(a),np.cos(a),B[0][1]+x0*np.sin(a)+y0*np.cos(a)]])
        c=cv2.warpAffine(I,M,(w,h),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
        if bon(c,t): o.append((src,os.path.basename(xml)[:-4],h80(c),t))
    return o
def img(x):
    src,main,p,t=x; t=ok(t); c=cv2.imread(p,0) if t else None
    if c is None: return []
    # marges blanches retirées
    m=cv2.threshold(c,0,255,cv2.THRESH_OTSU|cv2.THRESH_BINARY_INV)[1]; ys=np.where(m.sum(1)>255*3)[0]
    if len(ys)<8: return []
    c=c[max(0,ys[0]-3):ys[-1]+4]; return [(src,main,h80(c),t)] if bon(c,t) else []
if __name__=='__main__':
    J=[('Copiste-d-un-jour',x) for x in glob.glob(T+'Copiste-d-un-jour/alto/*.xml')]+[('cremma-wikipedia',x) for x in glob.glob(T+'cremma-wikipedia/data/**/*.xml',recursive=True) if 'METS' not in x]+[('moonshines',x) for x in glob.glob(T+'moonshines/data/**/*.xml',recursive=True) if 'METS' not in x]
    D=[('allemand',r['page_id'],T+'de/images/lines/'+r['line_file'],r['text']) for r in csv.DictReader(open(T+'de/ground_truth/csv/line_annotations.csv'))]
    for x in glob.glob(T+'br/**/lines/**/*.txt',recursive=True): D.append(('bressay',re.sub(r'[-_]\d+$','',os.path.basename(x)[:-4]) if not os.path.basename(os.path.dirname(x)).isdigit() else os.path.basename(os.path.dirname(x)),x[:-4]+'.png',open(x).read()))
    with Pool(4) as p: R=[x for o in p.imap_unordered(alto,J,4) for x in o]+[x for o in p.imap_unordered(img,D,64) for x in o]
    pickle.dump(R,open(TR+'corpus.pkl','wb')); S={}
    for s,m,c,t in R: a=S.setdefault(s,[0,set(),0]); a[0]+=1; a[1].add(m); a[2]+=c.shape[1]
    print({k:(v[0],len(v[1]),v[2]//v[0]) for k,v in S.items()})
    random.seed(1); H=np.full((0,1500),255,np.uint8)
    for s in S:
        for x in random.sample([r for r in R if r[0]==s],4): b=np.full((84,1500),255,np.uint8); w=min(1500,x[2].shape[1]); b[:80,:w]=x[2][:,:w]; H=np.vstack([H,b]); print(s,x[1],x[3][:90])
    cv2.imwrite(TR+'apercu.png',H)
