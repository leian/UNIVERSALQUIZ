import { demander, lireFichier, lireTesseract } from './lecture.mjs';
const $ = i => document.getElementById(i), el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
let R = null, fichier = null, tour = 0;
const ETAPES = { orientation: 'Recherche du sens de la page…', detection: 'Recherche du texte…', lecture: 'Lecture…', controle: 'Vérification du texte…', page: 'Ouverture du PDF…' };
const AVIS = { controle_indisponible: 'La seconde lecture n’a pas pu être faite.', image_floue: 'La photo est un peu floue.', image_petite: 'La photo est petite.', orientation_incertaine: 'Le sens de la page n’est pas certain.' };

for (const id of ['photo', 'fichier']) $(id).addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) lire(f); });

async function lire(f) {
  const t = ++tour; fichier = f; $('erreur').hidden = $('resultat').hidden = true; $('attente').hidden = false; $('barre').removeAttribute('value'); $('etape').textContent = 'Préparation… La première fois est plus longue.';
  try {
    const r = await lireFichier(f, { suivi: (e, p, apercu) => { if (t !== tour) return; if (apercu) { R = apercu; afficher(true); return; } $('etape').textContent = ETAPES[e] || 'Lecture…'; p ? $('barre').value = p : $('barre').removeAttribute('value'); } });
    if (t !== tour) return; R = r; afficher();
  } catch (e) { if (t !== tour) return; console.error(e); $('erreur').textContent = /composant absent/.test(e.message) ? 'La lecture n’est pas installée sur cet appareil. Connectez-vous à Internet, puis réessayez.' : 'Ce fichier n’a pas pu être lu. Essayez une autre photo.'; $('erreur').hidden = false; }
  finally { if (t === tour) $('attente').hidden = true; }
}

/** Texte d'une ligne, passages incertains rendus cliquables. Toujours par textContent : la leçon n'est jamais du HTML. */
function ligne(p, id) {
  const l = p.lignes.find(x => x.id === id), c = [...l.texte], f = document.createDocumentFragment(); let k = 0;
  for (const i of p.incertains.filter(x => x.ligne === id)) { f.append(c.slice(k, i.debut).join('')); const m = el('mark', i.texte, i.raison === 'illisible' ? 'illisible' : ''); m.tabIndex = 0; m.setAttribute('role', 'button'); m.setAttribute('aria-label', `À vérifier : ${i.texte}`); m.onclick = () => detail(p, l, i); m.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); detail(p, l, i); } }; f.append(m); k = i.fin; }
  f.append(c.slice(k).join('')); return f;
}

