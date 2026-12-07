
/* SQGE-002 — SoccaQuiz (leian), CC BY-NC 4.0. Candidat hors production. */
const INSTANTANE={"catalogue":"0.2","referentiel":"634be8a333a0ea10ad9f92513a222a43c9d9301d3bf7b79febdc18bf318249a8"};
const CATALOGUE={"version":"0.2","modeles":[{"id":"maths-multiplication","version":2,"matiere":"maths","notions":["multiplication"],"classes":[{"classe":"CE1","min":2,"max":5,"difficulte":"initiation","source":"cycle2"},{"classe":"CE2","min":2,"max":10,"difficulte":"entrainement","source":"cycle2"},{"classe":"CM1","min":2,"max":12,"difficulte":"consolidation","source":"cycle3"},{"classe":"CM2","min":2,"max":12,"difficulte":"consolidation","source":"cycle3"},{"classe":"6e","min":2,"max":12,"difficulte":"consolidation","source":"cycle3"}],"formats":["Q","N"],"parametres":{"min":{"min":2,"max":12},"max":{"min":2,"max":12}},"preconditions":["min<=max"],"capacite":"carre","source":"R:multiplication","explication":"{a} × {b} = {v}.","distracteurs":["addition","table-suivante","table-precedente"],"provenance":{"auteur":"SoccaQuiz (leian)","statut":"candidate","sources":[{"id":"cycle2","url":"https://www.education.gouv.fr/bo/2024/Hebdo41/MENE2415135A","usage":"verification_only","licence":"non-applicable"},{"id":"cycle3","url":"https://www.education.gouv.fr/bo/2025/Hebdo16/MENE2504620A","usage":"verification_only","licence":"non-applicable"}]},"licence":"CC-BY-NC-4.0"},{"id":"maths-perimetre-rectangle","version":2,"matiere":"maths","notions":["perimetre-rectangle"],"classes":[{"classe":"CM1","min":2,"max":10,"difficulte":"initiation","source":"cycle3"},{"classe":"CM2","min":2,"max":15,"difficulte":"entrainement","source":"cycle3"},{"classe":"6e","min":2,"max":20,"difficulte":"consolidation","source":"cycle3"}],"formats":["Q","N"],"parametres":{"min":{"min":2,"max":20},"max":{"min":2,"max":20}},"preconditions":["min<=max"],"capacite":"triangulaire","source":"sqge","explication":"P = 2 × ({b} + {a}) = {v} cm.","distracteurs":["demi-perimetre","aire","oubli-un-cote"],"provenance":{"auteur":"SoccaQuiz (leian)","statut":"candidate","sources":[{"id":"cycle2","url":"https://www.education.gouv.fr/bo/2024/Hebdo41/MENE2415135A","usage":"verification_only","licence":"non-applicable"},{"id":"cycle3","url":"https://www.education.gouv.fr/bo/2025/Hebdo16/MENE2504620A","usage":"verification_only","licence":"non-applicable"}]},"licence":"CC-BY-NC-4.0"},{"id":"maths-aire-rectangle","version":2,"matiere":"maths","notions":["aire-rectangle"],"classes":[{"classe":"CM1","min":2,"max":10,"difficulte":"initiation","source":"cycle3"},{"classe":"CM2","min":2,"max":15,"difficulte":"entrainement","source":"cycle3"},{"classe":"6e","min":2,"max":20,"difficulte":"consolidation","source":"cycle3"}],"formats":["Q","N"],"parametres":{"min":{"min":2,"max":20},"max":{"min":2,"max":20}},"preconditions":["min<=max"],"capacite":"triangulaire","source":"sqge","explication":"A = {b} × {a} = {v} cm².","distracteurs":["perimetre","demi-perimetre","cote-supplementaire"],"provenance":{"auteur":"SoccaQuiz (leian)","statut":"candidate","sources":[{"id":"cycle2","url":"https://www.education.gouv.fr/bo/2024/Hebdo41/MENE2415135A","usage":"verification_only","licence":"non-applicable"},{"id":"cycle3","url":"https://www.education.gouv.fr/bo/2025/Hebdo16/MENE2504620A","usage":"verification_only","licence":"non-applicable"}]},"licence":"CC-BY-NC-4.0"},{"id":"maths-fraction-moitie","version":2,"matiere":"maths","notions":["moitie"],"classes":[{"classe":"CE1","min":2,"max":10,"difficulte":"initiation","source":"cycle2"},{"classe":"CE2","min":2,"max":20,"difficulte":"entrainement","source":"cycle2"},{"classe":"CM1","min":2,"max":30,"difficulte":"consolidation","source":"cycle3"},{"classe":"CM2","min":2,"max":40,"difficulte":"consolidation","source":"cycle3"},{"classe":"6e","min":2,"max":40,"difficulte":"consolidation","source":"cycle3"}],"formats":["Q","N"],"parametres":{"min":{"min":2,"max":40},"max":{"min":2,"max":40}},"preconditions":["min<=max","operande-pair"],"capacite":"pairs","source":"sqge","explication":"{a} ÷ 2 = {v}.","distracteurs":["nombre-lui-meme","double","moitie-voisin-pair"],"provenance":{"auteur":"SoccaQuiz (leian)","statut":"candidate","sources":[{"id":"cycle2","url":"https://www.education.gouv.fr/bo/2024/Hebdo41/MENE2415135A","usage":"verification_only","licence":"non-applicable"},{"id":"cycle3","url":"https://www.education.gouv.fr/bo/2025/Hebdo16/MENE2504620A","usage":"verification_only","licence":"non-applicable"}]},"licence":"CC-BY-NC-4.0"}]};
const SCHEMA={"$schema":"https://json-schema.org/draft/2020-12/schema","type":"object","additionalProperties":false,"required":["version","modeles"],"properties":{"version":{"enum":["0.2"]},"modeles":{"type":"array","items":{"type":"object","additionalProperties":false,"required":["id","version","matiere","notions","classes","formats","parametres","preconditions","capacite","source","explication","distracteurs","provenance","licence"],"properties":{"id":{"enum":["maths-multiplication","maths-perimetre-rectangle","maths-aire-rectangle","maths-fraction-moitie"]},"version":{"enum":[2]},"matiere":{"enum":["maths"]},"notions":{"type":"array","items":{"enum":["multiplication","perimetre-rectangle","aire-rectangle","moitie"]},"minItems":1,"maxItems":20,"uniqueItems":true},"classes":{"type":"array","items":{"type":"object","additionalProperties":false,"required":["classe","min","max","difficulte","source"],"properties":{"classe":{"enum":["CE1","CE2","CM1","CM2","6e"]},"min":{"type":"integer","minimum":2,"maximum":40},"max":{"type":"integer","minimum":2,"maximum":40},"difficulte":{"enum":["initiation","entrainement","consolidation"]},"source":{"enum":["cycle2","cycle3"]}}},"minItems":1,"maxItems":20,"uniqueItems":true},"formats":{"type":"array","items":{"enum":["Q","N"]},"minItems":2,"maxItems":2,"uniqueItems":true},"parametres":{"type":"object","additionalProperties":false,"required":["min","max"],"properties":{"min":{"type":"object","additionalProperties":false,"required":["min","max"],"properties":{"min":{"type":"integer","minimum":2,"maximum":40},"max":{"type":"integer","minimum":2,"maximum":40}}},"max":{"type":"object","additionalProperties":false,"required":["min","max"],"properties":{"min":{"type":"integer","minimum":2,"maximum":40},"max":{"type":"integer","minimum":2,"maximum":40}}}}},"preconditions":{"type":"array","items":{"enum":["min<=max","operande-pair"]},"minItems":1,"maxItems":20,"uniqueItems":true},"capacite":{"enum":["carre","triangulaire","triangulaire","pairs"]},"source":{"enum":["R:multiplication","sqge"]},"explication":{"type":"string","minLength":1,"maxLength":500},"distracteurs":{"type":"array","items":{"enum":["addition","table-suivante","table-precedente","demi-perimetre","aire","oubli-un-cote","perimetre","demi-perimetre","cote-supplementaire","nombre-lui-meme","double","moitie-voisin-pair"]},"minItems":1,"maxItems":20,"uniqueItems":true},"provenance":{"type":"object","additionalProperties":false,"required":["auteur","statut","sources"],"properties":{"auteur":{"enum":["SoccaQuiz (leian)"]},"statut":{"enum":["candidate"]},"sources":{"type":"array","items":{"type":"object","additionalProperties":false,"required":["id","url","usage","licence"],"properties":{"id":{"enum":["cycle2","cycle3"]},"url":{"enum":["https://www.education.gouv.fr/bo/2024/Hebdo41/MENE2415135A","https://www.education.gouv.fr/bo/2025/Hebdo16/MENE2504620A"]},"usage":{"enum":["verification_only"]},"licence":{"enum":["non-applicable"]}}},"minItems":2,"maxItems":2,"uniqueItems":true}}},"licence":{"enum":["CC-BY-NC-4.0"]}}},"minItems":4,"maxItems":4,"uniqueItems":true}}};
function valideSchema(v,s){
 if(s.enum)return s.enum.includes(v);
 if(s.type==="object")return !!v&&typeof v==="object"&&!Array.isArray(v)&&s.required.every(k=>Object.prototype.hasOwnProperty.call(v,k))&&Object.keys(v).every(k=>Object.prototype.hasOwnProperty.call(s.properties,k)&&valideSchema(v[k],s.properties[k]));
 if(s.type==="array")return Array.isArray(v)&&v.length>=s.minItems&&v.length<=s.maxItems&&(!s.uniqueItems||new Set(v.map(x=>JSON.stringify(x))).size===v.length)&&v.every(x=>valideSchema(x,s.items));
 if(s.type==="integer")return Number.isInteger(v)&&v>=s.minimum&&v<=s.maximum;
 if(s.type==="string")return typeof v==="string"&&v.length>=s.minLength&&v.length<=s.maxLength;
 return false;
}
function valideCatalogue(c){
 if(!valideSchema(c,SCHEMA)||new Set(c.modeles.map(m=>m.id)).size!==4)return false;
 return c.modeles.every(m=>{
  const original=CATALOGUE.modeles.find(x=>x.id===m.id);
  return ["version","matiere","notions","formats","parametres","preconditions","capacite","source","explication","distracteurs","provenance","licence"].every(k=>JSON.stringify(m[k])===JSON.stringify(original[k]))&&new Set(m.classes.map(x=>x.classe)).size===m.classes.length&&m.classes.every(x=>x.min<=x.max&&x.min>=m.parametres.min.min&&x.max<=m.parametres.max.max&&x.source===(x.classe.startsWith("CE")?"cycle2":"cycle3"));
 });
}
function mix(x){x=(x+0x9e3779b9)>>>0;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return (x^(x>>>15))>>>0;}
function rng(seed){let s=mix(seed);return n=>{s=(s+0x6d2b79f5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return Math.floor(((t^(t>>>14))>>>0)*n/4294967296);};}
function gabarit(id,a,b){
 if(id==="maths-perimetre-rectangle"){let v=2*(a+b);return {type:"nombre",q:"Quel est le périmètre, en cm, d’un rectangle de longueur "+b+" cm et de largeur "+a+" cm ?",a:v,tol:0,exp:"P = 2 × ("+b+" + "+a+") = "+v+" cm."};}
 if(id==="maths-aire-rectangle"){let v=a*b;return {type:"nombre",q:"Quelle est l’aire, en cm², d’un rectangle de longueur "+b+" cm et de largeur "+a+" cm ?",a:v,tol:0,exp:"A = "+b+" × "+a+" = "+v+" cm²."};}
 if(id==="maths-fraction-moitie"){let v=a/2;return {type:"nombre",q:"Calcule la moitié de "+a+".",a:v,tol:0,exp:a+" ÷ 2 = "+v+"."};}
 return null;
}
function leurres(id,a,b,v){
 if(id==="maths-multiplication")return [a+b,v+a,v-a];
 if(id==="maths-perimetre-rectangle")return [a+b,a*b,v-a];
 if(id==="maths-aire-rectangle")return [2*(a+b),a+b,v+a];
 return [a,2*a,(a+2)/2];
}
function sqgeGenerer(d,exerciceR,catalogue=CATALOGUE){
 const fail=raison=>({statut:"non_couvert",raison,instantane:{...INSTANTANE},exercices:[]});
 if(!valideCatalogue(catalogue))return fail("catalogue");
 if(!d||typeof d!=="object"||Array.isArray(d)||Object.keys(d).some(k=>!["modele","version","format","nombre","graine","min","max"].includes(k)))return fail("demande");
 const m=catalogue.modeles.find(x=>x.id===d.modele&&x.version===d.version);
 if(!m||!m.formats.includes(d.format))return fail("modele_ou_format");
 if(!Number.isInteger(d.nombre)||d.nombre<1||d.nombre>20||!Number.isInteger(d.graine)||d.graine<0||d.graine>4294967295)return fail("parametres");
 const lo=d.min===undefined?m.parametres.min.min:d.min,hi=d.max===undefined?m.parametres.max.max:d.max;
 if(!Number.isInteger(lo)||!Number.isInteger(hi)||lo<m.parametres.min.min||hi>m.parametres.max.max||lo>hi)return fail("bornes");
 const pool=[];
 if(m.capacite==="pairs"){for(let a=lo;a<=hi;a++)if(a%2===0)pool.push([a]);}
 else for(let a=lo;a<=hi;a++)for(let b=m.capacite==="carre"?lo:a;b<=hi;b++)pool.push([a,b]);
 if(pool.length<d.nombre)return fail("capacite");
 if(m.source.startsWith("R:")&&typeof exerciceR!=="function")return fail("source_R");
 const random=rng(d.graine), perm=rng(0x53514745);
 // Permutation fixe du domaine, indépendante de la graine : première position indexée par graine modulo capacité.
 // Cela évite les collisions d'échantillonnage des graines successives, puis tirage sans remise via Mulberry32.
 for(let i=pool.length-1;i>0;i--){let j=perm(i+1);[pool[i],pool[j]]=[pool[j],pool[i]];}
 const exercices=[];
 for(let i=0;i<d.nombre;i++){
  const [a,b]=pool.splice(i===0?d.graine%pool.length:random(pool.length),1)[0];
  let q;if(m.source==="R:multiplication"){let p=[a,b],j=0;try{q=exerciceR("multiplication",lo+"-"+hi,(l,h)=>{let x=p[j++];if(!Number.isInteger(x)||x<l||x>h)throw Error("tirage");return x;});}catch(e){return fail("source_R");}if(j!==2||!q||q.type!=="nombre"||q.tol!==0||q.q!=="Calcule : "+a+" × "+b)return fail("source_R");}
  else q=gabarit(m.id,a,b);
  if(!q||!Number.isInteger(q.a)||q.a<0)return fail("source_R");
  let faux=Array.from(new Set(leurres(m.id,a,b,q.a).filter(x=>x!==q.a&&x>=0)));
  if(d.format==="Q"&&faux.length<2)return fail("distracteurs");
  const ligne=[d.format,q.q,String(q.a),...(d.format==="Q"?faux.slice(0,2).map(String):["0"]),q.exp].join("|");
  exercices.push({modele:m.id,version:m.version,graine:d.graine,parametres:b===undefined?[a]:[a,b],ligne});
 }
 return {statut:"candidat",raison:null,instantane:{...INSTANTANE},exercices};
}

export {sqgeGenerer,valideCatalogue,leurres,CATALOGUE,SCHEMA,INSTANTANE};
