import os; TR=os.environ["TRAVAIL"].rstrip("/")+"/"
import sys,json,importlib.util,types,torch
from safetensors.torch import load_file
R=TR+'kr/kraken/lib/ppocr/'
pk=types.ModuleType('ppk'); pk.__path__=[R]; sys.modules['ppk']=pk
for n in('backbone','necks','heads','network'):
    s=importlib.util.spec_from_file_location('ppk.'+n,R+n+'.py'); m=importlib.util.module_from_spec(s); sys.modules['ppk.'+n]=m; s.loader.exec_module(m)
from ppk.network import build_recognizer
C=TR+'composants/'
A0=json.load(open(C+'codec-htr.json'))['caracteres']; A=json.load(open(C+'alphabet-htr.json'))
import os
if os.environ.get('ALPHA3'): # trois signes ajoutés en fin d'alphabet : ≤ ≥ et la barre de ≠ ; anciens poids complétés au chargement
    A=A+['≤','≥','\u0338']; _L=torch.load
    def _charge(*a,**k):
        d=_L(*a,**k)
        if isinstance(d,dict) and 'head.fc.bias' in d and d['head.fc.bias'].numel()==len(A)-3:
            q=[A.index(c) for c in '<>=']; d['head.fc.weight']=torch.cat([d['head.fc.weight'],d['head.fc.weight'][q]]); d['head.fc.bias']=torch.cat([d['head.fc.bias'],d['head.fc.bias'][q]-4])
        return d
    torch.load=_charge
def modele():
    sd={k.split('.nn.',1)[1]:v for k,v in load_file(TR+'inria/small.safetensors').items()}
    cols=[0]+[A0[c] if c in A0 else A0[{'≤':'<','≥':'>'}[c]] for c in A[1:]]
    for k in('head.fc.weight','head.fc.bias'): sd[k]=sd[k][cols]
    n=build_recognizer('small',len(A)); print(n.load_state_dict(sd,strict=True)); return n
if os.environ.get('PETIT'): # petit lecteur indépendant, appris de zéro : environ 1 million de paramètres
    from torch import nn
    def cb(a,b,k=3,s=1,g=1): return nn.Sequential(nn.Conv2d(a,b,k,s,k//2,groups=g,bias=False),nn.BatchNorm2d(b),nn.Hardswish())
    class Bloc(nn.Module):
        def __init__(s,a,b,st): super().__init__(); s.f=nn.Sequential(cb(a,a,3,st,a),cb(a,b,1),cb(b,b,3,1,b),cb(b,b,1)); s.r=a==b and st==1
        def forward(s,x): y=s.f(x); return x+y if s.r else y
    class Ligne(nn.Module):
        def __init__(s,c): super().__init__(); s.f=nn.Sequential(nn.Conv1d(c,c,9,padding=4,groups=c,bias=False),nn.BatchNorm1d(c),nn.Conv1d(c,2*c,1),nn.Hardswish(),nn.Conv1d(2*c,c,1))
        def forward(s,x): return x+s.f(x)
    class Petit(nn.Module):
        def __init__(s,nc):
            super().__init__(); s.c=nn.Sequential(cb(1,24,3,2),Bloc(24,48,1),Bloc(48,48,1),Bloc(48,80,2),Bloc(80,80,1),Bloc(80,128,2),Bloc(128,128,1),Bloc(128,160,(2,1)),Bloc(160,160,1))
            s.h=nn.Sequential(nn.Conv2d(160,192,(5,1),bias=False),nn.BatchNorm2d(192),nn.Hardswish()); s.l=nn.Sequential(*[Ligne(192) for _ in range(5)]); s.t=nn.Conv1d(192,nc,1)
        def forward(s,x): return s.t(s.l(s.h(s.c(x[:,:1])).squeeze(2)))
        def forward_train(s,x,ln=None):
            o=s(x); return o.unsqueeze(2),None if ln is None else (-(-ln//8)).clamp(max=o.shape[2]),None
    def modele(): n=Petit(len(A)); return n
