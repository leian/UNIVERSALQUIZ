// Essais du relais (voie 2) en local : faux Google (connexion, Drive) et fausse base D1 (node:sqlite).
// Usage : node construire.mjs && node relais/construire.mjs && node tests/test-relais.mjs
import { DatabaseSync } from 'node:sqlite';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url));
if (spawnSync(process.execPath, ['--test', join(ICI, 'verrou-relais.test.mjs')], {stdio:'inherit'}).status !== 0) process.exit(1);
if (spawnSync(process.execPath, ['--test', join(ICI, 'suppression-famille.test.mjs')], {stdio:'inherit'}).status !== 0) process.exit(1);
if (spawnSync(process.execPath, ['--test', join(ICI, 'usage-relais.test.mjs')], {stdio:'inherit'}).status !== 0) process.exit(1);
if (spawnSync(process.execPath, ['--test', join(ICI, 'oauth-secret-transition.test.mjs')], {stdio:'inherit'}).status !== 0) process.exit(1);
const WORKER = pathToFileURL(join(ICI, '..', 'relais', 'dist', 'worker.js')).href;
let echecs = 0;
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if (!c) echecs++; };

// Mesures reproductibles, uniquement sur les parcours fictifs ci-dessous.
// Les lignes retournées/changées par SQLite ne sont PAS les lignes facturées par D1.
let mesure = null;
const incrementer = (k, n = 1) => { if (mesure) mesure[k] += n; };
async function mesurer(parcours, fn) {
  const c = Object.fromEntries([
    'worker', 'http_non_200', 'd1_select', 'd1_lignes_retournees', 'd1_run',
    'd1_lignes_modifiees', 'd1_batch', 'oauth', 'drive_media', 'drive_ecriture',
    'drive_metadata', 'drive_autre', 'apps_script', 'config_github', 'autre_fetch'
  ].map(k => [k, 0]));
  mesure = c;
  try { await fn(); }
  finally { mesure = null; console.log('MESURE_RELAIS ' + JSON.stringify({ parcours, ...c })); }
  return c;
}

/* ---------- fausse base D1 ---------- */
const sql = new DatabaseSync(':memory:');
const DB = {
  prepare: (q) => {
    let args = [];
    const st = {
      bind: (...a) => { args = a; return st; },
      first: async () => {
        incrementer('d1_select');
        const ligne = sql.prepare(q).get(...args) || null;
        incrementer('d1_lignes_retournees', ligne ? 1 : 0);
        return ligne;
      },
      all: async () => {
        incrementer('d1_select');
        const results = sql.prepare(q).all(...args);
        incrementer('d1_lignes_retournees', results.length);
        return { results };
      },
      run: async () => {
        incrementer('d1_run');
        const r = sql.prepare(q).run(...args);
        if (/^\s*(INSERT|UPDATE|DELETE|REPLACE)\b/i.test(q)) incrementer('d1_lignes_modifiees', Number(r.changes));
        return { meta: { changes: Number(r.changes) } };
      }
    };
    return st;
  },
  batch: async (liste) => { incrementer('d1_batch'); sql.exec('BEGIN'); try { const r = []; for (const st of liste) r.push(await st.run()); sql.exec('COMMIT'); return r; } catch (e) { sql.exec('ROLLBACK'); throw e; } }
};

