// node --test tests/sqai.test.mjs : protocole, sessions et SQAI-Router, sans réseau ni navigateur.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { accepter, code, demande, DUREE, lire, MARGE } from '../prototype/sqai/protocole.mjs';
import { adresse, choisir, encoder, lireAppareil, mesurer, noter } from '../prototype/sqai/routeur.mjs';
import { ouvrirSessions } from '../prototype/sqai/sessions.mjs';
const J = n => JSON.parse(readFileSync(new URL(`../prototype/sqai/${n}.json`, import.meta.url))), reg = J('registre'), lecons = J('lecons'), T = 1.8e12, C = 'lune-tigre-pomme-sable-427', R = 'https://exemple.test/';
const Q = i => `Q|Question_${i}_?|juste_${i}|faux_a|faux_b|Parce_que.`, lien = (n, c = C, fin = n) => `${R}#sq1~${c}~T|Les_fractions|maths~${Array.from({ length: n }, (_, i) => Q(i)).join('~')}~FIN|${fin}`;
const ses = (o = {}) => ({ code: C, nombre: 5, enfant: 'a', creee: T, ...o }), dec = (e, s = ses(), t = T + 1000) => accepter(lire(e), s, t);

test('retour complet : quiz prêt au format déjà lu par SoccaQuiz', () => { const a = dec(lien(7)); assert.equal(a.etat, 'pret'); assert.equal(a.nombre, 5); assert.equal(a.surplus, 2); assert.match(a.texte, /^T\|Les fractions\|\|maths\nQ\|Question 0 \?\|juste 0\|faux a\|faux b\|exp=Parce que\.\n/); assert.match(a.texte, /\nFIN$/); });
test('jamais créé : incomplet, coupé, autre session, déjà servi, trop ancien', () => {
  assert.equal(dec(lien(4)).etat, 'incomplet'); assert.equal(dec(lien(7).replace(/~FIN.*/, '')).etat, 'incomplet'); assert.equal(dec(lien(4, C, 7)).etat, 'incomplet'); assert.equal(dec(lien(6, C, 7)).etat, 'pret', 'mauvais compte de l’IA, mais assez de questions et réponse entière'); assert.equal(dec(lien(7).slice(0, -60)).etat, 'incomplet');
  assert.equal(dec(lien(7, 'lune-tigre-pomme-sable-428')).etat, 'inconnue'); assert.equal(dec(lien(7), null).etat, 'inconnue'); assert.equal(dec(lien(7), ses({ servie: T })).etat, 'deja-servie'); assert.equal(dec(lien(7), ses(), T + DUREE + 1).etat, 'expiree'); assert.equal(dec(lien(7), ses(), T - 1).etat, 'expiree'); assert.equal(dec('bonjour').etat, 'illisible');
});
test('encodages des IA et des navigateurs : accents, %, réponse entière collée', () => {
  assert.equal(dec(encodeURI(lien(7))).etat, 'pret'); assert.equal(dec(encodeURIComponent(lien(7))).etat, 'pret'); assert.equal(dec(`Voici !\n[Retourner sur SoccaQuiz](${lien(7)})\nBonne révision`).etat, 'pret');
  const r = lire(lien(1).replace('juste_0', '50_%').replace('faux_a', 'caf%C3%A9').replace('faux_b', 'x%E9y')); assert.match(r.lignes[0], /\|50 %\|café\|x%E9y\|/);
});
test('questions refusées : choix ou question en double, explication à la place d’un choix, type inconnu, balise neutralisée', () => {
  const un = q => lire(`#sq1~${C}~T|a|maths~${q}~FIN|1`);
  for (const q of ['Q|a_?|b|B|c|d', 'Q|a_?|b|c|C’est_b.', 'V|a|peut-être', 'S|a_?|un_deux_trois_quatre_cinq', 'O|a|x|x|y', 'A|a|x=y|z', 'Z|a|b', 'Q|a']) assert.equal(un(q).refusees.length, 1, q);
  assert.equal(un('Q|a_?|b|c|d~Q|A_?|b|c|d').refusees[0].raison, 'question en double'); assert.ok(!/[<>]/.test(un('Q|<img_src=x>_?|b|c|d').lignes[0])); assert.equal(un('V|a|vrai|b').lignes[0], 'V|a|V|b'); assert.equal(un('S|a_?|b~Une_explication.').lignes[0], 'S|a ?|b|Une explication.');
  assert.equal(lire('#sq1~V|a|V~V|b|F~FIN|2').lignes.length, 2, 'code oublié : aucune question perdue'); const sansTitre = lire('#sq1~Les_fractions|maths~V|a|V~FIN|1'); assert.equal(sansTitre.code, 'les_fractions'); assert.equal(sansTitre.titre, 'Quiz de révision');
});
test('demande : aucune donnée personnelle, seulement la leçon, la classe, le nombre et le code', () => { const d = demande({ texte: 'Leçon X', classe: 'CM2', nombre: 5, code: C, retour: R }); assert.match(d, /quiz de 7 questions/); assert.match(d, /^Leçon \(niveau CM2\) :\nLeçon X\n/); assert.ok(!/enfant|famille|profil/i.test(d)); assert.match(code(), /^([a-z]+-){4}\d{3}$/); assert.equal(MARGE, 2); });
test('les leçons d’essai tiennent dans un lien de 6 000 caractères avec 20 questions', () => { for (const l of lecons) { const n = encoder(demande({ ...l, nombre: 20, code: C, retour: 'https://soccaquiz-essai-multi-ia.pages.dev/' })).length; assert.ok(n < 6000, l.id + ' ' + n); } });
test('encodage relu à l’identique, avec ou sans +', () => { const d = 'é + 50 % & (a) # ~ « b »\nc'; for (const p of [true, false]) assert.equal(new URLSearchParams('q=' + encoder(d, p)).get('q'), d); assert.equal(new URLSearchParams(new URL(adresse(reg.methodes.find(m => m.id === 'lumo-lien'), d)).hash.slice(1)).get('q'), d); });

