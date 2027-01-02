import os,sys; TR=os.environ['TRAVAIL'].rstrip('/')+'/'; ICI=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[ICI,ICI+'/../../SQOCR-001-v1.0/outils/adaptation'] # $TRAVAIL : dossier de travail hors dépôt
import os,re,json,collections
R=TR+'ema/data/'; S=collections.defaultdict(list); T=collections.defaultdict(list)
def cle(p):
    rel=p[len(R):]; top=rel.split('/')[0]; n=os.path.splitext(os.path.basename(p))[0]; sub=''
    m=re.findall(r'(?<![A-Z])([EG])(\d+)',re.sub(r'^C0','CO',n)) 
    i=m[-1][0]+m[-1][1] if m else None
    if top.startswith('ROU'): sub=re.search(r'-(CE2|CM1|CE1|CP)-',n); sub=sub[1] if sub else ''
    if top.startswith('Sim'): sub=rel.split('/')[1]
    if top.startswith('KAR') and ' 2-' in top: sub=('5B' if re.search(r'5B|CO-5-2',n) else '5A')
    return top,sub,i,n
for d,_,F in os.walk(R):
    for f in F:
        p=d+'/'+f; l=p.lower(); t,s,i,n=cle(p)
        if 'métadonn' in l or 'metadonn' in l or 'Conventions' in p or i is None: continue
        if '/scan' in l or ' scan' in l:
            if f.lower().endswith(('.pdf','.png','.jpg','.jpeg')): S[(t,s,i)].append(p)
        elif 'transcription' in l and f.endswith('.txt'): T[(t,s,i)].append(p)
if __name__=='__main__':
    print(len(S),len(T),len(set(S)&set(T)))
    c=collections.Counter()
    for k in sorted(set(S)|set(T)): 
        if k not in S or k not in T: c[(k[0],k[1],'sans scan' if k not in S else 'sans texte')]+=1
    for k,v in c.items(): print(k,v)
    for k in list(S)[::25]: print(k,[os.path.basename(x) for x in S[k]][:8],[os.path.basename(x) for x in T.get(k,[])][:6])
