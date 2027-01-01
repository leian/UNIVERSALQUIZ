import os,sys; TR=os.environ['TRAVAIL'].rstrip('/')+'/'; ICI=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[ICI,ICI+'/../../SQOCR-001-v1.0/outils/adaptation'] # $TRAVAIL : dossier de travail hors dépôt
# Associe chaque ligne découpée à sa transcription fidèle (fautes gardées). usage : ema_aligner.py lectures.json sortie.pkl
import sys,re,json,os,unicodedata as U,pickle,collections,zlib; pass
import cv2,numpy as np
from rapidfuzz import fuzz; from rapidfuzz.distance import Levenshtein as Lv
from ema_paires import T
A=set(json.load(open('/home/user/universalquiz/echanges/sqocr/SQOCR-001-v1.0/prototype/composants/alphabet-htr.json'))); X='\ufffd'
def texte(p):
    b=open(p,'rb').read()
    for e in('utf-8-sig','cp1252','latin-1'):
        try: return U.normalize('NFC',b.decode(e))
        except UnicodeDecodeError: pass
def lignes(p):
    """[(sans ajouts, avec ajouts, part raturée)] ; X marque ce qui est illisible, masqué ou non textuel."""
    t=texte(p).replace('\r','').replace('\u00a0',' ')
    t=re.sub(r'(?im)^\s*page\s*=.*$','§',t); t=re.sub(r'#\s*\w{1,4}_\s*\w{1,2}\s*#|#\s*[xX]+\s*#|\{?#?\s*FIGURE\s*#?\}?',X,t)
    t=re.sub(r'\{\s*(?:fl[èe]che|→)\s*\}','→',t)
    for _ in range(3): t=re.sub(r'[<{]\s*P\w?\s*σ?\d*#[^<>{}\[\]]*[>}]','\x01',t) # ajouts du professeur : retirés
    t=re.sub(r'<P[^#<>]{1,3}>','\x01',t); t=re.sub(r'\[\s*P\w?σ?\d*#([^<>{}\[\]]*)\]','\x01\\1',t) # barré par le professeur : l'élève l'avait écrit
    t=re.sub(r'\{[^{}]*\}',X,t); o=[]
    for l in re.split(r'[£§\n]|/n',t):
        r=sum(len(m) for m in re.findall(r'\[([^\[\]]*)\]',l))+2*l.count('\x01'); l=l.replace('\x01','')
        for _ in range(2): l=re.sub(r'\[[^\[\]]*\]','',l)
        code=r'<\s*(?:[A-Z]\w?\d*#)?([^<>]*)>'; a,b=re.sub(code,'',l),re.sub(code,r'\1',l); f=lambda z:re.sub(r'^[*_ ]+|_','',re.sub(r'\s+',' ',re.sub(r'[<>\[\]]|@\d+|#',X,z)).strip().replace('’',"'"))
        a,b=f(a),f(b)
        if a or b: o.append((a,b,r/max(1,len(b)+r)))
    return o
n=lambda t:re.sub(r'\s+',' ',t.replace('’',"'")).strip().lower()
def passage(r,s):
    """meilleur passage de s lu dans r, mots entiers"""
    if len(r)>=len(s): return Lv.distance(r,n(s))/max(len(r),len(s)),0,len(s)
    al=fuzz.partial_ratio_alignment(r,n(s)) if len(n(s))==len(s) else None
    if al is None: return 9,0,0
    i,j=al.dest_start,al.dest_end; D=[0]+[k+1 for k,c in enumerate(s) if c==' ']; F=[k for k,c in enumerate(s) if c==' ']+[len(s)]; b=(9,0,0)
    for i2 in sorted(D,key=lambda k:abs(k-i))[:3]:
        for j2 in sorted(F,key=lambda k:abs(k-j))[:3]:
            if j2>i2:
                d=Lv.distance(r,n(s[i2:j2]))/max(len(r),j2-i2)
                if d<b[0]: b=(d,i2,j2)
    return b
def page(v,S,L):
    """S : lignes découpées (f, quad, lecture) ; L : lignes transcrites. Rend [(f, texte, écart, mode)]"""
    R=[]
    for s in S:
        r=n(s['lu']); best=(9,None,None,0)
        if len(r)>=3:
            for k,(a,b,rat) in enumerate(L):
                for z in {a,b}:
                    d,i,j=passage(r,z) if z else (9,0,0)
                    if d<best[0]: best=(d,k,z[i:j],(j-i)/len(z))
            d=best[0]; m=len(r)
            if not(d<.36 and m>=5 or d<=.5 and m>=14 or d==0): best=(d,None,None,0)
        q=np.array(s['quad']); R.append(dict(s=s,d=best[0],k=best[1],t=best[2],c=best[3],y=q[:,1].mean(),x0=q[:,0].min(),x1=q[:,0].max(),mode='lu'))
    # lignes peu lisibles retrouvées par leur place entre deux voisines sûres
    R.sort(key=lambda a:a['y']); M=[a for a in R if a['k'] is not None]; W=np.median([a['x1']-a['x0'] for a in M]) if M else 0
    for i in range(1,len(R)-1):
        a,p,q=R[i],R[i-1],R[i+1]
        if a['k'] is None and p['k'] is not None and q['k']==p['k']+2 and p['c']>.8 and q['c']>.8 and a['x1']-a['x0']>.6*W:
            z=L[p['k']+1]; d,t=min((Lv.distance(n(a['s']['lu']),n(t))/max(1,len(t)),t) for t in z[:2] if t) if any(z[:2]) else (9,'')
            if d<.8: a.update(d=d,k=p['k']+1,t=t,c=1,mode='place')
    return [(a['s']['f'],a['t'],round(a['d'],3),a['mode'],L[a['k']][2]) for a in R if a['k'] is not None]
def bonne(t): t=t.strip(); return len(t)>=2 and X not in t and all(c in A or all(x in A for x in U.normalize('NFD',c)) for c in t)
if __name__=='__main__':
    lu=json.load(open(sys.argv[1])); P=json.load(open(TR+'ema/pages.json')); out=[]; st=collections.Counter(); C={}
    for v in P:
        j=TR+f'ema/j/{v["id"]}.json'
        if not os.path.exists(j): continue
        k=tuple(v['cle']); S=[dict(s,lu=lu[s['f']]) for s in json.load(open(j)) if s['f'] in lu]
        if k not in C: C[k]=[l for p in sorted(T[k]) for l in lignes(p)+[('','',0)]]
        if not S: continue
        for f,t,d,mode,rat in page(v,S,C[k]):
            st['trouvées']+=1
            if not bonne(t): st['écartées : masqué, illisible ou signe hors alphabet']+=1; continue
            g=cv2.imread(TR+'ema/l/'+f,0); q=80/g.shape[0]; w=int(g.shape[1]*q)
            if w<16 or w/8<len(t)*1.02 or w>1900: st['écartées : forme']+=1; continue
            out.append(dict(cle=k,page=v['id'],f=f,g=cv2.resize(g,(w,80),interpolation=cv2.INTER_AREA),t=t,d=d,mode=mode,rature=rat)); st['gardées '+mode]+=1
        st['lignes découpées']+=len(S)
    pickle.dump(out,open(sys.argv[2],'wb')); print(st); D=collections.Counter(o['cle'][0]+o['cle'][1] for o in out); print(D); print('scripteurs',len({o['cle'] for o in out}))
