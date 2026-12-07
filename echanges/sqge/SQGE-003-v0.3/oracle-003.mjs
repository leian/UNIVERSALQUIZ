/* SQGE-003 — oracle indépendant, CC BY-NC 4.0 SoccaQuiz (leian).
   Ne lit que la ligne, ne charge ni prototype ni catalogue. */
function oracle(ligne){
 if(typeof ligne!=="string")return false;
 const f=ligne.split("|"),[type,q,rep]=f;if(typeof q!=="string")return false;
 let m,v,exp,unit="",faux=[];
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
 }else return false;
 if(f[f.length-1]!==exp)return false;
 if(type==="N")return f.length===5&&rep===String(v)+unit&&f[3]==="0";
 return type==="Q"&&f.length===6&&rep===String(v)&&f.slice(2,5).every(x=>/^\d+$/.test(x))&&new Set(f.slice(2,5)).size===3&&f.slice(3,5).every(x=>faux.includes(+x)&&+x!==v);
}
export {oracle};
