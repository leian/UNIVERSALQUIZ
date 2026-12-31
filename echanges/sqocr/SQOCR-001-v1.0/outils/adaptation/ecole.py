"""Ajoute les photos de pages scolaires de School Notebooks EN (MIT)."""
import json,cv2,numpy as np,pickle; from corpus import ok,h80,bon,TR
R=[r for r in pickle.load(open(TR+'corpus.pkl','rb')) if r[0]!='ecole']; o=[]; B=TR+'tel/ec/'
for s in('train','val','test'):
    a=json.load(open(B+s+'.json')); G={}
    for x in a['annotations']: 
        if x['category_id'] in(0,1): G.setdefault((x['image_id'],x.get('group_id')),[]).append(x)
    im={i['id']:i['file_name'] for i in a['images']}; C={}
    for (i,g),L in G.items():
        if g is None or len(L)<2: continue
        if im[i] not in C: C={im[i]:cv2.imread(B+'images/'+im[i],0)}
        I=C[im[i]]
        if I is None: continue
        W=sorted([(np.array(x['segmentation'][0]).reshape(-1,2),(x['attributes'].get('translation') or '') if isinstance(x['attributes'],dict) else '') for x in L],key=lambda p:p[0][:,0].min())
        t=ok(' '.join(w for _,w in W)); 
        if not t or any(not w.strip() for _,w in W): continue
        P=np.vstack([p for p,_ in W]).astype(np.float32); c=np.array([p.mean(0) for p,_ in W]); k=np.polyfit(c[:,0],c[:,1],1)[0]
        if abs(k)>.35: continue
        q=np.arctan(k); Q=np.array([[np.cos(q),np.sin(q)],[-np.sin(q),np.cos(q)]]); Z=P@Q.T; x0,x1=Z[:,0].min()-4,Z[:,0].max()+4; y0,y1=np.percentile(Z[:,1],[2,98]); w,h=int(x1-x0),int(y1-y0)
        # deux lignes d'écriture prises dans un même groupe : écartées
        if h<20 or np.ptp(c@Q.T[:,1])>h*.45: continue
        M=np.array([[np.cos(q),-np.sin(q),x0*np.cos(q)-y0*np.sin(q)],[np.sin(q),np.cos(q),x0*np.sin(q)+y0*np.cos(q)]]); d=cv2.warpAffine(I,M,(w,h),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP)
        if bon(d,t): o.append(('ecole',str(int(''.join(filter(str.isdigit,im[i])))),h80(d),t))
pickle.dump(R+o,open(TR+'corpus.pkl','wb')); print(len(o),'lignes',len({x[1] for x in o}),'pages'); H=np.full((84*8,1500),255,np.uint8)
for j,x in enumerate(o[5::len(o)//8][:8]): w=min(1500,x[2].shape[1]); H[84*j:84*j+80,:w]=x[2][:,:w]; print(x[3])
cv2.imwrite(TR+'apercu-ecole.png',H)
