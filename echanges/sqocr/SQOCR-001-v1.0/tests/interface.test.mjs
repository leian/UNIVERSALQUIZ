// Parcours réel dans Chrome (composants installés requis) : PLAYWRIGHT=… node --test tests/interface.test.mjs
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { demarrer } from '../outils/serveur.mjs';
import { verifierContrat } from '../prototype/moteur/contrat.mjs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright-core');
let s, url, nav, ctx, p, png, pdf, pdfImage; const dehors = [], erreurs = [];
before(async () => {
  s = await demarrer(0); url = `http://127.0.0.1:${s.address().port}/`; nav = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const q = await nav.newPage({ viewport: { width: 900, height: 700 }, deviceScaleFactor: 2 });
  await q.setContent('<body style="font:30px/50px Liberation Sans,Arial;margin:60px;background:#fff"><h1 style="font-size:52px">La Révolution française</h1><p>Le 14 juillet 1789, les Parisiens prennent la Bastille.<br>La République est proclamée en 1792.</p>');
  png = await q.screenshot(); pdf = await q.pdf({ format: 'A4' });
  await q.setContent(`<body style="margin:0"><img style="width:100%" src="data:image/png;base64,${png.toString('base64')}">`); await q.waitForFunction('document.images[0].complete'); pdfImage = await q.pdf({ format: 'A4' }); await q.close();
  ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, acceptDownloads: true }); ctx.on('request', r => { if (!r.url().startsWith(url) && /^https?:/.test(r.url())) dehors.push(r.url()); });
  p = await ctx.newPage(); p.on('pageerror', e => erreurs.push(e.message)); await p.goto(url);
});
after(async () => { await nav?.close(); s?.close(); });
const lire = async (name, mimeType, buffer) => { await p.setInputFiles('#fichier', { name, mimeType, buffer }); await p.waitForFunction(() => !document.getElementById('attente').hidden, null, { timeout: 5000 }).catch(() => {}); await p.waitForSelector('#resultat:not([hidden]), #erreur:not([hidden])', { timeout: 60000 }); return p.innerText('#texte'); };
const enregistrer = async () => { const [d] = await Promise.all([p.waitForEvent('download'), p.click('#json')]), f = []; for await (const c of await d.createReadStream()) f.push(c); return JSON.parse(Buffer.concat(f)); };

test('image : texte lu, contrat respecté, aucun débordement sur téléphone', async () => { const t = await lire('lecon.png', 'image/png', png); assert.match(t, /14 juillet 1789/); assert.match(t, /La Révolution française/); const d = await enregistrer(); assert.deepEqual(verifierContrat(d), []); assert.equal(d.pages[0].source, 'ocr'); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); });
test('PDF avec texte : repris sans reconnaissance', async () => { const t = await lire('lecon.pdf', 'application/pdf', pdf); assert.match(t, /Le 14 juillet 1789, les Parisiens prennent la\s+Bastille\./); const d = await enregistrer(); assert.equal(d.pages[0].source, 'texte_natif'); assert.equal(d.pages[0].incertains.length, 0); assert.deepEqual(verifierContrat(d), []); });
test('PDF numérisé : reconnaissance automatique', async () => { assert.match(await lire('scan.pdf', 'application/pdf', pdfImage), /1789/); assert.equal((await enregistrer()).pages[0].source, 'ocr'); });
test('image retournée : remise à l’endroit', async () => { const b = await p.evaluate(async b => { const i = await createImageBitmap(await (await fetch('data:image/png;base64,' + b)).blob()), c = new OffscreenCanvas(i.height, i.width), x = c.getContext('2d'); x.translate(i.height, 0); x.rotate(Math.PI / 2); x.drawImage(i, 0, 0); const u = new Uint8Array(await (await c.convertToBlob()).arrayBuffer()); let o = ''; for (const k of u) o += String.fromCharCode(k); return btoa(o); }, png.toString('base64')); assert.match(await lire('tournee.png', 'image/png', Buffer.from(b, 'base64')), /14 juillet 1789/); });
test('fichier illisible : message clair', async () => { await lire('x.png', 'image/png', Buffer.from('pas une image')); assert.match(await p.innerText('#erreur'), /n’a pas pu être lu/); });
test('second lecteur absent : la page est lue quand même, et c’est dit', async () => { const c = await nav.newContext({ serviceWorkers: 'block' }), q = await c.newPage(); await c.route('**/htr.onnx', r => r.abort()); await q.goto(url); const d = await q.evaluate(async b => { const { lireFichier } = await import('./lecture.mjs'); return (await lireFichier(await (await fetch('data:image/png;base64,' + b)).blob(), { reglages: { seuilControle: 2 } })).doc; }, png.toString('base64')); assert.match(d.transcription_brute, /1789/); assert.ok(d.pages[0].avertissements.includes('controle_indisponible')); await c.close(); });
test('hors connexion après la première ouverture', async () => { await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(async () => (await (await caches.open((await caches.keys())[0])).keys()).length >= 20); await ctx.setOffline(true); await p.reload(); assert.match(await lire('lecon.png', 'image/png', png), /1789/); await ctx.setOffline(false); });
test('aucune requête vers l’extérieur, aucune erreur de page', () => { assert.deepEqual(dehors, []); assert.deepEqual(erreurs, []); });
