// Town buildings that are not alike (storyboard v5: "every house different"): shops with awnings and signs, a stepped-gable
// townhouse, a half-timbered cottage, a house with a balcony, a round tower, a flat-roofed house with a roof garden, twin
// houses; and furniture for rooms seen in section (the dollhouses), so a home looks lived in.
import { prismFold } from 'papercraft/lib/paperkit-3d.js';
import { P2, THREE, base, shade, rgba, printText, starPts, circlePts } from './core.js';
import { D, card, withGlow, rect, seg, starAt, plainP, wallpaperP, boardsP, facadeP, put, lay } from './kit.js';

const PI = Math.PI;
const box = (H, w, d, h, paints, x, z, seed) => prismFold([[-w / 2, 0], [w / 2, 0], [w / 2, -d], [-w / 2, -d]], { h, roof: 'flat', paper: H.paper, seed, print: H.cardOpts(x, z, 1, null, 1.2), paints });
/** a pitched roof over a w x d box (centred, floor at 0, top at h): two slopes front and back meeting in a ridge along x,
 *  overhanging by `over`, and the two triangular gable ends at x = +-w/2 */
export function gable(H, g, { w, d, h, rh, col, over = 0.25, tiles = 'scallop' }) {
  const roofP = (P) => { base(P, col, { k: 0.06, shadeAlpha: 0.2 }); if (tiles === 'scallop') P2.scallopTiles(P, P.box, { color: col, rows: 6 }); else P.layer((gg) => { const { x0, x1, y0, y1 } = P.box; gg.fillStyle = shade(col, -0.15); for (let y = y0 + 0.3; y < y1; y += 0.45) gg.fillRect(x0, y, x1 - x0, 0.06); }, shade(col, -0.15), { depth: 0.3 }); };
  const run = d / 2 + over, L = Math.hypot(run, rh * run / (d / 2));
  for (const sd of [1, -1]) { const m = card(H, [rect(w + 2 * over, L), roofP]); m.position.set(0, h + rh, 0); m.rotation.x = Math.atan2(sd * d / 2, -rh); g.add(m); }
  const tri = [[-d / 2, 0], [d / 2, 0], [0, rh]];
  for (const sx of [1, -1]) { const t = card(H, [tri, plainP(shade(col, 0.4))]); t.rotation.y = sx * PI / 2; t.position.set(sx * (w / 2 + 0.01), h, 0); g.add(t); }
}
/** a flat sign with lettering (glows a little at night) */
const signArt = (text, { w = 2.2, h = 0.6, col = '#fbf3e6', ink = '#6a3f4a', board = '#8a5a48' } = {}) => withGlow(P2.drawnPiece((g, ink2) => {
  g.fillStyle = ink2(board); D.rect(g, -w / 2 - 0.06, -0.06, w + 0.12, h + 0.12, 0.08); g.fillStyle = ink2(col); D.rect(g, -w / 2, 0, w, h, 0.06);
  printText(g, text, 0, h * 0.22, h * 0.5, { color: ink, style: 'italic', weight: 'bold' });
}, { w: w + 0.2, h: h + 0.2, name: `sign ${text}` }), (g) => { g.globalAlpha = 0.25; D.rect(g, -w / 2, 0, w, h, 0.06); });
/** a striped awning card (scalloped hem) */
const awningArt = ({ w = 2.6, h = 0.9, a = '#e0766a', b = '#fbf3e6' } = {}) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(a); D.rect(g, -w / 2, 0.2, w, h - 0.2); for (let x = -w / 2 + 0.16; x < w / 2; x += 0.32) D.ell(g, x, 0.2, 0.16, 0.16);
  g.fillStyle = ink(b, 'print'); for (let x = -w / 2, k = 0; x < w / 2; x += 0.32, k++) if (k % 2) g.fillRect(x, 0.2, 0.32, h - 0.2);
}, { w: w + 0.05, h: h + 0.05, name: 'awning' });
/** small street things */
const potArt = (c = '#e0766a', leaf = '#4f8a6a', h = 0.9) => P2.drawnPiece((g, ink) => { g.fillStyle = ink(leaf); D.ell(g, 0, h * 0.72, 0.35, 0.3); D.ell(g, -0.2, h * 0.55, 0.2, 0.2); D.ell(g, 0.2, h * 0.58, 0.2, 0.2);
  g.fillStyle = ink(c, 'print'); for (const [a, b2] of [[-0.15, 0.8], [0.12, 0.7], [0.02, 0.95]]) D.ell(g, a, b2 * h, 0.07, 0.07); g.fillStyle = ink('#c7785a'); D.poly(g, [[-0.25, 0], [0.25, 0], [0.3, h * 0.4], [-0.3, h * 0.4]]); }, { w: 0.8, h: h + 0.05, name: 'pot' });
