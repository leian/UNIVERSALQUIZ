/* SQGE-004 — oracle indépendant, CC BY-NC 4.0 SoccaQuiz (leian).
   Ne lit que la ligne, ne charge ni prototype ni catalogue. */
function oracle(ligne){
 if(typeof ligne!=="string")return false;
 const f=ligne.split("|"),[type,q,rep]=f;if(typeof q!=="string")return false;
 let m,v,exp,unit="",faux=[],chiffre=false;
 if((m=q.match(/^Calcule : ([\d ]+) ([+−×÷]) ([\d ]+)$/))){
  const a=Number(m[1].replace(/ /g,"")),b=Number(m[3].replace(/ /g,"")),op=m[2];
  if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a<2||b<2)return false;
  if(op==="+"){v=a+b;faux=[a*b,a,2*a,v+1];}
  else if(op==="−"){if(a<b)return false;v=a-b;faux=[a+b,a,v+1];}
  else if(op==="×"){v=0;for(let j=0;j<b;j++)v+=a;faux=[a+b,v+a,v-a];}
  else {if(a%b)return false;v=0;for(let j=a;j>0;j-=b)v++;if(v<2)return false;faux=[a,b,v+1,v-1];}
  exp=q.slice(10)+" = "+String(v).replace(/\B(?=(\d{3})+(?!\d))/g," ")+".";
 }else if((m=q.match(/^Quel est le périmètre, en cm, d’un rectangle de longueur (\d+) cm et de largeur (\d+) cm \?$/))){
  const L=+m[1],l=+m[2];if(L<=l||l<2)return false;v=L+l+L+l;unit=" cm";exp="P = 2 × ("+L+" + "+l+") = "+v+" cm.";faux=[L+l,L*l,v-l];
 }else if((m=q.match(/^Quelle est l’aire, en cm², d’un rectangle de longueur (\d+) cm et de largeur (\d+) cm \?$/))){
  const L=+m[1],l=+m[2];if(L<=l||l<2)return false;v=0;for(let j=0;j<L;j++)v+=l;unit=" cm²";exp="A = "+L+" × "+l+" = "+v+" cm².";faux=[2*(L+l),L+l,v+l];
 }else if((m=q.match(/^Calcule la moitié de (\d+)\.$/))){
  const a=+m[1];if(a<2||a%2)return false;v=0;for(let j=0;j<a;j+=2)v++;exp=a+" ÷ 2 = "+v+".";faux=[a,2*a,v+1];
 }else if((m=q.match(/^Dans ([\d ]+), quel est le chiffre des (unités|dizaines|centaines) \?$/))){
  const s=m[1].replace(/ /g,""),r=["unités","dizaines","centaines"].indexOf(m[2]);if(r>=s.length||+s<10||+s>199)return false;
  v=Number(s[s.length-1-r]);const voisin=r+1<s.length?r+1:r-1;faux=[Number(s[s.length-1-voisin]),v+1,v-1,v<=7?v+2:v-2];chiffre=true;
  exp="Dans "+m[1]+", le chiffre des "+m[2]+" est "+v+".";
 }else if((m=q.match(/^Calcule le double de (\d+)\.$/))){
  const a=+m[1];if(a<2||a>121)return false;v=a+a;exp=a+" × 2 = "+v+".";faux=[a,a+a+a,v+1,v-1,v+2];
 }else if((m=q.match(/^Convertis (\d+) (m|cm|mm) en (m|cm|mm)\.$/))){
  const x=+m[1],u=m[2],c=m[3],pair=u+":"+c;
  const k={"m:cm":100,"cm:m":0.01,"cm:mm":10,"mm:cm":0.1}[pair];if(k===undefined||x<1)return false;
  v=k>=1?x*k:x/(k===0.01?100:10);if(!Number.isInteger(v))return false;
  unit=" "+c;exp=x+" "+u+" = "+v+" "+c+".";
  const autre={"m:cm":10,"cm:m":0.1,"cm:mm":100,"mm:cm":0.01}[pair];
  faux=[x,autre>=1?x*autre:x/(autre===0.01?100:10),v+1,v-1,v+2];
 }else return false;
 if(!chiffre)faux.push(v+1,v-1,v+2);
 if(f[f.length-1]!==exp)return false;
 if(type==="N")return f.length===5&&rep===String(v)+unit&&f[3]==="0";
 return type==="Q"&&f.length===6&&rep===String(v)&&f.slice(2,5).every(x=>/^\d+$/.test(x))&&new Set(f.slice(2,5)).size===3&&f.slice(3,5).every(x=>faux.includes(+x)&&+x!==v&&+x<=(chiffre?9:Math.max(2,2*v)))&&f.slice(3,5).some(x=>Math.abs(+x-v)<=Math.max(1,v/10));
}
export {oracle};
