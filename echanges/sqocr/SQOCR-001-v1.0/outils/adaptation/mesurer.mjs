// Usage : node mesurer.mjs <lectures.json>, corpus réel dans $CORPUS (privé, hors dépôt).
import { readFileSync } from 'node:fs'; import { mesurer,bilan } from '../../evaluation/mesures.mjs';
const T=JSON.parse(readFileSync(process.argv[2])), V=JSON.parse(readFileSync(process.env.CORPUS+'/verite.json')), M=[];
for(const v of V){const h=Object.keys(T).filter(f=>f.startsWith(v.id+'-')).sort().map(f=>T[f]);if(h.length)M.push({id:v.id,type:v.type,...mesurer(v.lignes,h.join('\n'))})}
const o={};for(const t of ['manuscrit','imprime','mixte']){const L=M.filter(m=>m.type===t);if(L.length){const b=bilan(L);o[t]=[b.cer_lignes,b.wer_lignes]}}for(const m of M)if(m.type==='manuscrit')o[m.id.slice(5)]=+(m.dLignes/m.n).toFixed(3);console.log(JSON.stringify(o));
