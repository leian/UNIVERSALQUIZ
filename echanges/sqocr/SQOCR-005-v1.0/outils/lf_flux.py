# Une seule demande : l'archive est lue au fil de l'eau, seuls les dossiers choisis sont gardés (lot/*.pkl), le reste est jeté.
import sys; sys.argv=['x']; 
import prep as q; from prend import *; import os,pickle,subprocess,struct,time
B=[]
for t in q.ch:
    c='lot/%08x.pkl'%zlib.crc32(t[3].encode())
    if os.path.exists(c): continue
    k=[i for i in q.V[t[3]] if i.filename.endswith('.xml')]+t[4]; lo=min(i.header_offset for i in k); f=max(k,key=lambda i:i.header_offset)
    B.append((lo,f.header_offset+30+len(f.filename.encode())+200+f.compress_size,t,c))
B.sort(key=lambda b:b[0]); print(len(B),'dossiers',flush=True); pos=0; p=None; t0=time.time(); dem=0
class Z: d=b'';a=0
def tr(a,b): assert Z.a<=a and b<=Z.a+len(Z.d); return Z.d[a-Z.a:b-Z.a]
import prend; prend.tranche=tr
def lire(n,garde):
    o=[]
    while n>0:
        d=p.stdout.read(min(n,1<<20))
        if not d: return None
        n-=len(d); garde and o.append(d)
    return b''.join(o)
os.makedirs('lot',exist_ok=True); i=0
while i<len(B) and dem<40:
    a,b,t,c=B[i]
    if p is None: dem+=1; p=subprocess.Popen(['/usr/bin/curl','-sL','-f','-r',f'{a}-',URL_],stdout=subprocess.PIPE); pos=a
    if a<pos: # deux dossiers imbriqués
        if a>=Z.a and b<=Z.a+len(Z.d): d=True
        else: p.kill(); p=None; continue
    else:
        d=lire(a-pos,False); d=lire(b-a,True) if d is not None else None
        if d is None: p.kill(); p=None; print('coupure, attente',i,dem,flush=True); time.sleep(90); continue
        Z.a=a; Z.d=d; pos=b
    try: pickle.dump(q.tel0(t),open(c,'wb'))
    except Exception as e: print('échec',c,repr(e)[:80],flush=True)
    i+=1
    if i%20==0: print(i,round(pos/1e9,2),'Go',round(time.time()-t0),'s',flush=True)
p and p.kill(); print('FIN',i)
