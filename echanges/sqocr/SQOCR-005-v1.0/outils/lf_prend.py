# prend(nom de dossier) : télécharge d'un coup le dossier d'une lettre (fichiers voisins dans l'archive)
import pickle,subprocess,struct,zlib,time
URL_="https://zenodo.org/api/records/5810596/files/data.zip/content"
from types import SimpleNamespace as NS
L=sorted([NS(filename=a,header_offset=b,compress_size=c,file_size=d,compress_type=e) for a,b,c,d,e in pickle.load(open('/tmp/cp/lf/liste2.pkl','rb'))],key=lambda i:i.header_offset)
T0=[0,8]
def tranche(a,b): # une demande à la fois, rythme ralenti quand le serveur répond 429
    for k in range(12):
        time.sleep(max(0,T0[0]+T0[1]-time.time())); p=subprocess.run(['/usr/bin/curl','-sL','-w','%{stderr}%{http_code}','-m','100','-r',f'{a}-{b-1}',URL_],capture_output=True); T0[0]=time.time(); d=p.stdout
        if len(d)==b-a: return d
        print('attente',p.stderr[-3:],flush=True); time.sleep(75)
    raise IOError
def extrait(infos): # fichiers voisins
    a=infos[0].header_offset; f=infos[-1]; b=f.header_offset+30+len(f.filename.encode())+200+f.compress_size; d=tranche(a,b); o={}
    for i in infos:
        p=i.header_offset-a; n,e=struct.unpack('<HH',d[p+26:p+30]); q=p+30+n+e; x=d[q:q+i.compress_size]; x=x if i.compress_type==0 else zlib.decompress(x,-15); assert len(x)==i.file_size,i.filename; o[i.filename.split('/')[-1]]=x
    return o
