/* SQGE prototype 0.1 — SoccaQuiz (leian), CC BY-NC 4.0 */
const SQGE_MODELES = Object.freeze([
 {id:"maths-multiplication",version:1,matiere:"maths",formats:["Q","N"],min:2,max:12},
 {id:"maths-perimetre-rectangle",version:1,matiere:"maths",formats:["Q","N"],min:2,max:20},
 {id:"maths-aire-rectangle",version:1,matiere:"maths",formats:["Q","N"],min:2,max:20},
 {id:"maths-fraction-moitie",version:1,matiere:"maths",formats:["Q","N"],min:2,max:40}
]);
function sqgeGenerer(d){
 const fail=raison=>({statut:"non_couvert",raison,exercices:[]});
 if(!d||typeof d!=="object"||Object.keys(d).some(k=>!["modele","version","format","nombre","graine","min","max"].includes(k)))return fail("demande");
 const m=SQGE_MODELES.find(x=>x.id===d.modele&&x.version===d.version);
 if(!m||!m.formats.includes(d.format))return fail("modele_ou_format");
 if(!Number.isInteger(d.nombre)||d.nombre<1||d.nombre>20||!Number.isInteger(d.graine)||d.graine<0||d.graine>4294967295)return fail("parametres");
 const lo=d.min===undefined?m.min:d.min,hi=d.max===undefined?m.max:d.max;
 if(!Number.isInteger(lo)||!Number.isInteger(hi)||lo<m.min||hi>m.max||lo>hi)return fail("bornes");
 // PRNG explicite, reproductible ; ni Math.random, ni horloge.
 let state=d.graine>>>0;
 const tirage=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state*n/4294967296);};
 const pool=[];
 if(m.id==="maths-fraction-moitie"){for(let n=lo;n<=hi;n++)if(n%2===0)pool.push([n]);}
 else for(let a=lo;a<=hi;a++)for(let b=a;b<=hi;b++)pool.push([a,b]);
 if(pool.length<d.nombre)return fail("capacite");
 const exercices=[];
 for(let i=0;i<d.nombre;i++){
 const [a,b]=pool.splice(tirage(pool.length),1)[0];let q,v,exp,wrong;
 switch(m.id){
 case "maths-multiplication":q="Combien vaut "+a+" × "+b+" ?";v=a*b;exp=a+" × "+b+" = "+v+".";wrong=[a+b,v+a,v-a];break;
 case "maths-perimetre-rectangle":q="Quel est le périmètre, en cm, d'un rectangle de longueur "+b+" cm et de largeur "+a+" cm ?";v=2*(a+b);exp="P = 2 × ("+b+" + "+a+") = "+v+" cm.";wrong=[a+b,a*b,v+2,v-2];break;
 case "maths-aire-rectangle":q="Quelle est l'aire, en cm², d'un rectangle de longueur "+b+" cm et de largeur "+a+" cm ?";v=a*b;exp="A = "+b+" × "+a+" = "+v+" cm².";wrong=[2*(a+b),a+b,v+a,v+1];break;
 case "maths-fraction-moitie":q="Combien vaut la moitié de "+a+" ?";v=a/2;exp=a+" ÷ 2 = "+v+".";wrong=[a,v+1,v+2];break;
 default:return fail("modele");
 }
 const faux=Array.from(new Set(wrong.filter(x=>x!==v&&x>=0))).slice(0,2);
 if(d.format==="Q"&&faux.length!==2)return fail("distracteurs");
 const ligne=[d.format,q,String(v),...(d.format==="Q"?faux.map(String):["0"]),exp].join("|");
 exercices.push({modele:m.id,version:m.version,parametres:[a,...(b===undefined?[]:[b])],ligne});
 }
 return {statut:"candidat",raison:null,exercices};
}

export {SQGE_MODELES,sqgeGenerer};
