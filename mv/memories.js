// time machine MV: the photographs of the two of them. Every picture is a concrete moment, printed flat inside a white
// border: him (red hoodie, dark messy hair, jeans) and her (mustard coat, red beret, long brown hair), out together, at
// home, on a bike, under fireworks. memoryPhoto(kind) -> [pts, paint] (a drawnPiece, y up, bottom-centre origin).
//
//   MEMORIES                      every kind, in the order the film uses them
//   memoryPhoto(kind, { w, h })   the photo card (w x h units); the picture fills it inside a border, wider at the bottom
//   memoryPicture(kind)           (g, ink, x0, y0, w, h) -> paints only the picture into a rect (y up)
import { P2, starPts } from './core.js';

const starAt = (g, x, y, r) => { g.beginPath(); starPts(r).forEach(([px, py], i) => (i ? g.lineTo(px + x, py + y) : g.moveTo(px + x, py + y))); g.closePath(); g.fill(); };

const D = P2.draw2, PI = Math.PI;
const mixC = (a, b, t) => P2.mix(a, b, t);
export const MEMORIES = ['tree', 'fireworks', 'bikes', 'tv', 'beach', 'ferris', 'picnic', 'snow', 'kitchen', 'umbrella', 'bookstore', 'bridge', 'stars', 'train', 'birthday', 'icecream'];

const HIM = { skin: '#f2d2b0', hair: '#3a2a22', top: '#d8473c', trim: '#fbf3e6', legs: '#3d5a8a', shoe: '#2a2a3a' };
const HER = { skin: '#f6dcc2', hair: '#8c4a2b', top: '#e8b545', trim: '#fbf3e6', legs: '#5a4a5e', shoe: '#c8452d', beret: '#c8452d' };

/** a toolkit bound to one picture rect: u, v in 0..1 across it (v up); sizes in picture heights so circles stay round */
function kit(g, ink, x0, y0, W, Hh) {
  const X = (u) => x0 + u * W, Y = (v) => y0 + v * Hh, S = (k) => k * Hh, f = (c) => ink(c, 'print');
  const k = {
    X, Y, S,
    rect(u, v, w, h, c, r = 0) { g.fillStyle = f(c); D.rect(g, X(u), Y(v), w * W, h * Hh, r * Hh); },
    circ(u, v, r, c) { g.fillStyle = f(c); D.ell(g, X(u), Y(v), S(r), S(r)); },
    ell(u, v, rx, ry, c, rot = 0) { g.fillStyle = f(c); D.ell(g, X(u), Y(v), S(rx), S(ry), rot); },
    poly(pts, c) { g.fillStyle = f(c); D.poly(g, pts.map(([u, v]) => [X(u), Y(v)])); },
    // a soft vertical gradient as stacked paper bands
    bands(v0, v1, c0, c1, n = 7) { for (let i = 0; i < n; i++) k.rect(0, v0 + (v1 - v0) * i / n, 1, (v1 - v0) / n + 0.002, mixC(c0, c1, i / (n - 1))); },
    limb(u1, v1, u2, v2, w, c) {   // a thick rounded stroke as a filled shape (in picture-height units)
      const ax = X(u1), ay = Y(v1), bx = X(u2), by = Y(v2), dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L * S(w) / 2, ny = dx / L * S(w) / 2;
      g.fillStyle = f(c); D.poly(g, [[ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny], [ax - nx, ay - ny]]); D.ell(g, ax, ay, S(w) / 2, S(w) / 2); D.ell(g, bx, by, S(w) / 2, S(w) / 2);
    },
    star(u, v, r, c) { g.fillStyle = f(c); starAt(g, X(u), Y(v), S(r)); },
    // u in picture widths -> the same distance in picture heights (for limbs that should not stretch with the aspect)
    du: (s) => s * Hh / W,
  };
  return k;
}

/**
 * One of them, front or back, standing or sitting. (cx, by): centre of the feet (or of the seat when sitting), s: full
 * standing height in picture heights. o.arms: [[du, dv], [du, dv]] hand offsets from each shoulder (in s), o.back: seen
 * from behind, o.sit: on a seat at by (legs hang down o.legDown), o.smile, o.scarf: colour, o.hat: party hat colour.
 */
