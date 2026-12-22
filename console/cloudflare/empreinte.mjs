// Required Notice: Copyright 2026 leian (https://github.com/leian/UNIVERSALQUIZ)
// Licence PolyForm Noncommercial 1.0.0
// SHA-256 synchrone (FIPS 180-4) pour la page locale d'import : crypto.subtle est asynchrone. Vérifié contre node:crypto.
const K256=[],H256=[];
for(let n=2;K256.length<64;n++){
  let premier=true;for(let d=2;d*d<=n;d++)if(n%d===0){premier=false;break;}
  if(!premier)continue;
  const frac=x=>(x-Math.floor(x))*4294967296|0;
  if(H256.length<8)H256.push(frac(Math.sqrt(n)));
  K256.push(frac(Math.cbrt(n)));
}
export function sha256(texte){
  const o=new TextEncoder().encode(texte), bloc=new Uint8Array(Math.ceil((o.length+9)/64)*64), v=new DataView(bloc.buffer), h=[...H256], w=new Int32Array(64);
  bloc.set(o);bloc[o.length]=128;v.setUint32(bloc.length-8,Math.floor(o.length/536870912));v.setUint32(bloc.length-4,o.length<<3);
  const r=(x,n)=>x>>>n|x<<32-n;
  for(let p=0;p<bloc.length;p+=64){
    for(let i=0;i<16;i++)w[i]=v.getInt32(p+4*i);
    for(let i=16;i<64;i++){const x=w[i-15],y=w[i-2];w[i]=w[i-16]+(r(x,7)^r(x,18)^x>>>3)+w[i-7]+(r(y,17)^r(y,19)^y>>>10);}
    let [a,b,c,d,e,f,g,z]=h;
    for(let i=0;i<64;i++){
      const t1=z+(r(e,6)^r(e,11)^r(e,25))+(e&f^~e&g)+K256[i]+w[i]|0, t2=(r(a,2)^r(a,13)^r(a,22))+(a&b^a&c^b&c)|0;
      z=g;g=f;f=e;e=d+t1|0;d=c;c=b;b=a;a=t1+t2|0;
    }
    [a,b,c,d,e,f,g,z].forEach((x,i)=>{h[i]=h[i]+x|0;});
  }
  return h.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('');
}
