# S'écrire au XIXe siècle (EHESS, Etalab 2.0) : choix des lettres, images et textes suivis. Aucun nom gardé.
import csv,collections,random,re,json,os,unicodedata as U,cv2,numpy as np,sys; from prend import *
from concurrent.futures import ThreadPoolExecutor as TP
M=open('README.md').read().split('Natural History of France:')[-1]; MU={U.normalize('NFC',x).strip().lower() for x in re.findall(r'^- (.*?)(?: \((?:B|Ms)| ;)',M,re.M)}
C=list(csv.DictReader(open('lettres.csv',encoding='utf8'))); par=collections.defaultdict(list); V=collections.defaultdict(list)
for i in L:
    if '/lettres/' in i.filename and i.file_size: V[U.normalize('NFC',i.filename.rsplit('/',1)[0])].append(i)
S={}; r=random.Random(5); ch=[]; n=collections.Counter()
for x in C:
    p=U.normalize('NFC',x['path'].replace('dist/','')); im=[i for i in V.get(p,[]) if i.filename.lower().endswith('.jpg')]; s=x['Signataire']; a=x['Date de rédaction'][:4]
    if not im or len(im)>4 or ',' in s or not s or not a.isdigit(): continue
    if any(x['Titre'].lower().startswith(m) for m in MU): n['Muséum (droits réservés)']+=1; continue
    a=int(a); enf=('Mertzdorff (Marie' in s and a<1873) or ('Mertzdorff (Emilie' in s and 'Froissart' in s and a<1876)
    if a<1840 and not enf: n['avant 1840']+=1; continue
    par[s].append((enf,a,p,im))
for s in sorted(par):
    l=par[s]; r.shuffle(l); l.sort(key=lambda t:-t[0]); q=sum(t[0] for t in l); ch+=[(s,)+t for t in l[:max(5,min(q,40)+(5 if q else 0))]]
for s,*_ in ch: S.setdefault(s,'l%03d'%len(S))
def texte(t):
    t=re.sub(r'\s+',' ',t); t=re.search(r'<body>(.*)</body>',t)[1]; t=re.sub(r'<head>.*?</head>|<p xml:id="letter-subtitle">.*?</p>','',t); t=re.sub(r'<hi rend="sup">\s*<ref [^>]*cite_note.*?</ref>\s*</hi>','',t)
    t=re.split(r'<(?:div|p|note)[^>]*(?:notes|references|cite_ref)',t)[0]; t=re.sub(r'\s*</?hi[^>]*>\s*','\x02',t); return t
def tel(t):
    c='lot/%08x.pkl'%zlib.crc32(t[3].encode())
    if os.path.exists(c): return pickle.load(open(c,'rb'))
    z=tel0(t); os.makedirs('lot',exist_ok=True); pickle.dump(z,open(c,'wb')); return z
def tel0(t):
    s,enf,a,p,im=t; d=S[s]; k=[i for i in V[p] if i.filename.endswith('.xml')]+im; lo=min(i.header_offset for i in k); hi=max(i.header_offset for i in k); vo=[i for i in V[p] if lo<=i.header_offset<=hi and not i.filename.endswith('.lock')]
    o=extrait(vo); x=[v.decode() for f,v in o.items() if f.endswith('.xml')][0]; out=[]
    for f,v in o.items():
        if not f.lower().endswith('.jpg'): continue
        g=cv2.imdecode(np.frombuffer(v,np.uint8),1)
        if g is None: continue
        i='%s_%04d'%(d,zlib.crc32((p+f).encode())%10000); q=min(1,2600/max(g.shape[:2])); cv2.imwrite('pages/'+i+'.jpg',cv2.resize(g,None,fx=q,fy=q,interpolation=cv2.INTER_AREA) if q<1 else g,[1,92]); out.append(dict(id=i,fichier=i+'.jpg',lettre='%s_%08x'%(d,zlib.crc32(p.encode())),main=d,annee=a,enfant=enf,taille=g.shape[:2]))
    return x,out
if __name__=='__main__':
    print(n,len(ch),'lettres',len(S),'signataires',sum(len(t[4]) for t in ch),'images, enfants',sum(t[1] for t in ch),sum(sum(i.file_size for i in V[t[3]]) for t in ch)/1e9,'Go')
    if len(sys.argv)<2: sys.exit()
    for d in('pages','j','l'): os.makedirs(d,exist_ok=True)
    random.Random(8).shuffle(ch); ch.sort(key=lambda t:not t[1])
    X={};P=[]; ch=ch[:int(sys.argv[1])] if sys.argv[1]!='0' else ch
    def g(t):
        try: return tel(t)
        except Exception as e: print('échec',repr(e)[:80]); return None
    with TP(1) as e:
        for z in e.map(g,ch):
            if z and z[1]: X[z[1][0]['lettre']]=z[0]; P+=z[1]
    random.Random(3).shuffle(P); json.dump(P,open('pages.json','w')); json.dump(X,open('xml.json','w'),ensure_ascii=False); print('images',len(P))
