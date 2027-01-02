# Compare des modèles ligne à ligne sur la validation ÉMA. usage : comparer.py témoin modèle…  (fichiers ema/r-validation-*.json déjà écrits par ev_ema.py)
# Écart au témoin : tirage au sort des élèves (2 000 fois), intervalle à 95 %
import sys,json,re,random,collections,unicodedata as U; from rapidfuzz.distance import Levenshtein as Lv; sys.path.insert(0,'/tmp/tr')
import pickle; EL={o['f']:o['eleve'] for o in pickle.load(open('/tmp/tr/ema/ema.pkl','rb'))}; N=lambda t:U.normalize('NFC',t).replace('’',"'"); AC=set('àâäéèêëîïôöùûüçœÀÂÉÈÊÎÔÇ')
def mes(m):
    P=collections.defaultdict(lambda:[0]*8)
    for f,t,r in json.load(open('/tmp/tr/ema/r-validation-%s.json'%re.sub(r'\W','_',m+'.pt'))):
        a,b=N(t),N(r); e=P[EL[f]]; e[0]+=Lv.distance(a,b); e[1]+=len(a); e[2]+=Lv.distance(a.split(),b.split()); e[3]+=len(a.split()); ok=set()
        for o in Lv.opcodes(a,b):
            if o.tag=='equal': ok.update(range(o.src_start,o.src_end))
        k=[i for i,c in enumerate(a) if c in AC]; e[4]+=sum(i not in ok for i in k); e[5]+=len(k)
        m_=re.findall(r'\d+(?:[.,]\d+)?',b)
        for x in re.findall(r'\d+(?:[.,]\d+)?',a):
            e[7]+=1
            if x in m_: m_.remove(x)
            else: e[6]+=1
    return P
T=mes(sys.argv[1]); K=sorted(T); g=random.Random(1); B=[[g.choice(K) for _ in K] for _ in range(2000)]; s=lambda P,i,L=K:sum(P[k][i] for k in L)/sum(P[k][i+1] for k in L)
for m in sys.argv[1:]:
    P=mes(m); o=f'{m:10s}'
    for i,n in((0,'CER'),(2,'WER'),(4,'accents faux'),(6,'nombres faux')):
        o+=f' | {n} {100*s(P,i):.2f}'
        if i<4 and m!=sys.argv[1]: d=sorted(100*(s(P,i,L)-s(T,i,L)) for L in B); o+=f' ({100*(s(P,i)-s(T,i)):+.2f} [{d[50]:+.2f} ; {d[1949]:+.2f}])'
    print(o)
