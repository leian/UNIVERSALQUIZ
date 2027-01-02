# Europeana : retire les lignes probablement imprimées (le lecteur d'imprimé les lit sans faute et avec assurance). Greetings : retire les lignes dont le texte corrigé s'écarte de l'écriture.
import pickle,json,sys,collections; k=sys.argv[1]; D=f'/tmp/cp/{k}/'; R=pickle.load(open(D+k+'.pkl','rb')); c={}; o=[]; st=collections.Counter()
n=lambda t:''.join(x for x in t.lower() if x.isalnum())
for r in R:
    J=c.setdefault(r['page'],{s['f']:s for s in json.load(open(f"{D}j/{r['page']}.json"))}); p=J[r['f']]['deux'][0]
    if k=='tb' and n(p['texte'])==n(r['t']) and p['confiance']>.93: st['imprimé probable']+=1; continue
    if k=='gf' and (r['d']>.11 or '*' in r['t']): st['texte douteux']+=1; continue
    o.append(r)
P=collections.Counter(r['page'] for r in R); Q=collections.Counter(r['page'] for r in o)
if k=='tb': # page surtout imprimée : retirée en entier
    o=[r for r in o if Q[r['page']]>=.5*P[r['page']]]
pickle.dump(o,open(D+k+'2.pkl','wb')); print(k,len(R),dict(st),'gardées',len(o))