const tableArt = (c = '#fbf3e6') => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a5a6e'); D.rect(g, -0.04, 0, 0.08, 0.7); D.rect(g, -0.25, 0, 0.5, 0.05); g.fillStyle = ink(c); D.ell(g, 0, 0.72, 0.42, 0.07);
  g.fillStyle = ink('#5a5a6e'); D.rect(g, -0.75, 0, 0.06, 0.8); D.rect(g, -0.75, 0.42, 0.28, 0.05); D.rect(g, 0.69, 0, 0.06, 0.8); D.rect(g, 0.47, 0.42, 0.28, 0.05);
  g.fillStyle = ink('#f3efe6'); D.rect(g, -0.12, 0.76, 0.12, 0.12, 0.03); }, { w: 1.6, h: 0.95, name: 'cafe table' });
const breadArt = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#d9a35a'); D.ell(g, -0.35, 0.18, 0.3, 0.16); D.ell(g, 0.3, 0.2, 0.26, 0.2); D.ell(g, 0, 0.45, 0.34, 0.14);
  g.fillStyle = ink('#f3d6a0', 'print'); for (const x of [-0.45, -0.3, -0.15]) D.rect(g, x, 0.2, 0.04, 0.1); }, { w: 0.95, h: 0.62, name: 'bread' });
const booksArt = () => P2.drawnPiece((g, ink) => { const c = ['#d86a5a', '#6f8fd0', '#f0c45a', '#7fb08a', '#c78ad0']; for (let i = 0; i < 7; i++) { g.fillStyle = ink(c[i % 5]); D.rect(g, -0.6 + i * 0.17, 0, 0.14, 0.4 + (i % 3) * 0.08, 0.02); } }, { w: 1.25, h: 0.6, name: 'books' });
const bikeArt = (c = '#e0766a') => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#3a3b4c'); for (const x of [-0.55, 0.55]) { g.beginPath(); g.arc(x, 0.38, 0.36, 0, 7); g.arc(x, 0.38, 0.3, 0, 7, true); g.fill(); }
  g.fillStyle = ink(c); seg(g, [-0.55, 0.38], [-0.05, 0.38], 0.07); seg(g, [-0.05, 0.38], [0.3, 0.8], 0.07); seg(g, [-0.55, 0.38], [-0.2, 0.8], 0.07); seg(g, [-0.2, 0.8], [0.3, 0.8], 0.07); seg(g, [0.3, 0.8], [0.55, 0.38], 0.07);
  g.fillStyle = ink('#3a3b4c'); D.rect(g, -0.32, 0.82, 0.24, 0.06, 0.03); seg(g, [0.3, 0.8], [0.25, 0.98], 0.05); D.rect(g, 0.15, 0.96, 0.25, 0.05); }, { w: 1.5, h: 1.05, name: 'bicycle' });

/**
 * building(H, x, z, kind, { yaw, seed, pal }): a house or shop of its own kind. Returns { node, height, glow: [cards] }.
 * kinds: bakery, books, florist, cafe, townhouse, cottage, balcony, modern, twin, tower.
 */
