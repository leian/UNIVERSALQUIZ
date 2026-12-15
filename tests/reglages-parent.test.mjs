import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Script } from 'node:vm';

// Exécuter après node construire.mjs.
test('Aperçu parent isolé et contrôles d’accès', async () => {
  const drive = mkdtempSync(join(tmpdir(), 'socca-reglages-'));
  const serveur = spawn(process.execPath, ['tests/faux-google.mjs', 'build', drive, '0', '127.0.0.1'], {
    stdio: ['ignore', 'pipe', 'inherit']
  });
  const fin = once(serveur, 'close');
  try {
    const port = await new Promise((ok, ko) => {
      serveur.stdout.on('data', d => {
        const m = String(d).match(/prêt sur (\d+)/);
        if (m) ok(m[1]);
      });
      serveur.once('exit', c => ko(new Error('Serveur arrêté : ' + c)));
    });
    const evaluer = async code => {
      const r = await fetch('http://127.0.0.1:' + port + '/eval', { method: 'POST', body: code });
      const j = await r.json();
      if (j.erreur_serveur) throw new Error(j.erreur_serveur);
      return j.r;
    };
    const texte = 'T|Les formes|Réviser les formes|maths|🔷|⭐\n' +
      'V|Un triangle a trois côtés.|V|Compte les côtés.|\n' +
      'V|Un cercle a des coins.|F|Il est rond.|\n' +
      'V|Un carré a quatre côtés.|V|Compte les côtés.|';
    const quiz = await evaluer('CONFIG.prenom="Camille"; apiAjouterQuiz(' + JSON.stringify(texte) + ')');
    assert.equal(quiz.ok, true);
    const apercu = await evaluer('apiApercuQuiz(' + JSON.stringify(quiz.page + '.html') + ')');
    assert.equal(apercu.ok, true);
    assert.match(apercu.html, /"apercu":true/);
    const scripts = [...apercu.html.matchAll(/<script>([\s\S]*?)<\/script>/gi)];
    assert.ok(scripts.length >= 5);
    for (const script of scripts) new Script(script[1]);
    assert.ok((await evaluer('apiApercuQuiz("absent.html")')).erreur);
    assert.ok((await evaluer('apiApercuQuiz("invalide.txt")')).erreur);
    assert.equal((await evaluer('CONFIG.espace="enfant"; apiApercuQuiz("x.html")')).__status, 403);
  } finally {
    serveur.kill();
    await fin;
    rmSync(drive, { recursive: true, force: true });
  }
});

test('Les scripts des pages parent sont valides', () => {
  for (const fichier of ['moteur/tableau-de-bord.html', 'src/page-ajouter.html', 'site/parent/index.html']) {
    const html = readFileSync(fichier, 'utf8');
    for (const script of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)) {
      if (script[1].trim()) new Script(script[1], { filename: fichier });
    }
  }
});
