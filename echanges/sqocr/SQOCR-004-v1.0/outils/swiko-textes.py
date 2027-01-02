# SWIKO (Institut de plurilinguisme, Fribourg, CC BY 4.0) : transcriptions d'élèves en français -> textes de lignes. Aucune image d'élève : les lignes fabriquées ensuite sont SYNTHÉTIQUES.
import os,glob,re,html,json,random,collections
r=random.Random(404); L=[]; C=collections.Counter(); S=set()
for f in sorted(glob.glob(os.environ['TRAVAIL']+'/swiko/**/*.xml',recursive=True)):
    t=open(f,encoding='utf8').read(); a=re.search('<author_id>(.*?)<',t)[1].lower(); o=re.search(r'<originalText[^>]*>(.*?)</originalText>',t,re.S)[1]; C['textes']+=1; S.add(a)
    for p in re.split(r'<par ?/>',o):
        if 'unreadable' in p.lower(): C['illisible']+=1; continue
        m=re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>','',p))).strip().split(' '); i=0
        while i<len(m):
            n=r.randint(28,62); k=[]
            while i<len(m) and len(' '.join(k+[m[i]]))<=n: k.append(m[i]); i+=1
            if not k: i+=1; continue
            x=' '.join(k); 
            # noms de personnes ou de lieux possibles : majuscule au milieu d'une phrase
            if re.search(r'(?<![.!?:] )(?<!^)\b[A-ZÉÈÀ][a-zéèêàçïî]{2,}',x): C['majuscule écartée']+=1; continue
            if re.search(r'@|\d{4,}|www',x) or len(x)<6: C['court ou donnée']+=1; continue
            L.append([x,html.escape(x,quote=False)]); C['lignes']+=1
r.shuffle(L); L=L[:len(L)//20*20]; json.dump(L,open(os.environ['TRAVAIL']+'/lignes.json','w'),ensure_ascii=False); print(C,len(S),'élèves')