export function building(H, x, z, kind, { seed = 1, pal = {} } = {}) {
  const g = new THREE.Group(); let height = 6;
  const P = { wall: '#f6ead8', trim: '#ffffff', roof: '#d9705f', accent: '#5ea6a0', door: '#e0766a', ...pal };
  const add = (m, px = 0, py = 0, pz = 0, ry = 0) => { m.position.set(px, py, pz); m.rotation.y = ry; g.add(m); return m; };
  const putF = (piece, px, py, pz, ry = 0, s = 1) => { const m = card(H, piece, { ppu: 60 }); m.scale.setScalar(s); return add(m, px, py, pz, ry); };
  const S = seed;
  if (kind === 'bakery' || kind === 'florist' || kind === 'cafe' || kind === 'books') {
    const w = kind === 'books' ? 3.6 : 4.6, d = 3.6, h1 = 3.2, h2 = kind === 'books' ? 3.0 : 2.6;
    const shopFront = facadeP(P.wall, { trim: P.trim, wins: [[-w * 0.26, 0.55, w * 0.34, 1.5], [w * 0.26, 0.55, w * 0.34, 1.5]], door: [0, 0.95, 2.2], doorCol: P.door, bricks: kind === 'books' });
    const upper = facadeP(shade(P.wall, -0.04), { trim: P.trim, wins: kind === 'books' ? [[0, 0.6, 1.0, 1.4, true]] : [[-w * 0.25, 0.6, 0.8, 1.1], [w * 0.25, 0.6, 0.8, 1.1]], shutter: P.accent, bricks: kind === 'books' });
    const side = facadeP(shade(P.wall, -0.08), { trim: P.trim, wins: [[d / 2, 1.0, 0.7, 1.0]], bricks: kind === 'books' });
    add(box(H, w, d, h1, { wall: [shopFront, side, side, side], roof: plainP('#d7cfc6') }, x, z, S), 0, 0, d / 2);
    add(box(H, w, d, h2, { wall: [upper, side, side, side], roof: plainP('#d7cfc6') }, x, z, S + 1), 0, h1, d / 2);
    gable(H, g, { w, d, h: h1 + h2, rh: kind === 'books' ? 2.6 : 1.8, col: P.roof, tiles: kind === 'cafe' ? 'lines' : 'scallop' });
    const aw = putF(awningArt({ w: w - 0.2, a: P.accent, b: '#fbf3e6' }), 0, h1 - 0.95, d / 2 + 0.55); aw.rotation.x = -0.75;
    putF(signArt({ bakery: 'bakery', florist: 'flowers', cafe: 'café', books: 'books' }[kind], { w: Math.min(2.6, w - 0.6), board: shade(P.accent, -0.3) }), 0, h1 - 0.35, d / 2 + 0.12);
    if (kind === 'bakery') { putF(breadArt(), -w * 0.26, 0.95, d / 2 + 0.05); putF(breadArt(), w * 0.26, 0.95, d / 2 + 0.05); putF(potArt('#f6d36a'), w / 2 + 0.3, 0, d / 2 + 0.4); }
    if (kind === 'books') { putF(booksArt(), -w * 0.26, 0.6, d / 2 + 0.05, 0, 0.8); putF(booksArt(), w * 0.26, 0.6, d / 2 + 0.05, 0, 0.8); putF(bikeArt(P.accent), w / 2 + 0.6, 0, d / 2 + 0.6, -0.3, 0.9); }
    if (kind === 'florist') for (let i = 0; i < 5; i++) putF(potArt(['#e0766a', '#f2a9b6', '#f6d36a', '#b9a2f0', '#f6b07a'][i], '#4f8a6a', 0.7 + (i % 3) * 0.2), -w / 2 + 0.4 + i * (w - 0.8) / 4, 0, d / 2 + 0.75 + (i % 2) * 0.35);
    if (kind === 'cafe') { putF(tableArt(), -1.2, 0, d / 2 + 1.2); putF(tableArt('#f6e3b0'), 1.3, 0, d / 2 + 1.3); }
    height = h1 + h2 + 2.6;
  } else if (kind === 'townhouse') {          // tall and narrow, brick, a stepped (Dutch) gable front
    const w = 3.2, d = 3.6, h = 8.4;
    const front = (Pp) => { facadeP(P.wall, { trim: P.trim, wins: [[0, 5.9, 1.2, 1.3], [-0.75, 3.3, 0.8, 1.4], [0.75, 3.3, 0.8, 1.4], [0.55, 0.55, 0.8, 1.2]], door: [-0.65, 0.85, 2.0], doorCol: P.door, bricks: true })(Pp); };
    add(box(H, w, d, h, { wall: [front, facadeP(shade(P.wall, -0.1), { bricks: true, wins: [[d / 2, 4, 0.7, 1]] }), plainP(shade(P.wall, -0.12)), facadeP(shade(P.wall, -0.1), { bricks: true, wins: [[d / 2, 4, 0.7, 1]] })], roof: plainP('#d7cfc6') }, x, z, S), 0, 0, d / 2);
    putF(P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(P.wall); D.poly(gg, [[-1.6, 0], [1.6, 0], [1.6, 0.6], [1.15, 0.6], [1.15, 1.2], [0.6, 1.2], [0.6, 1.8], [-0.6, 1.8], [-0.6, 1.2], [-1.15, 1.2], [-1.15, 0.6], [-1.6, 0.6]]);
      gg.fillStyle = ink(P.trim, 'print'); D.rect(gg, -0.3, 0.7, 0.6, 0.7, 0.3); gg.fillStyle = ink(P.accent, 'print'); D.rect(gg, -0.22, 0.78, 0.44, 0.55, 0.22); }, { w: 3.3, h: 1.9, name: 'stepped gable' }), 0, h, d / 2 + 0.01);
    for (const y of [3.1, 5.7]) putF(potArt(P.accent, '#4f8a6a', 0.5), 0, y - 0.05, d / 2 + 0.25, 0, 1.2);
    height = h + 2;
  } else if (kind === 'cottage') {            // low and wide, half-timbered, a round door, flower boxes
    const w = 5.2, d = 3.8, h = 2.9;
    const timber = (Pp) => { base(Pp, P.wall, { k: 0.05 }); Pp.layer((gg) => { const { x0, x1, y1 } = Pp.box; gg.fillStyle = '#6a4a3a'; gg.fillRect(x0, y1 - 0.25, x1 - x0, 0.25); gg.fillRect(x0, 0, x1 - x0, 0.22);
      for (let xx = x0 + 0.3; xx < x1; xx += 1.3) { gg.fillRect(xx, 0, 0.18, y1); } for (let xx = x0 + 0.3; xx < x1 - 1.3; xx += 1.3) { seg(gg, [xx + 0.1, 0.25], [xx + 1.35, y1 - 0.3], 0.14); } }, '#6a4a3a', { lip: 0.6 });
      facadeP('rgba(0,0,0,0)', { trim: P.trim, wins: [[-1.6, 1.0, 0.9, 0.9], [1.6, 1.0, 0.9, 0.9]], door: [0, 1.0, 1.9], doorCol: P.door, bands: false, shutter: P.accent })(Pp); };
    add(box(H, w, d, h, { wall: [timber, timber, timber, timber], roof: plainP('#d7cfc6') }, x, z, S), 0, 0, d / 2);
    gable(H, g, { w, d, h, rh: 2.4, col: P.roof, over: 0.4, tiles: 'lines' });
    for (const xx of [-1.6, 1.6]) putF(potArt('#f2a9b6', '#4f8a6a', 0.45), xx, 0.75, d / 2 + 0.15, 0, 1.4);
    height = h + 2.6;
  } else if (kind === 'balcony') {            // two storeys, a hip roof, a balcony with plants across the upper floor
    const w = 4.4, d = 3.8, h = 6.2;
    const fr = facadeP(P.wall, { trim: P.trim, wins: [[-1.1, 0.6, 0.9, 1.3], [1.1, 0.6, 0.9, 1.3], [0, 3.6, 1.2, 1.7]], door: [0, 0.9, 2.0], doorCol: P.door, shutter: P.accent });
    const sd = facadeP(shade(P.wall, -0.08), { trim: P.trim, wins: [[d / 2, 3.8, 0.8, 1.1], [d / 2, 1.0, 0.8, 1.1]] });
    add(prismFold([[-w / 2, 0], [w / 2, 0], [w / 2, -d], [-w / 2, -d]], { h, roof: 'pyramid', roofH: 2.2, paper: H.paper, seed: S, print: H.cardOpts(x, z, 1, null, 1.2), paints: { wall: [fr, sd, sd, sd], roof: (Pp) => { base(Pp, P.roof); P2.scallopTiles(Pp, Pp.box, { color: P.roof, rows: 5 }); } } }), 0, 0, d / 2);
    const deck = card(H, [rect(w - 0.4, 0.9, -(w - 0.4) / 2, 0), boardsP('#b8916c')]); deck.rotation.x = -PI / 2; add(deck, 0, 3.15, d / 2 + 0.9);
    putF(P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(P.trim); D.rect(gg, -(w - 0.4) / 2, 0.75, w - 0.4, 0.1); for (let xx = -(w - 0.4) / 2; xx <= (w - 0.4) / 2 + 0.01; xx += 0.3) D.rect(gg, xx - 0.03, 0, 0.06, 0.8); }, { w: w - 0.3, h: 0.9, name: 'balcony rail' }), 0, 3.15, d / 2 + 0.9);
    putF(potArt('#e0766a'), -1.4, 3.15, d / 2 + 0.5, 0, 0.8); putF(potArt('#f6d36a'), 1.5, 3.15, d / 2 + 0.5, 0, 0.8);
    height = h + 2.4;
  } else if (kind === 'modern') {             // flat roof, big windows, a roof garden and a water tank
    const w = 5.0, d = 4.0, h = 5.6;
    const fr = facadeP(P.wall, { trim: '#3c3f63', wins: [[-1.2, 0.5, 1.8, 1.8], [1.4, 0.5, 1.2, 1.8], [0, 3.2, 3.6, 1.6]], door: [0.15, 0.9, 2.0], doorCol: '#3c3f63', bands: false });
    const sd = facadeP(shade(P.wall, -0.08), { trim: '#3c3f63', wins: [[d / 2, 3.2, 1.6, 1.4]], bands: false });
    add(box(H, w, d, h, { wall: [fr, sd, sd, sd], roof: boardsP('#9a8a7a') }, x, z, S), 0, 0, d / 2);
    for (const [xx, zz, c] of [[-1.6, 0.6, '#f2a9b6'], [-0.6, 0.9, '#f6d36a'], [1.6, -1.2, '#e0766a']]) putF(potArt(c), xx, h + 0.05, zz, 0, 1.0);
    putF(P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#6f86b3'); D.rect(gg, -0.5, 0.6, 1.0, 1.0, 0.1); gg.fillStyle = ink('#4a4560'); D.rect(gg, -0.45, 0, 0.08, 0.65); D.rect(gg, 0.37, 0, 0.08, 0.65); }, { w: 1.05, h: 1.65, name: 'water tank' }), 1.1, h + 0.05, -0.6);
    height = h + 1.8;
  } else if (kind === 'twin') {               // two narrow houses joined, different colours and roofs
    const w = 2.6, d = 3.6;
    const one = (dx, wall, roof, h, rh, s2) => { const sub = new THREE.Group(); sub.position.x = dx; g.add(sub);
      const fr = facadeP(wall, { trim: P.trim, wins: [[0, 2.5, 0.9, 1.1], [0.55, 0.6, 0.6, 1.0]], door: [-0.5, 0.75, 1.9], doorCol: shade(roof, -0.2) });
      const m = box(H, w, d, h, { wall: [fr, facadeP(shade(wall, -0.08), {}), plainP(shade(wall, -0.1)), facadeP(shade(wall, -0.08), {})], roof: plainP('#d7cfc6') }, x + dx, z, s2); m.position.z = d / 2; sub.add(m);
      gable(H, sub, { w, d, h, rh, col: roof }); };
    one(-1.32, P.wall, P.roof, 5.0, 2.0, S); one(1.32, pal.wall2 || '#e3eefb', pal.roof2 || '#6f86d6', 5.8, 1.6, S + 7);
    height = 8;
  } else {                                    // tower: a round tower with a cone roof
    const hh = 7.5;
    add(prismFold(P2.shape.ngon(10, 1.9), { h: hh, roof: 'pyramid', roofH: 3.2, center: true, paper: H.paper, seed: S, print: H.cardOpts(x, z, 1, null, 1.2),
      paints: { wall: facadeP(P.wall, { trim: P.trim, wins: [[0.58, hh - 2.2, 0.5, 0.9, true], [0.58, 1.4, 0.5, 0.9]] }), roof: (Pp) => { base(Pp, P.roof); P2.scallopTiles(Pp, Pp.box, { color: P.roof, rows: 6 }); } } }), 0, 0, 0);
    height = hh + 3.4;
  }
  const glow = []; g.traverse((o) => { if (o.userData?.setGlow) glow.push(o); });
  return { node: g, height, glow };
}

