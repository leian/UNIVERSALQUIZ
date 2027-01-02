# 9 000 lignes de maths et de sciences du primaire au lycée, écrites ensuite avec des polices manuscrites libres
import os; TR=os.environ["TRAVAIL"].rstrip("/")+"/"
import random,json; r=random.Random(3); N=lambda a,b:r.randint(a,b)
def esp(n): return f'{n:,}'.replace(',',' ') if n>9999 or r.random()<.5 else str(n)
def nb():
    k=r.random()
    return esp(N(0,99)) if k<.45 else esp(N(100,9999)) if k<.65 else esp(N(10000,999999)) if k<.72 else f'{N(0,99)},{N(1,99)}' if k<.92 else f'{N(0,9)},{N(1,999):03d}'
def fr():
    a,b=N(1,20),r.choice([2,3,4,5,6,7,8,9,10,12,15,20,100]); return (f'{a}/{b}',f'<b class="f"><u>{a}</u><u>{b}</u></b>') if r.random()<.75 else (f'{a}/{b}',f'{a}/{b}')
S=lambda s:(s,s)
SUP='⁰¹²³⁴⁵⁶⁷⁸⁹'
def puis():
    b=r.choice(['x','a','n','10',str(N(2,12)),'r','c','(x + 1)']); e=r.choice([2,2,2,3,3,N(4,9)]); return b+SUP[e],f'{b}<sup>{e}</sup>'
UN=['cm','m','km','mm','dm','kg','g','mg','L','cL','mL','h','min','s','€','%','°C','°','cm²','m²','km²','cm³','m³','dm³','km/h','m/s','V','A','Ω','W','N','J','Hz','ha','t','kWh']
UN=[u for u in UN if u!='Ω']
def mes(): u=r.choice(UN); n=nb(); s=n+('' if u=='°' or r.random()<.15 else ' ')+u; return s,s.replace('²','<sup>2</sup>').replace('³','<sup>3</sup>')
def terme():
    k=r.random(); return S(nb()) if k<.5 else fr() if k<.72 else puis() if k<.84 else S(r.choice(['x','y','2x','3x','5a','ab','n','-'+str(N(1,20)),'(-'+str(N(1,20))+')','√'+str(N(2,99)),'π']))
OP=['+','+','-','-','×','×','÷',':']; CMP=['=','=','=','=','<','>','≤','≥','≠','≈']
def j(L,s=' '): return s.join(a for a,_ in L),s.join(b for _,b in L)
def expr():
    L=[terme()]
    for _ in range(r.choice([0,1,1,1,2,2,3])): L+=[S(r.choice(OP)),terme()]
    if r.random()<.75: L+=[S(r.choice(CMP)),terme()]
    return j(L)
PH=['Le périmètre du carré est {m}.','L\'aire du rectangle mesure {m}.','Il ne faut pas confondre {e}','La masse est de {m}.','On mesure {m} et {m}.','Donc {e}','Je calcule : {e}','Exemple : {e}','La température est de {m}.','Un angle droit mesure 90°.','Ce nombre n\'est pas divisible par {n}.','{n} n\'est pas un multiple de {n}.','Le triangle ABC n\'a aucun angle droit.','La vitesse est de {m}.','{n} habitants en {d}','En {d}, {n} soldats','du {n1} juillet {d}','Le {n1} mars {d}','{n1} h {n2}','{n1} h {n2} min','Le volume du cube : {m}','Réponse : {m}','Ex {n1} p. {n2}','a) {e}','b) {e}','{n1}) {e}','AB = {m}','d = {m}','V = {m}','P = 2 × (L + l)','A = L × l','A = π × r²','P = m × g','U = R × I','v = d/t','H₂O','CO₂ + H₂O','O₂ et CO₂','6 CO₂ + 6 H₂O','Le pH est égal à {n1}.','a² + b² = c²','(a + b)² = a² + 2ab + b²','f(x) = {n1}x + {n2}','{f} de {n}','Les {f} de {m}','{m} = {m}','{m} < {m}','{m} > {m}','{n} ≠ {n}','moins de {m}, jamais plus','ni {n} ni {n}','{n1}% de {n}','arrondi au dixième : {n}']
def phrase():
    p=r.choice(PH);a=b=p
    while '{' in a:
        i=a.index('{');k=a[i+1:a.index('}',i)]
        x=mes() if k=='m' else expr() if k=='e' else S(nb()) if k=='n' else S(str(N(1000,2026))) if k=='d' else fr() if k=='f' else S(str(N(1,31))) if k=='n1' else S(f'{N(0,59):02d}')
        a=a.replace('{'+k+'}',x[0],1);b=b.replace('{'+k+'}',x[1],1)
    return a,b.replace('₂','<sub>2</sub>')
L=[]
while len(L)<9000:
    a,b=(expr() if r.random()<.45 else phrase())
    if 1<len(a)<=52: L.append([a,b.replace('< ','&lt; ')])
json.dump(L,open(TR+'n3/lignes3.json','w'),ensure_ascii=False); print(L[:14])
