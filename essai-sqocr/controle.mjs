// Contrôle de l'adresse publiée : une page fabriquée ici est lue dans Chrome, sans aucun envoi. Usage : node controle.mjs <adresse>
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright-core'), url = process.argv[2], origine = new URL(url).origin;
const n = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }), q = await n.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 2 });
await q.setContent('<body style="font:30px/50px Arial;margin:60px"><h1>La Révolution française</h1><p>Le 14 juillet 1789, les Parisiens prennent la Bastille.<br>La République est proclamée en 1792.'); const png = await q.screenshot();
const p = await n.newPage({ viewport: { width: 390, height: 844 } }), hors = [], envois = []; p.on('request', r => { if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== origine) hors.push(r.url()); if (r.method() !== 'GET') envois.push(r.url()); });
await p.goto(url); await p.setInputFiles('#fichier', { name: 'lecon.png', mimeType: 'image/png', buffer: png }); await p.waitForSelector('#resultat:not([hidden]), #erreur:not([hidden])', { timeout: 120000 });
const t = await p.innerText('#texte'), fils = await p.evaluate(() => crossOriginIsolated); console.log({ t, fils, hors, envois, mesures: await p.evaluate(() => document.getElementById('mesures').textContent) }); await n.close();
if (!/14 juillet 1789/.test(t) || !fils || hors.length || envois.length) { console.error('Contrôle non réussi'); process.exit(1); }
