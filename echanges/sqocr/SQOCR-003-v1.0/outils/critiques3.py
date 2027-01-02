# erreurs critiques signe par signe. usage : critiques3.py sortie.json poids…  Silencieuse = signe faux lu avec une confiance d'au moins 0,90 (seuil du contrat pour un nombre)
import os; TR=os.environ["TRAVAIL"].rstrip("/")+"/"
import os,sys,re,json,collections; ARGC=sys.argv[1:]; sys.argv=sys.argv[:1]; os.environ['ALPHA3']='1'
from hybride import *
V=re.compile; FAM={'1 et 7':'17','0 et 6':'06','3 et 8':'38','5 et 9':'59','autres chiffres':'24','+ et -':'+-','× ÷ et :':'x÷:','virgule et point':',.','< > ≤ ≥':'<>≤≥','= et ≠':'=≠','exposants':'²³⁴⁵⁶⁷⁸⁹⁰¹','barre de fraction':'/','parenthèses':'()'}
J={k:v[::max(1,len(v)//250)] for k,v in J.items() if k in('eleves','nist','bhmsds','mw-test')}
J['ema']=[('ema',i,o['g'],o['t']) for i,o in enumerate(pickle.load(open(TR+'ema/ema.pkl','rb'))) if o['part']=='validation' and re.search(r'\d',o['t'])]
O={}
for f in ARGC[1:]:
    G=charge(f)
    for j,Z in J.items():
        C=collections.defaultdict(lambda:[0,0,0,0]); X=collections.Counter() # [total, faux, silencieux, paire échangée]
        for _,_,g,t in Z:
            L=[(n_(c),q) for c,q,_ in lit(G,g) if n_(c)]; a=n_(t); b=''.join(c for c,_ in L); Q=[q for c,q in L for _ in c]; op={}; ok=set()
            for o in Lv.opcodes(a,b):
                if o.tag=='equal': ok.update(range(o.src_start,o.src_end))
                elif o.tag=='replace': op.update({o.src_start+k:o.dest_start+k for k in range(o.src_end-o.src_start)})
            for i,c in enumerate(a):
                for nom,s in FAM.items():
                    if c in s:
                        e=C[nom]; e[0]+=1
                        if i not in ok: e[1]+=1; l=b[op[i]] if i in op else '∅'; e[2]+=i in op and Q[op[i]]>=.9; e[3]+=l in s; X[c+'→'+l]+=1
        O[f'{f}|{j}']={'familles':dict(C),'confusions':X.most_common(15)}
        s=[sum(v[i] for v in C.values()) for i in range(3)]; print(f,j,'signes',s[0],'faux',s[1],f'{s[1]/max(1,s[0]):.1%}','silencieux',s[2],f'{s[2]/max(1,s[1]):.0%}',dict(C),X.most_common(8),flush=True)
json.dump(O,open(ARGC[0],'w'),ensure_ascii=False)
