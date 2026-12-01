// Shared pieces for the story version (storyboard v5): rooms seen in section (dollhouse boxes with a front wall that folds
// down), the gold tint of memories, flapping birds, light strings, a cardboard box with flaps, a ladder, and helpers to
// make cards that are not on hinges (children of a construction).
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { P2, THREE, base, shade, mix, rgba, starPts, circlePts, rectPts, rrectPts, printText, clamp01, lerp, sstep } from './core.js';

export const D = P2.draw2;
let SEED = 7000;

/** a card that is a child of a construction (no hinge): [pts, paint] -> mesh. back 'mirror' prints both faces. */
export function card(H, [pts, paint], { ppu = 60, back = 'mirror', t = 0.06, edge = 0.05, glow = 1.4, holes = null, folds = [], seed = null } = {}) {
  return makeCard(pts, { paint, paper: H.paper, seed: seed ?? SEED++, pxPerUnit: ppu, folds, contact: null, back, thickness: t, edgeWidth: edge, glow, holes });
}
/** add lit regions (P.glow, in the card's units) to a drawn piece */
export const withGlow = ([pts, paint], fn, alpha = 1) => [pts, (P) => { paint(P); P.glow((g) => { g.globalAlpha = alpha; fn(g); }); }];
/** a centred rectangle (x across, y up from 0) */
export const rect = (w, h, x0 = -w / 2, y0 = 0) => [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]];
/** a thin quad from a to b (line art cut in card) */
export function seg(g, [ax, ay], [bx, by], w = 0.1) {
  const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2;
  D.poly(g, [[ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny], [ax - nx, ay - ny]]);
}
/** a small filled star at (x, y) */
export function starAt(g, x, y, r, rot = 0) { g.beginPath(); starPts(r, { rot }).forEach(([px, py], i) => (i ? g.lineTo(px + x, py + y) : g.moveTo(px + x, py + y))); g.closePath(); g.fill(); }

/** paint helpers */
export const plainP = (c, o = {}) => (P) => base(P, c, o);
export const wallpaperP = (c, motif = '#ffffff', { kind = 'stars', k = 0.05 } = {}) => (P) => {
  base(P, c, { k, felt: 0.12, shadeAlpha: 0.22 });
  P.layer((g) => {
    const { x0, x1, y0, y1 } = P.box; g.fillStyle = motif;
    for (let y = y0 + 0.35, r = 0; y < y1; y += 0.62, r++) for (let x = x0 + 0.3 + (r % 2) * 0.31; x < x1; x += 0.62) {
      if (kind === 'stars') starAt(g, x, y, 0.09); else if (kind === 'dots') D.ell(g, x, y, 0.07, 0.07); else D.rect(g, x - 0.02, y - 0.2, 0.04, 0.4);
    }
  }, motif, { depth: 0.4, lip: 0.4 });
};
export const boardsP = (c) => (P) => {
  base(P, c, { k: 0.08, shadeAlpha: 0.2 });
  P.layer((g) => { const { x0, x1, y0, y1 } = P.box; g.fillStyle = shade(c, -0.14); for (let x = x0; x < x1; x += 0.42) g.fillRect(x, y0, 0.03, y1 - y0); }, shade(c, -0.14), { depth: 0.3 });
};
/** an outside wall with windows (lit panes glow) and an optional door */
export function facadeP(wall, { trim = '#ffffff', pane = '#f6d79a', shutter = null, wins = [], door = null, doorCol = '#6f7fb3', bands = true, bricks = false } = {}) {
  return (P) => {
    base(P, wall, { k: 0.06 });
    if (bricks) P.marks('brick', { color: shade(wall, -0.2), alpha: 0.35, size: 0.1, density: 0.6 });
    const { x0, x1, y1 } = P.box;
    if (bands) P.layer((g) => { g.fillStyle = trim; g.fillRect(x0 - 1, y1 - 0.3, x1 - x0 + 2, 0.3); g.fillRect(x0 - 1, 0, x1 - x0 + 2, 0.28); }, trim, { lip: 0.8 });
    for (const [cx, cy, w, h, round] of wins) {
      P.layer((g) => { g.fillStyle = trim; D.rect(g, cx - w / 2 - 0.12, cy - 0.12, w + 0.24, h + 0.24, round ? w / 2 + 0.12 : 0.06); }, trim, { lip: 0.8 });
      if (shutter) P.layer((g) => { g.fillStyle = shutter; D.rect(g, cx - w / 2 - 0.5, cy, 0.34, h, 0.04); D.rect(g, cx + w / 2 + 0.16, cy, 0.34, h, 0.04); }, shutter);
      P.draw((g) => { g.fillStyle = pane; D.rect(g, cx - w / 2, cy, w, h, round ? w / 2 : 0.03); g.fillStyle = shade(pane, -0.3); g.fillRect(cx - 0.03, cy, 0.06, h); g.fillRect(cx - w / 2, cy + h * 0.5, w, 0.05); });
      P.glow((g) => { D.rect(g, cx - w / 2, cy, w, h, round ? w / 2 : 0.03); });
    }
    if (door) {
      const [dx, dw, dh] = door;
      P.layer((g) => { g.fillStyle = trim; D.rect(g, dx - dw / 2 - 0.12, 0.2, dw + 0.24, dh + 0.12, 0.1); }, trim);
      P.layer((g) => { g.fillStyle = doorCol; D.rect(g, dx - dw / 2, 0.25, dw, dh, dw / 2); g.fillStyle = shade(doorCol, 0.25); D.ell(g, dx + dw * 0.3, 0.25 + dh * 0.45, 0.06, 0.06); }, doorCol);
    }
  };
}