/* ---------- faux Google ---------- */
const fichiers = new Map();        // id → { name, mimeType, parents, contenu }
let n = 0, lectures = 0, revoque = false;
let erreurCorbeille = 0, erreurRevocation = 0;
const COMPTE = 'parent.test@exemple.fr', COMPTE_B = 'autre.test@exemple.fr';
const rep = (o, s = 200) => new Response(typeof o === 'string' ? o : JSON.stringify(o), { status: s });
const vraiFetch = globalThis.fetch;
const STATS = [];
globalThis.fetch = async (url, o = {}) => {
  const u = new URL(typeof url === 'string' ? url : url.url), corps = o.body;
  if (u.host === 'oauth2.googleapis.com') incrementer('oauth');
  else if (u.host === 'www.googleapis.com') {
    if (['POST', 'PATCH', 'DELETE', 'PUT'].includes(o.method)) incrementer('drive_ecriture');
    else if (u.searchParams.get('alt') === 'media') incrementer('drive_media');
    else if (u.pathname === '/drive/v3/about') incrementer('drive_metadata');
    else incrementer('drive_autre');
  } else if (u.host === 'script.google.com') incrementer('apps_script');
  else if (u.host === 'leian.github.io') incrementer('config_github');
  else incrementer('autre_fetch');
  if (u.host === 'oauth2.googleapis.com' && u.pathname === '/token') {
    const p = new URLSearchParams(String(corps));
    if (p.get('client_secret') !== 'secret-essai') return rep({ error: 'invalid_client' }, 401);
    if (p.get('grant_type') === 'authorization_code' && p.get('code') === 'code-b') return rep({access_token:'acces-b',refresh_token:'durable-b',expires_in:3600,scope:'https://www.googleapis.com/auth/drive.file'});
    if (p.get('grant_type') === 'refresh_token' && p.get('refresh_token') === 'durable-b') return rep({access_token:'acces-b',expires_in:3600});
    if (p.get('grant_type') === 'authorization_code') return p.get('code') === 'bon-code' ? rep({ access_token: 'acces-1', refresh_token: 'durable-1', expires_in: 3600, scope: 'https://www.googleapis.com/auth/drive.file' }) : rep({ error: 'invalid_grant' }, 400);
    if (p.get('grant_type') === 'refresh_token') return !revoque && p.get('refresh_token') === 'durable-1' ? rep({ access_token: 'acces-2', expires_in: 3600 }) : rep({ error: 'invalid_grant' }, 400);
  }
  if (u.host === 'oauth2.googleapis.com' && u.pathname === '/revoke') { if (erreurRevocation) return rep({ error: 'incident simulé' }, erreurRevocation); revoque = true; return rep({}); }
  if (u.host === 'leian.github.io' && u.pathname === '/UNIVERSALQUIZ/soccaquiz.json') return rep({ propositions: 'https://script.google.com/macros/s/AKfyPROPOSITIONS/exec' });
  if (u.host === 'script.google.com' && u.pathname === '/macros/s/AKfyPROPOSITIONS/exec') { STATS.push(JSON.parse(String(corps))); return rep({ ok: true }); }
  if (u.host === 'www.googleapis.com') {
    const auth = (o.headers || {}).Authorization || '';
    if (!/^Bearer acces-/.test(auth)) return rep({ error: 'unauthorized' }, 401);
    if (u.pathname === '/drive/v3/about') return rep({ user: { emailAddress: auth === 'Bearer acces-b' ? COMPTE_B : COMPTE, displayName: 'Parent' } });
    if (u.pathname === '/upload/drive/v3/files' && o.method === 'POST') {
      const b = String(corps), limite = b.split('\r\n')[0], parts = b.split(limite);
      const meta = JSON.parse(parts[1].split('\r\n\r\n')[1]), contenu = parts[2].split('\r\n\r\n').slice(1).join('\r\n\r\n').replace(/\r\n$/, '');
      const id = 'g' + (++n);
      fichiers.set(id, { name: meta.name, mimeType: meta.mimeType, parents: meta.parents || ['root'], contenu });
      return rep({ id });
    }
    let m = u.pathname.match(/^\/upload\/drive\/v3\/files\/(\w+)$/);
    if (m && o.method === 'PATCH') { const f = fichiers.get(m[1]); if (!f) return rep({}, 404); f.contenu = String(corps); return rep({ id: m[1] }); }
    m = u.pathname.match(/^\/drive\/v3\/files\/(\w+)$/);
    if (m && u.searchParams.get('alt') === 'media') { const f = fichiers.get(m[1]); lectures++; return f ? rep(f.contenu) : rep({}, 404); }
    if (m && o.method === 'PATCH') { const f = fichiers.get(m[1]); if (!f) return rep({}, 404); if (erreurCorbeille && f.mimeType === 'application/vnd.google-apps.folder' && JSON.parse(corps).trashed) return rep({ error: 'incident simulé' }, erreurCorbeille); Object.assign(f, JSON.parse(corps)); return rep({ id: m[1] }); }
  }
  throw new Error('Appel inattendu : ' + u.href);
};

const env = { DB, GOOGLE_CLIENT_ID: 'client-essai', GOOGLE_CLIENT_SECRET: 'secret-essai', CLE_CHIFFREMENT: Buffer.alloc(32, 7).toString('base64') };
let relais = (await import(WORKER)).default;
const appel = async (chemin, corps, methode) => {
  incrementer('worker');
  const r = await relais.fetch(new Request('https://relais.test' + chemin, corps === undefined ? { method: methode || 'GET', headers: { Origin: 'https://app.soccaquiz.fr' } } : { method: 'POST', body: typeof corps === 'string' ? corps : JSON.stringify(corps), headers: { Origin: 'https://app.soccaquiz.fr' } }), env);
  if (r.status !== 200) incrementer('http_non_200');
  return { statut: r.status, cors: r.headers.get('Access-Control-Allow-Origin'), d: await r.json() };
};

/* 1. inscription */
const refus = await appel('/connexion', { code: 'mauvais-code' });
ok(refus.d.erreur === 'code' && !refus.d.s, 'connexion : un mauvais code est refusé');
// Le nouveau binding doit servir à la connexion, même si l'ancien est invalide.
env.GOOGLE_CLIENT_SECRET_SECURISE = 'secret-essai';
env.GOOGLE_CLIENT_SECRET = 'ancien-invalide';
const ins = await appel('/connexion', { code: 'bon-code', prenom: 'Lana', classe: 'CM1' });
delete env.GOOGLE_CLIENT_SECRET_SECURISE;
env.GOOGLE_CLIENT_SECRET = 'secret-essai'; // la suite couvre la compatibilité avec la version antérieure
ok(ins.d.ok && /^r[A-Za-z0-9]{23}$/.test(ins.d.s) && ins.d.code && ins.d.nouvelle, 'connexion : nouvelle famille, identifiant et code du premier appareil — ' + JSON.stringify(ins.d).slice(0, 120));
const S = ins.d.s;
const ligne = sql.prepare('SELECT * FROM familles').get();
ok(ligne && !/durable-1|parent\.test|Lana/.test(JSON.stringify(ligne)), 'D1 : clé durable, adresse et prénom chiffrés (rien de lisible)');
/* bilan pour la console : totaux seulement, protégé par JETON_CONSOLE */
const bilan = async jeton => { const r = await relais.fetch(new Request('https://relais.test/bilan', { headers: jeton ? { Authorization: 'Bearer ' + jeton } : {} }), env); return { statut: r.status, d: await r.json() }; };
ok((await bilan('')).statut === 404 && (await bilan('x'.repeat(40))).statut === 404, 'bilan : sans secret JETON_CONSOLE, l\'adresse n\'existe pas');
env.JETON_CONSOLE = 'j'.repeat(48);
const b0 = await bilan('mauvais-jeton-mauvais-jeton-mauvais-jeton'), b1 = await bilan('j'.repeat(48));
ok(b0.statut === 404 && b1.statut === 200 && b1.d.familles === 1 && b1.d.actives7 === 1 && b1.d.actives30 === 1 && b1.d.semaines.length === 1 && b1.d.semaines[0].n === 1
  && Object.keys(b1.d).sort().join() === 'actives30,actives7,drive,enfants,familles,ok,parFamille,semaines,t' && b1.d.enfants === 1 && b1.d.parFamille['1'] === 1 && !JSON.stringify(b1.d).includes(S) && !/Lana|parent\.test/.test(JSON.stringify(b1.d)),
  'bilan : mauvais jeton refusé ; bon jeton → totaux seulement (familles, enfants, actives, inscriptions par semaine), sans identifiant — ' + JSON.stringify(b1.d));
