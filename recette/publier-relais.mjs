// Déploiement strictement limité au Worker de recette ; aucune clé dans GitHub ou les logs.
import { randomBytes } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const WORKER = 'soccaquiz-relais-recette';
const KEY = 'CLE_CHIFFREMENT';

export async function publierRelais({ env = process.env, fetcher = globalThis.fetch,
  deploy = () => execFileSync('npx', ['--yes', 'wrangler@4', 'deploy', '--config', 'recette/wrangler.json'],
    { stdio: 'inherit', env: { ...process.env, GOOGLE_SECRET: '' } }),
  hasard = randomBytes } = {}) {
  const account = env.CLOUDFLARE_ACCOUNT_ID;
  if (!/^[a-f0-9]{32}$/i.test(account || '') || !env.CLOUDFLARE_API_TOKEN || !env.GOOGLE_SECRET)
    throw Error('Configuration Cloudflare/Google de recette incomplète.');
  const base = 'https://api.cloudflare.com/client/v4/accounts/' + account + '/workers/scripts';
  const secrets = '/' + WORKER + '/secrets';
  async function api(path, body) {
    // Ne jamais afficher la réponse brute, les en-têtes ou le corps d'une requête.
    let response, json;
    try {
      response = await fetcher(base + path, {
        method: body === undefined ? 'GET' : 'PUT',
        headers: { Authorization: 'Bearer ' + env.CLOUDFLARE_API_TOKEN, 'Content-Type': 'application/json' },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
        redirect: 'error'
      });
      json = await response.json();
    } catch { throw Error('Vérification Cloudflare impossible. Arrêt sans renouvellement de clé.'); }
    if (!response.ok || json?.success !== true) throw Error('Opération Cloudflare refusée. Arrêt.');
    return json.result;
  }
  async function liste(path, field) {
    const rows = await api(path);
    if (!Array.isArray(rows) || !rows.every(x => typeof x?.[field] === 'string'))
      throw Error('Liste Cloudflare invalide. Arrêt.');
    return rows.map(x => x[field]);
  }
  const existe = (await liste('', 'id')).includes(WORKER);
  if (existe && !(await liste(secrets, 'name')).includes(KEY))
    throw Error('Worker de recette existant sans clé : intervention requise, aucune régénération.');
  deploy();
  const apres = await liste(secrets, 'name');
  if (existe && !apres.includes(KEY))
    throw Error('Clé non conservée au déploiement : arrêt, aucune régénération.');
  if (!apres.includes(KEY)) {
    const cle = hasard(32).toString('base64');
    if (Buffer.from(cle, 'base64').length !== 32) throw Error('Clé de recette invalide.');
    await api(secrets, { name: KEY, type: 'secret_text', text: cle });
  }
  await api(secrets, { name: 'GOOGLE_CLIENT_SECRET', type: 'secret_text', text: env.GOOGLE_SECRET });
  const final = await liste(secrets, 'name');
  if (!final.includes(KEY) || !final.includes('GOOGLE_CLIENT_SECRET'))
    throw Error('Secrets de recette non confirmés. Arrêt.');
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await publierRelais();
    console.log('Secrets du Worker de recette configurés et confirmés (valeurs non affichées).');
  } catch (e) {
    // Ne pas afficher les exceptions du CLI (elles pourraient inclure des données sensibles).
    console.error('Publication du relais de recette interrompue ; vérifier la configuration et les secrets sur Cloudflare.');
    process.exitCode = 1;
  }
}
