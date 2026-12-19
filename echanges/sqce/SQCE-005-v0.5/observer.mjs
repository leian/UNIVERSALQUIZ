// SoccaQuiz (leian) — CC BY-NC 4.0. Aucun accès au moteur ou aux réponses historiques.
const texte = s => s.normalize('NFC').trim().replace(/’/g, "'").replace(/\s+/g,' ');
const cle = s => s.normalize('NFD').replace(/\p{M}/gu,'');
const nu = s => s.replace(/^(?:(?:les?|la|une?|des|du|the|an|a) |l')/, '');
const paires = [
  ['poisson','poison'], ['electron','election'], ['collision','collusion'],
  ['irrigation','irritation'], ['proton','photon'], ['mer','mere']
];
const articles = /^recopie le groupe nominal\b|\bavec (?:le bon article|l'article)\b/u;
const orthographe = /^(?:recopie sans faute|(?:quelle est |donne )l'orthographe)/u;
const genre = /^(?:écris|mets|donne) au (?:féminin|masculin)\b/u;
const nombre = /^(?:écris|mets|donne) au (?:pluriel|singulier)\b/u;
const valide = s => typeof s === 'string' && !!s.trim();

// Numération classique de 1 à 3999, suffixe ordinal séparé du rang.
function rangs(s) {
  return s.split(' ').flatMap(m => {
    if (m === 'Le' || m === 'Ce') return [];
    const n = m.replace(/(?:er|re|e|ème|ᵉ|ᵉʳ)$/, '');
    return n && /^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(n)
      ? [n] : [];
  });
}
// Sources et périmètre des listes dans RAPPORT.md. Aucune consultation à l'exécution.
// Grammalecte (dictionary-fr 3.0.0), avec smic selon DEMANDE-SQCE-005.
const lexicalises = new Set(['sida','ovni','laser','radar','sonar','smic','cédérom']);

// Paires nom/symbole. Un symbole seul ne prouve pas le domaine de la question.
const elements = new Map(`
hydrogène H hélium He lithium Li béryllium Be bore B carbone C azote N oxygène O fluor F néon Ne
sodium Na magnésium Mg aluminium Al silicium Si phosphore P soufre S chlore Cl argon Ar potassium K calcium Ca
scandium Sc titane Ti vanadium V chrome Cr manganèse Mn fer Fe cobalt Co nickel Ni cuivre Cu zinc Zn
gallium Ga germanium Ge arsenic As sélénium Se brome Br krypton Kr rubidium Rb strontium Sr yttrium Y zirconium Zr
niobium Nb molybdène Mo technétium Tc ruthénium Ru rhodium Rh palladium Pd argent Ag cadmium Cd indium In étain Sn
antimoine Sb tellure Te iode I xénon Xe césium Cs baryum Ba lanthane La cérium Ce praséodyme Pr néodyme Nd
prométhium Pm samarium Sm europium Eu gadolinium Gd terbium Tb dysprosium Dy holmium Ho erbium Er thulium Tm ytterbium Yb
lutécium Lu hafnium Hf tantale Ta tungstène W rhénium Re osmium Os iridium Ir platine Pt or Au mercure Hg
thallium Tl plomb Pb bismuth Bi polonium Po astate At radon Rn francium Fr radium Ra actinium Ac thorium Th
protactinium Pa uranium U neptunium Np plutonium Pu américium Am curium Cm berkélium Bk californium Cf einsteinium Es fermium Fm
mendélévium Md nobélium No lawrencium Lr rutherfordium Rf dubnium Db seaborgium Sg bohrium Bh hassium Hs meitnérium Mt darmstadtium Ds
roentgenium Rg copernicium Cn nihonium Nh flérovium Fl moscovium Mc livermorium Lv tennesse Ts oganesson Og
`.trim().match(/\S+ \S+/gu).map(paire => paire.split(' ').reverse()));

// Brochure du SI (BIPM), complétée par les unités usuelles indiquées dans le rapport.
const prefixes = {
  '':'', quetta:'Q', ronna:'R', yotta:'Y', zetta:'Z', exa:'E', péta:'P', téra:'T',
  giga:'G', méga:'M', kilo:'k', hecto:'h', déca:'da', déci:'d', centi:'c', milli:'m',
  micro:'µ', nano:'n', pico:'p', femto:'f', atto:'a', zepto:'z', yocto:'y', ronto:'r', quecto:'q'
};
const bases = {
  mètre:'m', gramme:'g', seconde:'s', ampère:'A', kelvin:'K', mole:'mol', candela:'cd',
  radian:'rad', stéradian:'sr', hertz:'Hz', newton:'N', pascal:'Pa', joule:'J', watt:'W',
  coulomb:'C', volt:'V', farad:'F', ohm:'Ω', siemens:'S', weber:'Wb', tesla:'T', henry:'H',
  lumen:'lm', lux:'lx', becquerel:'Bq', gray:'Gy', sievert:'Sv', katal:'kat', litre:'L',
  wattheure:'Wh', électronvolt:'eV', octet:'o'
};
const unites = new Map(Object.entries({
  minute:'min', heure:'h', jour:'d', tonne:'t', hectare:'ha', bar:'bar', atmosphère:'atm',
  'degré celsius':'°C', 'mètre par seconde':'m/s', 'kilomètre par heure':'km/h',
  'mètre par seconde carrée':'m/s²', 'litre par minute':'L/min'
}));
for (const [prefixe,p] of Object.entries(prefixes)) {
  for (const [nom,s] of Object.entries(bases)) unites.set(prefixe+nom,p+s);
  unites.set(prefixe+'mètre carré',p+'m²');
  unites.set(prefixe+'mètre cube',p+'m³');
}

function casseEvaluee(q,ref,val) {
  const cible = /^(?:quel(?:le)? (?:est )?(?:le |l')?|(?:donne|écris|indique|trouve|note|recopie) (?:le |l'|un |une ))(symbole|sigle|unité)(?!\p{L})/u.exec(q);
  if (!cible || /en toutes lettres|en lettres|en entier|monétaire|monnaie|emblème/.test(q)) return false;
  if (cible[1] === 'sigle') {
    if (!/^\p{Lu}{2,}$/u.test(ref) || lexicalises.has(val.toLowerCase())) return false;
    if (/^\p{Ll}+$/u.test(val)) return true;
    // 003 impose une graphie en toutes capitales, contrairement au sigle seul.
    return /^\p{Lu}\p{Ll}+$/u.test(val) && /^ en majuscules\b/u.test(q.slice(cible[0].length));
  }
  // Exiger le nom entier et vérifier qu'il correspond à la référence.
  const nom = q.slice(cible[0].length).trim()
    .replace(/^(?:chimique )?(?:de cet élément, |de l'unité |du |de la |de l'|pour |de )/u,'')
    .replace(/^pour /u,'').replace(/^«\s*/u,'').replace(/[ »?.!]+$/u,'');
  if (cible[1] === 'symbole' && elements.get(ref) === nom) return true;
  if (/symbole chimique/.test(q)) return false;
  const unite = unites.get(nom);
  if (!unite) return false;
  const canon = s => s.replace(/l(?=$|\/min$)/u,'L');
  if (nom.endsWith('litre') || nom==='litre par minute')
    return canon(ref)===unite && canon(val)!==unite;
  return ref.replace('μ','µ')===unite;
}

// Ne prendre que la langue cible explicite. Une mention dans une citation
// ou une question sur le sens d'un mot ne précise pas la langue de sortie.
function langueDemandee(q) {
  const demande=q.replace(/«[^»]*»|"[^"]*"|“[^”]*”/gu,'…');
  if (!/\ben (?:espagnol|allemand|italien|portugais|latin|néerlandais|anglais|russe|arabe|japonais|chinois)\b/u.test(demande)) return null;
  if (/en français|vers le français|signifie|appelait-on|[«»]/.test(demande)) return 'abstention';
  return /^(?:traduis|traduisez|traduire|comment dit-on|réponds|répondez|écris|écrivez) (?:(?:le mot )?… )?en (?:espagnol|allemand|italien|portugais|latin|néerlandais|anglais|russe|arabe|japonais|chinois)(?: …)?[ ?.!]*$/u.test(demande) ? 'langue' : 'abstention';
}

// explicites provient de la source initiale. En son absence, ans peut être enrichi.
export function observer({q, ans, explicites, val, code, type} = {}) {
  if (type !== 'input' || ![0,1,2,3,4].includes(code) || !valide(q) || !valide(val) ||
      !Array.isArray(ans) || !ans.length || !ans.every(valide)) return 'abstention';
  if (code === 0 || code === 2) return 'hors';
  if (!Array.isArray(explicites) || !explicites.length ||
      !explicites.every(a => valide(a) && ans.includes(a))) return 'abstention';
  const refs = explicites.map(texte), saisie = texte(val), consigne = texte(q).toLowerCase();
  if (refs.includes(saisie)) return 'conforme';
  if (refs.length !== 1 || /facultati|également admis|au choix|sans tenir compte|indifférente|casse libre|majuscule non exigée|peu importe la casse|article optionnel/.test(consigne))
    return 'abstention';
  const ref = refs[0], a = ref.toLowerCase(), v = saisie.toLowerCase();
  if (a === v) return casseEvaluee(consigne,ref,saisie) ? 'casse' : 'abstention';
  if (code === 4 || cle(a) === cle(v)) return 'abstention';
  const r = rangs(ref), t = rangs(saisie);
  if (r.length === 1 && t.length === 1 && r[0] !== t[0] &&
      (r[0].length > 1 || t[0].length > 1 || /(?<!\p{L})\b(?:roi|siècle|romain|pape)\b(?!\p{L})/u.test(consigne)))
    return 'romain';
  if (code === 3) {
    const signal = langueDemandee(consigne);
    if (signal) return signal;
  }
  const x = nu(a), y = nu(v);
  if (/^une? /.test(a) && x === v && /en lettres|ordre (?:dé)?croissant|cardinal/.test(consigne))
    return 'troncature';
  // Perte d'un mot exigé littéralement ou d'un élément de négation.
  if (a.split(' ').some((mot,i,mots) => {
    const requis = consigne.includes('avec le mot « '+mot+' »') ||
      (/négation|forme négative/.test(consigne) && ['ne','pas','jamais','plus'].includes(mot));
    return requis && mots.toSpliced(i,1).join(' ') === v;
  }))
    return 'troncature';
  if (!x || !y || !/^[\p{L} '-]+$/u.test(x+y)) return 'abstention';
  const indices = [articles, genre, nombre, orthographe].map(r => r.test(consigne));
  if (x !== a && x === y && indices[0]) return 'article';
  if (indices.filter(Boolean).length > 1) return 'abstention';
  if (indices[1] && (x === y+'e' || y === x+'e')) return 'genre';
  if (indices[2] && (x === y+'s' || y === x+'s' || x === y+'x' || y === x+'x'))
    return 'nombre';
  if (indices[3] && code === 3) return 'orthographe';
  if (code === 3 && cle(x) !== cle(y) &&
      paires.some(p => p.includes(cle(x)) && p.includes(cle(y)))) return 'lexique';
  return 'abstention';
}
