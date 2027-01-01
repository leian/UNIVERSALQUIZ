// Petit serveur local du prototype. Usage : node outils/serveur.mjs [port] [dossier-corpus]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const TYPES = { '.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.jpg': 'image/jpeg', '.png': 'image/png', '.pdf': 'application/pdf', '.webmanifest': 'application/manifest+json' };
const racine = resolve(fileURLToPath(new URL('../prototype', import.meta.url)));
export function demarrer(port = 8787, corpus = null, isole = true) {
  const s = createServer(async (q, r) => {
    let p = decodeURIComponent(new URL(q.url, 'http://x').pathname), base = racine;
    if (corpus && p.startsWith('/corpus/')) { base = resolve(corpus); p = p.slice(7); }
    if (p.endsWith('/')) p += 'index.html';
    const f = normalize(join(base, p)); if (!f.startsWith(base)) { r.writeHead(403).end(); return; }
    try {
      const b = await readFile(f), h = { 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache', 'content-length': b.length };
      // Sans ces deux en-têtes, le navigateur n'autorise qu'un seul fil de calcul.
      if (isole) Object.assign(h, { 'cross-origin-opener-policy': 'same-origin', 'cross-origin-embedder-policy': 'require-corp' });
      r.writeHead(200, h).end(b);
    } catch { r.writeHead(404).end('absent'); }
  });
  return new Promise(ok => s.listen(port, '127.0.0.1', () => ok(s)));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const port = +process.argv[2] || 8787; await demarrer(port, process.argv[3]); console.log(`Prototype SQOCR : http://localhost:${port}/`); }
