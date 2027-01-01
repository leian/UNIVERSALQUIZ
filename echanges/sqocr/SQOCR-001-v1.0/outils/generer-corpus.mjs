// Corpus SYNTHÉTIQUE reproductible (graine fixe). Aucune page d'élève : polices libres et leçons écrites pour ce lot.
// Usage : PLAYWRIGHT=<chemin playwright-core> POLICES=<dossier @fontsource> node outils/generer-corpus.mjs <sortie>
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright-core');
const sortie = process.argv[2], POL = process.env.POLICES; mkdirSync(sortie, { recursive: true });
const alea = g => () => { g |= 0; g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const L = []; for (const l of readFileSync(new URL('../evaluation/contenus.txt', import.meta.url), 'utf8').split('\n')) {
  if (!l || l[0] === '#') continue;
  if (l[0] === '@') { const [id, cycle, matiere, titre] = l.slice(1).split('|'); L.push({ id, cycle: +cycle, matiere, titre, blocs: [] }); } else L.at(-1).blocs.push([l[0], l.slice(2)]);
}
// Une leçon et une écriture n'appartiennent qu'à un seul ensemble.
const ens = i => ['entrainement', 'entrainement', 'validation', 'test', 'entrainement', 'test'][i % 6];
const ECRITURES = { entrainement: ['playwrite-fr-trad', 'kalam', 'homemade-apple', 'shadows-into-light'], validation: ['dancing-script', 'zeyada'], test: ['playwrite-fr-moderne', 'caveat', 'la-belle-aurore', 'nothing-you-could-do'] };
const IMPRIMEES = { entrainement: ['andika', 'noto-sans'], validation: ['lexend'], test: ['noto-serif', 'poppins'] };
const DEGATS = ['net', 'incline', 'ombre', 'flou', 'perspective', 'tourne'];
const police = n => { const b = readFileSync(join(POL, n, 'files', `${n}-latin-400-normal.woff2`)); let e = ''; try { e = `@font-face{font-family:"${n}";src:url(data:font/woff2;base64,${readFileSync(join(POL, n, 'files', `${n}-latin-ext-400-normal.woff2`)).toString('base64')});unicode-range:U+0100-02FF,U+1E00-1EFF}`; } catch {} return `@font-face{font-family:"${n}";src:url(data:font/woff2;base64,${b.toString('base64')});unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212}` + e; };
const ech = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function page(l, type, main, impr, R) {
  const taille = { 'playwrite-fr-trad': 25, 'playwrite-fr-moderne': 25, 'homemade-apple': 24, 'nothing-you-could-do': 27, 'la-belle-aurore': 36, zeyada: 42, 'shadows-into-light': 34, caveat: 37, 'dancing-script': 34, kalam: 31 }[main];
  const enc = ['#1b3a9b', '#20399c', '#26262e', '#0f4c81'][R() * 4 | 0];
  const tx = (s, m) => s.split(/(\{[^}]+\}| )/).filter(x => x && x !== ' ').map(x => {
    const f = /^\{(.+)\/(.+)\}$/.exec(x), st = m ? `style="display:inline-block;transform:translateY(${((R() - .5) * 5).toFixed(1)}px) rotate(${((R() - .5) * 3).toFixed(1)}deg) scale(${(0.94 + R() * .12).toFixed(2)})"` : '';
    return f ? `<span class="m f" data-t="${f[1]}/${f[2]}"><i>${f[1]}</i><i>${f[2]}</i></span>` : `<span class="m" data-t="${ech(x).replace(/"/g, '&quot;')}" ${st}>${ech(x)}</span>`;
  }).join(' ');
  let h = '', k = 0; const manu = () => type === 'manuscrit' || (type === 'mixte' && k++ % 2 === 1);
  h += `<h1 class="${type === 'manuscrit' ? 'e' : 'i'} b" style="color:${type === 'manuscrit' ? '#c0202c' : '#111'};${R() < .6 ? 'text-decoration:underline' : ''}">${tx(l.titre, type === 'manuscrit')}</h1>`;
  for (let i = 0; i < l.blocs.length; i++) {
    const [g, t] = l.blocs[i], m = manu(), c = m ? 'e' : 'i';
    if (g === 'p') h += `<p class="${c} b">${tx(t, m)}</p>`;
    else if (g === '-') h += `<p class="${c} b li">${tx('- ' + t, m)}</p>`;
    else if (g === 't') { const R2 = [t]; while (l.blocs[i + 1]?.[0] === 't') R2.push(l.blocs[++i][1]); h += `<table class="${c}">${R2.map(r => '<tr>' + r.split('|').map(x => `<td class="b">${tx(x, m)}</td>`).join('') + '</tr>').join('')}</table>`; }
    else { const n = t.split('|'); h += `<div class="s ${c}"><svg width="380" height="250"><ellipse cx="190" cy="125" rx="170" ry="105" fill="#dfe8f2" stroke="#456" stroke-width="3"/><circle cx="165" cy="130" r="42" fill="#b9c9dd" stroke="#456" stroke-width="3"/></svg><div>${n.map(x => `<div class="b lg"><u></u>${tx(x, m)}</div>`).join('')}</div></div>`; }
  }
  const seyes = type !== 'imprime' ? 'background:repeating-linear-gradient(#fff0 0 11px,#a9c4ec 11px 12px),repeating-linear-gradient(#fff0 0 47px,#8e7cc3 47px 48px),repeating-linear-gradient(90deg,#fff0 0 47px,#b9a9dd 47px 48px),#fdfdfa;' : 'background:#fcfcf9;';
  return `<style>${police(main)}${police(impr)}*{box-sizing:border-box}body{margin:0;background:#75604a}#f{width:1000px;min-height:1300px;padding:70px 60px 60px 130px;${seyes};position:relative}
  .e{font-family:"${main}","DejaVu Sans";font-size:${taille}px;line-height:48px;color:${enc}}.i{font-family:"${impr}","DejaVu Sans";font-size:22px;line-height:33px;color:#161616}
  h1{font-weight:400;font-size:1.45em!important;margin:0 0 30px}h1.i{font-size:32px!important;line-height:44px}p{margin:0 0 24px}.li{margin-bottom:0;padding-left:24px}table{border-collapse:collapse;margin:24px 0}td{border:1.5px solid #555;padding:2px 26px}
  .f{display:inline-flex;flex-direction:column;vertical-align:middle;line-height:1.05;text-align:center}.f i{font-style:normal;padding:0 5px}.f i+i{border-top:2px solid}.s{display:flex;gap:16px;align-items:center;margin:20px 0}.lg u{display:inline-block;width:46px;border-top:2px solid #456;vertical-align:middle;margin-right:14px}
  ${type === 'mixte' ? '.i{background:#fcfcf9;padding:4px 10px}' : ''}</style><div id="f">${h}</div>`;
}
/** Vérité terrain : lignes visuelles telles que le navigateur les a réellement disposées. */
const verite = () => [...document.querySelectorAll('.b')].map(b => { const R = []; for (const m of b.querySelectorAll('.m')) { const r = m.getBoundingClientRect(), y = (r.top + r.bottom) / 2, d = R.at(-1); if (d && Math.abs(d.y - y) < 20) d.t.push(m.dataset.t); else R.push({ y, t: [m.dataset.t] }); } return { bloc: b.tagName === 'TD' ? 'tableau' : b.tagName === 'H1' ? 'titre' : b.className.includes('lg') ? 'schema' : 'texte', ecriture: b.closest('.e') ? 'manuscrite' : 'imprimee', lignes: R.map(r => r.t.join(' ')) }; });

