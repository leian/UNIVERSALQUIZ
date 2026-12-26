const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { mkdtemp, rm } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');
const { randomBytes } = require('node:crypto');
const { test: base, expect } = require('@playwright/test');

const repo = resolve(__dirname, '../..');
const app = 'http://127.0.0.1:3000';
const childDeployment = 'AKfycbENFANT_essai_0123456789';

const test = base.extend({
  famille: async ({ context }, use) => {
    const drive = await mkdtemp(join(tmpdir(), 'soccaquiz-playwright-'));
    const google = spawn(process.execPath, [
      join(repo, 'tests/faux-google.mjs'), join(repo, 'build'), drive, '0', '127.0.0.1',
    ], { stdio: ['ignore', 'pipe', 'inherit'] });
    const closed = once(google, 'close');
    try {
      const port = await Promise.race([
        (async () => {
          let output = '';
          for await (const chunk of google.stdout) {
            output += chunk;
            const match = output.match(/faux Google prêt sur (\d+)/);
            if (match) return match[1];
          }
          throw new Error('Google simulé n’a annoncé aucun port.');
        })(),
        closed.then(([code]) => { throw new Error(`Google simulé arrêté (${code}).`); }),
      ]);
      const server = `http://127.0.0.1:${port}`;
      const enfant = `${app}/?exec=${encodeURIComponent(app + '/exec')}`;
      const parent = `${app}/parent/?exec=${encodeURIComponent(app + '/exec')}`;
      const evalServeur = async code => {
        const response = await fetch(server + '/eval', { method: 'POST', body: code });
        if (!response.ok) throw new Error(await response.text());
        const result = await response.json();
        if (result.erreur_serveur) throw new Error(result.erreur_serveur);
        return result.r;
      };

      const invitation = randomBytes(32).toString('hex');
      await evalServeur(`
        CONFIG.invitation = empreinte_("${invitation}");
        CONFIG.prenom = "Camille";
        CONFIG.urlParent = "";
        CONFIG.urlEnfant = "https://script.google.com/macros/s/${childDeployment}/exec";
        PREMIER_CFG_ = null;
        choisirEnfant_("");
        0
      `);

      let perdreReponseEnregistrement = false, perdreReponsePublication = false;
      await context.route('**/*', async route => {
        const request = route.request();
        const url = new URL(request.url());
        if (url.origin === app && url.pathname === '/exec') {
          const method = request.method();
          const response = await fetch(server + url.pathname + url.search, {
            method,
            body: method === 'POST' ? request.postData() : undefined,
          });
          if (perdreReponseEnregistrement && method === 'POST' && request.postDataJSON()?.api === 'enregistrer') {
            const resultat = await response.clone().json();
            if (response.ok && resultat.ok === true) {
              perdreReponseEnregistrement = false;
              return route.abort('connectionreset');
            }
          }
          if (perdreReponsePublication && method === 'POST' && request.postDataJSON()?.action === 'apiAjouterQuiz') {
            const resultat = await response.clone().json();
            if (response.ok && resultat.r?.ok === true) {
              perdreReponsePublication = false;
              return route.abort('connectionreset');
            }
          }
          return route.fulfill({
            status: response.status,
            contentType: response.headers.get('content-type'),
            body: Buffer.from(await response.arrayBuffer()),
          });
        }
        if (url.origin === app) {
          const index = ['/', '/parent/', '/connexion/'].includes(url.pathname);
          const asset = /^\/(?:lib\/[a-z-]+\.html|icone-[a-z0-9-]+\.png)$/.test(url.pathname);
          if (index || asset) {
            return route.fulfill({
              path: join(repo, 'build-site', url.pathname, index ? 'index.html' : ''),
            });
          }
        }
        if (url.origin === 'https://leian.github.io' && request.method() === 'GET') {
          const visuel = url.pathname.match(/^\/UNIVERSALQUIZ\/(icone-96\.png|themes\/(?:saisons\/)?[\w-]+\/[\w-]+\.webp|polices\/[\w.-]+\.woff2)$/);
          if (visuel && process.env.SQ_UX) {
            const path = join(repo, 'docs', visuel[1]);
            if (require('node:fs').existsSync(path)) return route.fulfill({ path, headers: { 'Access-Control-Allow-Origin': '*' } });
          }
          const ressource = url.pathname.match(/^\/UNIVERSALQUIZ\/(illustrations|bibliotheque)\/([a-z0-9-]+\.(?:json|svg|webp|txt))$/);
          if (ressource) {
            return route.fulfill({
              path: join(repo, ressource[1] === 'bibliotheque' ? 'tests/playwright/fixtures' : 'docs', ressource[1], ressource[2]),
              headers: { 'Access-Control-Allow-Origin': '*' },
            });
          }
        }
        const lienHistorique = url.origin === 'https://leian.github.io' && url.pathname === '/app/';
        const lienSoccaQuiz = url.origin === 'https://app.soccaquiz.fr' && ['/', '/parent/'].includes(url.pathname);
        if ((lienHistorique || lienSoccaQuiz) && url.searchParams.get('s') === childDeployment) {
          const destination = new URL(url.pathname === '/parent/' ? parent : enfant);
          for (const parametre of ['e', 'apercu']) {
            if (url.searchParams.has(parametre)) destination.searchParams.set(parametre, url.searchParams.get(parametre));
          }
          // Les anciens liens placent l’identifiant enfant dans le paramètre q.
          if (lienHistorique && !destination.searchParams.has('e')) {
            const enfantHistorique = new URLSearchParams(url.searchParams.get('q') || '').get('e');
            if (enfantHistorique) destination.searchParams.set('e', enfantHistorique);
          }
          return route.fulfill({
            contentType: 'text/html',
            body: `<!doctype html><script>location.replace(${JSON.stringify(destination.href)} + location.hash)</script>`,
          });
        }
        return route.abort();
      });

      await use({
        enfant,
        parent,
        invitation: `${parent}#i=${invitation}`,
        fixerDate: instant => evalServeur(`
          globalThis.dateRecette = ${Number(instant)};
          if (!globalThis.DateReelle) {
            globalThis.DateReelle = Date;
            globalThis.Date = class extends DateReelle {
              constructor(...args) { super(...(args.length ? args : [dateRecette])); }
              static now() { return dateRecette; }
            };
          }
          cache_().remove('revisions');
          0
        `),
        parties: () => evalServeur('LIGNES_ = null; lireLignes_().length'),
        // Comme le relais en production, servir l’essai sur la même origine que le parent.
        essaiLocal: () => evalServeur(`
          urlAppli_ = function () { return "${enfant}" + (estPremier_() ? "" : "&e=" + enfantId_()); };
          0
        `),
        sansProfil: () => evalServeur(`
          CONFIG.espace = "enfant";
          CONFIG.prenom = "";
          PREMIER_CFG_ = null;
          ecrireEnfants_([{ id: "a", prenom: "" }]);
          choisirEnfant_("");
          0
        `),
        perdreProchaineConfirmation: () => { perdreReponseEnregistrement = true; },
        perdreProchainePublication: () => { perdreReponsePublication = true; },
      });
    } finally {
      // Laisser finir les requêtes en vol avant de fermer le serveur local.
      try {
        await context.unrouteAll({ behavior: 'wait' });
      } finally {
        google.kill();
        await closed;
        await rm(drive, { recursive: true, force: true });
      }
    }
  },
});

function cadre(page) {
  return page.frameLocator('iframe.page').last();
}

module.exports = { test, expect, cadre };
