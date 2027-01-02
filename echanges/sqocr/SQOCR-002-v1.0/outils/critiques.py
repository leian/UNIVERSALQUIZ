import os,sys; TR=os.environ['TRAVAIL'].rstrip('/')+'/'; ICI=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[ICI,ICI+'/../../SQOCR-001-v1.0/outils/adaptation'] # $TRAVAIL : dossier de travail hors dépôt
# erreurs pédagogiquement critiques, mot à mot. usage : critiques.py lectures.json…  (liste [id, vrai, lu])
import sys,json,re,collections
from rapidfuzz.distance import Levenshtein as Lv
U=r'(?:km|hm|dam|m|dm|cm|mm|kg|hg|dag|g|dg|cg|mg|t|L|l|hL|daL|dL|cL|mL|ml|cl|h|min|s|°C|°|%|€|m²|cm²|m³|cm³|euros?|francs?)'
SC='rayon diamètre périmètre aire volume surface triangle carré rectangle cercle angle droite segment milieu somme différence produit quotient fraction multiple diviseur cellule noyau énergie température masse longueur vitesse atome molécule solide liquide gaz eau oxygène plante animal racine tige feuille siècle roi guerre empire révolution verbe sujet adjectif nom pronom imparfait présent futur'.split()
NEG=set("ne n' pas jamais rien aucun aucune ni sans non".split()); MOIS='janvier février mars avril mai juin juillet août septembre octobre novembre décembre lundi mardi mercredi jeudi vendredi samedi dimanche'.split()
def mots(t): t=t.replace('’',"'"); t=re.sub(r"\b([nN])'",r"\1' ",t); return re.findall(r"[nN]'|[^\W\d_]+(?:['-][^\W\d_]+)*|\d+(?:[.,]\d+)*|[+\-−×x÷=<>/²³%€°]",t)
def cats(i,M):
    w=M[i]; b=w.lower(); c=[]
    if w[0].isdigit():
        c.append('nombres')
        if re.fullmatch(r'1[5-9]\d\d|20\d\d',w) or i+1<len(M) and M[i+1].lower() in MOIS: c.append('dates')
        if i+1<len(M) and M[i+1]=='/' or i and M[i-1]=='/': c.append('fractions')
    if b in MOIS: c.append('dates')
    if i and M[i-1][0].isdigit() and re.fullmatch(U,w): c.append('unités')
    if w in '+−×÷=<>²³' or w in '-x/' and i and i+1<len(M) and M[i-1][0].isdigit() and M[i+1][0].isdigit(): c.append('signes')
    if b in NEG: c.append('négations')
    if i and w[0].isupper() and w[1:].islower() and len(w)>2: c.append('noms propres')
    if b.rstrip('s') in SC or b in SC: c.append('mots scientifiques')
    return c
def compter(R):
    E=collections.defaultdict(lambda:[0,0]); X=collections.Counter()
    for _,v,l in R:
        a,b=mots(v),mots(l); juste=set(); op={}
        for o in Lv.opcodes(a,b):
            if o.tag=='equal': juste.update(range(o.src_start,o.src_end))
            elif o.tag=='replace': op.update({o.src_start+k:b[o.dest_start+k] for k in range(o.src_end-o.src_start)})
        for i in range(len(a)):
            for c in cats(i,a):
                E[c][1]+=1
                if i not in juste: E[c][0]+=1; X[c,a[i],op.get(i,'∅')]+=1
    return E,X
if __name__=='__main__':
    for f in sys.argv[1:]:
        E,X=compter(json.load(open(f))); print(f.split('/')[-1],{k:f'{v[0]}/{v[1]} = {v[0]/v[1]:.1%}' for k,v in sorted(E.items())})
        print('   ',[k[1:] for k,_ in X.most_common(400) if k[0] in('nombres','unités','signes','négations')][:16])
