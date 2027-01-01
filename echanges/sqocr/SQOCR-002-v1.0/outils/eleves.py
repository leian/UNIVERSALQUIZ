# Un élève (ou groupe) = un identifiant ; répartition fixée avant toute mesure.
# Les noms de dossiers d'ÉMA (noms de personnes) sont remplacés ici par une empreinte.
import re,hashlib
SERIES={'36705c26a2':'A','2d1ec54fe2':'B','4710d731d8':'C','dabeca8128':'D','fc202d651e':'E'}
serie=lambda t:SERIES.get(hashlib.sha256(re.split(r'[ _-]',t)[0].lower().encode()).hexdigest()[:10],'F')
def eleve(c):
    t,s,i=c; k=serie(t)
    if k=='A': return 'A-6e-'+i
    if k=='B': return ('B-2de-' if re.match(r'\S+ 1',t) else 'B-1re-')+i
    if k=='C': return 'C'+t[-1]+'-3e-'+i
    if k=='D': return 'D'+t[8]+'-'+s+'-'+i
    if k=='E': return 'E'+s[:2]+'-'+('CM1CM2' if s=='G4' else 'CM2')+'-'+i
    return 'F-'+('6e' if 'I 1' in t else '5e')+(t[-1] if 'I 1' in t else s[-1])+'-'+i
def part(e):
    k,n,i=e.split('-'); m=int(i[1:])
    if k=='C2' or k=='EG4' or (k=='B' and n=='2de') or (k[0]=='D' and m in(5,9)) or (k=='A' and m in(5,9,17)): return 'final'
    if k=='C1' or (k[0]=='D' and m in(3,10)) or (k[0] in'AEB' and m%7==3): return 'validation'
    return 'apprentissage'
niveau=lambda e:e.split('-')[1]
TYPES={'0070':'123','0071':'12','0072':'12','0073':'123','0075':'12','0079':'1','0080':'12','0081':'12','0082':'12','0083':'12','0086':'12','0087':'12','0088':'12','0089':'1'} # pages dactylographiées
dactylo=lambda p:p[:4] in TYPES and p[-1] in TYPES[p[:4]]
