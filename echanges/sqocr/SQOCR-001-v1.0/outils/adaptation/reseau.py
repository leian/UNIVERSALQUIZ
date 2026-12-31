"""Modèle PP-OCRv6 small HTR (kraken, Apache-2.0) en PyTorch, tête réduite aux 173 classes françaises."""
import os; TR=os.environ['TRAVAIL'].rstrip('/')+'/'; LOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/'
import sys,json,importlib.util,types,torch
from safetensors.torch import load_file
R=TR+'kraken/lib/ppocr/'
pk=types.ModuleType('ppk'); pk.__path__=[R]; sys.modules['ppk']=pk
for n in('backbone','necks','heads','network'):
    s=importlib.util.spec_from_file_location('ppk.'+n,R+n+'.py'); m=importlib.util.module_from_spec(s); sys.modules['ppk.'+n]=m; s.loader.exec_module(m)
from ppk.network import build_recognizer
C=LOT+'prototype/composants/'
A0=json.load(open(C+'codec-htr.json'))['caracteres']; A=json.load(open(C+'alphabet-htr.json'))
def modele():
    sd={k.split('.nn.',1)[1]:v for k,v in load_file(TR+'small.safetensors').items()}
    cols=[0]+[A0[c] for c in A[1:]]
    for k in('head.fc.weight','head.fc.bias'): sd[k]=sd[k][cols]
    n=build_recognizer('small',len(A)); print(n.load_state_dict(sd,strict=True)); return n