/**
 * roomBox(H, opts): a room seen in section, built from cards: floor, inside walls (wallpaper), outside walls (facades),
 * a ceiling and a roof deck (with an optional hatch cut through both), and a front wall on its own pivot that folds
 * down (front.rotation.x: 0 closed .. PI/2 flat on the ground .. PI hanging down a wall below). The room's floor is at
 * y = 0, its front at z = +d/2. Returns { node, front, top (a frame on the roof, y up, z toward the front), inside
 * (a frame on the floor), cards (every card, for glow) }.
 */
export function roomBox(H, { w = 4.4, d = 3.6, h = 3, inside = wallpaperP('#e9eef6', '#c9d4ea'), floor = boardsP('#c79f7b'), outside = facadeP('#f3eadb'),
  outsideSide = null, outsideBack = null, front = null, frontInside = null, roof = plainP('#cfc6bb'), ceiling = plainP('#efe9df'), hatch = null, roofDeck = true, openFront = true, ppu = 50 } = {}) {
  const node = new THREE.Group(), cards = [];
  const mk = (pts, paint, o = {}) => { const m = card(H, [pts, paint], { ppu, back: 'kraft', ...o }); cards.push(m); return m; };
  const wall = (len, hh, paint, x, z, ry, off = 0) => { const m = mk(rect(len, hh), paint); m.position.set(x, 0, z); m.rotation.y = ry; node.add(m); return m; };
  // floor
  const fl = mk(rect(w, d, -w / 2, -d / 2), floor); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.02; node.add(fl);
  // inside walls (wallpaper), outside walls a card thickness further out
  const e = 0.07;
  wall(w, h, inside, 0, -d / 2, 0); wall(d, h, inside, -w / 2, 0, Math.PI / 2); wall(d, h, inside, w / 2, 0, -Math.PI / 2);
  wall(w, h, outsideBack || outside, 0, -d / 2 - e, Math.PI); wall(d, h, outsideSide || outside, -w / 2 - e, 0, -Math.PI / 2); wall(d, h, outsideSide || outside, w / 2 + e, 0, Math.PI / 2);
  // ceiling (faces down) and roof deck (faces up), the hatch cut through both
  const holeC = hatch ? [rect(hatch[2], hatch[2], hatch[0] - hatch[2] / 2, hatch[1] - hatch[2] / 2)] : null;
  const holeR = hatch ? [rect(hatch[2], hatch[2], hatch[0] - hatch[2] / 2, -hatch[1] - hatch[2] / 2)] : null;
  const ce = mk(rect(w + 2 * e, d + 2 * e, -w / 2 - e, -d / 2 - e), ceiling, { holes: holeC }); ce.rotation.x = Math.PI / 2; ce.position.y = h - 0.02; node.add(ce);
  let rf = null;
  if (roofDeck) { rf = mk(rect(w + 2 * e + 0.2, d + 2 * e + 0.2, -w / 2 - e - 0.1, -d / 2 - e - 0.1), roof, { holes: holeR }); rf.rotation.x = -Math.PI / 2; rf.position.y = h + 0.04; node.add(rf); }
  // the front: outside facade + inside wallpaper on one pivot at the floor's front edge
  const fr = new THREE.Group(); fr.position.set(0, 0, d / 2 + e); node.add(fr);
  if (front !== false) {
    const fo = mk(rect(w + 2 * e, h), front || outside); fo.position.z = 0.0; fr.add(fo);
    const fi = mk(rect(w, h), frontInside || inside); fi.rotation.y = Math.PI; fi.position.z = -0.05; fr.add(fi);
  }
  fr.rotation.x = openFront ? Math.PI / 2 : 0;
  const top = new THREE.Group(); top.position.y = h + 0.08; node.add(top);
  const inside_ = new THREE.Group(); inside_.position.y = 0.03; node.add(inside_);
  node.userData = { front: fr, top, inside: inside_, cards, roofCard: rf, w, d, h };
  return { node, front: fr, top, inside: inside_, cards, roof: rf, w, d, h };
}
/** stand a drawn piece in a frame: a card facing +z (or turned by ry) at (x, y, z) */
export function put(H, parent, piece, { x = 0, y = 0, z = 0, ry = 0, rx = 0, ppu = 60, glow = 1.4, back = 'mirror' } = {}) {
  const m = card(H, piece, { ppu, glow, back }); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); parent.add(m); return m;
}
/** lay a drawn piece flat on a frame, face up (card +y toward -z) */
export function lay(H, parent, piece, { x = 0, y = 0.03, z = 0, rz = 0, ppu = 60 } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rz; parent.add(g);
  const m = card(H, piece, { ppu }); m.rotation.x = -Math.PI / 2; g.add(m); return g;
}

