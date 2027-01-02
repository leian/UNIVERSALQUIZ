# Partage par scripteur : mains mises de côté (validation), reste en apprentissage. Format lu par train8c : (source, main, image 80 px, texte)
import pickle,sys,collections,zlib
k,src=sys.argv[1:3]; R=pickle.load(open(src,'rb')); n=collections.Counter(r['main'] for r in R)
M=sorted(n); cote={m for m in M if zlib.crc32((k+m).encode())%100<(20 if len(M)<40 else 12)}
if k=='c14': cote={'c05','c12','c16'} # trois scripteurs peu fournis : 17 mains en tout
a=[(k,r['main'],r['g'],r['t']) for r in R if r['main'] not in cote]; v=[(k,r['main'],r['g'],r['t']) for r in R if r['main'] in cote]
pickle.dump(a,open(f'/tmp/cp/{k}-appr.pkl','wb')); pickle.dump(v,open(f'/tmp/cp/{k}-val.pkl','wb')); print(k,'apprentissage',len(a),len(M)-len(cote),'mains ; validation',len(v),len(cote),'mains')
