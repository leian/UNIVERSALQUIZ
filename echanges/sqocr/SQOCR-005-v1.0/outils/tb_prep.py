# Europeana Transcribe : choix des pages (transcription humaine terminée, licence CC BY-SA 3.0, 5 pages par dossier au plus) et textes ligne à ligne
import json,re,collections,random,subprocess,os,sys,html,unicodedata as U
from concurrent.futures import ThreadPoolExecutor as TP
F=json.load(open('tb-4.json'))['fiches'];S=json.load(open('tb-dossiers.json')); CAP=int(sys.argv[1]); X='\ufffd'; C=collections.Counter(); M=collections.defaultdict(list)
def lignes(x):
    t=x['Transcription'].get('Text') or ''; t=re.sub(r'(?i)<(s|del|strike)\b.*?</\1>','\x01',t,flags=re.S); t=re.sub(r'(?i)<br\s*/?>|</(p|div|li|tr|h\d)>','\n',t); t=html.unescape(re.sub(r'<[^>]+>','',t)); o=[]
    for l in t.split('\n'):
        l=re.sub(r'\[[^\]]*\]|\(\?\)|\?\?+|\(illisible\)|…\.?|\.{4,}',X,l,flags=re.I); r=l.count('\x01')*3; l=U.normalize('NFC',re.sub(r'\s+',' ',l.replace('\x01','')).strip().replace('’',"'"))
        if l: o.append([l,r/max(1,len(l)+r)])
    return o
for x in F:
    s=str(x['StoryId']); d=str((S.get(s,{}).get('Edm') or {}).get('Rights')); u=str(x.get('edm:WebResource')); cat={p['Value'] for p in x.get('Properties') or [] if p.get('PropertyTypeName')=='Category'}; L=lignes(x)
    if x['TranscriptionSource']!='manual': C['lecture automatique']+=1; continue
    if 'by-sa/3.0/' not in d: C['droits à part']+=1; continue
    if 's3.amazonaws' not in u or not u.lower().endswith(('.jpg','.jpeg')): C['image non accessible']+=1; continue
    if cat=={'Printed'} or cat=={'Photo'}: C['imprimé ou photo']+=1; continue
    if len([l for l in L if len(l[0])>=12])<4: C['trop peu de texte']+=1; continue
    if any(len(l[0])>140 for l in L): C['lignes non respectées']+=1; continue
    M[s].append((x,L))
P=[];T={}; r=random.Random(15)
for s,l in M.items():
    l=r.sample(l,min(CAP,len(l)))
    for x,L in l: i='e%d'%x['ItemId']; P.append(dict(id=i,fichier=i+'.jpg',lettre=i,main='d'+s,url=x['edm:WebResource'])); T[i]=L
print(C,'dossiers',len(M),'pages',sum(map(len,M.values())),'retenues',len(P),'lignes',sum(map(len,T.values())))
if len(sys.argv)>2:
    for d in('pages','j','l'): os.makedirs('tb/'+d,exist_ok=True)
    import cv2
    def tel(p):
        f='tb/pages/'+p['fichier']
        if os.path.exists(f): return 1
        subprocess.run(['curl','-s','-m','90','-o',f+'.t',p['url']]); g=cv2.imread(f+'.t')
        if g is None: return 0
        k=min(1,2600/max(g.shape[:2])); cv2.imwrite(f,cv2.resize(g,None,fx=k,fy=k,interpolation=cv2.INTER_AREA) if k<1 else g,[1,92]); os.remove(f+'.t'); return 1
    with TP(3) as e: R=list(e.map(tel,P))
    P=[p for p,k in zip(P,R) if k]; r.shuffle(P); json.dump(P,open('tb/pages.json','w')); json.dump(T,open('tb/textes.json','w'),ensure_ascii=False); print('images',len(P))