/** the gold of a memory: every material warmed toward gold with a soft gold glow (k 0..1) */
const GOLD = new THREE.Color('#ffc46e'), GOLDE = new THREE.Color('#ff9f3a');
export function goldify(group, k = 0.55, glow = 0.32) {
  group.traverse((o) => {
    if (!o.isMesh) return;
    const conv = (m) => { if (!m || m.userData?.gold) return m; const c = m.clone(); c.userData = { ...m.userData, gold: true };
      if (c.color) c.color.lerp(GOLD, k); if (c.emissive && !c.emissiveMap) { c.emissive.copy(GOLDE); c.emissiveIntensity = glow; } return c; };
    o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material);
  });
}

/** a paper bird: a body card and two wing cards that flap; returns { group, update(T) } */
export function bird(H, { col = '#5d6178', belly = '#e9e4d8', s = 0.5, seed = 0 } = {}) {
  const g = new THREE.Group();
  const body = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(col); D.ell(gg, 0, 0.3, 0.55, 0.26); D.ell(gg, 0.48, 0.48, 0.2, 0.19); D.poly(gg, [[-0.45, 0.32], [-0.95, 0.5], [-0.85, 0.18]]);
    gg.fillStyle = ink(belly); D.ell(gg, 0.05, 0.22, 0.38, 0.13); gg.fillStyle = ink('#e3a25a'); D.poly(gg, [[0.64, 0.5], [0.84, 0.44], [0.64, 0.4]]); gg.fillStyle = ink('#22202c', 'print'); D.ell(gg, 0.52, 0.53, 0.04, 0.04); }, { w: 1.9, h: 0.8, name: 'bird' });
  const wingP = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(shade(col, 0.12)); D.poly(gg, [[-0.3, 0], [0.35, 0], [0.1, 0.75], [-0.25, 0.6]]); gg.fillStyle = ink(shade(col, -0.15), 'print'); for (const x of [-0.15, 0, 0.15]) D.rect(gg, x, 0.1, 0.04, 0.4); }, { w: 0.8, h: 0.8, name: 'wing' });
  const b = card(H, body, { ppu: 70 }); g.add(b);
  const wings = [1, -1].map((sd) => { const p = new THREE.Group(); p.position.set(0, 0.42, 0); g.add(p); const m = card(H, wingP, { ppu: 70 }); m.rotation.x = -Math.PI / 2 * sd; p.add(m); p.userData.sd = sd; return p; });
  g.scale.setScalar(s);
  const ph = seed * 1.7;
  return { group: g, update(T, rate = 11) { const a = Math.sin(T * rate + ph); wings.forEach((p) => { p.rotation.x = p.userData.sd * (0.25 + 0.95 * a); }); } };
}

