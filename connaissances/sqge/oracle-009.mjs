/* SQGE-009 — SoccaQuiz (leian), CC BY-NC 4.0. Oracle indépendant : uniquement la ligne. */
// Reconstruction décimale indépendante du générateur.
const groupes = n => n < 1000 ? String(n) : groupes(Math.floor(n / 1000)) + ' ' + String(n % 1000).padStart(3, '0');
function analyse(ligne) {
  if (typeof ligne !== 'string') return null;
  const f = ligne.split('|'), [type, q, rep] = f;
  if (typeof q !== 'string') return null;
  let m, v, exp, unit = '', spec = [], visibles = [], digit = false, modele, sens;
  if ((m = q.match(/^Calcule : ([\d ]+) ([+−×÷]) ([\d ]+)$/))) {
    const a = Number(m[1].replace(/ /g, '')), b = Number(m[3].replace(/ /g, ''));
    if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b) || a < 2 || b < 2) return null;
    visibles = [a, b];
    if (m[2] === '+') { modele = 'maths-addition'; v = a + b; spec = [a*b, a, a+a]; }
    else if (m[2] === '−') { if (a < b) return null; modele = 'maths-soustraction'; v = a-b; spec = [a+b, a]; }
    else if (m[2] === '×') { modele = 'maths-multiplication'; v = a*b; spec = [a+b, a*(b+1), a*(b-1)]; }
    else { if (a%b || a/b<2) return null; modele = 'maths-division'; v = a/b; spec = [a,b]; }
    exp = q.slice(10) + ' = ' + String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + '.';
  } else if ((m = q.match(/^Quel est le périmètre, en cm, d’un rectangle de longueur (\d+) cm et de largeur (\d+) cm \?$/))) {
    const L = +m[1], l = +m[2]; if (L<=l || l<2) return null;
    modele = 'maths-perimetre-rectangle'; v = L+l+L+l; unit = ' cm'; visibles=[L,l]; spec=[L+l,L*l,L+L+l];
    exp = 'P = 2 × ('+L+' + '+l+') = '+v+' cm.';
  } else if ((m = q.match(/^Quelle est l’aire, en cm², d’un rectangle de longueur (\d+) cm et de largeur (\d+) cm \?$/))) {
    const L = +m[1], l = +m[2]; if (L<=l || l<2) return null;
    modele = 'maths-aire-rectangle'; v=L*l; unit=' cm²'; visibles=[L,l]; spec=[2*(L+l),L+l,l*(L+1)];
    exp='A = '+L+' × '+l+' = '+v+' cm².';
  } else if ((m = q.match(/^Calcule la moitié de (\d+)\.$/))) {
    const a=+m[1]; if (a<2 || a%2) return null; modele='maths-fraction-moitie'; v=a/2; visibles=[a]; spec=[a,2*a]; exp=a+' ÷ 2 = '+v+'.';
  } else if ((m = q.match(/^Dans ([\d ]+), quel est le chiffre des (unités|dizaines|centaines|unités de mille) \?$/))) {
    const s=m[1].replace(/ /g,''), r=['unités','dizaines','centaines','unités de mille'].indexOf(m[2]);
    if (+s<10 || +s>9999 || r>=s.length || m[1]!==String(+s).replace(/\B(?=(\d{3})+(?!\d))/g,' ')) return null;
    modele='maths-chiffre'; digit=true; v=Number(s[s.length-1-r]); visibles=[+s];
    if (r>0) spec.push(Number(s[s.length-r]));
    if (r+1<s.length) spec.push(Number(s[s.length-2-r]));
    exp='Dans '+m[1]+', le chiffre des '+m[2]+' est '+v+'.';
  } else if ((m = q.match(/^Calcule le double de (\d+)\.$/))) {
    const a=+m[1]; if (a<2 || a>120) return null; modele='maths-double'; v=a+a; visibles=[a]; spec=[a,a+a+a]; exp=a+' × 2 = '+v+'.';
  } else if ((m = q.match(/^Convertis (\d{1,3}(?: \d{3})*) (m|cm|mm) en (m|cm|mm)\.$/))) {
    const x=Number(m[1].replace(/ /g,'')),u=m[2],c=m[3]; sens=u+'→'+c; modele='maths-conversion-longueur';
    const k={'m→cm':100,'cm→m':0.01,'cm→mm':10,'mm→cm':0.1}[sens];
    if (k===undefined || !Number.isSafeInteger(x) || x<1 || x>12000 || groupes(x)!==m[1]) return null;
    // Inversion de la consigne mm→cm : les deux familles sont disjointes modulo 100.
    // Les bornes sont celles du coefficient, pas celles du nombre imprimé.
    if (sens==='mm→cm') {
      const grand=x%100===0, a=x/(grand?100:10);
      if (!Number.isInteger(a) || a<1 || a>120) return null;
      const bloc=Math.floor((a-1)/10), reste=a%10;
      const petit=reste===1+(2*bloc)%9 || reste===1+(2*bloc+1)%9;
      if (petit===grand) return null;
    }
    v=k>=1?x*k:x/(k===0.01?100:10); if (!Number.isInteger(v)) return null;
    const autre={'m→cm':10,'cm→m':0.1,'cm→mm':100,'mm→cm':0.01}[sens];
    unit=' '+c; visibles=[x]; spec=[x,autre>=1?x*autre:x/(autre===0.01?100:10)]; exp=groupes(x)+' '+u+' = '+groupes(v)+' '+c+'.';
  } else return null;
  const max=digit?9:Math.max(2,2*v);
  const ordre = modele === 'maths-addition' || modele === 'maths-soustraction' ? [spec[0]] : modele === 'maths-conversion-longueur' ? [spec[1]] : [];
  const admissible = x => Number.isSafeInteger(x) && x >= 0 && x !== v &&
    (x <= max || (!digit && (visibles.includes(x) || (ordre.includes(x) && x >= v / 10 && x <= 10 * v))));
  const structurelles=spec.filter(admissible);
  const autorisees=spec.concat([v+1,v-1,digit&&v>7?v-2:v+2]).filter(admissible);
  const choix=f.slice(3,5).map(Number);
  const proche=x=>Math.abs(x-v)<=Math.max(1,v/10);
  const ok=type==='N'?f.length===5&&rep===String(v)+unit&&f[3]==='0':
    type==='Q'&&f.length===6&&rep===String(v)&&f.slice(2,5).every(x=>/^\d+$/.test(x))&&new Set(f.slice(2,5)).size===3&&
    choix.every(x=>autorisees.includes(x))&&choix.some(proche)&&(!structurelles.length||choix.some(x=>structurelles.includes(x)));
  return { ok:ok&&f[f.length-1]===exp, modele, sens, admissible:structurelles.length>0, cognitive:choix.some(x=>structurelles.includes(x)) };
}
function oracle(ligne) { const a=analyse(ligne); return !!a&&a.ok; }
export { oracle, analyse };