const memoire = () => { const m = {}; return { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = v; }, removeItem: k => { delete m[k]; } }; };
test('session : servie une seule fois, leçon effacée, purge après 24 h, deux demandes en parallèle', () => {
  const S = ouvrirSessions(memoire()); S.ajouter(ses({ texte: 'x' }), T); S.ajouter(ses({ code: 'B', enfant: 'b', texte: 'y' }), T); assert.equal(S.trouver(C, T).enfant, 'a'); assert.equal(S.derniere(T).code, 'B');
  assert.ok(S.servir(C, T)); assert.ok(!S.servir(C, T)); assert.equal(S.trouver(C, T).texte, undefined); S.ajouter(ses({ code: 'D', creee: T + DUREE * 2 }), T + DUREE * 2); assert.equal(S.trouver(C, T), null);
});

const app = (os = 'android', o = {}) => ({ os: { valeur: os }, navigateur: { valeur: 'chrome' }, pwa: { valeur: false }, partageFichiers: { valeur: true }, ...o }), ctx = o => ({ appareil: app(), maintenant: T, lecon: { texte: true, photos: 0 }, ...o }), id = (o, l) => choisir(reg, ctx(o), l).choisie?.id, raison = (o, x, l) => choisir(reg, ctx(o), l).ecartees.find(e => e.id === x)?.raison;
test('par défaut : seule une méthode déjà réussie en vrai est recommandée', () => { const r = choisir(reg, ctx()); assert.equal(r.choisie.id, 'duckai-lien'); assert.ok(r.classement.every(m => m.etat !== 'essai')); assert.equal(raison({}, 'lumo-lien'), 'méthode pas encore validée'); });
test('préférence, puis dernière réussite, puis classement ; une préférence impossible est ignorée', () => { assert.equal(id({ essais: true, preference: 'lumo-lien' }), 'lumo-lien'); assert.equal(id({ essais: true, journal: { reussite: 'chatgpt-lien' } }), 'chatgpt-lien'); assert.equal(id({ essais: true, preference: 'claude-lien', comptes: ['claude'] }), 'claude-lien'); assert.notEqual(id({ essais: true, preference: 'claude-lien' }), 'claude-lien'); });
test('exclusions : compte, partage, longueur, budget, conditions, texte à relire', () => {
  assert.equal(raison({ essais: true }, 'mistral-lien'), 'compte non déclaré par le parent'); assert.equal(raison({ essais: true, appareil: app('windows', { partageFichiers: { valeur: false } }), lecon: { photos: 1, texte: true } }, 'partage-photos'), 'partage impossible sur cet appareil');
  assert.equal(id({}, () => 9000), 'copier'); assert.equal(id({ lecon: { texte: true, photos: 1, aRelire: true }, essais: true }), 'partage-photos'); assert.equal(choisir(reg, ctx({ lecon: {} })).choisie, null);
  const r2 = structuredClone(reg); r2.methodes[0].coutCentimes = 1; assert.equal(choisir(r2, ctx()).ecartees[0].raison, 'coût supérieur au budget'); r2.methodes[0].coutCentimes = 0; r2.fournisseurs.duckai.integration = 'interdite'; assert.equal(choisir(r2, ctx()).ecartees[0].raison, 'conditions du service');
});
test('repli après panne ou deux échecs, puis retour de la méthode', () => {
  let j = noter({}, 'duckai-lien', 'duckai', 'indisponible', T); assert.equal(id({ journal: j, maintenant: T + 1 }), 'copier'); assert.equal(id({ journal: j, maintenant: T + 3 * 3600e3 }), 'duckai-lien');
  j = noter(noter({ reussite: 'duckai-lien' }, 'duckai-lien', 'duckai', 'echec', T), 'duckai-lien', 'duckai', 'echec', T); assert.equal(j.reussite, undefined); assert.equal(id({ journal: j, maintenant: T + 1 }), 'copier'); assert.equal(id({ journal: j, maintenant: T + 25 * 3600e3 }), 'duckai-lien'); assert.equal(noter(j, 'duckai-lien', 'duckai', 'reussi', T).reussite, 'duckai-lien');
});
test('la recette décide : 5 essais au moins, puis promotion ou exclusion', () => {
  const E = (n, ok, q) => Array.from({ length: n }, (_, i) => ({ methode: 'lumo-lien', reussi: i < ok, qualite: q })); assert.equal(mesurer(E(4, 4, 1), 'lumo-lien', reg.regles), null); assert.ok(choisir(reg, ctx({ resultats: E(5, 5, 1) })).classement.some(m => m.id === 'lumo-lien'));
  assert.equal(raison({ resultats: E(5, 2, 1) }, 'lumo-lien'), 'réussite insuffisante'); assert.equal(raison({ resultats: E(5, 5, 0.4) }, 'lumo-lien'), 'qualité insuffisante');
});
test('choix stable quel que soit l’ordre du registre', () => { const a = choisir(reg, ctx({ essais: true })).classement.map(m => m.id), b = choisir({ ...reg, methodes: [...reg.methodes].reverse() }, ctx({ essais: true })).classement.map(m => m.id); assert.deepEqual(a, b); });
test('registre cohérent et sans secret', () => { for (const m of reg.methodes) { assert.ok(reg.fournisseurs[m.fournisseur], m.id); assert.ok(m.source && m.preuve); if (m.canal === 'lien') assert.equal(m.url.split('{q}').length, 2); } assert.ok(!/AIza|sk-|token/i.test(JSON.stringify(reg))); });
test('appareils reconnus', () => { const w = s => ({ matchMedia: () => ({ matches: s }) }), d = (userAgent, o = {}) => lireAppareil({ userAgent, ...o }, w(false)); assert.equal(d('Mozilla/5.0 (Linux; Android 15) Chrome/140 Mobile Safari/537.36', { brave: {} }).navigateur.valeur, 'brave'); assert.equal(d('Mozilla/5.0 (Macintosh; Intel Mac OS X) Version/19 Safari/605', { maxTouchPoints: 5 }).os.valeur, 'ipados'); assert.equal(d('Mozilla/5.0 (Macintosh) Version/19 Safari/605').os.valeur, 'mac'); assert.equal(d('Mozilla/5.0 (iPhone; CPU iPhone OS 19) Safari/604', { standalone: true }).pwa.valeur, true); assert.equal(d('Mozilla/5.0 (Windows NT 10.0) Chrome/140 Safari/537.36 Edg/140').navigateur.valeur, 'edge'); });