/** a light string between two posts (one card, posts included): bulbs glow */
export function lightStringArt({ w = 5, h = 2.4, sag = 0.5, n = 9, wire = '#3a3b4c', post = '#8a6f5c', bulbs = ['#ffd27a', '#ff9c8a', '#a8e0ff', '#c6f29a'], posts = true } = {}) {
  const yAt = (x) => h - 0.15 - sag * (1 - ((x / (w / 2)) ** 2));
  const piece = P2.drawnPiece((g, ink) => {
    if (posts) { g.fillStyle = ink(post); D.rect(g, -w / 2 - 0.08, 0, 0.16, h, 0.05); D.rect(g, w / 2 - 0.08, 0, 0.16, h, 0.05); }
    g.fillStyle = ink(wire); for (let x = -w / 2; x < w / 2 - 0.01; x += 0.1) seg(g, [x, yAt(x)], [x + 0.1, yAt(x + 0.1)], 0.05);
    for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * w / n, y = yAt(x); g.fillStyle = ink(bulbs[i % bulbs.length]); D.ell(g, x, y - 0.17, 0.11, 0.15); g.fillStyle = ink(wire); D.rect(g, x - 0.05, y - 0.06, 0.1, 0.08); }
  }, { w: w + 0.3, h: h + 0.1, name: 'light string' });
  return withGlow(piece, (g) => { for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * w / n, y = yAt(x); D.ell(g, x, y - 0.17, 0.11, 0.15); } });
}

/** a cardboard box with four flaps that open; returns { group, open(k) } (k 0 closed .. 1 open) */
export function cardboardBox(H, { w = 1.3, d = 0.95, h = 0.75, col = '#c9a27a', label = '' } = {}) {
  const g = new THREE.Group();
  const side = (len) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(col); D.rect(gg, -len / 2, 0, len, h); gg.fillStyle = ink(shade(col, -0.18), 'print'); D.rect(gg, -len / 2, h - 0.1, len, 0.04); gg.fillStyle = ink('#d9c9a0', 'print'); D.rect(gg, -0.12, h * 0.3, 0.24, 0.3);
    if (label) printText(gg, label, 0, h * 0.35, 0.12, { color: '#6a4a33', style: 'normal' }); }, { w: len + 0.05, h: h + 0.02, name: 'box side' });
  for (const [len, x, z, ry] of [[w, 0, d / 2, 0], [w, 0, -d / 2, Math.PI], [d, -w / 2, 0, -Math.PI / 2], [d, w / 2, 0, Math.PI / 2]]) { const m = card(H, side(len), { ppu: 70 }); m.position.set(x, 0, z); m.rotation.y = ry; g.add(m); }
  const bottom = card(H, [rect(w, d, -w / 2, -d / 2), plainP(shade(col, -0.25))]); bottom.rotation.x = -Math.PI / 2; bottom.position.y = 0.02; g.add(bottom);
  const flapP = (len, dd) => [rect(len, dd), plainP(shade(col, 0.06))];
  const flaps = [[w, d / 2, 0, d / 2, 0], [w, d / 2, 0, -d / 2, Math.PI], [d, w / 2, -w / 2, 0, -Math.PI / 2], [d, w / 2, w / 2, 0, Math.PI / 2]].map(([len, dd, x, z, ry]) => {
    const p = new THREE.Group(); p.position.set(x, h, z); p.rotation.y = ry; g.add(p); const m = card(H, flapP(len, dd)); p.add(m); return p; });
  const open = (k) => flaps.forEach((p, i) => { p.rotation.x = lerp(-Math.PI / 2, 0.35 + (i % 2) * 0.15, k); });   // closed: lying in over the top; open: leaning out
  open(0);
  return { group: g, open };
}
/** a wooden ladder card */
export const ladderArt = ({ h = 3.4, w = 0.9, col = '#a7825f' } = {}) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(col); D.rect(g, -w / 2, 0, 0.13, h, 0.04); D.rect(g, w / 2 - 0.13, 0, 0.13, h, 0.04);
  g.fillStyle = ink(shade(col, 0.1)); for (let y = 0.35; y < h - 0.1; y += 0.42) D.rect(g, -w / 2 + 0.05, y, w - 0.1, 0.1, 0.03);
}, { w: w + 0.05, h: h + 0.02, name: 'ladder' });
/** a polaroid of the two of them under the lone tree (the photo he carries) */
export const photoArt = ({ w = 0.9, h = 1.05 } = {}) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#fbf6ea'); D.rect(g, -w / 2, 0, w, h, 0.03);
  const px = -w / 2 + 0.07, pw = w - 0.14, py = 0.22, ph = h - 0.3;
  g.fillStyle = ink('#f2c9a0', 'print'); D.rect(g, px, py, pw, ph); g.fillStyle = ink('#9fc59a', 'print'); D.rect(g, px, py, pw, ph * 0.35);
  g.fillStyle = ink('#6a8f6a', 'print'); D.ell(g, px + pw * 0.62, py + ph * 0.72, pw * 0.26, ph * 0.2); g.fillStyle = ink('#7a5a44', 'print'); D.rect(g, px + pw * 0.6, py + ph * 0.3, 0.04, ph * 0.3);
  g.fillStyle = ink('#e46a50', 'print'); D.rect(g, px + pw * 0.22, py + ph * 0.18, 0.1, 0.2, 0.03); g.fillStyle = ink('#f2b23a', 'print'); D.rect(g, px + pw * 0.38, py + ph * 0.18, 0.11, 0.22, 0.03);
  g.fillStyle = ink('#f3d6b8', 'print'); D.ell(g, px + pw * 0.27, py + ph * 0.45, 0.05, 0.05); D.ell(g, px + pw * 0.44, py + ph * 0.47, 0.05, 0.05);
  g.fillStyle = ink('#e46a6a', 'print'); starAt(g, px + pw * 0.36, py + ph * 0.62, 0.05);
}, { w: w + 0.02, h: h + 0.02, name: 'photo' });