function person(k, who, cx, by, s, o = {}) {
  const C = who === 'him' ? HIM : HER, her = who === 'her', du = k.du;
  const sit = !!o.sit, back = !!o.back;
  const hip = sit ? by : by + s * 0.36, sh = hip + s * 0.32, hc = sh + s * 0.15, hr = s * 0.13;
  const tw = s * 0.15;   // half torso width (in heights; converted to u with du)
  // legs
  if (sit) { const dn = o.legDown ?? s * 0.3; for (const sx of [-1, 1]) { k.rect(cx + du(sx * tw * 0.5) - du(s * 0.05), hip - dn, du(s * 0.1), dn, C.legs, 0.01); k.ell(cx + du(sx * tw * 0.5), hip - dn, s * 0.06, s * 0.03, C.shoe); } }
  else if (o.walk) { k.limb(cx - du(s * 0.05), hip, cx - du(s * 0.11), by + s * 0.03, s * 0.1, C.legs); k.limb(cx + du(s * 0.05), hip, cx + du(s * 0.09), by + s * 0.03, s * 0.1, C.legs); k.ell(cx - du(s * 0.12), by + s * 0.02, s * 0.06, s * 0.03, C.shoe); k.ell(cx + du(s * 0.1), by + s * 0.02, s * 0.06, s * 0.03, C.shoe); }
  else for (const sx of [-1, 1]) { k.rect(cx + du(sx * s * 0.065) - du(s * 0.05), by + s * 0.02, du(s * 0.1), hip - by, C.legs, 0.01); k.ell(cx + du(sx * s * 0.07), by + s * 0.02, s * 0.06, s * 0.03, C.shoe); }
  // long hair behind (her)
  if (her) k.ell(cx, hc - s * 0.08, s * 0.16, s * 0.2, C.hair);
  // torso (her coat flares and reaches the knees)
  if (her) k.poly([[cx - du(tw * 1.25), sit ? hip - s * 0.02 : hip - s * 0.14], [cx + du(tw * 1.25), sit ? hip - s * 0.02 : hip - s * 0.14], [cx + du(tw), sh], [cx - du(tw), sh]], C.top);
  else k.rect(cx - du(tw), hip - s * 0.02, du(tw * 2), sh - hip + s * 0.03, C.top, 0.03);
  if (!back) {
    if (her) { for (let i = 0; i < 3; i++) k.circ(cx, sh - s * (0.07 + i * 0.08), s * 0.015, '#8a5a2a'); k.poly([[cx - du(s * 0.06), sh], [cx, sh - s * 0.05], [cx + du(s * 0.06), sh]], C.trim); }
    else { k.rect(cx - du(s * 0.09), hip + s * 0.03, du(s * 0.18), s * 0.08, '#b83a30', 0.02); k.rect(cx - du(s * 0.035), sh - s * 0.12, du(s * 0.012), s * 0.1, C.trim); k.rect(cx + du(s * 0.023), sh - s * 0.12, du(s * 0.012), s * 0.1, C.trim); }
  }
  if (o.scarf) { k.rect(cx - du(tw * 1.05), sh - s * 0.05, du(tw * 2.1), s * 0.07, o.scarf, 0.02); k.rect(cx + du(s * 0.04), sh - s * 0.2, du(s * 0.06), s * 0.16, o.scarf, 0.01); }
  // arms to the hands
  const arms = o.arms || [[-0.06, -0.3], [0.06, -0.3]];
  arms.forEach(([hx, hy], i) => { const sx = i ? 1 : -1, ax = cx + du(sx * tw * 0.95), ay = sh - s * 0.04, bx = ax + du(hx * s), byy = ay + hy * s;
    k.limb(ax, ay, bx, byy, s * 0.085, C.top); k.circ(bx, byy, s * 0.04, C.skin); });
  // head
  k.circ(cx, hc, hr, back ? C.hair : C.skin);
  if (back) { if (her) { k.ell(cx, hc - s * 0.1, s * 0.15, s * 0.16, C.hair); } else k.ell(cx, hc + s * 0.02, hr * 1.05, hr * 1.02, C.hair); }
  else {
    if (her) { k.ell(cx, hc + s * 0.08, s * 0.14, s * 0.07, C.hair); }   // fringe
    else { k.ell(cx, hc + s * 0.08, s * 0.145, s * 0.075, C.hair); k.poly([[cx - du(s * 0.15), hc + s * 0.07], [cx - du(s * 0.12), hc + s * 0.16], [cx - du(s * 0.05), hc + s * 0.12], [cx, hc + s * 0.17], [cx + du(s * 0.05), hc + s * 0.12], [cx + du(s * 0.12), hc + s * 0.16], [cx + du(s * 0.15), hc + s * 0.07]], C.hair); }
    const eye = o.closed ? (u) => k.rect(u - du(s * 0.02), hc - s * 0.005, du(s * 0.04), s * 0.008, '#2a1810') : (u) => k.ell(u, hc, s * 0.016, s * 0.022, '#2a1810');
    eye(cx - du(s * 0.05)); eye(cx + du(s * 0.05));
    k.ell(cx - du(s * 0.085), hc - s * 0.045, s * 0.025, s * 0.016, '#f2a0a0'); k.ell(cx + du(s * 0.085), hc - s * 0.045, s * 0.025, s * 0.016, '#f2a0a0');
    if (o.smile !== false) k.ell(cx, hc - s * 0.055, s * 0.03, s * 0.014, '#a83a2a');
  }
  if (her) k.ell(cx + du(s * 0.03), hc + s * 0.14, s * 0.12, s * 0.045, C.beret, 0.12);
  if (o.hat) k.poly([[cx - du(s * 0.07), hc + s * 0.12], [cx + du(s * 0.07), hc + s * 0.12], [cx, hc + s * 0.32]], o.hat);
  return { hand: arms.map(([hx, hy], i) => [cx + du((i ? 1 : -1) * tw * 0.95) + du(hx * s), sh - s * 0.04 + hy * s]), head: [cx, hc] };
}

