// Traitements d'image purs (aucune dépendance) : navigateur, worker et Node.
// Une image est { w, h, d } avec d = Uint8ClampedArray RGBA.

export const creer = (w, h) => ({ w, h, d: new Uint8ClampedArray(w * h * 4) });

/** Réduction par moyenne de zone (propre pour le texte fin), agrandissement bilinéaire. */
export function redimensionner(im, W, H) {
  W = Math.max(1, Math.round(W)); H = Math.max(1, Math.round(H));
  if (W === im.w && H === im.h) return im;
  const o = creer(W, H), fx = im.w / W, fy = im.h / H, s = im.d;
  if (fx > 1.5 && fy > 1.5) {
    for (let y = 0; y < H; y++) {
      const y0 = Math.floor(y * fy), y1 = Math.max(y0 + 1, Math.min(im.h, Math.floor((y + 1) * fy)));
      for (let x = 0; x < W; x++) {
        const x0 = Math.floor(x * fx), x1 = Math.max(x0 + 1, Math.min(im.w, Math.floor((x + 1) * fx)));
        let r = 0, g = 0, b = 0, n = 0;
        for (let v = y0; v < y1; v++) for (let u = x0, i = (v * im.w + x0) * 4; u < x1; u++, i += 4) { r += s[i]; g += s[i + 1]; b += s[i + 2]; n++; }
        const k = (y * W + x) * 4;
        o.d[k] = r / n; o.d[k + 1] = g / n; o.d[k + 2] = b / n; o.d[k + 3] = 255;
      }
    }
    return o;
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) lire(im, (x + .5) * fx - .5, (y + .5) * fy - .5, o.d, (y * W + x) * 4);
  return o;
}

/** Lecture bilinéaire, bord prolongé. */
function lire(im, x, y, sortie, k) {
  x = x < 0 ? 0 : x > im.w - 1 ? im.w - 1 : x; y = y < 0 ? 0 : y > im.h - 1 ? im.h - 1 : y;
  const x0 = x | 0, y0 = y | 0, x1 = x0 + 1 < im.w ? x0 + 1 : x0, y1 = y0 + 1 < im.h ? y0 + 1 : y0, a = x - x0, b = y - y0, s = im.d;
  const p = (y0 * im.w + x0) * 4, q = (y0 * im.w + x1) * 4, r = (y1 * im.w + x0) * 4, t = (y1 * im.w + x1) * 4;
  for (let c = 0; c < 3; c++) sortie[k + c] = (s[p + c] * (1 - a) + s[q + c] * a) * (1 - b) + (s[r + c] * (1 - a) + s[t + c] * a) * b + .5;
  sortie[k + 3] = 255;
}

/** Quarts de tour horaires. */
export function tourner(im, q) {
  q = ((q % 4) + 4) % 4;
  if (!q) return im;
  const { w, h } = im, o = q === 2 ? creer(w, h) : creer(h, w);
  const S = new Uint32Array(im.d.buffer, im.d.byteOffset, w * h), D = new Uint32Array(o.d.buffer);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = S[y * w + x];
    if (q === 1) D[x * h + (h - 1 - y)] = v; else if (q === 2) D[(h - 1 - y) * w + (w - 1 - x)] = v; else D[(w - 1 - x) * h + y] = v;
  }
  return o;
}

/** Homographie envoyant le rectangle W×H sur le quadrilatère q (hg, hd, bd, bg). */
export function homographie(q, W, H) {
  const src = [[0, 0], [W, 0], [W, H], [0, H]], A = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i], [u, v] = q[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]);
  }
  for (let c = 0; c < 8; c++) {
    let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    if (Math.abs(A[c][c]) < 1e-9) return null;
    for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 9; k++) A[r][k] -= f * A[c][k]; }
  }
  return A.map((l, i) => l[8] / l[i]);
}

export function redresser(im, q, W, H) {
  W = Math.max(1, Math.round(W)); H = Math.max(1, Math.round(H));
  const m = homographie(q, W, H); if (!m) return null;
  const o = creer(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x + .5, Y = y + .5, z = m[6] * X + m[7] * Y + 1;
    lire(im, (m[0] * X + m[1] * Y + m[2]) / z - .5, (m[3] * X + m[4] * Y + m[5]) / z - .5, o.d, (y * W + x) * 4);
  }
  return o;
}