const nav = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const TOUT = [], jobs = []; L.forEach((l, i) => ['imprime', 'manuscrit', 'mixte'].forEach((type, j) => jobs.push({ l, i, type, j })));
async function ouvrier() {
  const p = await nav.newPage({ viewport: { width: 1000, height: 1300 }, deviceScaleFactor: 2 }), q = await nav.newPage();
  for (let J; (J = jobs.shift());) {
    const { l, i, type, j } = J, e = ens(i), R = alea(1000 * i + j + 7), main = ECRITURES[e][(i / 6 + i + j | 0) % ECRITURES[e].length], impr = IMPRIMEES[e][(i + j) % IMPRIMEES[e].length], degat = DEGATS[(i * 5 + j * 2 + (i / 6 | 0)) % 6], id = `syn-${l.id}-${type}`;
    await p.setContent(page(l, type, main, impr, R)); await p.evaluate(() => document.fonts.ready);
    const V = await p.evaluate(verite), brut = (await (await p.$('#f')).screenshot({ type: 'png' })).toString('base64');
    let pdf = null; if (type === 'imprime' && i % 6 === 3) { pdf = `${id}.pdf`; await p.pdf({ path: join(sortie, pdf), format: 'A4', printBackground: true, scale: .75 }); }
    const g = { a: (R() - .5) * 2, b: R(), c: R(), graine: (R() * 1e9) | 0 };
    const jpg = await q.evaluate(async ({ brut, degat, g }) => {
      const im = new Image(); im.src = 'data:image/png;base64,' + brut; await im.decode();
      const W = 2300, H = Math.round(W * im.height / im.width * 1.02), c = new OffscreenCanvas(W, H), x = c.getContext('2d');
      x.fillStyle = '#6f5a45'; x.fillRect(0, 0, W, H); const mg = degat === 'net' ? 40 : 170, w = W - 2 * mg, h = w * im.height / im.width;
      x.translate(W / 2, H / 2); x.rotate((degat === 'incline' ? 6 * Math.sign(g.a) + g.a * 2 : g.a) * Math.PI / 180);
      if (degat === 'perspective') { const n = 200; for (let k = 0; k < n; k++) { const s = .84 + .16 * k / n; x.drawImage(im, 0, im.height * k / n, im.width, im.height / n + 1, -w * s / 2, -h / 2 + h * k / n, w * s, h / n + 1); } } else x.drawImage(im, -w / 2, -h / 2, w, h);
      x.setTransform(1, 0, 0, 1, 0, 0);
      if (degat === 'ombre') { const d = x.createLinearGradient(W * g.b, 0, W * (1 - g.b) + 300, H); d.addColorStop(0, '#0000'); d.addColorStop(.45, '#0000'); d.addColorStop(.55, '#0009'); d.addColorStop(1, '#0007'); x.fillStyle = d; x.fillRect(0, 0, W, H); }
      let s = c; if (degat === 'flou' || degat === 'perspective') { s = new OffscreenCanvas(W, H); const y = s.getContext('2d'); y.filter = `blur(${degat === 'flou' ? 3.2 : 1}px)`; y.drawImage(c, 0, 0); }
      if (degat === 'tourne') { const t = new OffscreenCanvas(H, W), y = t.getContext('2d'); if (g.c < .5) { y.translate(H, 0); y.rotate(Math.PI / 2); } else { y.translate(0, W); y.rotate(-Math.PI / 2); } y.drawImage(s, 0, 0); s = t; }
      const y = s.getContext('2d'), D = y.getImageData(0, 0, s.width, s.height); let z = g.graine; for (let k = 0; k < D.data.length; k += 4) { z = (Math.imul(z, 1103515245) + 12345) | 0; const b = ((z >>> 16) % 17) - 8; D.data[k] += b; D.data[k + 1] += b; D.data[k + 2] += b; } y.putImageData(D, 0, 0);
      const B = new Uint8Array(await (await s.convertToBlob({ type: 'image/jpeg', quality: .82 })).arrayBuffer()); let o = ''; for (let k = 0; k < B.length; k += 32768) o += String.fromCharCode(...B.subarray(k, k + 32768)); return btoa(o);
    }, { brut, degat, g });
    writeFileSync(join(sortie, id + '.jpg'), Buffer.from(jpg, 'base64'));
    TOUT.push({ id, source: 'synthetique', ensemble: e, type, cycle: l.cycle, matiere: l.matiere, ecriture: type === 'imprime' ? null : main, police: type === 'manuscrit' ? null : impr, degradation: degat, fichier: id + '.jpg', pdf, blocs: V, lignes: V.flatMap(b => b.lignes) });
  }
}
await Promise.all([1, 2, 3, 4].map(ouvrier)); await nav.close();
TOUT.sort((a, b) => a.id < b.id ? -1 : 1); writeFileSync(join(sortie, 'verite.json'), JSON.stringify(TOUT, null, 1));
const n = {}; for (const t of TOUT) for (const k of [t.ensemble + '/' + t.type, 'dégradation ' + t.degradation]) n[k] = (n[k] || 0) + 1; console.log(TOUT.length, n);
