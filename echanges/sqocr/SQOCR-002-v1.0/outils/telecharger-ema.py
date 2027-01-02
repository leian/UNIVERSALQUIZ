import os,sys; TR=os.environ['TRAVAIL'].rstrip('/')+'/'; ICI=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[ICI,ICI+'/../../SQOCR-001-v1.0/outils/adaptation'] # $TRAVAIL : dossier de travail hors dépôt
import json,os,sys,urllib.parse,urllib.request,concurrent.futures as C,time
F=json.load(open(TR+'ema/arbre.json')); B="https://huggingface.co/datasets/datasets-CNRS/ema-ecrits-scolaires/resolve/main/"
def d(f):
    p=TR+'ema/'+f['path']
    if os.path.exists(p) and os.path.getsize(p)==f['size']: return 0
    os.makedirs(os.path.dirname(p),exist_ok=True)
    for i in range(6):
        try:
            open(p,'wb').write(urllib.request.urlopen(B+urllib.parse.quote(f['path']),timeout=90).read())
            if os.path.getsize(p)==f['size']: return 0
        except Exception as e: err=e; time.sleep(3+4*i)
    print('ECHEC',f['path'],err); return 1
with C.ThreadPoolExecutor(8) as x: print('echecs',sum(x.map(d,F)))
