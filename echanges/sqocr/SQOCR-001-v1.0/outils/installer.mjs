// Récupère les composants (non versionnés dans Git) et fabrique les modèles allégés.
// Usage : node outils/installer.mjs [python]   (python doit avoir numpy et onnx)
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const ici = fileURLToPath(new URL('.', import.meta.url)), C = join(ici, '../prototype/composants'), py = process.argv[2] || 'python3', T = mkdtempSync(join(tmpdir(), 'sqocr-'));
const attendu = JSON.parse(readFileSync(join(ici, 'composants.json'), 'utf8'));
mkdirSync(C, { recursive: true });
async function prendre(nom) {
  const c = attendu[nom], deja = c.brut && join(C, c.brut), sha = x => createHash('sha256').update(x).digest('hex');
  if (deja && existsSync(deja) && sha(readFileSync(deja)) === c.sha256) { console.log('✓', nom, '(déjà présent)'); return; }
  const b = Buffer.from(await (await fetch(c.url)).arrayBuffer()), h = sha(b);
  if (h !== c.sha256) throw new Error(`${nom} : empreinte inattendue (${h}). Rien n'est installé.`);
  if (c.brut) { writeFileSync(join(C, c.brut), b); console.log('✓', nom); return; }
  const d = join(T, nom); mkdirSync(d); const f = join(T, nom + '.archive'); writeFileSync(f, b);
  if (c.url.endsWith('.whl')) execFileSync(py, ['-I', '-m', 'zipfile', '-e', f, d]); else execFileSync('tar', ['xzf', f, '-C', d]);
  for (const [de, vers] of Object.entries(c.fichiers)) cpSync(join(d, de), join(C, vers));
  console.log('✓', nom);
}
for (const n of Object.keys(attendu)) await prendre(n);
const outil = (s, ...a) => console.log(execFileSync(py, [join(ici, s), ...a.map(x => join(C, x))], { encoding: 'utf8' }).trim());
outil('elaguer-modele.py', 'rec-v6.onnx', 'rec-fr32.onnx', 'alphabet-fr.json');
outil('compacter-poids.py', 'rec-fr32.onnx', 'rec-fr.onnx');
outil('elaguer-htr.py', 'htr-complet.onnx', 'codec-htr.json', 'alphabet-fr.json', 'htr32.onnx', 'alphabet-htr.json');
outil('compacter-poids.py', 'htr32.onnx', 'htr.onnx');
outil('compacter-poids.py', 'det-v6.onnx', 'det.onnx');
console.log(existsSync(join(C, 'rec-fr.onnx')) ? 'Composants prêts : node outils/serveur.mjs' : 'Échec');
