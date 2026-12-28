// Essai « IA incluse » : relaie une demande vers Workers AI, sans rien garder ni journaliser.
// Seule l'empreinte du code d'accès est publiée ici ; le code lui-même reste hors du dépôt.
const EMPREINTE = 'd952be8f1d1d6097a60a04a0a439e16a170ce090033b78b1bbb60d15f03ab719';
const MODELES = [
  '@cf/google/gemma-4-26b-a4b-it',
  '@cf/mistralai/mistral-small-3.1-24b-instruct',
  '@cf/meta/llama-4-scout-17b-16e-instruct',
  '@cf/google/gemma-3-12b-it',
];
const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

async function autorise(code) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code || ''));
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('') === EMPREINTE;
}

export default {
  async fetch(req, env) {
    if (!(await autorise(req.headers.get('x-code-essai')))) return json({ erreur: 'refusé' }, 403);
    if (req.method !== 'POST') return json({ ok: true, modeles: MODELES });
    const { modele, demande } = await req.json();
    if (!MODELES.includes(modele)) return json({ erreur: 'modèle inconnu' }, 400);
    const t0 = Date.now();
    try {
      const r = await env.AI.run(modele, { ...demande, stream: false, max_tokens: Math.min(demande.max_tokens || 4000, 12000) });
      return json({ ms: Date.now() - t0, r });
    } catch (e) {
      return json({ ms: Date.now() - t0, erreur: String(e && e.message || e).slice(0, 500) }, 502);
    }
  },
};
