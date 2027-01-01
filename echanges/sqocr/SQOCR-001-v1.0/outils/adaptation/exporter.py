"""Usage : exporter.py poids.pt sortie.onnx (puis ../compacter-poids.py). Hauteur de ligne fixée à 80 points."""
import sys,torch.nn.functional as F
from mesure import *; import ppk.backbone as B, onnxruntime as ort
n=modele(); n.load_state_dict(torch.load(sys.argv[1])); n.eval(); H=80; K={}
o=F.avg_pool2d
def sonde(x,kernel_size,**k): K['k']=tuple(int(v) for v in kernel_size); return o(x,K['k'],**k)
B.F=type('F',(),{**{a:getattr(F,a) for a in dir(F) if not a.startswith('__') and callable(getattr(F,a))},'avg_pool2d':None}); B.F.avg_pool2d=staticmethod(sonde)
with torch.no_grad(): n.forward_train(torch.rand(1,3,H,256))
k=K['k']; print('noyau',k); B.F.avg_pool2d=staticmethod(lambda x,kernel_size,**z:o(x,k,**z))
class S(torch.nn.Module):
    def __init__(s): super().__init__(); s.n=n
    def forward(s,x): return s.n.forward_train(x)[0].softmax(1).squeeze(2)
w=S().eval(); torch.onnx.export(w,(torch.rand(1,3,H,400),),sys.argv[2],input_names=['image'],output_names=['probas'],dynamic_axes={'image':{3:'l'},'probas':{2:'t'}},opset_version=17,dynamo=False)
s=ort.InferenceSession(sys.argv[2])
for L in(300,777):
    x=torch.rand(1,3,H,L)
    with torch.no_grad(): print(L,abs(w(x).numpy()-s.run(None,{'image':x.numpy()})[0]).max())