ok([...fichiers.values()].some(f => f.name === 'SoccaQuiz' && f.mimeType === 'application/vnd.google-apps.folder') && [...fichiers.values()].some(f => f.name === 'SoccaQuiz – famille.json'), 'Drive : dossier « SoccaQuiz » et fichier de la famille créés');

/* 2. site de l'enfant */
const etat = await appel('/f/' + S + '?api=etat');
ok(etat.statut === 200 && etat.cors === 'https://app.soccaquiz.fr' && etat.d.prenom === 'Lana' && Array.isArray(etat.d.quiz) && etat.d.quiz.length >= 1, 'API etat : prénom, quiz d\'exemple, CORS — ' + JSON.stringify({ statut: etat.statut, prenom: etat.d.prenom, nb: (etat.d.quiz || []).length, err: etat.d.erreur }));
ok(etat.d.reglages && etat.d.reglages.urlParent === 'https://app.soccaquiz.fr/parent/?s=' + S, 'API etat : lien « Espace parent » du site de l\'enfant vers app.soccaquiz.fr/parent — ' + (etat.d.reglages && etat.d.reglages.urlParent));
ok(etat.d.reglages && etat.d.reglages.classe === 'CM1', 'API etat : classe CM1 dans les réglages — ' + (etat.d.reglages && etat.d.reglages.classe));
const page = etat.d.quiz && etat.d.quiz[0] && (etat.d.quiz[0].page || etat.d.quiz[0].fichier || '').replace(/\.html$/, '');
const quiz = await appel('/f/' + S + '?api=quiz&page=' + encodeURIComponent(page));
ok(quiz.d.html && quiz.d.html.length > 500, 'API quiz : contenu du quiz d\'exemple (' + (quiz.d.html || '').length + ' caractères) ' + (quiz.d.erreur || ''));

const partie = { quiz: page, titre: 'Capitales', score: 7, total: 10, _id: 'app1x', questions: [{ q: 'Capitale de l\'Italie ?', cat: 'Europe', donne: 'Milan', attendu: 'Rome', ok: false, k: 'k1' }] };
const enr = await appel('/f/' + S, { api: 'enregistrer', d: JSON.stringify(partie) });
const deja = await appel('/f/' + S, { api: 'enregistrer', d: JSON.stringify(partie) });
ok(enr.d.ok && deja.d.deja, 'API enregistrer : partie enregistrée une seule fois — ' + JSON.stringify([enr.d, deja.d]).slice(0, 160));
const resultats = [...fichiers.values()].find(f => /Résultats/.test(f.name));
ok(resultats && /Rome/.test(resultats.contenu), 'Drive : la partie est dans le fichier des résultats (' + (resultats && resultats.name) + ')');

/* 2 bis. concurrence sur les résultats : deux écritures distinctes et un rejeu identique.
   Contrôle du contenu persistant et non des seules confirmations HTTP.
   Les identifiants sont propres à ce scénario et ne changent pas les tests existants. */
{
  const requete = id => appel('/f/' + S, {
    api: 'enregistrer', d: JSON.stringify({ ...partie, _id: id })
  });
  const compter = id => {
    const contenu = JSON.parse(resultats.contenu);
    // Chaque résultat est une ligne du tableau simulé ; ne compter que la cellule ID.
    let n = 0;
    function parcourir(x) {
      if (Array.isArray(x)) {
        if (typeof x[0] === 'string' && x[0].startsWith('r:') && x[0].endsWith(':' + id)) n++;
        else x.forEach(parcourir);
      } else if (x && typeof x === 'object') Object.values(x).forEach(parcourir);
    }
    parcourir(contenu);
    return n;
  };
  const distinctes = await Promise.all([requete('concurrenta'), requete('concurrentb')]);
  ok(distinctes.every(r => r.statut === 200 && r.d.ok), 'concurrence : deux résultats distincts confirmés');
  ok(compter('concurrenta') === 1 && compter('concurrentb') === 1,
    'concurrence : deux résultats distincts persistés exactement une fois');
  const identiques = await Promise.all([requete('concurrentc'), requete('concurrentc')]);
  ok(identiques.every(r => r.statut === 200 && r.d.ok) && identiques.some(r => r.d.deja),
    'concurrence : deux envois identiques confirmés, dont un déjà reçu');
  ok(compter('concurrentc') === 1, 'concurrence : un seul résultat persistant pour le même identifiant');
}

