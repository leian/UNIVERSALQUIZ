import os,re,glob,json,random,unicodedata
TR=os.environ['TRAVAIL'].rstrip('/')+'/'; R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../../../..')+'/'; random.seed(6); P=[]
AL=set(json.load(open(R+'echanges/sqocr/SQOCR-001-v1.0/prototype/composants/alphabet-fr.json')))
# Leçons du lot : ensemble d'entraînement seulement
L=[];
for l in open(R+'echanges/sqocr/SQOCR-001-v1.0/evaluation/contenus.txt'):
    if l[0]=='@': L.append([])
    elif l.strip() and l[0]!='#': L[-1].append(l[2:].strip())
ens=['e','e','v','t','e','t']
for i,b in enumerate(L):
    if ens[i%6]=='e': P+=[x.replace('|',' ').replace('{','').replace('}','') for x in b]
INTERDIT=re.compile(open(TR+'exclusions.txt').read().strip(),re.I) # sujets des pages de test, gardés hors dépôt
for f in glob.glob(R+'docs/bibliotheque/*.txt'):
    s=open(f).read()
    if INTERDIT.search(s[:400]): print('écarté',f); continue
    for l in s.split('\n'):
        for x in l.split('|')[1:]: P.append(re.sub(r'\w+=\S+|[*\[\]]','',x))
for f in glob.glob(R+'docs/connaissances/*.json')+glob.glob(R+'docs/illustrations/index.json')+glob.glob(R+'connaissances/lots/**/*.json',recursive=True):
    def w(o):
        if isinstance(o,str):
            if ' ' in o and 15<len(o)<400 and 'http' not in o: P.append(o)
        elif isinstance(o,dict): [w(v) for v in o.values()]
        elif isinstance(o,list): [w(v) for v in o]
    w(json.load(open(f)))
for f in glob.glob(R+'*.md')+glob.glob(R+'docs/*.html'): 
    for l in re.sub(r'<[^>]+>|`[^`]*`|https?:\S+',' ',open(f).read()).split('\n'): P+=re.split(r'(?<=[.;:!?]) ',l)
P=[re.sub(r'\s+',' ',unicodedata.normalize('NFC',p)).strip() for p in P]; P=[p for p in set(P) if len(p)>8 and set(p)<=AL and not INTERDIT.search(p) and sum(c.isalpha() for c in p)>.6*len(p)]
M=[m for m in json.load(open(TR+'f/node_modules/an-array-of-french-words/index.json')) if set(m)<=AL]

_w=lambda s:re.findall(r'\w+',s.lower())
_g={tuple(a[i:i+4]) for v in json.load(open(os.environ['CORPUS']+'/verite.json')) for a in[_w(' '.join(v['lignes']))] for i in range(len(a)-3)}
P=[p for p in P if not any(tuple(a[i:i+4]) in _g for a in[_w(p)] for i in range(len(a)-3))]
print(len(P),len(M)); json.dump([P,M],open(TR+'textes.json','w'),ensure_ascii=False)
PR=['je','tu','il','elle','on','nous','vous','ils','elles','le','la','les','un','une','des','du','de','et','ou','ne','pas','à','au','en','dans','sur','qui','que','est','sont','son','ses','mon','cette','pour','par','plus',"l'","d'","s'","n'","qu'","j'"]
def ligne():
    r=random.random()
    if r<.55:
        w=' '.join(random.choices(P,k=3)).split(); n=random.randint(1,11); i=random.randrange(max(1,len(w)-n)); t=' '.join(w[i:i+n])
    elif r<.9:
        w=[]
        for _ in range(random.randint(1,8)): w.append(random.choice(PR) if random.random()<.45 else random.choice(M))
        t=re.sub(r"' ","'",' '.join(w))
        t=''.join(c+(random.choice([',',';',' :','.']) if c==' ' and 0 else '') for c in t)
        if random.random()<.5: a=t.split(' '); i=random.randrange(len(a)); a[i]+=random.choice([',',' ;',' :','.',' →',' -']); t=' '.join(a)
        if random.random()<.3: t=t[0].upper()+t[1:]
    else:
        t=random.choice(['- ','• ','→ ','','1) ','']) + ' '.join(random.choice([str(random.randint(0,2030)),f'{random.randint(1,99)},{random.randint(0,9)}',random.choice(M),random.choice(['cm','km','kg','m²','%','H₂O','O₂','CO₂','°C','+','=','×','-ais','-ait','-ons','-ez','-ent','(','/','?','!'])]) for _ in range(random.randint(2,7)))
    return t[:75].strip()
if __name__=='__main__':
    o=[]
    while len(o)<16000:
        t=ligne()
        if len(t)>=3 and set(t)<=AL: o.append(t)
    json.dump(o,open(TR+'lignes.json','w'),ensure_ascii=False); print(o[:25])
