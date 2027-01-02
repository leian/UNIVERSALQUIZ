// Petit serveur local du prototype, avec les en-têtes de production. Usage : node tests/serveur.mjs [port] [dossier]
import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { join, normalize } from 'node:path'; import { fileURLToPath } from 'node:url';
const T = { html: 'text/html; charset=utf-8', mjs: 'text/javascript', js: 'text/javascript', json: 'application/json', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', webmanifest: 'application/manifest+json', wasm: 'application/wasm' };
export async function servir(port = 0, dossier = fileURLToPath(new URL('../prototype', import.meta.url))) {
  const H = Object.fromEntries((await readFile(join(dossier, '_headers'), 'utf8')).split('\n/sw.js')[0].split('\n').filter(l => /^ {2}/.test(l)).map(l => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
  const s = http.createServer(async (q, r) => { const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); try { const f = p === '/' ? '/index.html' : p, b = await readFile(join(dossier, f)); r.writeHead(200, { ...H, 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404, H); r.end(); } });
  await new Promise(ok => s.listen(port, '127.0.0.1', ok)); return { url: `http://localhost:${s.address().port}/`, fermer: () => s.close() };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log((await servir(+process.argv[2] || 8090, process.argv[3])).url);