/* 3. relais redémarré (autre machine) : tout est relu dans le Drive */
relais = (await import(WORKER + '?redemarrage=1')).default;
const avant = lectures;
const etat2 = await appel('/f/' + S + '?api=etat');
ok(etat2.d.prenom === 'Lana' && etat2.d.quiz.length === etat.d.quiz.length && lectures > avant, 'redémarrage : données relues dans le Drive de la famille (' + (lectures - avant) + ' lectures)');
const avant2 = lectures;
await appel('/f/' + S + '?api=etat');
ok(lectures === avant2, 'mémoire : une seconde demande ne relit pas le Drive');

/* 4. espace parent : appairer l'appareil puis demander une page */
const app = await appel('/f/' + S, { api: 'appairer', code: ins.d.code, nom: 'Téléphone' });
ok(app.d.cle && app.d.role === 'proprio', 'appairer : clé du premier appareil (rôle proprio) — ' + JSON.stringify(app.d).slice(0, 100));
const reuse = await appel('/f/' + S, { api: 'appairer', code: ins.d.code, nom: 'Autre' });
ok(!reuse.d.cle, 'appairer : le code ne sert qu\'une fois');
const tb = await appel('/f/' + S, { api: 'parent', cle: app.d.cle, action: 'page', page: 'tableau-de-bord' });
ok(tb.d.html && tb.d.html.length > 1000 && tb.d.prenom === 'Lana', 'espace parent : page tableau de bord — ' + (tb.d.erreur || (tb.d.html || '').length));
ok(tb.d.reglages?.dossierUrl === 'https://drive.google.com/drive/folders/' + encodeURIComponent(ligne.dossier),
  'lien Drive parent : dossier Google réel plutôt que dossier virtuel du profil');
ok(!etat.d.reglages?.dossierUrl, 'le lien Drive est absent du site enfant');
const sans = await appel('/f/' + S, { api: 'parent', cle: 'fausse', action: 'page', page: 'tableau-de-bord' });
ok(sans.statut === 401 && !sans.d.html, 'espace parent : refusé sans clé reconnue');
const enfants = await appel('/f/' + S, { api: 'parent', cle: app.d.cle, action: 'apiAjouterEnfant', args: [{ prenom: 'Hugo', classe: 'CP' }] });
ok(enfants.d.r && !enfants.d.r.erreur, 'espace parent : ajouter un enfant (Hugo) — ' + JSON.stringify(enfants.d).slice(0, 160));
const etatH = await appel('/f/' + S + '?api=etat&e=' + (enfants.d.r && (enfants.d.r.id || (enfants.d.r.enfant && enfants.d.r.enfant.id)) || 'b'));
ok(etatH.d.prenom === 'Hugo', 'site de Hugo : son propre accueil — ' + etatH.d.prenom);
ok([...fichiers.values()].some(f => /\(Hugo\)\.json$/.test(f.name)), 'Drive : fichiers de Hugo séparés — ' + [...fichiers.values()].map(f => f.name).join(', '));

const idHugo = enfants.d.r && (enfants.d.r.id || (enfants.d.r.enfant && enfants.d.r.enfant.id)) || 'b';
const ren = await appel('/f/' + S, { api: 'parent', cle: app.d.cle, e: idHugo, action: 'apiRenommerEnfant', args: [{ prenom: 'Hugo-Léo' }] });
const etatR = await appel('/f/' + S + '?api=etat&e=' + idHugo);
const ren1 = await appel('/f/' + S, { api: 'parent', cle: app.d.cle, action: 'apiRenommerEnfant', args: [{ prenom: 'Lana-Rose' }] });
const etat1 = await appel('/f/' + S + '?api=etat');
const double = await appel('/f/' + S, { api: 'parent', cle: app.d.cle, action: 'apiRenommerEnfant', args: [{ prenom: 'hugo-léo' }] });
ok(ren.d.r && ren.d.r.ok && etatR.d.prenom === 'Hugo-Léo' && ren1.d.r && ren1.d.r.ok && etat1.d.prenom === 'Lana-Rose' && double.d.r && double.d.r.erreur,
  'renommer un enfant (le premier aussi), prénom en double refusé — ' + [etatR.d.prenom, etat1.d.prenom, JSON.stringify(double.d.r)].join(' / '));
await appel('/f/' + S, { api: 'parent', cle: app.d.cle, action: 'apiRenommerEnfant', args: [{ prenom: 'Lana' }] });
await appel('/f/' + S, { api: 'parent', cle: app.d.cle, e: idHugo, action: 'apiRenommerEnfant', args: [{ prenom: 'Hugo' }] });
const apps = await appel('/f/' + S, { api: 'parent', cle: app.d.cle, action: 'apiAppareils' });
const moi = apps.d.r && apps.d.r.appareils.find(x => x.moi);
const renA = await appel('/f/' + S, { api: 'parent', cle: app.d.cle, action: 'apiRenommerAppareil', args: [{ id: moi && moi.id, nom: 'Tablette <b>salon</b>' }] });
const apps2 = await appel('/f/' + S, { api: 'parent', cle: app.d.cle, action: 'apiAppareils' });
ok(renA.d.r && renA.d.r.ok && apps2.d.r.appareils.find(x => x.moi).nom === 'Tablette bsalon/b', 'renommer un appareil (nom nettoyé) — ' + JSON.stringify(apps2.d.r && apps2.d.r.appareils));