function afficher(enCours = false) {
  $('copier').disabled = $('json').disabled = enCours; // Rien ne sort avant la fin de la vérification.
  const d = R.doc, T = $('texte'), P = $('photos'); T.replaceChildren(); P.replaceChildren();
  d.pages.forEach((p, n) => {
    for (const b of p.blocs) {
      if (b.type === 'tableau') { const t = el('table'), ids = b.lignes.slice(); for (const r of b.rangees) { const tr = el('tr'); for (const _ of r) { const td = el('td'); td.append(ligne(p, ids.shift())); tr.append(td); } t.append(tr); } T.append(t); continue; }
      const e = el(b.type === 'titre' ? 'h2' : 'p'); b.lignes.forEach((id, i) => { if (i) e.append(el('br')); e.append(ligne(p, id)); }); T.append(e);
    }
    const im = R.images[n], c = el('canvas'); c.width = im.w; c.height = im.h; c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Page ${p.numero}, passages à vérifier encadrés`); const x = c.getContext('2d'); x.putImageData(new ImageData(im.d, im.w, im.h), 0, 0);
    const doute = new Set(p.incertains.map(i => i.ligne)); x.lineWidth = Math.max(3, im.w / 500); for (const l of p.lignes) { x.strokeStyle = doute.has(l.id) ? '#d97706' : '#15803d'; x.beginPath(); l.coordonnees.forEach(([u, v], i) => i ? x.lineTo(u, v) : x.moveTo(u, v)); x.closePath(); x.stroke(); } P.append(c);
  });
  const n = d.bilan.mots_incertains, avis = [...new Set(d.pages.flatMap(p => p.avertissements))].map(a => AVIS[a]).filter(Boolean);
  $('bilan').textContent = enCours ? 'Voici le texte. La vérification continue : d’autres mots peuvent être surlignés.' : [!d.bilan.mots ? 'Aucun texte trouvé. Reprenez la photo de plus près.' : d.pages.every(p => p.source === 'texte_natif') ? 'Texte déjà présent dans le PDF : repris tel quel.' : d.bilan.a_relire ? `${n} mots à vérifier sur ${d.bilan.mots}. Relisez ce texte avant de l’utiliser.` : n ? `${n} ${n > 1 ? 'mots à vérifier, surlignés' : 'mot à vérifier, surligné'} dans le texte.` : 'Texte lu. Relisez-le avant de l’utiliser.', ...avis].join(' ');
  const t = d.temps_ms.pages[0] || {}, L = [['Durée totale', d.temps_ms.total + ' ms'], ['Chargement du moteur', (t.chargement_modele ?? 0) + ' ms'], ['Sens de la page', (t.orientation ?? 0) + ' ms'], ['Recherche du texte', (t.detection ?? 0) + ' ms'], ['Lecture', (t.lecture ?? 0) + ' ms'], ['Vérification', enCours ? 'en cours' : `${t.controle ?? 0} ms (${t.lignes_controlees ?? 0} lignes)`], ['Texte affiché après', (t.premier_texte ?? 0) + ' ms'], ['Fils de calcul', d.temps_ms.fils || '–'], ['Modèle', d.moteur.modeles.join(', ')], ['Lignes', d.pages.reduce((s, p) => s + p.lignes.length, 0)]];
  $('mesures').replaceChildren(...L.map(([a, b]) => { const r = el('tr'); r.append(el('td', a), el('td', b)); return r; })); $('comparaisons').replaceChildren(); $('resultat').hidden = false;
}

function detail(p, l, i) {
  const im = R.images[p.numero - 1], X = l.coordonnees.map(q => q[0]), Y = l.coordonnees.map(q => q[1]), n = [...l.texte].length || 1, x0 = Math.min(...X), w = Math.max(...X) - x0, m = w * .06, h0 = Math.max(0, Math.min(...Y) - 12), h = Math.max(...Y) + 12 - h0;
  const a = Math.max(0, x0 + w * i.debut / n - m), b = Math.min(im.w, x0 + w * i.fin / n + m), s = el('canvas'); s.width = im.w; s.height = im.h; s.getContext('2d').putImageData(new ImageData(im.d, im.w, im.h), 0, 0);
  const c = $('extrait'); c.width = Math.max(1, b - a); c.height = Math.max(1, h); c.getContext('2d').drawImage(s, a, h0, b - a, h, 0, 0, c.width, c.height);
  $('lu').textContent = `Lu : « ${i.texte} »`; const t = [...i.texte]; for (const z of i.alternatives) if (z.confiance < .7) t[z.position] = z.autre; const autre = t.join(''); $('autres').textContent = i.autre_lecture ? `Autre lecture possible : « ${i.autre_lecture} »` : autre !== i.texte ? `Autre lecture possible : « ${autre} »` : 'Comparez avec la photo.'; $('detail').showModal();
}

document.querySelectorAll('[data-vue]').forEach(b => b.tagName === 'BUTTON' && b.addEventListener('click', () => { $('vues').dataset.vue = b.dataset.vue; document.querySelectorAll('.onglets button').forEach(o => o.setAttribute('aria-pressed', o === b)); }));
$('copier').onclick = async e => { try { await navigator.clipboard.writeText(R.doc.texte_structure); e.target.textContent = 'Texte copié'; } catch { e.target.textContent = 'Copie impossible'; } setTimeout(() => e.target.textContent = 'Copier le texte', 2000); };
$('json').onclick = () => { const a = el('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(R.doc, null, 1)], { type: 'application/json' })); a.download = 'lecture-sqocr.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
document.querySelectorAll('[data-comparer]').forEach(b => b.onclick = async () => {
  b.disabled = true; const t = tour, nom = b.textContent.replace('Comparer avec ', '');
  try { let txt, ms; if (b.dataset.comparer === 'tesseract') { const r = await lireTesseract(fichier, R.images[0]); txt = r.texte; ms = r.temps; } else { const r = await lireFichier(fichier, { modele: b.dataset.comparer }); txt = r.doc.transcription_brute; ms = r.doc.temps_ms.total; } if (t === tour) $('comparaisons').append(el('h3', `${nom} : ${ms} ms`), el('pre', txt)); }
  catch { if (t === tour) $('comparaisons').append(el('p', `${nom} n’a pas pu lire cette page.`)); } b.disabled = false;
});
// Le moteur se prépare dès l'ouverture ; ensuite tout fonctionne hors connexion.
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
demander({ action: 'charger', modele: 'sqocr+htr' }).catch(() => {});
