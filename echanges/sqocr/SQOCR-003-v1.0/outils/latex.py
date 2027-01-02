# LaTeX de MathWriting -> texte en ligne, sous-ensemble des programmes du primaire au lycée. None = hors sous-ensemble.
import re
SUP=dict(zip('0123456789','⁰¹²³⁴⁵⁶⁷⁸⁹')); SY={'\\times':'×','\\div':'÷','\\cdot':'·','\\le':'≤','\\leq':'≤','\\ge':'≥','\\geq':'≥','\\ne':'≠','\\neq':'≠','\\approx':'≈','\\%':'%','\\pi':'π','\\alpha':'α','\\beta':'β','\\theta':'θ','\\Delta':'Δ','\\circ':'°','\\rightarrow':'→','\\infty':'∞'}
TOK=re.compile(r'\\[a-zA-Z]+|\\.|[{}^_]|[^\\{}^_\s]')
class Hors(Exception): pass
def groupe(T,i):
    if i>=len(T): raise Hors
    if T[i]=='{':
        s,i=suite(T,i+1)
        if i>=len(T) or T[i]!='}': raise Hors
        return s,i+1
    s,j=atome(T,i); return s,j
def par(s): return s if re.fullmatch(r'[0-9.,]+|[A-Za-zπα-ω]|[0-9.,]*[a-zA-Zπ]|\([^()]*\)|[a-zA-Z][²³]',s) else '('+s+')'
def atome(T,i):
    t=T[i]
    if t=='\\frac': a,i=groupe(T,i+1); b,i=groupe(T,i); return par(a)+'/'+par(b),i
    if t=='\\sqrt':
        if i+1<len(T) and T[i+1]=='[': raise Hors
        a,i=groupe(T,i+1); return '√'+par(a),i
    if t in SY: return SY[t],i+1
    if t[0]=='\\' or t in '}^_': raise Hors
    if t=='{': return groupe(T,i)
    if not re.fullmatch(r'[0-9A-Za-z+\-=<>(),.:;/%!|]',t): raise Hors
    return t,i+1
def suite(T,i):
    o=''
    while i<len(T) and T[i]!='}':
        if T[i]=='^':
            a,i=groupe(T,i+1); o+=''.join(SUP[c] for c in a) if re.fullmatch('[0-9]+',a) else a if a=='°' else '^'+(a if re.fullmatch('-?[0-9A-Za-z]+',a) else '('+a+')')
        elif T[i]=='_': raise Hors
        else: a,i=atome(T,i); o+=a
    return o,i
def convertir(l):
    if '\\begin' in l or len(l)>90: return None
    try:
        T=TOK.findall(l); s,i=suite(T,0)
        if i!=len(T) or not s: return None
    except Hors: return None
    s=re.sub(r'([=<>≤≥≠≈×÷→])',r' \1 ',s); s=re.sub(r'(?<=[0-9A-Za-z)²³π%])\s*([+\-])\s*(?=[0-9A-Za-z(√π])',r' \1 ',s); s=re.sub(r'\^\(\s*(.*?)\s*\)',lambda m:'^('+m[1].replace(' ','')+')',s)
    return re.sub(r'\s+',' ',s).strip()
def scolaire(s): # ce qu'un cahier du CP au lycée peut contenir : au moins un chiffre ou un signe
    return 1<len(s)<=45 and bool(re.search(r'[0-9=+×÷<>≤≥√%/²³]',s)) and len(re.findall(r'[A-Za-z]',s))<=8 and not re.search(r'[!|α-ωΔ∞;](?<!π)',s)
if __name__=='__main__':
    for l in ['\\frac{1}{2}x^{2}','7-5\\sqrt{2}=-0.07','(n+1)^{2}-n^{2}','\\frac{40}{3}\\times\\frac{201}{16}','x^{-1}','x_{1}','45^{\\circ}','\\frac{n\\cdot(n-1)}{2}','1/2\\ne2/1']: print(l,'->',convertir(l))