/* #87 : identité et révocation de la seule clé courante */
{
  ok(tb.d.reglages?.compteParent?.emailFamille === COMPTE, 'compte parent : adresse familiale authentifiée');
  const invitation = await appel('/f/' + S, {api:'parent',cle:app.d.cle,action:'apiInviterAppareil',args:[{role:'parent',nom:'Invité'}]});
  const invite = await appel('/f/' + S, {api:'appairer',code:invitation.d.r.code,nom:'Invité'});
  const lecture = await appel('/f/' + S, {api:'parent',cle:invite.d.cle,action:'page',page:'tableau-de-bord'});
  ok(lecture.d.reglages?.compteParent?.role === 'parent' && lecture.d.reglages?.compteParent?.emailFamille === '', 'compte invité : adresse propriétaire non divulguée');
  const sortie = await appel('/f/' + S, {api:'parent',cle:invite.d.cle,action:'deconnexion'});
  const apres = await appel('/f/' + S, {api:'parent',cle:invite.d.cle,action:'page',page:'tableau-de-bord'});
  const encore = await appel('/f/' + S, {api:'parent',cle:app.d.cle,action:'page',page:'tableau-de-bord'});
  ok(sortie.d.ok && apres.statut === 401 && !apres.d.html && encore.d.html, 'déconnexion : clé révoquée, autre appareil intact');
  const publique = await appel('/f/' + S + '?api=etat');
  ok(!JSON.stringify(publique.d).includes(COMPTE), 'compte Google absent de la réponse enfant publique');
}

/* 4 bis. schémas : F (SVG nettoyé), Z (toucher la zone), E (légender), aller-retour du texte */
const svgPiege = '<svg viewBox="0 0 300 200" onload="alert(1)"><script>alert(2)</script><rect id="coeur" x="120" y="60" width="60" height="60" fill="#e57373"/><ellipse id="poumons" cx="70" cy="90" rx="40" ry="60" fill="#90caf9"/><circle id="estomac" cx="230" cy="140" r="35" fill="#ffcc80" style="background:url(javascript:alert(3))"/><a href="javascript:alert(4)"><text x="10" y="20">piège</text></a><text x="150" y="190" text-anchor="middle">Le corps</text></svg>';
const texteSch = ['T|Le corps humain|Les organes|sciences|🫀|🩺', '## Organes|🫀',
  'F|corps|' + svgPiege,
  'Z|Touche le cœur.|coeur|Le cœur pompe le sang.|sch=corps',
  'E|Légende le schéma.|coeur=Cœur|poumons=Poumons|estomac=Estomac|Chaque organe a un rôle.|sch=corps',
  'Z|Touche le foie.|foie|Zone absente : ignorée.|sch=corps',
  'Q|Quel organe fait respirer ?|Les poumons|Le cœur|L\'estomac|exp=Les poumons font respirer.',
  'V|Le cœur est un muscle.|V|Oui.', 'S|Organe qui digère ?|estomac|C\'est l\'estomac.', 'M|Le cœur pompe le sang.'].join('\n');