/** one of them in profile on a bicycle riding right; (sx, sy) the saddle */
function rider(k, who, sx, sy, s, bike) {
  const C = who === 'him' ? HIM : HER, du = k.du, her = who === 'her';
  const R = s * 0.2, wb = s * 0.62;   // wheel radius, wheelbase
  const rw = [sx - du(s * 0.18), sy - s * 0.42], fw = [rw[0] + du(wb), rw[1]];
  for (const [wx, wy] of [rw, fw]) { k.circ(wx, wy, R, '#3a3a4a'); k.circ(wx, wy, R * 0.82, '#e9e4da'); k.circ(wx, wy, R * 0.12, '#3a3a4a'); }
  const crank = [sx + du(s * 0.04), sy - s * 0.38];
  k.limb(rw[0], rw[1], crank[0], crank[1], s * 0.035, bike); k.limb(crank[0], crank[1], sx, sy, s * 0.035, bike); k.limb(sx, sy - s * 0.02, fw[0] - du(s * 0.08), sy + s * 0.05, s * 0.035, bike);
  k.limb(fw[0] - du(s * 0.08), sy + s * 0.05, fw[0], fw[1], s * 0.035, bike); k.limb(rw[0], rw[1], sx, sy, s * 0.03, bike);
  k.rect(sx - du(s * 0.06), sy, du(s * 0.12), s * 0.025, '#3a3a4a', 0.01);
  const bar = [fw[0] - du(s * 0.06), sy + s * 0.13]; k.limb(fw[0] - du(s * 0.08), sy + s * 0.05, bar[0], bar[1], s * 0.03, '#3a3a4a');
  if (her) { k.rect(fw[0] - du(s * 0.02), sy - s * 0.02, du(s * 0.16), s * 0.1, '#c99a62', 0.01); for (let i = 0; i < 4; i++) k.circ(fw[0] + du(s * (0.01 + i * 0.04)), sy + s * 0.1, s * 0.03, ['#f2a9b6', '#f6d36a', '#fbf3e6', '#e0766a'][i]); }
  // legs to the pedals (one up, one down), the body leaning to the bars, the head
  const hip = [sx, sy + s * 0.03];
  k.limb(hip[0], hip[1], crank[0] + du(s * 0.1), crank[1] + s * 0.14, s * 0.09, C.legs); k.limb(crank[0] + du(s * 0.1), crank[1] + s * 0.14, crank[0] + du(s * 0.05), crank[1] + s * 0.02, s * 0.08, C.legs);
  const shoulder = [sx + du(s * 0.1), sy + s * 0.32];
  if (her) k.ell(shoulder[0] - du(s * 0.08), shoulder[1] + s * 0.02, s * 0.06, s * 0.13, C.hair, 0.3);
  k.limb(hip[0], hip[1] + s * 0.04, shoulder[0], shoulder[1], s * 0.2, C.top);
  k.limb(shoulder[0], shoulder[1], bar[0], bar[1], s * 0.07, C.top); k.circ(bar[0], bar[1], s * 0.035, C.skin);
  const hc = [shoulder[0] + du(s * 0.05), shoulder[1] + s * 0.15];
  k.circ(hc[0], hc[1], s * 0.12, C.skin);
  if (her) { k.ell(hc[0] - du(s * 0.03), hc[1] + s * 0.06, s * 0.12, s * 0.07, C.hair); k.ell(hc[0] - du(s * 0.11), hc[1] - s * 0.04, s * 0.05, s * 0.1, C.hair); k.ell(hc[0], hc[1] + s * 0.12, s * 0.11, s * 0.04, C.beret, -0.15); }
  else { k.ell(hc[0] - du(s * 0.02), hc[1] + s * 0.06, s * 0.13, s * 0.08, C.hair); k.poly([[hc[0] - du(s * 0.14), hc[1] + s * 0.04], [hc[0] - du(s * 0.1), hc[1] + s * 0.15], [hc[0], hc[1] + s * 0.12], [hc[0] + du(s * 0.08), hc[1] + s * 0.15], [hc[0] + du(s * 0.12), hc[1] + s * 0.05]], C.hair); }
  k.ell(hc[0] + du(s * 0.07), hc[1] - s * 0.005, s * 0.014, s * 0.02, '#2a1810'); k.ell(hc[0] + du(s * 0.06), hc[1] - s * 0.05, s * 0.02, s * 0.012, '#f2a0a0');
}

