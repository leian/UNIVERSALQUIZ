# CER et WER sur les mains mises de côté des lettres et cartes anciennes. usage : ev_anciens.py poids…
import sys,pickle; W=sys.argv[1:]; sys.argv=['ev_ema.py','validation']; from ev_ema import *
J={k:pickle.load(open(f'/tmp/cp/{k}-val.pkl','rb')) for k in('c14','lf','tb','gf') if __import__('os').path.exists(f'/tmp/cp/{k}-val.pkl')}
for nom in W:
    n=charge(nom); o=[]
    for k,Z in J.items():
        Z=sorted(Z,key=lambda z:z[2].shape[1]); R=lire_tout(n,[z[2] for z in Z]); e=[0,0,0,0]
        for z,r in zip(Z,R): a,b=N(r),N(z[3]); e[0]+=Lv.distance(a,b); e[1]+=len(b); e[2]+=Lv.distance(a.split(),b.split()); e[3]+=len(b.split())
        o.append(f'{k} ({len(Z)} lignes, {len({z[1] for z in Z})} mains) {e[0]/e[1]:.3f} / {e[2]/e[3]:.3f}')
    print(nom,' | '.join(o),flush=True)