// ---- furniture for rooms seen in section (front-facing cards; y up from the floor, x across) ------------------------------
const wood = (c) => (P) => { base(P, c, { k: 0.08 }); P.marks('hatch', { color: shade(c, -0.3), alpha: 0.25, size: 0.05, angle: 1.55, width: 1.2 }); };
export const F = {
  wardrobe: (c = '#b07a58') => P2.drawnPiece((g, ink) => { g.fillStyle = ink(c); D.rect(g, -0.6, 0, 1.2, 2.1, 0.05); g.fillStyle = ink(shade(c, 0.1), 'print'); D.rect(g, -0.54, 0.1, 0.52, 1.9, 0.03); D.rect(g, 0.02, 0.1, 0.52, 1.9, 0.03);
    g.fillStyle = ink('#e9c46a', 'print'); D.ell(g, -0.08, 1.05, 0.04, 0.04); D.ell(g, 0.08, 1.05, 0.04, 0.04); }, { w: 1.25, h: 2.15, name: 'wardrobe' }),
  dresser: (c = '#c99a72') => P2.drawnPiece((g, ink) => { g.fillStyle = ink(c); D.rect(g, -0.55, 0, 1.1, 0.85, 0.04); g.fillStyle = ink(shade(c, 0.12), 'print'); for (const y of [0.08, 0.36, 0.62]) D.rect(g, -0.48, y, 0.96, 0.22, 0.03);
    g.fillStyle = ink('#e9c46a', 'print'); for (const y of [0.19, 0.47, 0.73]) D.ell(g, 0, y, 0.04, 0.04); }, { w: 1.15, h: 0.9, name: 'dresser' }),
  frame: (kind = 0) => P2.drawnPiece((g, ink) => { g.fillStyle = ink(['#b07a58', '#e9c46a', '#6f86b3'][kind % 3]); D.rect(g, -0.32, 0, 0.64, 0.5, 0.03); g.fillStyle = ink(['#f2c9a0', '#bfe2ee', '#f6dcd6'][kind % 3], 'print'); D.rect(g, -0.26, 0.06, 0.52, 0.38);
    g.fillStyle = ink(['#7fb08a', '#e0766a', '#6f8fd0'][kind % 3], 'print'); D.ell(g, 0, 0.2, 0.14, 0.1); }, { w: 0.68, h: 0.55, name: 'frame' }),
  curtainWindow: (c = '#f2a9b6') => withGlow(P2.drawnPiece((g, ink) => { g.fillStyle = ink('#ffffff'); D.rect(g, -0.6, 0, 1.2, 1.2, 0.04); g.fillStyle = ink('#3b4a86'); D.rect(g, -0.5, 0.1, 1.0, 1.0);
    g.fillStyle = ink('#f6e3a3', 'print'); D.ell(g, 0.2, 0.8, 0.12, 0.12); g.fillStyle = ink(c); D.poly(g, [[-0.7, 1.3], [-0.25, 1.3], [-0.45, 0.6], [-0.6, -0.05], [-0.7, -0.05]]); D.poly(g, [[0.7, 1.3], [0.25, 1.3], [0.45, 0.6], [0.6, -0.05], [0.7, -0.05]]);
    D.rect(g, -0.75, 1.25, 1.5, 0.1, 0.03); }, { w: 1.55, h: 1.4, name: 'curtain window' }), (g) => { g.globalAlpha = 0.4; D.rect(g, -0.5, 0.1, 1.0, 1.0); }),
  armchair: (c = '#7fb08a') => P2.drawnPiece((g, ink) => { g.fillStyle = ink(c); D.rect(g, -0.55, 0.15, 1.1, 1.05, 0.25); g.fillStyle = ink(shade(c, -0.15)); D.rect(g, -0.65, 0.15, 0.25, 0.65, 0.1); D.rect(g, 0.4, 0.15, 0.25, 0.65, 0.1); D.rect(g, -0.4, 0.3, 0.8, 0.3, 0.08);
    g.fillStyle = ink('#6a4a3a'); D.rect(g, -0.5, 0, 0.08, 0.18); D.rect(g, 0.42, 0, 0.08, 0.18); }, { w: 1.35, h: 1.25, name: 'armchair' }),
  knitting: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#b07a58'); D.poly(g, [[-0.3, 0], [0.3, 0], [0.36, 0.3], [-0.36, 0.3]]); g.fillStyle = ink('#e0766a'); D.ell(g, -0.12, 0.38, 0.14, 0.13); g.fillStyle = ink('#6f8fd0'); D.ell(g, 0.12, 0.36, 0.13, 0.12);
    g.fillStyle = ink('#e9dcc6'); seg(g, [-0.1, 0.4], [0.35, 0.75], 0.03); seg(g, [0.05, 0.38], [-0.3, 0.75], 0.03); }, { w: 0.8, h: 0.8, name: 'knitting' }),
  clock: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#8c6d5a'); D.ell(g, 0, 0.32, 0.32, 0.32); g.fillStyle = ink('#fbf6ea'); D.ell(g, 0, 0.32, 0.26, 0.26); g.fillStyle = ink('#3a3046', 'print'); seg(g, [0, 0.32], [0, 0.5], 0.03); seg(g, [0, 0.32], [0.12, 0.32], 0.03); }, { w: 0.7, h: 0.68, name: 'wall clock' }),
  toybox: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#6f8fd0'); D.rect(g, -0.45, 0, 0.9, 0.55, 0.05); g.fillStyle = ink('#f6d36a', 'print'); starAt(g, 0, 0.28, 0.14); g.fillStyle = ink('#e0766a'); D.ell(g, -0.2, 0.68, 0.16, 0.16); g.fillStyle = ink('#7fb08a'); D.rect(g, 0.05, 0.55, 0.28, 0.24, 0.04); }, { w: 0.95, h: 0.86, name: 'toy box' }),
  teddy: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#c99a72'); D.ell(g, 0, 0.3, 0.25, 0.28); D.ell(g, 0, 0.72, 0.2, 0.19); D.ell(g, -0.15, 0.88, 0.07, 0.07); D.ell(g, 0.15, 0.88, 0.07, 0.07);
    g.fillStyle = ink('#3a3046', 'print'); D.ell(g, -0.07, 0.75, 0.025, 0.025); D.ell(g, 0.07, 0.75, 0.025, 0.025); g.fillStyle = ink('#e0766a', 'print'); D.rect(g, -0.12, 0.52, 0.24, 0.05); }, { w: 0.55, h: 0.98, name: 'teddy' }),
  rockinghorse: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#b07a58'); g.beginPath(); g.ellipse(0, 0.3, 0.6, 0.3, 0, 0, PI, true); g.ellipse(0, 0.3, 0.52, 0.22, 0, PI, 0); g.fill();
    g.fillStyle = ink('#f6d36a'); D.ell(g, 0, 0.62, 0.38, 0.16); D.ell(g, 0.36, 0.86, 0.14, 0.12); D.rect(g, 0.25, 0.62, 0.1, 0.28); g.fillStyle = ink('#e0766a'); D.rect(g, -0.15, 0.7, 0.3, 0.06); }, { w: 1.25, h: 1.0, name: 'rocking horse' }),
  dogbed: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#6f8fd0'); D.ell(g, 0, 0.12, 0.55, 0.14); g.fillStyle = ink('#d9b48a'); D.ell(g, -0.05, 0.25, 0.38, 0.16); D.ell(g, 0.3, 0.33, 0.15, 0.13); D.poly(g, [[0.3, 0.42], [0.36, 0.55], [0.42, 0.42]]);
    g.fillStyle = ink('#3a3046', 'print'); D.rect(g, 0.3, 0.34, 0.08, 0.02); }, { w: 1.15, h: 0.6, name: 'dog bed' }),
  drawing: (c = '#e0766a') => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#fbf6ea'); D.rect(g, -0.3, 0, 0.6, 0.45, 0.02); g.fillStyle = ink(c, 'print'); D.ell(g, 0.1, 0.32, 0.08, 0.08); seg(g, [-0.2, 0.08], [-0.2, 0.24], 0.03); D.ell(g, -0.2, 0.28, 0.05, 0.05); seg(g, [0.0, 0.05], [0.25, 0.05], 0.04); }, { w: 0.62, h: 0.48, name: 'drawing' }),
  sofa: (c = '#c78ad0') => P2.drawnPiece((g, ink) => { g.fillStyle = ink(c); D.rect(g, -1.1, 0.15, 2.2, 0.95, 0.2); g.fillStyle = ink(shade(c, -0.15)); D.rect(g, -1.2, 0.15, 0.3, 0.6, 0.1); D.rect(g, 0.9, 0.15, 0.3, 0.6, 0.1); D.rect(g, -0.85, 0.3, 1.7, 0.3, 0.08);
    g.fillStyle = ink('#f6d36a'); D.rect(g, -0.75, 0.6, 0.45, 0.4, 0.12); g.fillStyle = ink('#6a4a3a'); D.rect(g, -1.0, 0, 0.08, 0.18); D.rect(g, 0.92, 0, 0.08, 0.18); }, { w: 2.45, h: 1.15, name: 'sofa' }),
  floorlamp: () => withGlow(P2.drawnPiece((g, ink) => { g.fillStyle = ink('#4a4560'); D.rect(g, -0.2, 0, 0.4, 0.06); D.rect(g, -0.03, 0, 0.06, 1.6); g.fillStyle = ink('#f6d79a'); D.poly(g, [[-0.32, 1.5], [0.32, 1.5], [0.2, 1.85], [-0.2, 1.85]]); }, { w: 0.7, h: 1.9, name: 'floor lamp' }), (g) => D.poly(g, [[-0.32, 1.5], [0.32, 1.5], [0.2, 1.85], [-0.2, 1.85]])),
  piano: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#3c3f63'); D.rect(g, -0.75, 0, 1.5, 1.25, 0.05); g.fillStyle = ink('#fbf6ea', 'print'); D.rect(g, -0.68, 0.7, 1.36, 0.14); g.fillStyle = ink('#3c3f63', 'print'); for (let x = -0.62; x < 0.66; x += 0.12) D.rect(g, x, 0.77, 0.05, 0.07);
    g.fillStyle = ink('#e9c46a', 'print'); D.rect(g, -0.2, 1.0, 0.4, 0.16, 0.03); }, { w: 1.55, h: 1.3, name: 'piano' }),
  plant: (c = '#4f8a6a') => potArt('#f6d36a', c, 1.3),
  guitar: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#d9a35a'); D.ell(g, 0, 0.3, 0.26, 0.28); D.ell(g, 0, 0.62, 0.2, 0.2); g.fillStyle = ink('#6a4a3a'); D.rect(g, -0.04, 0.7, 0.08, 0.75); D.rect(g, -0.07, 1.42, 0.14, 0.16, 0.03); g.fillStyle = ink('#3a3046', 'print'); D.ell(g, 0, 0.45, 0.08, 0.08); }, { w: 0.6, h: 1.6, name: 'guitar' }),
  slippers: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#f2a9b6'); D.ell(g, -0.15, 0.06, 0.13, 0.06); D.ell(g, 0.15, 0.06, 0.13, 0.06); }, { w: 0.6, h: 0.15, name: 'slippers' }),
  rug: (c = '#e0766a', c2 = '#f6d36a') => [rect(1.8, 1.2, -0.9, -0.6), (P) => { base(P, c); P.layer((g) => { g.fillStyle = c2; D.rect(g, -0.75, -0.45, 1.5, 0.9, 0.08); g.fillStyle = c; D.rect(g, -0.6, -0.3, 1.2, 0.6, 0.06); }, c2, { depth: 0.4 }); }],
};
export { wood };