// ---- the pictures ----------------------------------------------------------------------------------------------------------
const PICS = {
  // under the lone tree on its hill at golden hour, hand in hand (the photo he keeps)
  tree(k) {
    k.bands(0.35, 1, '#f6c88e', '#fbeed6');
    k.poly([[0, 0.38], [0.15, 0.5], [0.35, 0.44], [0.6, 0.52], [0.85, 0.45], [1, 0.5], [1, 0.3], [0, 0.3]], '#b99ac0');
    k.ell(0.5, 0.05, 0.9, 0.42, '#8fbf7a'); k.ell(0.55, 0.02, 0.8, 0.3, '#7fae6c');
    k.rect(0.66, 0.36, 0.06, 0.34, '#7a5a44', 0.01);
    k.ell(0.69, 0.78, 0.26, 0.17, '#5f9466'); k.ell(0.58, 0.72, 0.13, 0.1, '#6aa070'); k.ell(0.8, 0.74, 0.13, 0.1, '#5c8f6c');
    for (let i = 0; i < 12; i++) k.circ(0.5 + ((i * 0.37) % 0.4), 0.66 + ((i * 0.53) % 0.24), 0.018, i % 2 ? '#fbe0e8' : '#f6c9d6');
    k.ell(0.69, 0.5, 0.025, 0.02, '#e8cfa6');   // the carved heart
    for (let i = 0; i < 9; i++) k.circ((i * 0.13 + 0.04) % 1, 0.08 + (i * 0.07) % 0.2, 0.012, ['#fbf3e6', '#f6d36a', '#f2a9b6'][i % 3]);
    const a = person(k, 'him', 0.33, 0.16, 0.62, { arms: [[-0.05, -0.28], [0.14, -0.27]] });
    person(k, 'her', 0.5, 0.16, 0.56, { arms: [[-0.13, -0.25], [0.06, -0.27]] });
  },
  // fireworks over the river, the two of them from behind on the grass, her head on his shoulder
  fireworks(k) {
    k.bands(0.3, 1, '#2a2f66', '#141838');
    const burst = (u, v, r, c, c2) => { for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; k.limb(u + k.du(Math.cos(a) * r * 0.25), v + Math.sin(a) * r * 0.25, u + k.du(Math.cos(a) * r), v + Math.sin(a) * r, 0.012, c); k.circ(u + k.du(Math.cos(a) * r * 1.08), v + Math.sin(a) * r * 1.08, 0.012, c2); } k.circ(u, v, 0.02, '#fffbe6'); };
    burst(0.3, 0.78, 0.15, '#f6c85a', '#fff3c0'); burst(0.68, 0.84, 0.12, '#f28ab0', '#fbd3e3'); burst(0.84, 0.66, 0.09, '#7fd6e0', '#d8f6f8'); burst(0.12, 0.6, 0.07, '#b49af0', '#e6dcff');
    for (let i = 0; i < 9; i++) { const w = 0.06 + (i * 0.03) % 0.05, h = 0.08 + (i * 0.07) % 0.12; k.rect(i * 0.115, 0.3, w, h, '#232848'); for (let j = 0; j < 3; j++) k.rect(i * 0.115 + 0.012 + (j % 2) * 0.025, 0.32 + j * 0.03, 0.012, 0.012, '#f6d58a'); }
    k.bands(0.22, 0.3, '#3a3f7a', '#262a5a', 3); for (let i = 0; i < 6; i++) k.rect(0.08 + i * 0.15, 0.24 + (i % 2) * 0.02, 0.05, 0.008, ['#f6c85a', '#f28ab0', '#7fd6e0'][i % 3]);
    k.ell(0.5, -0.02, 0.85, 0.26, '#2e4a3a');
    person(k, 'him', 0.42, 0.12, 0.6, { back: true, sit: true, legDown: 0.05, arms: [[-0.05, -0.2], [0.1, -0.12]] });
    person(k, 'her', 0.56, 0.12, 0.56, { back: true, sit: true, legDown: 0.05, arms: [[-0.12, -0.08], [0.05, -0.2]] });
  },
  // cycling side by side down a country lane in summer
  bikes(k) {
    k.bands(0.45, 1, '#9fd0ea', '#e6f4fb');
    k.ell(0.2, 0.86, 0.09, 0.04, '#ffffff'); k.ell(0.27, 0.88, 0.07, 0.035, '#ffffff'); k.ell(0.72, 0.9, 0.1, 0.04, '#ffffff');
    k.poly([[0, 0.42], [0.2, 0.55], [0.45, 0.48], [0.7, 0.58], [1, 0.46], [1, 0.3], [0, 0.3]], '#8fbf7a');
    for (let i = 0; i < 7; i++) { k.rect(0.06 + i * 0.15, 0.4, 0.012, 0.08, '#6a4a3a'); k.ell(0.066 + i * 0.15, 0.52, 0.05, 0.06, ['#5f9466', '#6aa070'][i % 2]); }
    k.rect(0, 0, 1, 0.4, '#a8c98a'); k.poly([[0, 0.05], [1, 0.12], [1, 0.3], [0, 0.22]], '#e9dcc0');
    for (let i = 0; i < 10; i++) k.circ((i * 0.11) % 1, 0.06 + (i * 0.05) % 0.12, 0.012, ['#f6d36a', '#fbf3e6', '#e0766a'][i % 3]);
    rider(k, 'her', 0.36, 0.42, 0.5, '#5ea6a0'); rider(k, 'him', 0.66, 0.45, 0.54, '#d8473c');
    for (const [u, v] of [[0.82, 0.8], [0.88, 0.76]]) { k.limb(u - k.du(0.02), v + 0.01, u, v, 0.008, '#3a3a4a'); k.limb(u, v, u + k.du(0.02), v + 0.01, 0.008, '#3a3a4a'); }
  },
  // a film night on the sofa under one blanket, popcorn, the television's glow
  tv(k) {
    k.rect(0, 0, 1, 1, '#c9a98a'); for (let i = 0; i < 14; i++) k.rect(i * 0.075, 0.3, 0.004, 0.7, '#b8977a');
    k.rect(0.06, 0.55, 0.22, 0.3, '#ffffff', 0.01); k.rect(0.075, 0.57, 0.19, 0.26, '#2a3466'); k.circ(0.2, 0.76, 0.035, '#f6e7b0'); k.circ(0.215, 0.775, 0.03, '#2a3466');
    k.rect(0.9, 0.3, 0.012, 0.42, '#3a3046'); k.poly([[0.86, 0.72], [0.96, 0.72], [0.94, 0.82], [0.88, 0.82]], '#f6d58a');
    k.rect(0, 0, 1, 0.12, '#8a6a52');
    k.rect(0.12, 0.14, 0.76, 0.26, '#5a6fb0', 0.03); k.rect(0.1, 0.14, 0.08, 0.34, '#4e62a0', 0.03); k.rect(0.82, 0.14, 0.08, 0.34, '#4e62a0', 0.03);
    const a = person(k, 'him', 0.4, 0.33, 0.6, { sit: true, legDown: 0.18, arms: [[-0.05, -0.22], [0.12, -0.14]] });
    person(k, 'her', 0.58, 0.33, 0.55, { sit: true, legDown: 0.18, arms: [[-0.1, -0.16], [0.04, -0.2]], closed: false });
    k.rect(0.22, 0.17, 0.56, 0.17, '#e78a9a', 0.03); for (let i = 0; i < 6; i++) k.rect(0.24 + i * 0.09, 0.17, 0.02, 0.17, '#f6c0c8'); k.rect(0.22, 0.25, 0.56, 0.02, '#f6c0c8');
    k.ell(0.5, 0.33, 0.07, 0.035, '#e9e4da'); for (let i = 0; i < 7; i++) k.circ(0.45 + (i * 0.017), 0.35 + (i % 3) * 0.012, 0.012, '#fbf3d8');
    k.poly([[0.32, 0.6], [0.68, 0.6], [0.95, 1.0], [0.05, 1.0]], 'rgba(170,220,255,0.12)');   // the screen's light
  },
  // walking hand in hand along the waterline at sunset
  beach(k) {
    k.bands(0.45, 1, '#f6a77a', '#fbd8b6'); k.ell(0.7, 0.47, 0.11, 0.11, '#fbe08a');
    k.bands(0.25, 0.46, '#5f97b0', '#8ab8c8', 5); for (let i = 0; i < 6; i++) k.rect(0.05 + i * 0.16, 0.3 + (i % 3) * 0.04, 0.08, 0.006, '#f6eed8');
    k.poly([[0, 0], [1, 0], [1, 0.22], [0.6, 0.27], [0, 0.24]], '#ecd6a6'); k.poly([[0, 0.24], [0.6, 0.27], [1, 0.22], [1, 0.25], [0.6, 0.29], [0, 0.26]], '#fbf3e6');
    for (let i = 0; i < 7; i++) k.ell(0.15 + i * 0.05, 0.05 + i * 0.02, 0.012, 0.006, '#d8bf8a');
    person(k, 'him', 0.4, 0.1, 0.56, { walk: true, arms: [[-0.05, -0.25], [0.11, -0.24]] }); person(k, 'her', 0.55, 0.1, 0.5, { walk: true, arms: [[-0.11, -0.22], [0.05, -0.24]] });
    for (const [u, v] of [[0.2, 0.8], [0.27, 0.84], [0.85, 0.75]]) { k.limb(u - k.du(0.025), v + 0.012, u, v, 0.008, '#5a4a5a'); k.limb(u, v, u + k.du(0.025), v + 0.012, 0.008, '#5a4a5a'); }
  },
  // the fair at dusk: the ferris wheel lit up, cotton candy and a balloon
  ferris(k) {
    k.bands(0.2, 1, '#d98aa8', '#7a6ac0');
    const cx = 0.62, cy = 0.62, R = 0.33;
    k.limb(cx - k.du(0.18), 0.2, cx, cy, 0.02, '#5a4a6e'); k.limb(cx + k.du(0.18), 0.2, cx, cy, 0.02, '#5a4a6e');
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; k.limb(cx, cy, cx + k.du(Math.cos(a) * R), cy + Math.sin(a) * R, 0.008, '#f3e6c4'); }
    for (let i = 0; i < 48; i++) { const a = i / 48 * PI * 2; k.circ(cx + k.du(Math.cos(a) * R), cy + Math.sin(a) * R, 0.008, i % 2 ? '#fff3c0' : '#f6c85a'); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; k.rect(cx + k.du(Math.cos(a) * R) - k.du(0.025), cy + Math.sin(a) * R - 0.06, k.du(0.05), 0.05, ['#f2c75a', '#6aa8c8', '#e8b8c0', '#8ad0a0'][i % 4], 0.01); }
    k.rect(0, 0, 1, 0.2, '#5a4a6e'); for (let i = 0; i < 16; i++) k.circ(i / 15, 0.21, 0.01, ['#fff3c0', '#f28ab0', '#7fd6e0'][i % 3]);
    person(k, 'him', 0.22, 0.04, 0.6, { arms: [[-0.05, -0.27], [0.1, -0.12]] }); person(k, 'her', 0.38, 0.04, 0.54, { arms: [[-0.1, -0.2], [0.06, 0.02]] });
    k.limb(0.45, 0.38, 0.475, 0.5, 0.008, '#fbf3e6'); k.ell(0.48, 0.54, 0.05, 0.045, '#f8b8d0');
    k.limb(0.26, 0.37, 0.2, 0.62, 0.004, '#3a3448'); k.ell(0.2, 0.67, 0.045, 0.055, '#e4566a');
  },
  // a picnic under the blossom tree
  picnic(k) {
    k.bands(0.5, 1, '#bfe0f6', '#eaf5fb'); k.rect(0, 0, 1, 0.52, '#9cc58a');
    k.rect(0.72, 0.4, 0.05, 0.4, '#7a5a44'); k.ell(0.74, 0.86, 0.3, 0.18, '#f6c9d6'); k.ell(0.6, 0.8, 0.14, 0.1, '#fbe0e8'); k.ell(0.88, 0.8, 0.13, 0.1, '#f2b6c8');
    for (let i = 0; i < 14; i++) k.ell(0.1 + ((i * 0.31) % 0.85), 0.2 + ((i * 0.47) % 0.75), 0.01, 0.007, '#f6c9d6', i);
    k.poly([[0.08, 0.05], [0.92, 0.05], [0.8, 0.3], [0.2, 0.3]], '#e0766a'); for (let i = 0; i < 6; i++) k.rect(0.12 + i * 0.13, 0.05, 0.035, 0.25, '#f6c0b8');
    k.rect(0.7, 0.12, 0.13, 0.09, '#c99a62', 0.01); k.limb(0.71, 0.21, 0.82, 0.21, 0.01, '#8a5a40');
    k.circ(0.22, 0.16, 0.03, '#f6d36a'); k.rect(0.26, 0.13, 0.06, 0.03, '#f4dcc0', 0.01);
    person(k, 'him', 0.4, 0.2, 0.56, { sit: true, legDown: 0.06, arms: [[-0.08, -0.15], [0.12, -0.08]] }); person(k, 'her', 0.56, 0.2, 0.52, { sit: true, legDown: 0.06, arms: [[-0.1, -0.06], [0.05, -0.17]] });
  },
  // building a snowman, scarves and red cheeks
  snow(k) {
    k.bands(0.4, 1, '#a8b8d8', '#dfe6f2'); k.poly([[0, 0.45], [0.3, 0.55], [0.6, 0.47], [1, 0.56], [1, 0.3], [0, 0.3]], '#c8d2e6');
    k.rect(0, 0, 1, 0.4, '#f4f6fb'); for (let i = 0; i < 40; i++) k.circ(((i * 0.29) % 1), 0.1 + ((i * 0.53) % 0.9), 0.007, '#ffffff');
    k.circ(0.74, 0.22, 0.13, '#ffffff'); k.circ(0.74, 0.42, 0.09, '#ffffff'); k.circ(0.71, 0.44, 0.008, '#2a2a3a'); k.circ(0.77, 0.44, 0.008, '#2a2a3a');
    k.poly([[0.74, 0.42], [0.8, 0.41], [0.74, 0.4]], '#f08a3a'); k.rect(0.67, 0.34, 0.14, 0.03, '#5ea6a0', 0.01); k.rect(0.69, 0.49, 0.1, 0.02, '#2a2a3a'); k.rect(0.705, 0.51, 0.07, 0.07, '#2a2a3a');
    person(k, 'him', 0.3, 0.08, 0.6, { scarf: '#5f6fb8', arms: [[-0.05, -0.27], [0.12, -0.2]] }); person(k, 'her', 0.48, 0.08, 0.54, { scarf: '#e0566a', arms: [[-0.1, -0.2], [0.12, -0.05]] });
  },
  // cooking together: a pot that steams, pancakes on a plate
  kitchen(k) {
    k.rect(0, 0, 1, 1, '#f3e6c6'); for (let i = 0; i < 10; i++) for (let j = 0; j < 4; j++) k.rect(i * 0.1 + 0.005, 0.42 + j * 0.07, 0.09, 0.06, j % 2 ? '#e3eefb' : '#ffffff');
    k.rect(0.62, 0.7, 0.3, 0.24, '#ffffff', 0.01); k.rect(0.635, 0.72, 0.27, 0.2, '#bfe0f6'); k.rect(0.77, 0.72, 0.008, 0.2, '#ffffff');
    k.rect(0.05, 0.84, 0.4, 0.015, '#a2785a'); for (let i = 0; i < 5; i++) k.rect(0.07 + i * 0.075, 0.855, 0.05, 0.07, ['#e0766a', '#f6d36a', '#7fb08a', '#6f86d6', '#f2a9b6'][i], 0.01);
    k.rect(0, 0, 1, 0.3, '#b07a58'); k.rect(0, 0.28, 1, 0.04, '#e9dcc0');
    k.rect(0.62, 0.32, 0.16, 0.08, '#5a5a6a', 0.01); for (let i = 0; i < 3; i++) k.ell(0.68 + i * 0.02, 0.45 + i * 0.06, 0.03, 0.025, '#ffffff');
    person(k, 'him', 0.3, 0.06, 0.62, { arms: [[-0.04, -0.26], [0.14, -0.08]] }); k.ell(0.43, 0.38, 0.06, 0.015, '#ffffff'); k.ell(0.43, 0.395, 0.045, 0.012, '#d8a25a'); k.ell(0.43, 0.41, 0.04, 0.011, '#e0b06a');
    person(k, 'her', 0.55, 0.06, 0.56, { arms: [[-0.1, -0.18], [0.1, -0.12]] }); k.limb(0.63, 0.3, 0.68, 0.42, 0.01, '#a2785a');
  },
  // sharing one red umbrella in the city rain
  umbrella(k) {
    k.bands(0.3, 1, '#7a88a6', '#a8b4c8');
    for (let i = 0; i < 4; i++) { const x = 0.02 + i * 0.25; k.rect(x, 0.3, 0.22, 0.5 - (i % 2) * 0.08, ['#8a7a9a', '#9a8a7a', '#7a8a9a', '#9a7a7a'][i]); k.rect(x + 0.03, 0.34, 0.16, 0.1, '#f6d58a'); k.rect(x + 0.03, 0.5, 0.06, 0.08, '#f6d58a'); k.rect(x + 0.12, 0.5, 0.06, 0.08, '#f6d58a'); }
    k.rect(0, 0, 1, 0.3, '#5a6278'); for (let i = 0; i < 4; i++) k.ell(0.15 + i * 0.25, 0.08, 0.08, 0.02, '#8a94aa');
    k.ell(0.48, 0.66, 0.24, 0.13, '#d8473c'); k.rect(0.24, 0.62, 0.48, 0.05, '#7a88a6'); k.limb(0.48, 0.66, 0.48, 0.42, 0.008, '#3a3046');
    person(k, 'him', 0.4, 0.06, 0.58, { arms: [[-0.05, -0.25], [0.1, 0.0]] }); person(k, 'her', 0.56, 0.06, 0.52, { arms: [[-0.1, -0.12], [0.05, -0.22]] });
    for (let i = 0; i < 40; i++) k.rect(((i * 0.37) % 1), 0.1 + ((i * 0.61) % 0.9), 0.003, 0.05, 'rgba(235,242,250,0.8)');
  },
  // the bookshop: she reads, he reads over her shoulder
  bookstore(k) {
    k.rect(0, 0, 1, 1, '#8a5a3e'); const cols = ['#d86a5a', '#6f8fd0', '#f0c45a', '#7fb08a', '#c78ad0', '#e9e4da'];
    for (let r = 0; r < 4; r++) { k.rect(0, 0.2 + r * 0.2, 1, 0.015, '#6a4430'); for (let i = 0; i < 26; i++) k.rect(0.01 + i * 0.038, 0.215 + r * 0.2, 0.03, 0.13 + (i % 4) * 0.012, cols[(i + r * 3) % 6]); }
    k.circ(0.85, 0.92, 0.05, '#f6d58a');
    person(k, 'him', 0.42, 0.02, 0.66, { arms: [[-0.05, -0.27], [0.12, -0.18]] });
    person(k, 'her', 0.58, 0.02, 0.58, { arms: [[-0.04, -0.14], [0.04, -0.14]] }); k.rect(0.53, 0.3, 0.1, 0.07, '#fbf3e6', 0.005); k.rect(0.578, 0.3, 0.004, 0.07, '#c9b89a');
  },
  // leaning on the bridge rail at sunset, from behind
  bridge(k) {
    k.bands(0.35, 1, '#f39a6a', '#fbd0a6'); k.ell(0.5, 0.42, 0.12, 0.12, '#fbe08a');
    k.poly([[0, 0.38], [0.2, 0.45], [0.4, 0.4], [0.7, 0.47], [1, 0.4], [1, 0.33], [0, 0.33]], '#8a6a9a');
    k.bands(0.15, 0.36, '#c87a7a', '#e8a88a', 4); for (let i = 0; i < 6; i++) k.rect(0.4 + (i % 3) * 0.06, 0.2 + i * 0.025, 0.08 - (i % 3) * 0.02, 0.006, '#fbe08a');
    person(k, 'him', 0.42, 0.0, 0.66, { back: true, arms: [[-0.06, -0.08], [0.06, -0.08]] }); person(k, 'her', 0.58, 0.0, 0.6, { back: true, arms: [[-0.08, -0.06], [0.05, -0.08]] });
    k.rect(0, 0.2, 1, 0.025, '#6a4a3a'); for (let i = 0; i < 12; i++) k.rect(0.02 + i * 0.085, 0, 0.02, 0.2, '#6a4a3a'); k.rect(0, 0.06, 1, 0.015, '#6a4a3a');
  },
  // on a rooftop at night with a telescope, pointing at the stars
  stars(k) {
    k.bands(0.3, 1, '#2b3466', '#141a3c'); for (let i = 0; i < 30; i++) k.circ(((i * 0.41) % 1), 0.4 + ((i * 0.67) % 0.6), 0.006 + (i % 3) * 0.003, '#fff3c0'); k.star(0.2, 0.86, 0.03, '#fff3c0');
    k.circ(0.82, 0.84, 0.07, '#f6e7b0'); k.circ(0.845, 0.855, 0.06, '#2b3466');
    k.poly([[0, 0], [1, 0], [1, 0.2], [0.5, 0.32], [0, 0.2]], '#8a4a4a'); for (let i = 0; i < 8; i++) k.rect(i * 0.13, 0.05 + (i % 2) * 0.05, 0.1, 0.01, '#6a3a3a');
    k.limb(0.72, 0.24, 0.8, 0.5, 0.025, '#d8d2e6'); k.limb(0.72, 0.24, 0.68, 0.1, 0.008, '#3a3448'); k.limb(0.72, 0.24, 0.76, 0.1, 0.008, '#3a3448');
    person(k, 'him', 0.38, 0.26, 0.56, { back: true, sit: true, legDown: 0.05, arms: [[-0.08, -0.12], [0.1, 0.22]] }); person(k, 'her', 0.52, 0.26, 0.52, { back: true, sit: true, legDown: 0.05, arms: [[-0.1, -0.1], [0.04, -0.15]] });
  },
  // a train window, the fields going by, her asleep on his shoulder
  train(k) {
    k.rect(0, 0, 1, 1, '#c97a62'); k.rect(0.08, 0.42, 0.84, 0.5, '#fbf3e6', 0.03); k.bands(0.44, 0.9, '#a8d0ea', '#e6f4fb', 4);
    k.poly([[0.1, 0.44], [0.9, 0.44], [0.9, 0.58], [0.6, 0.62], [0.3, 0.57], [0.1, 0.6]], '#8fbf7a'); for (let i = 0; i < 5; i++) k.ell(0.18 + i * 0.16, 0.6, 0.04, 0.05, '#5f9466');
    k.rect(0.48, 0.42, 0.02, 0.5, '#fbf3e6');
    k.rect(0.06, 0, 0.88, 0.36, '#5a6fb0', 0.03); k.rect(0.06, 0.3, 0.88, 0.1, '#4e62a0', 0.03);
    person(k, 'him', 0.42, 0.2, 0.62, { sit: true, legDown: 0.2, arms: [[-0.05, -0.22], [0.08, -0.2]] }); person(k, 'her', 0.57, 0.2, 0.52, { sit: true, legDown: 0.2, closed: true, arms: [[-0.07, -0.2], [0.04, -0.22]] });
  },
  // her birthday: a cake with candles in the dark, party hats
  birthday(k) {
    k.rect(0, 0, 1, 1, '#3a3050'); k.ell(0.5, 0.42, 0.42, 0.35, '#5a4a6a'); k.ell(0.5, 0.42, 0.28, 0.22, '#7a5a6a');
    for (let i = 0; i < 18; i++) k.rect(((i * 0.37) % 1), 0.5 + ((i * 0.53) % 0.5), 0.012, 0.012, ['#f6d36a', '#f28ab0', '#7fd6e0'][i % 3]);
    person(k, 'him', 0.36, 0.02, 0.66, { hat: '#7fd6e0', arms: [[0.07, -0.18], [0.16, -0.18]] }); person(k, 'her', 0.6, 0.02, 0.6, { hat: '#f28ab0', arms: [[-0.1, -0.15], [0.05, -0.22]] });
    k.rect(0.38, 0.22, 0.2, 0.09, '#fbf3e6', 0.01); k.rect(0.38, 0.27, 0.2, 0.025, '#f28ab0'); k.ell(0.48, 0.22, 0.12, 0.015, '#e9e4da');
    for (let i = 0; i < 4; i++) { k.rect(0.41 + i * 0.045, 0.31, 0.008, 0.04, '#7fd6e0'); k.ell(0.414 + i * 0.045, 0.37, 0.008, 0.014, '#fbd36a'); }
  },
  // ice cream on a summer street, a striped awning behind them
  icecream(k) {
    k.bands(0.6, 1, '#9fd0ea', '#e6f4fb'); k.rect(0, 0.2, 1, 0.45, '#f6e3c4'); k.rect(0.08, 0.45, 0.35, 0.12, '#e3eefb'); k.rect(0.55, 0.3, 0.3, 0.27, '#fdeccf');
    for (let i = 0; i < 10; i++) k.poly([[0.5 + i * 0.04, 0.6], [0.54 + i * 0.04, 0.6], [0.54 + i * 0.04, 0.66], [0.5 + i * 0.04, 0.66]], i % 2 ? '#ffffff' : '#e0766a');
    k.rect(0, 0, 1, 0.2, '#d9d0be'); for (let i = 0; i < 12; i++) k.ell(0.04 + i * 0.085, 0.08, 0.03, 0.012, '#c9bfa8');
    person(k, 'him', 0.3, 0.05, 0.62, { walk: true, arms: [[-0.05, -0.25], [0.1, -0.08]] }); k.poly([[0.395, 0.48], [0.425, 0.48], [0.41, 0.42]], '#d8a25a'); k.circ(0.41, 0.5, 0.025, '#f6c9d6');
    person(k, 'her', 0.48, 0.05, 0.56, { walk: true, arms: [[-0.08, -0.2], [0.08, -0.06]] }); k.poly([[0.56, 0.47], [0.59, 0.47], [0.575, 0.41], [0.575, 0.41]], '#d8a25a'); k.circ(0.575, 0.49, 0.025, '#bfe8d0');
  },
};

/** paint one memory into the rect (x0, y0, w, h), y up */
export function memoryPicture(kind) {
  const fn = PICS[kind] || PICS.tree;
  return (g, ink, x0, y0, w, h) => { g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); fn(kit(g, ink, x0, y0, w, h)); g.restore(); };
}

/** the photo card: a cream border (wider at the bottom, like a print), the picture inside, a soft sheen corner */
export function memoryPhoto(kind, { w = 1.0, h = 1.2, border = 0.06, bottom = 0.16, name } = {}) {
  const pic = memoryPicture(kind);
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#fbf6ea'); D.rect(g, -w / 2, 0, w, h, Math.min(w, h) * 0.02);
    const m = Math.min(w, h) * border, mb = h * bottom;
    pic(g, ink, -w / 2 + m, mb, w - 2 * m, h - mb - m);
  }, { w: w + 0.02, h: h + 0.02, res: Math.max(220, 360 / Math.max(w, h)), name: name || `photo ${kind}` });
}
