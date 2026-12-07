
/* Oracle indépendant : aucune importation du prototype, aucun accès aux paramètres. */
function oracle(ligne){
 if(typeof ligne!=="string")return false;
 const f=ligne.split("|"),[type,q,rep]=f;let m,v,exp;
 if((m=q.match(/^Calcule : (\d+) × (\d+)$/))){v=0;for(let j=0;j<+m[2];j++)v+=+m[1];exp=m[1]+" × "+m[2]+" = "+v+".";}
 else if((m=q.match(/^Quel est le périmètre, en cm, d’un rectangle de longueur (\d+) cm et de largeur (\d+) cm \?$/))){v=+m[1]+ +m[2]+ +m[1]+ +m[2];exp="P = 2 × ("+m[1]+" + "+m[2]+") = "+v+" cm.";}
 else if((m=q.match(/^Quelle est l’aire, en cm², d’un rectangle de longueur (\d+) cm et de largeur (\d+) cm \?$/))){v=0;for(let j=0;j<+m[1];j++)v+=+m[2];exp="A = "+m[1]+" × "+m[2]+" = "+v+" cm².";}
 else if((m=q.match(/^Calcule la moitié de (\d+)\.$/))){if(+m[1]%2)return false;v=0;for(let j=0;j<+m[1];j+=2)v++;exp=m[1]+" ÷ 2 = "+v+".";}
 else return false;
 if(rep!==String(v)||f[f.length-1]!==exp)return false;
 return type==="N"?f.length===5&&f[3]==="0":type==="Q"&&f.length===6&&f.slice(2,5).every(x=>/^\d+$/.test(x))&&new Set(f.slice(2,5)).size===3;
}

export {oracle};