export function luminance(im) {
  const n = im.w * im.h, o = new Uint8Array(n), s = im.d;
  for (let i = 0, k = 0; i < n; i++, k += 4) o[i] = (s[k] * 77 + s[k + 1] * 150 + s[k + 2] * 29) >> 8;
  return o;
}

/** Fond estimé (90e centile local) puis division : ombres et papier teinté s'effacent, l'encre garde sa couleur. */
export function uniformiserEclairage(im) {
  const B = Math.max(16, Math.round(Math.max(im.w, im.h) / 40)), gw = Math.ceil(im.w / B), gh = Math.ceil(im.h / B);
  const F = [0, 1, 2].map(() => new Float32Array(gw * gh));
  for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) for (let c = 0; c < 3; c++) {
    const hist = new Uint32Array(256); let n = 0;
    for (let y = gy * B; y < Math.min(im.h, (gy + 1) * B); y += 2) for (let x = gx * B; x < Math.min(im.w, (gx + 1) * B); x += 2) { hist[im.d[(y * im.w + x) * 4 + c]]++; n++; }
    let r = n * .1, v = 255; while (v > 0 && (r -= hist[v]) > 0) v--;
    F[c][gy * gw + gx] = v;
  }
  const G = F.map(f => { const g = new Float32Array(f.length); for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { let s = 0, n = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const u = x + i, v = y + j; if (u >= 0 && v >= 0 && u < gw && v < gh) { s += f[v * gw + u]; n++; } } g[y * gw + x] = s / n; } return g; });
  const o = creer(im.w, im.h);
  for (let y = 0; y < im.h; y++) {
    const v = Math.min(gh - 1, Math.max(0, y / B - .5)), v0 = v | 0, v1 = Math.min(gh - 1, v0 + 1), b = v - v0;
    for (let x = 0; x < im.w; x++) {
      const u = Math.min(gw - 1, Math.max(0, x / B - .5)), u0 = u | 0, u1 = Math.min(gw - 1, u0 + 1), a = u - u0, k = (y * im.w + x) * 4;
      for (let c = 0; c < 3; c++) {
        const g = G[c], f = (g[v0 * gw + u0] * (1 - a) + g[v0 * gw + u1] * a) * (1 - b) + (g[v1 * gw + u0] * (1 - a) + g[v1 * gw + u1] * a) * b;
        // Plancher à 60 : une zone vraiment noire (bandeau, photo) n'est pas transformée en papier.
        o.d[k + c] = im.d[k + c] * 245 / Math.max(60, f);
      }
      o.d[k + 3] = 255;
    }
  }
  return o;
}

/** Netteté : variance du laplacien, sur une image ramenée à 1000 px. */
export function nettete(im) {
  const r = 1000 / Math.max(im.w, im.h), p = r < 1 ? redimensionner(im, im.w * r, im.h * r) : im, L = luminance(p);
  let s = 0, s2 = 0, n = 0;
  for (let y = 1; y < p.h - 1; y++) for (let x = 1; x < p.w - 1; x++) { const i = y * p.w + x, v = 4 * L[i] - L[i - 1] - L[i + 1] - L[i - p.w] - L[i + p.w]; s += v; s2 += v * v; n++; }
  return n ? s2 / n - (s / n) ** 2 : 0;
}

/**
 * Cherche la feuille dans la photo. Renvoie ses quatre coins (hg, hd, bd, bg) ou null.
 * Volontairement prudent : au moindre doute, null, pour ne jamais couper la leçon.
 */
