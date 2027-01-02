# Greetings From! (CC BY-SA 4.0) : lignes d'adresse corrigées par un humain (ni * ni @ ni #) ; images = zones d'adresse, à découper en lignes
import pyarrow.parquet as pq,json,os,io,re,collections; from PIL import Image
T=pq.read_table('gf.parquet',columns=['card_index','image','gt_lines','gt_country','gt_city','gt_text']).to_pylist(); os.makedirs('gf/pages',exist_ok=True); os.makedirs('gf/j',exist_ok=True); os.makedirs('gf/l',exist_ok=True)
FR=re.compile(r"(?i)\b(monsieur|madame|mademoiselle|mr|mme|mlle|melle|rue|avenue|place|boulevard|bd|chez|france|belgique|bruxelles|paris|liège|anvers|gand|près|par|seine|loire|nord|calais|luxembourg|à|famille|hôtel|château|docteur)\b")
NL=re.compile(r"(?i)\b(straat|holland|nederland|heer|mej|mevr|familie|fam|herrn|frau|strasse|deutschland|england|road|street|london|den)\b|straat|laan\b|str\.")
P=[];X={};C=collections.Counter()
for t in T:
    a=' '.join(t['gt_lines']); f=len(FR.findall(a)); e=len(NL.findall(a)); C['fr' if f>e else 'autre']+=1
    if not f>e: continue
    i='g%03d'%t['card_index']; b=t['image']['bytes']; im=Image.open(io.BytesIO(b)).convert('RGB'); im.save(f'gf/pages/{i}.jpg',quality=95); P.append(dict(id=i,fichier=i+'.jpg',lettre=i,main=i))
    X[i]=[[l.strip().replace('’',"'"),0] for l in t['gt_lines'] if l.strip() and l[0] not in '*@' and '#' not in l]; C['lignes corrigées']+=len(X[i]); C['taille']+=im.size[0]
json.dump(P,open('gf/pages.json','w')); json.dump(X,open('gf/textes.json','w'),ensure_ascii=False); print(C)