const ajout = await appel('/f/' + S, { api: 'parent', cle: app.d.cle, action: 'apiAjouterQuiz', args: [texteSch] });
ok(ajout.d.r && ajout.d.r.ok && ajout.d.r.nb === 5 && (ajout.d.r.avertissements || []).some(a => /schéma ou zone/.test(a)), 'schémas : quiz créé, la zone absente est écartée — ' + JSON.stringify(ajout.d.r).slice(0, 200));
const qSch = await appel('/f/' + S + '?api=quiz&page=' + encodeURIComponent(ajout.d.r.page));
const h = String(qSch.d.html || '').replace(/\\u003c/g, '<');
ok(/"type":"zone"/.test(h) && /"type":"legende"/.test(h) && /<svg viewBox/.test(h), 'schémas : exercices Z et E dans la page du quiz');
/* partager ce quiz (créé pour le premier enfant) avec Hugo : copié dans ses fichiers, une seule fois */
{
  const fam = await appel('/f/' + S, { api: 'parent', cle: app.d.cle, action: 'page', page: 'tableau-de-bord' });
  const autre = ((fam.d.reglages || {}).famille || []).find(x => !x.ici) || null;
  const p1 = await appel('/f/' + S, { api: 'parent', cle: app.d.cle, action: 'apiPartagerQuiz', args: [ajout.d.r.page + '.html', [autre && autre.parent]] });
  const p2 = await appel('/f/' + S, { api: 'parent', cle: app.d.cle, action: 'apiPartagerQuiz', args: [ajout.d.r.page + '.html', [autre && autre.parent]] });
  const catH = await appel('/f/' + S + '?api=etat&e=' + idHugo);
  const titresH = JSON.stringify(catH.d).match(/Le corps humain/g) || [];
  ok(!!autre && p1.d.r && p1.d.r.faits.length === 1 && p2.d.r && p2.d.r.deja.length === 1 && titresH.length >= 1,
    'relais : « Partager » un quiz avec l\'autre enfant (copié une fois, doublon évité) — ' + JSON.stringify([autre && autre.prenom, p1.d.r, p2.d.r]).slice(0, 300));
}
ok(!/onload|<script>alert|javascript:|url\(|<a |style=/.test(h.replace(/<script[^>]*>[\s\S]*?MoteurQuiz/, '')) && /id=\\?"coeur\\?"/.test(h) && /Le corps/.test(h), 'schémas : SVG nettoyé (ni script, ni événement, ni adresse, ni style), zones et texte gardés');
const txt = await appel('/f/' + S, { api: 'parent', cle: app.d.cle, action: 'apiTexteQuiz', args: [ajout.d.r.page + '.html'] });
const lignes = String(txt.d.r && (txt.d.r.texte || txt.d.r) || '');
ok(/^F\|s1\|<svg/m.test(lignes) && /^Z\|Touche le cœur\.\|coeur\|.*sch=s1/m.test(lignes) && /^E\|Légende le schéma\.\|coeur=Cœur\|poumons=Poumons\|estomac=Estomac\|.*sch=s1/m.test(lignes) && (lignes.match(/^F\|/gm) || []).length === 1, 'schémas : texte en lignes (Corriger moi-même) avec un seul F et sch= — ' + lignes.split('\n').filter(l => /^[FZE]\|/.test(l)).map(l => l.slice(0, 60)).join(' / '));

/* Publication idempotente : ignorer la première confirmation, puis redémarrer le relais avant le réessai. */
{
  const texte = texteSch.replace(/^T\|[^|]+/, 'T|Recette publication unique');
  const args = [texte, [], '', '', 20, 'a'.repeat(32)];
  const requete = a => appel('/f/' + S, {api:'parent',cle:app.d.cle,action:'apiAjouterQuiz',args:a});
  const premiere = await requete(args);
  relais = (await import(WORKER + '?redemarrage-publication=1')).default;
  const etat = await appel('/f/' + S, {api:'parent',cle:app.d.cle,action:'apiEtatPublications',args:[[args[5],'c'.repeat(32)]]});
  ok(etat.d.r?.ok && JSON.stringify(etat.d.r.trouvees)===JSON.stringify([args[5]]), 'publication : état retrouvé après redémarrage, sans nouveau quiz');
  const autreProfil = await appel('/f/' + S, {api:'parent',cle:app.d.cle,action:'apiEtatPublications',args:[[args[5]]],e:idHugo});
  ok(autreProfil.d.r?.ok && autreProfil.d.r.trouvees.length===0, 'publication : état absent dans un autre profil');
  const reprise = await requete(args);
  const cat = await appel('/f/' + S + '?api=etat');
  const comptes = (cat.d.quiz || []).filter(q=>q.titre==='Recette publication unique');
  ok(premiere.d.r?.ok && reprise.d.r?.ok && reprise.d.r.reutilise && premiere.d.r.page===reprise.d.r.page && comptes.length===1,
    'publication : même demande après redémarrage du relais, un seul quiz persistant');
  const autre = await requete([...args.slice(0,5),'b'.repeat(32)]);
  ok(autre.d.r?.ok && autre.d.r.page!==premiere.d.r?.page, 'publication : nouvel identifiant, nouveau quiz même si contenu identique');
  const conflit = await requete([texte.replace('Recette publication unique','Recette différente'), ...args.slice(1)]);
  ok(!!conflit.d.r?.erreur, 'publication : identifiant réutilisé avec un contenu différent, refus');
  for(const resultat of [premiere,autre]) if(resultat.d.r?.page)
    await appel('/f/' + S, {api:'parent',cle:app.d.cle,action:'apiSupprimerQuiz',args:[resultat.d.r.page+'.html']});
}

/* 5. reconnexion du même compte : même famille, nouveau code d'appareil */
const re = await appel('/connexion', { code: 'bon-code', prenom: '', classe: '' });
ok(re.d.s === S && re.d.code && re.d.nouvelle === false && !re.d.ajoute, 'reconnexion : même famille, nouveau code');
const reM = await appel('/connexion', { code: 'bon-code', prenom: 'Mathilde', classe: 'CE1' });
const etatM = await appel('/f/' + S + '?api=etat&e=' + reM.d.enfant);
const reL = await appel('/connexion', { code: 'bon-code', prenom: 'lana', classe: 'CP' });
ok(reM.d.s === S && reM.d.ajoute === true && etatM.d.prenom === 'Mathilde' && reL.d.ajoute === false && reL.d.enfant === 'a',
  'réinstaller avec un nouveau prénom : l\'enfant rejoint la famille (prénom connu : ouvert, pas de doublon) — ' + JSON.stringify([reM.d, etatM.d.prenom, reL.d.enfant]));
const supM = await appel('/f/' + S, { api: 'parent', cle: app.d.cle, action: 'apiSupprimerSite', args: [{ confirmation: 'Mathilde' }], e: reM.d.enfant });
ok(supM.d.r && supM.d.r.ok, 'supprimer Mathilde — ' + JSON.stringify(supM.d).slice(0, 120));

/* compteur des appels à l'API Drive (bilan pour la console) */
{
  const bd = await bilan('j'.repeat(48));
  ok(bd.d.enfants === 2 && bd.d.parFamille['2'] === 1 && bd.d.parFamille['1'] === 0, 'bilan : enfant ajouté depuis l\'espace parent compté (2 enfants, 1 famille de 2) — ' + JSON.stringify([bd.d.enfants, bd.d.parFamille]));
  sql.prepare('UPDATE familles SET nb_enfants = NULL').run();
  const bAncien = await bilan('j'.repeat(48));
  ok(bAncien.d.enfants === 2 && sql.prepare('SELECT nb_enfants FROM familles').get().nb_enfants === 2, 'bilan : famille inscrite avant le compteur → enfants comptés une fois, nombre gardé');
  const d = bd.d.drive || {};
  ok(bd.statut === 200 && Array.isArray(d.jours) && d.jours.length === 1 && d.jours[0].appels > 5 && /^\d{4}-\d{2}-\d{2}$/.test(d.jours[0].jour) && d.pointeMinute > 0 && d.pointeMinute <= d.jours[0].appels && !JSON.stringify(d).includes(S),
    'bilan : appels à l\'API Drive comptés par jour et pointe par minute, sans identifiant — ' + JSON.stringify(d).slice(0, 160));
}
/* 6. suppression : un enfant parmi d'autres, puis le dernier (SoccaQuiz quitte la famille) */
const idH = enfants.d.r && (enfants.d.r.id || (enfants.d.r.enfant && enfants.d.r.enfant.id)) || 'b';
const supH = await appel('/f/' + S, { api: 'parent', cle: app.d.cle, action: 'apiSupprimerSite', args: [{ confirmation: 'Hugo' }], e: idH });
ok(supH.d.r && supH.d.r.ok && supH.d.r.reste && supH.d.r.reste[0] === 'Lana', 'supprimer Hugo : Lana reste — ' + JSON.stringify(supH.d).slice(0, 140));
ok([...fichiers.values()].filter(f => /\(Hugo\)\.json$/.test(f.name)).every(f => f.trashed), 'Drive : fichiers de Hugo à la corbeille');
ok([...fichiers.values()].filter(f => /Résultats\.json$/.test(f.name)).every(f => !f.trashed), 'Drive : fichiers de Lana intacts');
// T03 : les échecs externes ne doivent ni effacer D1 ni annoncer un succès.
const supprimerDernier = () => appel('/f/' + S, { api: 'parent', cle: app.d.cle, action: 'apiSupprimerSite', args: [{ confirmation: 'Lana' }] });
for (const code of [403, 429, 500]) {
  erreurCorbeille = code;
  const r = await supprimerDernier();
  ok(r.statut === 503 && !r.d.r?.complet && !!sql.prepare('SELECT id FROM familles WHERE id = ?').get(S) && !revoque, 'T03 : erreur Drive ' + code + ' conserve D1 et ne révoque pas Google');
}
erreurCorbeille = 0;
erreurRevocation = 500;
const eRev = await supprimerDernier();
ok(eRev.statut === 503 && !eRev.d.r?.complet && !!sql.prepare('SELECT id FROM familles WHERE id = ?').get(S) && !revoque, 'T03 : révocation refusée conserve D1 et ne confirme pas la suppression');
erreurRevocation = 0;
const supL = await appel('/f/' + S, { api: 'parent', cle: app.d.cle, action: 'apiSupprimerSite', args: [{ confirmation: 'Lana' }] });
ok(supL.d.r && supL.d.r.ok && supL.d.r.complet, 'supprimer le dernier enfant : suppression complète — ' + JSON.stringify(supL.d).slice(0, 140));
ok(revoque, 'accès Google retiré (révocation)');
ok(!sql.prepare('SELECT id FROM familles WHERE id = ?').get(S), 'D1 : famille effacée');
ok([...fichiers.values()].find(f => f.name === 'SoccaQuiz' && f.mimeType === 'application/vnd.google-apps.folder').trashed, 'Drive : dossier « SoccaQuiz » à la corbeille');
ok((await appel('/f/' + S + '?api=etat')).statut === 404, 'site de l\'enfant : « n\'existe plus » (404)');

/* 7. adresses inconnues */
ok((await appel('/f/rInconnue00000000000000000?api=etat')).statut === 404, 'famille inconnue : 404 (« supprimée »)');
ok((await appel('/f/pas-un-id?api=etat')).statut === 404, 'identifiant mal formé : 404');

ok(STATS.length >= 2 && STATS.every(x => x.type === 'stat' && x.evts.length === 1 && Object.keys(x.evts[0]).join() === 'e,v' && x.evts[0].v === 'relais') && STATS.some(x => x.evts[0].e === 'installation') && STATS.some(x => x.evts[0].e === 'suppression'), 'compteurs anonymes envoyés à la console (installation, suppression ; rien d\'autre) — ' + JSON.stringify(STATS));
/* #87 : deux familles simultanées, aucune clé croisée */
{
  revoque = false;
  const a = await appel('/connexion', {code:'bon-code',prenom:'Alpha',classe:'CM1'});
  const b = await appel('/connexion', {code:'code-b',prenom:'',classe:''});
  const ka = await appel('/f/'+a.d.s,{api:'appairer',code:a.d.code});
  const kb = await appel('/f/'+b.d.s,{api:'appairer',code:b.d.code});
  const lire = (s,cle) => appel('/f/'+s,{api:'parent',cle,action:'page',page:'tableau-de-bord'});
  const initial = await lire(b.d.s,kb.d.cle);
  const compte = (action, arg) => appel('/f/'+b.d.s,{api:'parent',cle:kb.d.cle,action,args:[arg]});
  ok(b.d.nouvelle && initial.d.reglages.proprio && initial.d.reglages.famille.length === 1 &&
    initial.d.reglages.famille[0].ici && !initial.d.reglages.famille[0].prenom, 'première connexion sans prénom, une place disponible');
  const niveau = await compte('apiClasse',{classe:'adulte'});
  const nom = await compte('apiRenommerEnfant',{prenom:'Beta'});
  const lien = initial.d.reglages.appli;
  const catalogue = () => appel('/f/'+b.d.s+'?api=etat');
  const avant = (await catalogue()).d.quiz.length;
  for (const titre of ['Première série','Deuxième série']) {
    const texte = texteSch.replace(/^T\|[^|]+/, 'T|' + titre);
    const ajout = await compte('apiAjouterQuiz',texte);
    ok(ajout.d.r.ok, 'création pour le même profil · ' + titre);
  }
  const apres = await catalogue();
  ok(niveau.d.r.ok && nom.d.r.ok && apres.d.reglages.classe === 'adulte' && apres.d.quiz.length === avant + 2 &&
    lien === 'https://app.soccaquiz.fr/?s=' + b.d.s && (await lire(b.d.s,kb.d.cle)).d.reglages.appli === lien,
    'profil adulte complété et deux quiz disponibles via le lien initial');
  const pa = await lire(a.d.s,ka.d.cle), pb = await lire(b.d.s,kb.d.cle);
  ok(a.d.s !== b.d.s && pa.d.prenom === 'Alpha' && pb.d.prenom === 'Beta' && pa.d.reglages?.compteParent?.emailFamille === COMPTE && pb.d.reglages?.compteParent?.emailFamille === COMPTE_B, 'deux comptes : familles et identités distinctes');
  const ab = await lire(a.d.s,kb.d.cle), ba = await lire(b.d.s,ka.d.cle);
  ok(ab.statut === 401 && ba.statut === 401 && !ab.d.html && !ba.d.html, 'deux comptes : clés croisées refusées');
  const sortie = await appel('/f/'+a.d.s,{api:'parent',cle:ka.d.cle,action:'deconnexion'});
  ok(sortie.d.ok && (await lire(a.d.s,ka.d.cle)).statut === 401 && (await lire(b.d.s,kb.d.cle)).d.prenom === 'Beta', 'déconnexion A : B reste accessible');
  // Parcours représentatifs : une famille équipée, deux quiz, aucune requête réseau réelle.
  const changement = await compte('apiClasse', { classe: 'CM1' });
  ok(changement.d.r.ok, 'mesure : profil enfant CM1');
  relais = (await import(WORKER + '?mesure-froid=1')).default;
  const froid = await mesurer('etat_froid', async () => {
    const x = await catalogue();
    ok(x.statut === 200 && x.d.reglages.classe === 'CM1', 'mesure : catalogue à froid');
  });
  const chaud = await mesurer('etat_chaud', async () => {
    ok((await catalogue()).statut === 200, 'mesure : catalogue à chaud');
  });
  ok(froid.drive_media > 0 && chaud.drive_media === 0, 'mesure : bénéfice du cache Drive');
  const enfant = await mesurer('enfant_2_parties_chaud', async () => {
    const x = await catalogue();
    const pages = x.d.quiz.slice(0, 2).map(q => (q.page || q.fichier || '').replace(/\.html$/, ''));
    ok(pages.length === 2 && pages.every(Boolean), 'mesure : deux quiz disponibles');
    for (const [i, p] of pages.entries()) {
      const q = await appel('/f/'+b.d.s+'?api=quiz&page='+encodeURIComponent(p));
      ok(q.statut === 200 && q.d.html, 'mesure : quiz ouvert');
      const e = await appel('/f/'+b.d.s, { api: 'enregistrer', d: JSON.stringify({ ...partie, quiz: p, _id: 'mesure-partie-'+i }) });
      ok(e.statut === 200 && e.d.ok && !e.d.deja, 'mesure : résultat enregistré');
      ok((await catalogue()).statut === 200, 'mesure : actualisation après partie');
    }
  });
  ok(enfant.worker === 7 && enfant.http_non_200 === 0 && enfant.drive_ecriture >= 2, 'mesure : 7 requêtes relais pour deux parties');
  const parent = await mesurer('parent_tableau_chaud', async () => {
    const p = await lire(b.d.s, kb.d.cle);
    ok(p.statut === 200 && p.d.html, 'mesure : page parent ouverte');
    for (const [action, args] of [['apiLister', [{details:'1'}]], ['apiFiltreQuiz', []], ['apiAppareils', []], ['apiSignalements', []]]) {
      const x = await appel('/f/'+b.d.s, {api:'parent',cle:kb.d.cle,action,args});
      ok(x.statut === 200 && x.d.r && !x.d.r.erreur, 'mesure : '+action);
    }
  });
  ok(parent.worker === 5 && parent.http_non_200 === 0, 'mesure : 5 requêtes relais pour le tableau parent');
  const creation = await mesurer('parent_creation_chaud', async () => {
    const p = await appel('/f/'+b.d.s, {api:'parent',cle:kb.d.cle,action:'page',page:'ajouter'});
    ok(p.statut === 200 && p.d.html, 'mesure : page de création ouverte');
    const x = await compte('apiAjouterQuiz', texteSch.replace(/^T\|[^|]+/, 'T|Mesure création'));
    ok(x.statut === 200 && x.d.r.ok, 'mesure : quiz créé');
  });
  ok(creation.worker === 2 && creation.http_non_200 === 0 && creation.drive_ecriture > 0, 'mesure : 2 requêtes relais pour la création (hors IA)');
}
console.log(echecs ? '\n' + echecs + ' échec(s).' : '\nTout est vert.');
process.exit(echecs ? 1 : 0);
