# Corpus 14 (Praxiling, CC BY-NC-SA 3.0 FR) : lettres ayant leur image, texte ligne à ligne, scripteur codé. Aucun nom n'est gardé.
import glob,re,os,json,html,unicodedata as U,collections,cv2
from multiprocessing import Pool
X='\ufffd'; D='/tmp/cp/c14/data/'; im=set(os.listdir(D+'Images')); S={}
def texte(t):
    b=re.search(r'<body>(.*)</body>',t,re.S)[1]; b=re.sub(r'<!--.*?-->','',b,flags=re.S)
    b=re.sub(r'<del\b[^>]*/>|<del\b.*?</del>','\x01',b,flags=re.S); b=re.sub(r'<gap\b[^>]*/>|<gap\b.*?</gap>|<unclear\b[^>]*/>|<unclear\b.*?</unclear>',X,b,flags=re.S)
    b=re.sub(r'<add\b.*?</add>',X,b,flags=re.S); b=re.sub(r'\s*\n\s*',' ',b); b=re.sub(r'<lb[^>]*/>|</?(?:p|opener|closer|pb|postscript|dateline|salute|signed|ab|div)\b[^>]*>','\n',b)
    o=[]
    for l in html.unescape(re.sub(r'<[^>]+>','',b)).split('\n'):
        r=l.count('\x01')*3; l=re.sub(r'\s+',' ',l.replace('\x01','')).strip().replace('’',"'"); l=U.normalize('NFC',l)
        if l: o.append((l,r/max(1,len(l)+r)))
    return o
def red(f):
    g=cv2.imread(D+'Images/'+f); k=min(1,2600/max(g.shape[:2])); cv2.imwrite('/tmp/cp/c14/pages/'+f,cv2.resize(g,None,fx=k,fy=k,interpolation=cv2.INTER_AREA) if k<1 else g,[1,92])
if __name__=='__main__':
    os.makedirs('/tmp/cp/c14/pages',exist_ok=True); P=[];T={}
    for f in sorted(glob.glob(D+'xml/*/*.xml')):
        t=open(f,encoding='utf8').read(); g=[x for x in dict.fromkeys(re.findall(r'<graphic url="[^"]*?([^"/]+)"',t)) if x in im]
        if not g: continue
        id_=os.path.basename(f)[:-4]; nom=re.sub(r'-\d.*','',id_); T[id_]=texte(t); S.setdefault(nom,'c%02d'%len(S))
        for x in g: P.append(dict(id=x[:-4],fichier=x,lettre=id_,main=S[nom]))
    P=list({p['id']:p for p in P}.values()); json.dump(P,open('c14/pages.json','w')); json.dump(T,open('c14/textes.json','w'),ensure_ascii=False)
    with Pool(2) as p: p.map(red,[q['fichier'] for q in P])
    print(len(P),'pages',len(T),'lettres',len(S),'mains',sum(map(len,T.values())),'lignes'); 
