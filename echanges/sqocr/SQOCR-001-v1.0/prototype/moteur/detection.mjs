// Détection des lignes de texte : préparation du tenseur et lecture de la carte DB.
import { redimensionner, redresser } from './image.mjs';

export const REGLAGES_DETECTION = { cote: 1600, seuil: .3, seuilBoite: .5, marge: 1.6, aireMin: 12 };

export function tenseurDetection(im, cote) {
  const r = Math.min(1, cote / Math.max(im.w, im.h)), W = Math.max(32, Math.round(im.w * r / 32) * 32), H = Math.max(32, Math.round(im.h * r / 32) * 32);
  const p = redimensionner(im, W, H), n = W * H, t = new Float32Array(n * 3);
  // Les modèles PaddleOCR attendent l'ordre bleu, vert, rouge.
  for (let i = 0, k = 0; i < n; i++, k += 4) { t[i] = p.d[k + 2] / 127.5 - 1; t[n + i] = p.d[k + 1] / 127.5 - 1; t[2 * n + i] = p.d[k] / 127.5 - 1; }
  return { t, W, H, fx: im.w / W, fy: im.h / H };
}

/** Rectangle d'aire minimale autour des points (enveloppe convexe puis essai de chaque arête). */
export function rectangleMinimal(pts) {
  pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const demi = P => { const s = []; for (const p of P) { while (s.length > 1 && c(s[s.length - 2], s[s.length - 1], p) <= 0) s.pop(); s.push(p); } s.pop(); return s; };
  const E = pts.length < 3 ? pts : demi(pts).concat(demi(pts.slice().reverse()));
  let best = null;
  for (let i = 0; i < E.length; i++) {
    const a = E[i], b = E[(i + 1) % E.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!l) continue;
    const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of E) { const x = p[0] * u[0] + p[1] * u[1], y = -p[0] * u[1] + p[1] * u[0]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const s = (x1 - x0) * (y1 - y0); if (!best || s < best.s) best = { s, u, x0, x1, y0, y1 };
  }
  return best;
}

export function lireCarte(P, W, H, fx, fy, o = REGLAGES_DETECTION) {
  const n = W * H, vu = new Uint8Array(n), pile = new Int32Array(n), M = new Uint8Array(n), boites = [];
  for (let i = 0; i < n; i++) if (P[i] > o.seuil) { M[i] = 1; }
  for (let i = 0; i < n; i++) if (M[i] && !vu[i]) {
    let sp = 0, aire = 0, som = 0; const gauche = new Map(), droite = new Map(); pile[sp++] = i; vu[i] = 1;
    while (sp) {
      const k = pile[--sp], x = k % W, y = (k / W) | 0; aire++; som += P[k];
      if (!(gauche.get(y) <= x)) gauche.set(y, x); if (!(droite.get(y) >= x)) droite.set(y, x);
      for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const u = x + dx, v = y + dy, q = v * W + u; if (u >= 0 && v >= 0 && u < W && v < H && M[q] && !vu[q]) { vu[q] = 1; pile[sp++] = q; } }
    }
    if (aire < o.aireMin || som / aire < o.seuilBoite) continue;
    const pts = []; for (const [y, x] of gauche) { pts.push([x, y], [x, y + 1], [droite.get(y) + 1, y], [droite.get(y) + 1, y + 1]); }
    const r = rectangleMinimal(pts); if (!r) continue;
    const L = r.x1 - r.x0, h = r.y1 - r.y0, d = L * h * o.marge / (2 * (L + h)); if (Math.min(L, h) < 3) continue;
    const pt = (x, y) => [(x * r.u[0] - y * r.u[1]) * fx, (x * r.u[1] + y * r.u[0]) * fy];
    boites.push({ quad: ordonner([pt(r.x0 - d, r.y0 - d), pt(r.x1 + d, r.y0 - d), pt(r.x1 + d, r.y1 + d), pt(r.x0 - d, r.y1 + d)]), score: som / aire });
  }
  return boites;
}

/** Coins remis dans l'ordre hg, hd, bd, bg pour une ligne à peu près horizontale ou verticale. */
export function ordonner(q) {
  const t = q.slice().sort((a, b) => a[0] - b[0]), [g1, g2, d1, d2] = t;
  const [hg, bg] = g1[1] < g2[1] ? [g1, g2] : [g2, g1], [hd, bd] = d1[1] < d2[1] ? [d1, d2] : [d2, d1];
  return [hg, hd, bd, bg];
}
export const largeur = q => (Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) + Math.hypot(q[2][0] - q[3][0], q[2][1] - q[3][1])) / 2;
export const hauteur = q => (Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]) + Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1])) / 2;

export const decouper = (im, q, H = 48, max = 3200) => redresser(im, q, Math.min(max, Math.max(16, Math.ceil(H * largeur(q) / hauteur(q)))), H);