export function detecterFeuille(im) {
  const r = 400 / Math.max(im.w, im.h), p = redimensionner(im, im.w * r, im.h * r), { w, h } = p, L = luminance(p), n = w * h;
  const hist = new Uint32Array(256); for (const v of L) hist[v]++;
  let tot = 0; for (let i = 0; i < 256; i++) tot += i * hist[i];
  let sB = 0, wB = 0, best = 0, seuil = 0;
  for (let t = 0; t < 256; t++) { wB += hist[t]; if (!wB || wB === n) continue; sB += t * hist[t]; const d = sB / wB - (tot - sB) / (n - wB), e = wB * (n - wB) * d * d; if (e > best) { best = e; seuil = t; } }
  // Fermeture : l'encre et les lignes ne doivent pas trouer la feuille.
  let M = new Uint8Array(n); for (let i = 0; i < n; i++) M[i] = L[i] > seuil ? 1 : 0;
  M = morpho(morpho(M, w, h, 4, 1), w, h, 4, 0);
  const vu = new Uint8Array(n), pile = new Int32Array(n); let grand = null;
  for (let i = 0; i < n; i++) if (M[i] && !vu[i]) {
    let sp = 0, aire = 0; pile[sp++] = i; vu[i] = 1;
    const e = [[1e9, 0, 0], [-1e9, 0, 0], [-1e9, 0, 0], [1e9, 0, 0]];
    while (sp) {
      const k = pile[--sp], x = k % w, y = (k / w) | 0; aire++;
      if (x + y < e[0][0]) e[0] = [x + y, x, y]; if (x - y > e[1][0]) e[1] = [x - y, x, y]; if (x + y > e[2][0]) e[2] = [x + y, x, y]; if (x - y < e[3][0]) e[3] = [x - y, x, y];
      if (x && M[k - 1] && !vu[k - 1]) { vu[k - 1] = 1; pile[sp++] = k - 1; } if (x < w - 1 && M[k + 1] && !vu[k + 1]) { vu[k + 1] = 1; pile[sp++] = k + 1; }
      if (y && M[k - w] && !vu[k - w]) { vu[k - w] = 1; pile[sp++] = k - w; } if (y < h - 1 && M[k + w] && !vu[k + w]) { vu[k + w] = 1; pile[sp++] = k + w; }
    }
    if (!grand || aire > grand.aire) grand = { aire, q: e.map(c => [c[1], c[2]]) };
  }
  if (!grand) return null;
  const q = grand.q, S = Math.abs(q.reduce((a, c, i) => { const d = q[(i + 1) % 4]; return a + c[0] * d[1] - d[0] * c[1]; }, 0)) / 2;
  if (S < n * .35 || S > n * .97 || grand.aire / S < .9 || grand.aire / S > 1.06) return null;
  for (let i = 0; i < 4; i++) {
    const a = q[(i + 3) % 4], b = q[i], c = q[(i + 1) % 4], u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]];
    const cos = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v) || 1);
    if (Math.abs(cos) > .35) return null;
  }
  return q.map(([x, y]) => [x / r, y / r]);
}

function morpho(M, w, h, r, max) {
  const passe = (S, pas, nb, lignes, saut) => { const o = new Uint8Array(S.length); for (let l = 0; l < lignes; l++) for (let i = 0; i < nb; i++) { let v = max ? 0 : 1; for (let k = Math.max(0, i - r); k <= Math.min(nb - 1, i + r); k++) { const s = S[l * saut + k * pas]; if (max ? s : !s) { v = max; break; } } o[l * saut + i * pas] = v; } return o; };
  return passe(passe(M, 1, w, h, w), w, h, w, 1);
}

/** Redresse la feuille seulement si c'est utile et si aucun texte repéré n'en sort. textes : quadrilatères déjà détectés. */
export function rectifierFeuille(im, textes = []) {
  const q = detecterFeuille(im); if (!q) return { im, feuille: null };
  const dedans = p => q.every((a, i) => { const b = q[(i + 1) % 4]; return ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1]) > -.004 * im.w; });
  const penche = Math.max(...q.map((a, i) => { const b = q[(i + 1) % 4], t = Math.abs(Math.atan2(b[1] - a[1], b[0] - a[0])) % (Math.PI / 2); return Math.min(t, Math.PI / 2 - t); }));
  if (penche < .035 || !textes.every(t => t.every(dedans))) return { im, feuille: null };
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const W = Math.max(d(q[0], q[1]), d(q[3], q[2])), H = Math.max(d(q[0], q[3]), d(q[1], q[2]));
  return { im: redresser(im, q, W, H) || im, feuille: q };
}