/** a table lamp (shade glows) */
export const tableLampArt = ({ col = '#f3c97a', base: b = '#8c6d5a' } = {}) => withGlow(P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(b); D.rect(g, -0.18, 0, 0.36, 0.08, 0.03); D.rect(g, -0.03, 0.05, 0.06, 0.45);
  g.fillStyle = ink(col); D.poly(g, [[-0.32, 0.45], [0.32, 0.45], [0.2, 0.82], [-0.2, 0.82]]);
}, { w: 0.7, h: 0.85, name: 'table lamp' }), (g) => D.poly(g, [[-0.32, 0.45], [0.32, 0.45], [0.2, 0.82], [-0.2, 0.82]]));
/** a window on an inside wall: night sky with a crescent; glows faintly */
export const nightWindowArt = ({ w = 1.1, h = 1.3, frame = '#ffffff', round = false } = {}) => withGlow(P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(frame); D.rect(g, -w / 2 - 0.1, -0.1, w + 0.2, h + 0.2, round ? w / 2 + 0.1 : 0.05);
  g.fillStyle = ink('#3b4a86'); D.rect(g, -w / 2, 0, w, h, round ? w / 2 : 0.03);
  g.fillStyle = ink('#f6e3a3', 'print'); D.ell(g, w * 0.18, h * 0.66, 0.16, 0.16); g.fillStyle = ink('#3b4a86', 'print'); D.ell(g, w * 0.24, h * 0.7, 0.14, 0.14);
  g.fillStyle = ink('#f6e3a3', 'print'); for (const [x, y] of [[-0.25, 0.8], [-0.1, 0.35], [0.3, 0.25]]) starAt(g, x * w, y * h, 0.05);
  g.fillStyle = ink(frame, 'print'); g.fillRect(-0.03, 0, 0.06, h); g.fillRect(-w / 2, h * 0.5, w, 0.06);
}, { w: w + 0.3, h: h + 0.3, name: 'night window' }), (g) => { g.globalAlpha = 0.35; D.rect(g, -w / 2, 0, w, h, round ? w / 2 : 0.03); });
/** a bookshelf */
export const shelfArt = ({ w = 1.4, h = 2.2, wood = '#a2785a' } = {}) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(wood); D.rect(g, -w / 2, 0, w, h, 0.04);
  g.fillStyle = ink(shade(wood, -0.35), 'print'); for (const y of [0.1, 0.8, 1.5]) D.rect(g, -w / 2 + 0.08, y, w - 0.16, 0.6);
  const cols = ['#d86a5a', '#6f8fd0', '#f0c45a', '#7fb08a', '#c78ad0', '#f2efe6'];
  let k = 0; for (const y of [0.1, 0.8, 1.5]) for (let x = -w / 2 + 0.1; x < w / 2 - 0.2; x += 0.16) { g.fillStyle = ink(cols[k++ % cols.length], 'print'); D.rect(g, x, y, 0.13, 0.42 + ((k * 7) % 3) * 0.05, 0.02); }
}, { w: w + 0.02, h: h + 0.02, name: 'shelf' });
/** a hook with her red scarf */
export const scarfArt = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#7a6a5a'); D.rect(g, -0.06, 1.25, 0.12, 0.12, 0.03);
  g.fillStyle = ink('#d8554a'); D.poly(g, [[-0.25, 1.25], [0.25, 1.25], [0.18, 0.1], [0.02, 0.0], [-0.05, 0.6], [-0.2, 0.2]]);
  g.fillStyle = ink('#f2e3c8', 'print'); for (const y of [0.35, 0.7, 1.05]) D.rect(g, -0.18, y, 0.36, 0.06);
}, { w: 0.6, h: 1.4, name: 'scarf' });
