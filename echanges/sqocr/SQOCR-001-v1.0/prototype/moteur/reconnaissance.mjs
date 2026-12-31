// Lecture d'une ligne : tenseur, puis décodage CTC avec la confiance de chaque caractère.
export function tenseurLigne(im) {
  const n = im.w * im.h, t = new Float32Array(n * 3);
  for (let i = 0, k = 0; i < n; i++, k += 4) { t[i] = im.d[k + 2] / 127.5 - 1; t[n + i] = im.d[k + 1] / 127.5 - 1; t[2 * n + i] = im.d[k] / 127.5 - 1; }
  return t;
}

/** Formats d'entrée des modèles spécialisés manuscrit (voir BENCHMARK.md). L'encre est claire sur fond noir. */
export const FORMATS = {
  // PP-OCRv6 HTR (kraken, Inria) : 3 couleurs, hauteur 96, marge blanche de 16 points ; sortie C×T.
  kraken: { hauteur: 96, canaux: 3, marge: 16, transposer: true },
  // Le même, adapté à l'écriture cursive française avec des lignes de 80 points (voir outils/adaptation/).
  adapte: { hauteur: 80, canaux: 3, marge: 16, transposer: true },
  // PyLaia RIMES (Teklia) : niveaux de gris, hauteur 128 ; sortie T×C.
  pylaia: { hauteur: 128, canaux: 1, marge: 0, transposer: false },
};
export function tenseurInverse(im, { canaux, marge }) {
  const n0 = im.w * im.h, G = new Uint8Array(n0), H = new Uint32Array(256);
  for (let i = 0, k = 0; i < n0; i++, k += 4) { G[i] = .299 * im.d[k] + .587 * im.d[k + 1] + .114 * im.d[k + 2]; H[G[i]]++; }
  // Contraste étiré : fond blanc, encre noire. Sans cela, ces modèles lisent le grain du papier.
  const rang = part => { let s = 0, v = 0; while (v < 255 && (s += H[v]) < n0 * part) v++; return v; }, noir = rang(.01), fond = Math.max(noir + 30, rang(.5) - 6);
  const W = im.w + 2 * marge, n = W * im.h, t = new Float32Array(n * canaux);
  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) { const v = Math.min(1, Math.max(0, (fond - G[y * im.w + x]) / (fond - noir))); for (let c = 0; c < canaux; c++) t[c * n + y * W + x + marge] = v; }
  return { t, dims: [1, canaux, im.h, W] };
}
export function transposer(d, C, T) { const o = new Float32Array(C * T); for (let c = 0; c < C; c++) for (let t = 0; t < T; t++) o[t * C + c] = d[c * T + t]; return o; }

/** probas : T×C. Aucun dictionnaire ni modèle de langue : on restitue ce qui est lu, sans deviner. */
export function decoderCTC(probas, T, C, alphabet) {
  const cars = []; let avant = 0;
  for (let t = 0; t < T; t++) {
    let k = 0, p = -1, k2 = 0, p2 = -1;
    for (let c = 0, i = t * C; c < C; c++, i++) { const v = probas[i]; if (v > p) { k2 = k; p2 = p; k = c; p = v; } else if (v > p2) { k2 = c; p2 = v; } }
    if (k && k !== avant) cars.push({ c: alphabet[k], p, x: (t + .5) / T, autre: k2 ? alphabet[k2] : '', pAutre: p2 });
    else if (k && k === avant && p > cars[cars.length - 1].p) Object.assign(cars[cars.length - 1], { p, autre: k2 ? alphabet[k2] : '', pAutre: p2 });
    avant = k;
  }
  while (cars.length && cars[0].c === ' ') cars.shift();
  while (cars.length && cars[cars.length - 1].c === ' ') cars.pop();
  return { texte: cars.map(c => c.c).join(''), cars, confiance: cars.length ? cars.reduce((s, c) => s + c.p, 0) / cars.length : 0 };
}

/** Certains modèles lisent « e » puis l'accent : on recolle les deux caractères (Unicode NFC). */
export function composer(r) {
  const cars = [];
  for (const c of r.cars) { const d = cars.at(-1), n = d && /\p{M}/u.test(c.c) ? (d.c + c.c).normalize('NFC') : ''; if (n && [...n].length === 1) { d.c = n; d.p = Math.min(d.p, c.p); } else if (!/\p{M}/u.test(c.c)) cars.push({ ...c }); }
  return { ...r, cars, texte: cars.map(c => c.c).join('') };
}
