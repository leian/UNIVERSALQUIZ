# Lignes composées à partir de caractères isolés manuscrits (BHMSDS, MIT). Les 20 % derniers numéros de chaque signe servent au test seulement.
import os; TR=os.environ["TRAVAIL"].rstrip("/")+"/"
import cv2,numpy as np,glob,random,pickle,sys
def charger():
    G={}
    for f in sorted(glob.glob(TR+'n3/bh/*/symbols/*.png')):
        k,i=f.split('/')[-1][:-4].rsplit('-',1); g=255-cv2.imread(f,cv2.IMREAD_GRAYSCALE) if False else cv2.imread(f,cv2.IMREAD_GRAYSCALE)
        if g.mean()>127: g=255-g
        ys=np.where(g.max(1)>60)[0]; xs=np.where(g.max(0)>60)[0]
        if len(ys)<2 or len(xs)<1: continue
        G.setdefault(k,[]).append((int(i),g[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]))
    return G
class Main: # une « main » : taille, épaisseur, inclinaison communes à la ligne
    def __init__(s,G,part,r):
        s.r=r;s.G={k:[g for i,g in v if (i>=1200)==(part=='test')] for k,v in G.items()};s.h=r.uniform(26,40);s.ep=r.random()
    def sig(s,k,h,w=None):
        g=s.r.choice(s.G[k]); h=max(3,int(h)); W=max(2,int(w if w else g.shape[1]*h/g.shape[0]*s.r.uniform(.85,1.1))); return cv2.resize(g,(W,h),interpolation=cv2.INTER_CUBIC)
    def boite(s,c,e): # -> (image, position verticale du centre par rapport au milieu)
        r=s.r;h=s.h*e
        if c.isdigit(): return s.sig(c,h*r.uniform(.9,1.1)),r.uniform(-.06,.06)*h
        if c in'xyzw': return s.sig(c,h*.68),h*(.16 if c!='y' else .28)
        if c=='×': return s.sig('x',h*.55),0
        if c=='+': return s.sig('plus',h*.6),0
        if c=='-': return s.sig('minus',h*.1+1,h*.55),0
        if c=='/': return s.sig('slash',h*1.15),0
        if c in',.': return s.sig('dot',h*.13) if c=='.' else s.sig('slash',h*.3),h*(.45 if c=='.' else .5)
        if c=='·': return s.sig('dot',h*.14),0
        a,b=s.sig('minus',h*.1+1,h*.55),s.sig('minus',h*.1+1,h*.55); d=s.sig('dot',h*.14)
        if c=='=': L=[(a,-h*.14),(b,h*.14)]
        elif c==':': L=[(d,-h*.2),(s.sig('dot',h*.14),h*.2)]
        elif c=='÷': L=[(d,-h*.27),(a,0),(s.sig('dot',h*.14),h*.27)]
        elif c=='<' or c=='>':
            T=np.zeros((int(h*.6),int(h*.5)),np.uint8);p=[(T.shape[1]-4,4),(4,T.shape[0]//2),(T.shape[1]-4,T.shape[0]-4)];j=lambda q:(q[0]+r.randint(-2,2),q[1]+r.randint(-3,3)); cv2.polylines(T,[np.array([j(q) for q in p])],False,255,r.choice([2,3]),cv2.LINE_AA); return (T if c=='<' else T[:,::-1].copy()),0
        H=int(h*1.0);W=max(i.shape[1] for i,_ in L)+2;T=np.zeros((H,W),np.uint8)
        for i,y in L: y0=int(H/2+y-i.shape[0]/2);x0=(W-i.shape[1])//2;T[y0:y0+i.shape[0],x0:x0+i.shape[1]]=np.maximum(T[y0:y0+i.shape[0],x0:x0+i.shape[1]],i)
        return T,0
    def ligne(s,t,e=1.):
        r=s.r;B=[];x=0;i=0
        SU=dict(zip('⁰¹²³⁴⁵⁶⁷⁸⁹','0123456789'))
        while i<len(t):
            c=t[i]
            if c==' ': x+=int(s.h*e*r.uniform(.25,.6));i+=1;continue
            if c=='\x01': # fraction superposée \x01num\x02den\x03
                j=t.index('\x02',i);k=t.index('\x03',j);n,d=s.ligne(t[i+1:j],e*.72),s.ligne(t[j+1:k],e*.72);W=max(n.shape[1],d.shape[1])+r.randint(4,12);bar=s.sig('minus',max(3,s.h*.08),W);g=r.randint(3,7);T=np.zeros((n.shape[0]+d.shape[0]+bar.shape[0]+2*g,W),np.uint8);T[:n.shape[0],(W-n.shape[1])//2:][:,:n.shape[1]]=n;yb=n.shape[0]+g;T[yb:yb+bar.shape[0]]=bar;T[yb+bar.shape[0]+g:,(W-d.shape[1])//2:][:,:d.shape[1]]=d;im,y=T,(T.shape[0]/2-(yb+bar.shape[0]/2));i=k+1
            elif c in SU: im,_=s.boite(SU[c],e*.58);y=-s.h*e*.5;i+=1
            else: im,y=s.boite(c,e);i+=1
            B.append((x,y,im));x+=im.shape[1]+int(s.h*e*r.uniform(.04,.2))
        a=min(y-im.shape[0]/2 for _,y,im in B);b=max(y+im.shape[0]/2 for _,y,im in B);T=np.zeros((int(b-a)+3,x+2),np.uint8)
        for X,y,im in B: y0=int(y-im.shape[0]/2-a);q=T[y0:y0+im.shape[0],X:X+im.shape[1]];np.maximum(q,im[:q.shape[0],:q.shape[1]],out=q)
        return T
def texte(r):
    N=r.randint;n=lambda:str(N(0,99)) if r.random()<.5 else str(N(100,9999)) if r.random()<.5 else f'{N(0,99)},{N(0,99)}'
    def te():
        k=r.random()
        if k<.58: return (n(),)*2
        if k<.82: a,b=str(N(1,30)),str(N(2,99));return f'{a}/{b}',f'\x01{a}\x02{b}\x03' if r.random()<.8 else f'{a}/{b}'
        if k<.93: q=r.choice(['x','y','z','10',str(N(2,15))])+r.choice('²²²³³⁴⁵⁶');return q,q
        q=r.choice(['x','y','2x','3y','5z','7x']);return q,q
    if r.random()<.25: a=n() if r.random()<.6 else str(N(10**4,10**7));return a,a
    L=[te()]
    for _ in range(r.choice([0,1,1,2,2])): o=r.choice('++--××÷:·');L+=[(o,o),te()]
    if r.random()<.7: o=r.choice('====<>');L+=[(o,o),te()]
    return ' '.join(a for a,_ in L),' '.join(b for _,b in L)
def faire(G,part,N,graine):
    r=random.Random(graine);R=[]
    while len(R)<N:
        a,b=texte(r)
        if len(a)>40: continue
        g=255-Main(G,part,r).ligne(b); m=int(g.shape[0]*r.uniform(.05,.3))+2; g=cv2.copyMakeBorder(g,m,m,5,5,cv2.BORDER_CONSTANT,value=255); g=(255-(255-g.astype(np.float32))*r.uniform(.55,1)).astype(np.uint8); W=int(g.shape[1]*80/g.shape[0])
        if W<=1400: R.append(('bhmsds',part+str(len(R)),cv2.resize(g,(max(8,W),80),interpolation=cv2.INTER_AREA if g.shape[0]>80 else cv2.INTER_CUBIC),a))
    return R
if __name__=='__main__':
    G=charger(); A=faire(G,'appr',9000,5); T=faire(G,'test',400,6); pickle.dump(A,open(TR+'n3/bh-appr.pkl','wb')); pickle.dump(T,open(TR+'n3/bh-test.pkl','wb')); print(len(A),[x[3] for x in A[:20]])
    S=pickle.load(open(TR+'n3/synmath.pkl','rb')); H=[]
    for g in [x[2] for x in A[:14]]+[x[0] for x in S[:14]]: f=np.full((84,1100),255,np.uint8);g=g[:,:1100];f[:80,:g.shape[1]]=g;H.append(f)
    print([x[1] for x in S[:14]]);cv2.imwrite(TR+'p4.png',np.hstack([np.vstack(H[:14]),np.vstack(H[14:])]))
