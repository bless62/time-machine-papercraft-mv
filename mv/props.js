// time machine MV: the pieces every set draws from. Each kind returns [outline, print] (or a construction) designed for
// this film: a moonlit hill town, its stars on threads, a dream of clocks, a bedroom, a golden memory, a stage of lies.
// Prints follow procedural-art.md section 3: a two-tone base with felt, structure layers, fat contrasting motifs, an
// inner shade; the cut edge is printed by makeCard.
import { makeCard, crossCard, layeredCard, boxFold, prismFold, platform, paperMaterial } from 'papercraft/lib/paperkit-3d.js';
import { P2, THREE, shade, mix, rgba, base, starPts, crescentPts, gearPts, circlePts, rrectPts, printText } from './core.js';

const D = P2.draw2;
export const rnd = (seed) => P2.rng(seed);
const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];

// ---- plants ----------------------------------------------------------------------------------------------------
/** a broadleaf tree for a slotted cross: lobed crown on a trunk; branches, ~20 fat leaves in two accents, blossoms */
export function treeArt(r, { w = 5, h = 7, crown = '#3f6b6a', acc = ['#7fa88a', '#d9c27a'], trunk = '#5a3a2a', blossom = null, lobes = 7, leaves = 20 } = {}) {
  const cy = h * 0.6, rx = w / 2, ry = h * 0.4;
  const pts = P2.roughen(P2.shape.radial(r, { cx: 0, cy, rx, ry, lobes, depth: 0.13, stalk: { w: w * 0.15, base: 0 } }), r);
  const L = [];
  for (let i = 0; i < leaves; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(0.25 + 0.75 * r()) * 0.86; L.push([Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, (a + (r() - 0.5) * 1.6), r()]); }
  const B = Array.from({ length: blossom ? 12 : 0 }, () => { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.82; return [Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, r()]; });
  const paint = (P) => {
    P.fill(trunk);
    P.layer((g) => { g.fillStyle = trunk; D.rect(g, -w * 0.075, -0.1, w * 0.15, cy); }, trunk, { lip: 0.6 });
    P.layer((g) => { g.fillStyle = crown; D.ell(g, 0, cy, rx * 1.08, ry * 1.08); }, crown);
    P.felt(0.5);
    P.layer((g) => { g.fillStyle = shade(trunk, 0.12);                   // limbs reaching ~3/4 of the way to the rim
      for (let k = 0; k < 5; k++) { const a = -0.9 + k * 0.45; P2.fillLimb(g, 0, cy - ry * 0.55, Math.sin(a) * rx * 0.3, cy - ry * 0.1, Math.sin(a) * rx * 0.72, cy + Math.cos(a) * ry * 0.55, w * 0.05, w * 0.015); } }, trunk, { lip: 0.5 });
    P.layer((g) => { for (const [x, y, a, t] of L) { g.fillStyle = t < 0.6 ? acc[0] : t < 0.9 ? acc[1] : shade(crown, -0.18); P2.fillLeaf(g, x, y, w / 6.5, a, 0.32); } }, acc[0]);
    if (blossom) P.layer((g) => { for (const [x, y, t] of B) P2.motif.flower(g, x, y, w * 0.06, t < 0.5 ? blossom[0] : blossom[1], blossom[2] || '#f2d77a'); }, blossom[0], { depth: 0.8 });
    P.innerShade(shade(crown, -0.65), { alpha: 0.42, blurPx: 10 });
  };
  return [pts, paint];
}
/** a tall cypress / poplar: narrow flame crown, needle dashes, a lighter band */
export function cypressArt(r, { w = 2.2, h = 7, col = '#2f5a52', acc = '#6f9a78', trunk = '#4a3226' } = {}) {
  const pts = P2.roughen(P2.fromDrawing((g) => { D.rect(g, -w * 0.08, 0, w * 0.16, h * 0.25); D.ell(g, 0, h * 0.56, w / 2, h * 0.44); D.poly(g, [[-w * 0.3, h * 0.8], [0, h], [w * 0.3, h * 0.8]]); }, { w: w + 0.1, h: h + 0.05, name: 'cypress' }), r);
  const paint = (P) => {
    P.fill(trunk);
    P.layer((g) => { g.fillStyle = col; D.ell(g, 0, h * 0.56, w / 2 + 0.1, h * 0.45); D.poly(g, [[-w * 0.32, h * 0.8], [0, h + 0.1], [w * 0.32, h * 0.8]]); }, col);
    P.felt(0.5);
    P.layer((g) => { g.fillStyle = shade(col, 0.16); D.ell(g, -w * 0.1, h * 0.6, w * 0.28, h * 0.34); }, shade(col, 0.16), { rim: 0.6 });
    P.marks('tick', { color: acc, alpha: 0.6, size: 0.09, density: 0.9, angle: 0.5, width: 2 });
    P.marks('tick', { color: shade(col, -0.35), alpha: 0.45, size: 0.08, density: 0.7, angle: -0.4, width: 2 });
    P.innerShade(shade(col, -0.7), { alpha: 0.45, blurPx: 9 });
  };
  return [pts, paint];
}
/** a scalloped bush on a flat base: body, a paler inner band, sprigs, flowers in accents */
export function bushArt(r, { w = 4, h = 1.8, col = '#3e6a5e', acc = ['#e8d9b0', '#d86a5a'], flowers = 9 } = {}) {
  const pts = P2.roughen(P2.shape.mound(r, { w, h, lobes: 6, depth: 0.2 }), r);
  const F = Array.from({ length: flowers }, () => [(r() - 0.5) * w * 0.8, h * (0.25 + 0.55 * r()), r()]);
  const paint = (P) => {
    base(P, col, { k: 0.1 });
    P.layer((g) => { g.fillStyle = shade(col, 0.14); D.ell(g, w * 0.05, h * 0.38, w * 0.36, h * 0.42); }, shade(col, 0.14), { rim: 0.5 });
    P.layer((g) => { g.fillStyle = shade(col, -0.12); for (let k = 0; k < 7; k++) { const x = (k / 6 - 0.5) * w * 0.8; P2.fillLeaf(g, x, 0, h * 0.75, Math.PI / 2 + (x / w) * 0.9, 0.22); } }, col, { depth: 0.8 });
    P.layer((g) => { for (const [x, y, t] of F) P2.motif.flower(g, x, y, Math.max(0.16, w * 0.05), t < 0.6 ? acc[0] : acc[1], '#f2c75a'); }, acc[0], { depth: 0.7 });
    P.innerShade(shade(col, -0.7), { alpha: 0.4, blurPx: 9 });
  };
  return [pts, paint];
}
/** grass tuft / reeds */
export function tuftArt(r, { w = 2, h = 1.4, col = '#5f7f5a' } = {}) {
  const pts = P2.shape.mound(r, { w, h, lobes: 7, depth: 0.45 });
  const paint = (P) => { base(P, col, { k: 0.12 }); P.layer((g) => { g.fillStyle = shade(col, 0.18); for (let k = 0; k < 6; k++) P2.fillLeaf(g, (k / 5 - 0.5) * w * 0.7, 0, h * 0.85, Math.PI / 2 + (k / 5 - 0.5) * 0.8, 0.18); }, col, { depth: 0.6 }); P.innerShade(shade(col, -0.7), { alpha: 0.35, blurPx: 6 }); };
  return [pts, paint];
}
/** a flower bed: low mound packed with fat flowers */
export function flowerBedArt(r, { w = 3.4, h = 1.1, col = '#4c6b4a', petals = ['#f0d9a8', '#e47a6a', '#b98ad0'] } = {}) {
  const pts = P2.roughen(P2.shape.mound(r, { w, h, lobes: 9, depth: 0.3 }), r);
  const F = Array.from({ length: 11 }, () => [(r() - 0.5) * w * 0.85, h * (0.3 + 0.5 * r()), pick(r, petals)]);
  const paint = (P) => { base(P, col); P.layer((g) => { for (const [x, y, c] of F) P2.motif.flower(g, x, y, 0.24, c, '#f4cf5a'); }, petals[0], { depth: 0.7 }); P.innerShade(shade(col, -0.7), { alpha: 0.35, blurPx: 6 }); };
  return [pts, paint];
}
/** a nested hill sail: base, a lighter crest band, a darker lower band, sparse marks */
export function hillArt(r, { w = 12, h = 4, col = '#4d6e66', crest = null, marks = '#9fb59a', bumps = 2 } = {}) {
  const pts = P2.roughen(P2.shape.hill(r, { w, h, bumps }), r);
  const paint = (P) => {
    base(P, col, { k: 0.08, shadeAlpha: 0.25 });
    P.layer((g) => { g.fillStyle = crest || shade(col, 0.16); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.save(); g.clip(); g.fillRect(-w, h * 0.15, w * 2, h * 0.1); g.restore();
      g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y - h * 0.16) : g.moveTo(x, y - h * 0.16))); g.lineTo(w, -h); g.lineTo(-w, -h); g.closePath(); g.fillStyle = shade(col, -0.1); g.fill(); }, col, { lip: 0.6 });
    P.marks('tick', { color: marks, alpha: 0.45, size: 0.12, density: 0.35, angle: 0.3, width: 2 });
    P.innerShade(shade(col, -0.6), { alpha: 0.3, blurPx: 10 });
  };
  return [pts, paint];
}
/** a rock card: two-tone, a darker facet away from the light, a paler lit facet, a moss cap */
export function rockArt(r, { w = 2.6, h = 1.5, col = '#8a8aa0', cap = null } = {}) {
  const pts = P2.roughen(P2.shape.mound(r, { w, h, lobes: 3, depth: 0.12 }), r);
  const paint = (P) => {
    base(P, col, { k: 0.1 });
    P.layer((g) => { g.fillStyle = shade(col, -0.22); D.poly(g, [[w * 0.08, h * 1.2], [w * 0.7, -0.1], [w * 0.05, -0.1]]); }, col, { lip: 0.6 });
    P.layer((g) => { g.fillStyle = shade(col, 0.15); D.poly(g, [[-w * 0.4, h * 0.2], [-w * 0.1, h * 0.85], [-w * 0.02, h * 0.3]]); }, col, { lip: 0.7 });
    if (cap) P.layer((g) => { g.fillStyle = cap; D.ell(g, -w * 0.05, h * 0.95, w * 0.34, h * 0.18); }, cap);
    P.marks('dot', { color: shade(col, -0.45), alpha: 0.3, size: 0.05, density: 0.4 });
    P.innerShade(shade(col, -0.7), { alpha: 0.4, blurPx: 8 });
  };
  return [pts, paint];
}

// ---- built things ----------------------------------------------------------------------------------------------
/** house prints for boxFold: { front, gable, roof } with lit panes (P.glow) */
export function housePaints(r, { wall = '#e8dcc0', roof = '#9c4a3a', trim = '#f4ead4', door = '#3f5f7a', shutter = '#5a7a6a', flower = '#e47a6a', pane = '#ffcf6a', floors = 1, attic = true } = {}) {
  const front = (P) => {
    const { box } = P, w = box.w, h = box.h;
    base(P, wall, { k: 0.07 });
    P.marks('dab', { color: shade(wall, -0.2), alpha: 0.2, size: 0.05, density: 0.45 });
    P.layer((g) => { g.fillStyle = shade(wall, -0.1); for (const sx of [-1, 1]) for (let k = 0; k < 5; k++) D.rect(g, sx < 0 ? box.x0 : box.x1 - (k % 2 ? 0.38 : 0.52), 0.4 + k * 0.5, k % 2 ? 0.38 : 0.52, 0.42, 0.06); }, wall, { lip: 0.6, depth: 0.8 });
    P.layer((g) => { g.fillStyle = shade(wall, -0.28); D.rect(g, box.x0 - 0.1, -0.1, w + 0.2, 0.42); }, wall, { lip: 0.7 });
    const doorW = 0.9, doorX = w > 3.6 ? 0 : (r() < 0.5 ? -1 : 1) * (w / 2 - 0.85), wins = [];
    const rowY = [1.1, 2.75], cols = w > 3.6 ? [-w * 0.3, w * 0.3] : [-doorX * 0.9];
    for (let f = 0; f < floors; f++) for (const cx of (f === 0 ? cols : (w > 3.6 ? [-w * 0.3, 0, w * 0.3] : [-w * 0.18, w * 0.18]))) wins.push([cx, rowY[f]]);
    const ww = 0.74, wh = 0.92;
    P.layer((g) => { g.fillStyle = trim; for (const [x, y] of wins) { D.rect(g, x - ww / 2 - 0.1, y - 0.12, ww + 0.2, wh + 0.24, 0.05); } }, trim, { lip: 0.8 });
    P.draw((g) => { for (const [x, y] of wins) { g.fillStyle = pane; g.fillRect(x - ww / 2, y, ww, wh); g.fillStyle = shade(pane, 0.25); g.fillRect(x - ww / 4, y + wh * 0.3, ww / 2, wh * 0.4); g.fillStyle = shade(trim, -0.35); g.fillRect(x - 0.03, y, 0.06, wh); g.fillRect(x - ww / 2, y + wh * 0.5 - 0.03, ww, 0.06); } });
    P.glow((g) => { for (const [x, y] of wins) g.fillRect(x - ww / 2, y, ww, wh); });
    P.layer((g) => { g.fillStyle = shutter; for (const [x, y] of wins) { D.rect(g, x - ww / 2 - 0.42, y - 0.04, 0.3, wh + 0.08, 0.04); D.rect(g, x + ww / 2 + 0.12, y - 0.04, 0.3, wh + 0.08, 0.04); } }, shutter, { lip: 0.7 });
    P.draw((g) => { g.strokeStyle = shade(shutter, -0.3); g.lineWidth = 0.04; for (const [x, y] of wins) for (const sx of [x - ww / 2 - 0.27, x + ww / 2 + 0.27]) for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(sx - 0.1, y + k * wh / 5); g.lineTo(sx + 0.1, y + k * wh / 5); g.stroke(); } });
    if (wins.length) { const [fx, fy] = wins[0]; P.layer((g) => { g.fillStyle = shade(shutter, -0.15); D.rect(g, fx - ww / 2 - 0.05, fy - 0.38, ww + 0.1, 0.28, 0.05); }, shutter);
      P.layer((g) => { for (let k = 0; k < 5; k++) P2.motif.flower(g, fx - ww / 2 + 0.08 + k * (ww / 4.2), fy - 0.08, 0.14, k % 2 ? flower : '#f4e2b0', '#f2c75a'); }, flower, { depth: 0.6 }); }
    P.layer((g) => { g.fillStyle = door; g.beginPath(); g.moveTo(doorX - doorW / 2, 0.3); g.lineTo(doorX - doorW / 2, 1.5); g.arc(doorX, 1.5, doorW / 2, Math.PI, 0, true); g.lineTo(doorX + doorW / 2, 0.3); g.closePath(); g.fill(); }, door, { rim: 0.6 });
    P.draw((g) => { g.strokeStyle = shade(door, -0.3); g.lineWidth = 0.05; for (const dx of [-0.2, 0.2]) { g.beginPath(); g.moveTo(doorX + dx, 0.35); g.lineTo(doorX + dx, 1.75); g.stroke(); } g.fillStyle = '#e8c25a'; g.beginPath(); g.arc(doorX + 0.28, 0.95, 0.06, 0, 7); g.fill(); });
    P.innerShade(shade(wall, -0.6), { alpha: 0.3, blurPx: 10 });
  };
  const gable = (P) => {
    const { box } = P, cx = (box.x0 + box.x1) / 2;
    base(P, shade(wall, -0.04), { k: 0.07 });
    P.marks('dab', { color: shade(wall, -0.22), alpha: 0.2, size: 0.05, density: 0.4 });
    if (attic) {
      const y = box.y1 * 0.72;
      P.layer((g) => { g.fillStyle = trim; D.ell(g, cx, y, 0.5, 0.5); }, trim, { lip: 0.8 });
      P.draw((g) => { g.fillStyle = pane; D.ell(g, cx, y, 0.36, 0.36); g.fillStyle = shade(trim, -0.35); g.fillRect(cx - 0.03, y - 0.36, 0.06, 0.72); g.fillRect(cx - 0.36, y - 0.03, 0.72, 0.06); });
      P.glow((g) => { D.ell(g, cx, y, 0.36, 0.36); });
    }
    P.innerShade(shade(wall, -0.6), { alpha: 0.3, blurPx: 10 });
  };
  const roofP = (P) => { base(P, roof, { k: 0.06, shadeAlpha: 0 }); P2.scallopTiles(P, P.box, { color: roof, rows: 6 }); P.innerShade(shade(roof, -0.6), { alpha: 0.3, blurPx: 8 }); };
  return { front, gable, roof: roofP };
}
export function makeHouse(H, x, z, { w = 4.4, d = 3.6, wallH = 3.3, roofH = 2.3, seed = 1, colors = {}, yaw = 0, chimney = true } = {}) {
  const r = rnd(seed);
  const node = boxFold({ w, d, wallH, roofH, paper: H.paper, seed, paints: housePaints(r, { floors: wallH > 4.4 ? 2 : 1, ...colors }), print: H.cardOpts(x, z) });
  if (chimney) {   // a chimney card on the ridge frame (rides the roof)
    const c = makeCard(rrectPts(0.6, 1.3, 0.05), { paint: (P) => { base(P, shade(colors.wall || '#d8c8a8', -0.25)); P.marks('brick', { color: shade(colors.wall || '#d8c8a8', -0.5), alpha: 0.5, size: 0.18 }); }, paper: H.paper, seed: seed + 50, pxPerUnit: 60 });
    c.position.set(w * 0.22, -0.4, 0); node.userData.ridge.add(c);
    node.userData.chimney = c;
  }
  return node;
}
/** set the glow of everything printed with P.glow inside a group */
export function setGlow(group, v) { group.traverse((o) => o.userData.setGlow?.(v)); }

/** lamp post (a slotted cross): iron pole, lantern with lit panes */
export function lampArt({ h = 3.6, iron = '#2e3346', pane = '#ffd27a' } = {}) {
  const pts = P2.fromDrawing((g) => { D.rect(g, -0.3, 0, 0.6, 0.25, 0.05); D.rect(g, -0.09, 0, 0.18, h - 0.6); D.rect(g, -0.32, h - 0.95, 0.64, 0.72, 0.06); D.poly(g, [[-0.42, h - 0.26], [0, h], [0.42, h - 0.26]]); D.ell(g, 0, h + 0.02, 0.08, 0.08); }, { w: 1, h: h + 0.15, name: 'lamp' });
  const paint = (P) => {
    base(P, iron, { k: 0.12, felt: 0.4 });
    P.draw((g) => { g.fillStyle = pane; g.fillRect(-0.22, h - 0.86, 0.44, 0.54); g.fillStyle = shade(pane, 0.25); g.fillRect(-0.1, h - 0.75, 0.2, 0.3); g.fillStyle = shade(iron, -0.2); g.fillRect(-0.025, h - 0.86, 0.05, 0.54); });
    P.glow((g) => { g.fillRect(-0.22, h - 0.86, 0.44, 0.54); });
    P.layer((g) => { g.fillStyle = shade(iron, 0.2); D.rect(g, -0.2, 0.25, 0.4, 0.18, 0.04); D.rect(g, -0.16, h - 1.15, 0.32, 0.16, 0.04); }, iron, { lip: 0.8 });
  };
  return [pts, paint];
}
/** a picket fence run */
export function fenceArt({ w = 4.5, h = 1.4, n = 6, wood = '#b9a080' } = {}) {
  const pts = P2.fromDrawing((g) => { for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * (w / n); D.rect(g, x - 0.13, 0, 0.26, h - 0.18); D.poly(g, [[x - 0.13, h - 0.2], [x, h], [x + 0.13, h - 0.2]]); } D.rect(g, -w / 2, h * 0.28, w, 0.16); D.rect(g, -w / 2, h * 0.62, w, 0.16); }, { w: w + 0.1, h: h + 0.05, name: 'fence' });
  const paint = (P) => { base(P, wood, { k: 0.1 }); P.marks('hatch', { color: shade(wood, -0.3), alpha: 0.25, size: 0.04, angle: 1.5, width: 1 }); P.innerShade(shade(wood, -0.6), { alpha: 0.3, blurPx: 5 }); };
  return [pts, paint];
}
export function benchArt({ wood = '#9a6a48', iron = '#2e3346' } = {}) {
  const pts = P2.fromDrawing((g) => { D.rect(g, -1.1, 0.55, 2.2, 0.2, 0.05); D.rect(g, -1.1, 0.95, 2.2, 0.18, 0.05); D.rect(g, -1.1, 1.25, 2.2, 0.18, 0.05); D.rect(g, -0.95, 0, 0.16, 1.45); D.rect(g, 0.79, 0, 0.16, 1.45); }, { w: 2.4, h: 1.5, name: 'bench' });
  const paint = (P) => { base(P, wood); P.layer((g) => { g.fillStyle = iron; D.rect(g, -0.97, -0.1, 0.2, 1.6); D.rect(g, 0.77, -0.1, 0.2, 1.6); }, iron, { lip: 0.6 }); };
  return [pts, paint];
}

// ---- the sky that hangs on threads: stars and the moon ------------------------------------------------------------
const threadGeo = new THREE.CylinderGeometry(0.022, 0.022, 1, 5, 1, true).translate(0, 0.5, 0);
let threadMat = null;
/** a five-point star card, printed both sides: butter-gold base, a paler inner star, a dotted heart, a lit sheen */
export function starArt(R = 1, { col = '#f1c867', inner = '#fbe6a6', dot = '#e08a4a', standing = false } = {}) {
  const pts = starPts(R, { standing });
  const paint = (P) => {
    base(P, col, { k: 0.1, shadeAlpha: 0.25 });
    P.layer((g) => { g.fillStyle = inner; g.beginPath(); starPts(R * 0.58, { standing: false }).forEach(([x, y], i) => { const yy = standing ? y + R * 0.81 : y; i ? g.lineTo(x, yy) : g.moveTo(x, yy); }); g.closePath(); g.fill(); }, inner, { rim: 0.6 });
    P.layer((g) => { g.fillStyle = dot; D.ell(g, 0, standing ? R * 0.81 : 0, R * 0.14, R * 0.14); }, dot);
    P.glow((g) => { g.globalAlpha = 0.55; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); });
  };
  return [pts, paint];
}
export function moonArt(R = 2.4, { col = '#f3e2a6', crater = '#d9c07a' } = {}) {
  const pts = crescentPts(R);
  const paint = (P) => {
    base(P, col, { k: 0.08, shadeAlpha: 0.3 });
    P.layer((g) => { g.fillStyle = shade(col, 0.1); for (const [x, y, s] of [[-0.72, 0.3, 0.16], [-0.76, -0.28, 0.13], [-0.5, -0.62, 0.1], [-0.45, 0.66, 0.09]]) D.ell(g, x * R, y * R, s * R, s * R); }, col, { rim: 0.5, depth: 0.8 });
    P.layer((g) => { g.fillStyle = crater; for (const [x, y, s] of [[-0.72, 0.3, 0.09], [-0.76, -0.28, 0.07], [-0.5, -0.62, 0.05]]) D.ell(g, x * R, y * R, s * R, s * R); }, crater, { depth: 0.6 });
    P.glow((g) => { g.globalAlpha = 0.6; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); });
  };
  return [pts, paint];
}
/**
 * A hanging ornament: a printed card on a dark thread from far above (the paper sky's mobile). Returns { group, card,
 * update(T, camPos) }: the card turns slowly to keep its face toward the camera (never edge-on), swings on its thread.
 * len(T) (optional) sets the thread length over time (lowered in, reeled up).
 */
export function hanging(H, [pts, paint], { x = 0, z = 0, y = 12, top = 90, seed = 1, swing = 0.5, spin = 0.35, ppu = 70, glow = 1, scene = H.scene } = {}) {
  if (!threadMat) threadMat = paperMaterial({ color: '#2a2c3c' });
  const card = makeCard(pts, { paint, paper: H.paper, seed, back: 'mirror', folds: [], pxPerUnit: ppu, contact: null, edgeWidth: 0.05, glow });
  card.castShadow = true;
  const bb = P2.bbox(pts), hangY = bb.y1;                         // the thread ties at the top of the card
  const piv = new THREE.Group(); piv.position.set(x, top, z); scene.add(piv);
  const thread = new THREE.Mesh(threadGeo, threadMat); thread.castShadow = false; thread.rotation.x = Math.PI; piv.add(thread);
  const holder = new THREE.Group(); piv.add(holder); holder.add(card); card.position.y = -hangY;
  const ph = (seed * 2.399) % 6.283, o = { group: piv, card, holder, thread, len: top - y, x, z, y0: y, scaleK: 1 };
  o.setLen = (L) => { o.len = Math.max(0.5, L); thread.scale.set(1, o.len, 1); holder.position.y = -o.len; };
  o.setLen(top - y);
  const _c = new THREE.Vector3();
  o.update = (T, cam) => {
    const L = o.len, amp = swing / Math.max(8, L);                // a long thread swings slowly through small angles
    piv.rotation.set(Math.sin(T * 0.37 + ph) * amp, 0, Math.sin(T * 0.29 + ph * 1.7) * amp * 1.2);
    if (cam) { holder.getWorldPosition(_c); holder.rotation.y = Math.atan2(cam.x - _c.x, cam.z - _c.z) + Math.sin(T * 0.5 + ph) * spin; }
  };
  return o;
}

// ---- dream things ----------------------------------------------------------------------------------------------
export function cloudArt(r, { w = 6, h = 2.6, col = '#d9d2ec', inner = null, puffs = 5 } = {}) {
  const pts = P2.roughen(P2.shape.cloud(r, { w, h, puffs }), r);
  const ip = P2.shape.cloud(r, { w: w * 0.7, h: h * 0.62, puffs: Math.max(3, puffs - 1) });
  const paint = (P) => {
    base(P, col, { k: 0.08, shadeAlpha: 0.3 });
    P.layer((g) => { g.fillStyle = inner || shade(col, 0.1); g.beginPath(); ip.forEach(([x, y], i) => (i ? g.lineTo(x - w * 0.04, y + h * 0.06) : g.moveTo(x - w * 0.04, y + h * 0.06))); g.closePath(); g.fill(); }, col, { rim: 0.7 });
    P.marks('wave', { color: shade(col, -0.18), alpha: 0.35, size: 0.08, density: 0.25, width: 1.5 });
  };
  return [pts, paint];
}
export function gearArt({ R = 2, col = '#c9a25a', n = 12, hub = '#7a5a2e' } = {}) {
  const pts = gearPts(R, { n, root: 0.82 });
  const paint = (P) => {
    base(P, col, { k: 0.1, shadeAlpha: 0.3 });
    P.layer((g) => { g.fillStyle = shade(col, -0.12); g.beginPath(); g.arc(0, 0, R * 0.66, 0, 7); g.arc(0, 0, R * 0.52, 0, 7, true); g.fill(); }, col, { rim: 0.6 });
    P.draw((g) => { g.fillStyle = shade(col, -0.45); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 + 0.3; g.save(); g.rotate(a); g.beginPath(); g.ellipse(R * 0.3, 0, R * 0.17, R * 0.09, 0, 0, 7); g.fill(); g.restore(); } });
    P.layer((g) => { g.fillStyle = hub; D.ell(g, 0, 0, R * 0.17, R * 0.17); }, hub);
    P.marks('rivet', { color: shade(col, -0.35), alpha: 0.6, size: 0.12, density: 0.5, region: { x0: -R * 0.7, x1: R * 0.7, y0: -R * 0.05, y1: R * 0.05 } });
  };
  return [pts, paint];
}
/** a clock face card (centred): rim, a paler dial, twelve ticks, numerals at 12/3/6/9 */
export function clockFaceArt(R = 1, { rim = '#6a4a7a', dial = '#f3e6c4', ink = '#3a2440', numerals = true } = {}) {
  const pts = circlePts(R, 48);
  const paint = (P) => {
    base(P, rim, { k: 0.1, shadeAlpha: 0.2 });
    P.layer((g) => { g.fillStyle = dial; D.ell(g, 0, 0, R * 0.84, R * 0.84); }, dial, { rim: 0.6 });
    P.draw((g) => { g.fillStyle = ink; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.save(); g.rotate(-a); g.fillRect(-R * 0.025, R * (k % 3 ? 0.66 : 0.6), R * 0.05, R * (k % 3 ? 0.1 : 0.16)); g.restore(); } });
    if (numerals) P.draw((g) => { const N = ['XII', 'III', 'VI', 'IX']; N.forEach((t, k) => { const a = k * Math.PI / 2; printText(g, t, Math.sin(a) * R * 0.4, Math.cos(a) * R * 0.4 - R * 0.07, R * 0.14, { color: ink, style: 'normal' }); }); });
    P.layer((g) => { g.fillStyle = shade(rim, -0.2); D.ell(g, 0, 0, R * 0.07, R * 0.07); }, rim);
  };
  return [pts, paint];
}
/** a clock hand card lying along +y from its pivot */
export function handArt(L = 1, { w = 0.12, col = '#3a2440' } = {}) {
  const pts = [[-w * 0.5, -L * 0.16], [w * 0.5, -L * 0.16], [w * 0.5, L * 0.78], [w * 1.2, L * 0.8], [0, L], [-w * 1.2, L * 0.8], [-w * 0.5, L * 0.78]];
  const paint = (P) => { base(P, col, { k: 0.12, shadeAlpha: 0.2 }); P.layer((g) => { g.fillStyle = shade(col, 0.25); D.rect(g, -w * 0.18, 0, w * 0.36, L * 0.74); }, col, { depth: 0.5 }); };
  return [pts, paint];
}

// ---- photographs and paper signs -----------------------------------------------------------------------------------
/** the memory pictures, drawn as little illustrations inside a polaroid; kinds: tree, wheel, bike, sea, star */
export function photoScene(kind) {
  return (g, x0, y0, w, h) => {
    const sky = { tree: ['#f4c98a', '#f7e3b6'], wheel: ['#e99b84', '#f6d2a6'], bike: ['#a9cbd6', '#e9eedc'], sea: ['#9fc3d2', '#f2e4c2'], star: ['#2b3466', '#4a4f86'] }[kind];
    const gr = g.createLinearGradient(0, y0 + h, 0, y0); gr.addColorStop(0, sky[0]); gr.addColorStop(1, sky[1]); g.fillStyle = gr; g.fillRect(x0, y0, w, h);
    const fig = (cx, cy, s, c) => { g.fillStyle = c; D.rect(g, cx - s * 0.18, cy, s * 0.36, s * 0.55, s * 0.12); g.fillStyle = '#f2d6b6'; D.ell(g, cx, cy + s * 0.72, s * 0.17, s * 0.17); };
    if (kind === 'tree') {
      g.fillStyle = '#b9b46a'; D.ell(g, x0 + w * 0.5, y0 - h * 0.1, w * 0.8, h * 0.42);
      g.fillStyle = '#6a4a32'; D.rect(g, x0 + w * 0.6, y0 + h * 0.25, w * 0.05, h * 0.3);
      g.fillStyle = '#f0a8a8'; D.ell(g, x0 + w * 0.62, y0 + h * 0.62, w * 0.26, h * 0.2); g.fillStyle = '#f6c8c0'; D.ell(g, x0 + w * 0.55, y0 + h * 0.66, w * 0.14, h * 0.1);
      fig(x0 + w * 0.3, y0 + h * 0.22, h * 0.32, '#cf5a3f'); fig(x0 + w * 0.42, y0 + h * 0.22, h * 0.32, '#e8b545');
    } else if (kind === 'wheel') {
      g.strokeStyle = '#7a3a4a'; g.lineWidth = w * 0.025; const cx = x0 + w * 0.55, cy = y0 + h * 0.55, R = h * 0.33;
      g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke(); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke(); g.fillStyle = k % 2 ? '#f2c75a' : '#d8576a'; D.ell(g, cx + Math.cos(a) * R, cy + Math.sin(a) * R, R * 0.13, R * 0.13); }
      g.fillStyle = '#5a3a4a'; D.poly(g, [[cx - R * 0.5, y0], [cx, cy], [cx + R * 0.5, y0]]);
      fig(x0 + w * 0.2, y0 + h * 0.05, h * 0.3, '#cf5a3f'); fig(x0 + w * 0.3, y0 + h * 0.05, h * 0.3, '#e8b545');
    } else if (kind === 'bike') {
      g.fillStyle = '#b8c99a'; g.fillRect(x0, y0, w, h * 0.3);
      g.strokeStyle = '#3d4f86'; g.lineWidth = w * 0.03; for (const bx of [0.3, 0.68]) { g.beginPath(); g.arc(x0 + w * bx, y0 + h * 0.3, h * 0.14, 0, 7); g.stroke(); }
      g.beginPath(); g.moveTo(x0 + w * 0.3, y0 + h * 0.3); g.lineTo(x0 + w * 0.45, y0 + h * 0.5); g.lineTo(x0 + w * 0.68, y0 + h * 0.3); g.stroke();
      fig(x0 + w * 0.48, y0 + h * 0.45, h * 0.3, '#e8b545');
      g.fillStyle = '#f6eed8'; D.ell(g, x0 + w * 0.8, y0 + h * 0.82, w * 0.08, w * 0.08);
    } else if (kind === 'sea') {
      g.fillStyle = '#5f97b0'; g.fillRect(x0, y0, w, h * 0.42); g.fillStyle = '#e9d6a6'; g.fillRect(x0, y0, w, h * 0.16);
      g.strokeStyle = '#f6eed8'; g.lineWidth = w * 0.015; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x0 + w * (0.1 + k * 0.22), y0 + h * 0.3); g.lineTo(x0 + w * (0.22 + k * 0.22), y0 + h * 0.3); g.stroke(); }
      g.fillStyle = '#f2b45a'; D.ell(g, x0 + w * 0.72, y0 + h * 0.7, w * 0.11, w * 0.11);
      fig(x0 + w * 0.36, y0 + h * 0.12, h * 0.34, '#cf5a3f'); fig(x0 + w * 0.5, y0 + h * 0.12, h * 0.34, '#e8b545');
    } else {
      g.fillStyle = '#f1c867'; for (let k = 0; k < 9; k++) { const sx = x0 + w * ((k * 0.37) % 1), sy = y0 + h * (0.45 + ((k * 0.61) % 0.5)); D.ell(g, sx, sy, w * 0.02, w * 0.02); }
      g.fillStyle = '#20284a'; D.ell(g, x0 + w * 0.5, y0 - h * 0.25, w * 0.9, h * 0.45);
      fig(x0 + w * 0.42, y0 + h * 0.18, h * 0.3, '#cf5a3f'); fig(x0 + w * 0.56, y0 + h * 0.18, h * 0.3, '#e8b545');
    }
  };
}
/** a polaroid: cream border, the picture as a glued layer, a strip of tape */
export function photoArt({ w = 1.6, h = 1.9, kind = 'tree', paperCol = '#f6efe0', tape = true } = {}) {
  const pts = rectPts(w, h);
  const m = w * 0.08, scene = photoScene(kind);
  const paint = (P) => {
    base(P, paperCol, { k: 0.04, shadeAlpha: 0.15 });
    P.layer((g) => { g.save(); g.beginPath(); g.rect(-w / 2 + m, h * 0.24, w - 2 * m, h - h * 0.24 - m); g.clip(); scene(g, -w / 2 + m, h * 0.24, w - 2 * m, h - h * 0.24 - m); g.restore(); }, '#888', { lip: 0.4, shadow: 0.6, depth: 0.5 });
    if (tape) P.layer((g) => { g.fillStyle = 'rgba(238,226,190,0.85)'; g.save(); g.translate(0, h - 0.05); g.rotate(0.08); g.fillRect(-w * 0.18, -0.1, w * 0.36, 0.22); g.restore(); }, '#eee', { lip: 0.3, shadow: 0.4, depth: 0.4 });
  };
  return [pts, paint];
}
export function rectPts(w, h) { return [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]]; }
/** a ribbon banner with notched tails and printed lettering */
export function bannerArt({ w = 14, h = 3.2, text = 'time machine', sub = '', col = '#e9dcc0', band = '#c8452d', ink = '#3a2412' } = {}) {
  const t = h * 0.35, pts = [[-w / 2, 0], [-w / 2 + t, h * 0.5], [-w / 2, h], [w / 2, h], [w / 2 - t, h * 0.5], [w / 2, 0]];
  for (let i = 0; i <= 12; i++) { /* a gentle wave along top and bottom is printed, the cut stays clean */ }
  const paint = (P) => {
    base(P, col, { k: 0.06, shadeAlpha: 0.25 });
    P.layer((g) => { g.fillStyle = band; D.rect(g, -w / 2 + t * 1.5, h * 0.1, w - t * 3, h * 0.1); D.rect(g, -w / 2 + t * 1.5, h * 0.8, w - t * 3, h * 0.1); }, band, { lip: 0.7 });
    P.layer((g) => { g.fillStyle = '#f1c867'; for (const sx of [-1, 1]) { g.beginPath(); starPts(h * 0.16).forEach(([x, y], i) => (i ? g.lineTo(x + sx * (w / 2 - t * 2.2), y + h * 0.5) : g.moveTo(x + sx * (w / 2 - t * 2.2), y + h * 0.5))); g.closePath(); g.fill(); } }, '#f1c867', { depth: 0.7 });
    P.draw((g) => { printText(g, text, 0, sub ? h * 0.42 : h * 0.33, h * (sub ? 0.27 : 0.34), { color: ink }); if (sub) printText(g, sub, 0, h * 0.25, h * 0.1, { color: shade(ink, 0.25), style: 'normal', spacing: 4 }); });
  };
  return [pts, paint];
}
/** the paper sky: a tall backdrop flat (a pop-up theatre's back page) with printed stars and cut cloud bands */
export function skyArt(r, { w = 160, h = 42, top = '#1c2350', low = '#4a4a86', cloud = '#5f5a9a', star = '#f3dc9a', stars = 90 } = {}) {
  const pts = [[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.92], ...Array.from({ length: 17 }, (_, i) => { const x = w / 2 - (i + 1) * w / 18; return [x, h * (0.94 + 0.06 * Math.sin(i * 1.7))]; }), [-w / 2, h * 0.92]];
  const S = Array.from({ length: stars }, () => [(r() - 0.5) * w * 0.98, h * (0.25 + 0.7 * r()), r()]);
  const paint = (P) => {
    P.gradient(top, low, 0); P.felt(0.4);
    P.draw((g) => { for (const [x, y, t] of S) { g.fillStyle = rgba(star, 0.55 + 0.45 * t); if (t > 0.86) { g.beginPath(); starPts(0.5 + t * 0.4).forEach(([sx, sy], i) => (i ? g.lineTo(x + sx, y + sy) : g.moveTo(x + sx, y + sy))); g.closePath(); g.fill(); } else D.ell(g, x, y, 0.12 + 0.18 * t, 0.12 + 0.18 * t); } });
    for (let k = 0; k < 3; k++) P.layer((g) => { g.fillStyle = shade(cloud, k * 0.08); const y0 = h * (0.08 + k * 0.1); g.beginPath(); g.moveTo(-w / 2 - 1, -1); for (let i = 0; i <= 40; i++) { const x = -w / 2 + i * w / 40; g.lineTo(x, y0 + h * 0.05 * (Math.sin(i * 0.9 + k * 2) * 0.6 + Math.sin(i * 2.3 + k) * 0.4) + h * 0.03); } g.lineTo(w / 2 + 1, -1); g.closePath(); g.fill(); }, cloud, { rim: 0.7, depth: 3 });
    P.glow((g) => { g.globalAlpha = 0.5; for (const [x, y, t] of S) if (t > 0.5) D.ell(g, x, y, 0.15 + 0.18 * t, 0.15 + 0.18 * t); });
  };
  return [pts, paint];
}
/** a paper sun on a stick: a disc with a paler face and fat rays, the stick below */
export function sunArt({ R = 3.2, col = '#f2a64a', face = '#f9cf6e', stick = 14 } = {}) {
  const pts = []; const n = 14;
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? R * 1.0 : R * 1.28; pts.push([Math.cos(a) * rr, stick + Math.sin(a) * rr]); }
  // splice a stick under the disc
  const iBot = pts.reduce((b, p, i) => (p[1] < pts[b][1] ? i : b), 0);
  const out = [...pts.slice(0, iBot), [-0.18, stick - R * 0.95], [-0.18, 0], [0.18, 0], [0.18, stick - R * 0.95], ...pts.slice(iBot + 1)];
  const paint = (P) => {
    P.fill(shade(col, -0.35));
    P.layer((g) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); }, col, { rim: 0.6 });
    P.layer((g) => { g.fillStyle = face; D.ell(g, 0, stick, R * 0.8, R * 0.8); }, face, { rim: 0.6 });
    P.layer((g) => { g.fillStyle = shade(face, 0.12); D.ell(g, -R * 0.18, stick + R * 0.16, R * 0.45, R * 0.45); }, face, { depth: 0.8 });
    P.glow((g) => { D.ell(g, 0, stick, R * 1.1, R * 1.1); });
  };
  return [out, paint];
}
/** a standing roman numeral tile (the clock's hours popping up round the dial) */
export function numeralArt(text, { w = 2.4, h = 2.0, col = '#2e2a5c', face = '#efe3c4', ink = '#3a2440', gold = '#d8a84a' } = {}) {
  const pts = rrectPts(w, h, 0.35);
  const paint = (P) => {
    base(P, col, { k: 0.08, shadeAlpha: 0.2 });
    P.layer((g) => { g.fillStyle = gold; D.rect(g, -w / 2 + 0.14, 0.14, w - 0.28, h - 0.28, 0.26); }, gold, { lip: 0.7 });
    P.layer((g) => { g.fillStyle = face; D.rect(g, -w / 2 + 0.26, 0.26, w - 0.52, h - 0.52, 0.2); }, face, { rim: 0.6 });
    P.draw((g) => printText(g, text, 0, h * 0.3, h * 0.42, { color: ink, style: 'normal', weight: 'bold' }));
  };
  return [pts, paint];
}
/** a little flat person (cut-out extras in the memories): the two people's colours */
export function personArt(kind = 'dreamer', { h = 2.2 } = {}) {
  const you = kind === 'you', top = you ? '#e8b545' : '#cf5a3f', legs = you ? '#6a3f62' : '#3d4f86', hair = you ? '#8c4a2b' : '#3b2a24';
  return P2.drawnPiece((g, ink) => {
    const s = h / 2.2;
    g.fillStyle = ink(legs); D.rect(g, -0.22 * s, 0, 0.18 * s, 0.75 * s, 0.05 * s); D.rect(g, 0.04 * s, 0, 0.18 * s, 0.75 * s, 0.05 * s);
    if (you) { g.fillStyle = ink(hair); D.rect(g, -0.32 * s, 0.85 * s, 0.64 * s, 0.85 * s, 0.2 * s); }
    g.fillStyle = ink(top); D.poly(g, you ? [[-0.42 * s, 0.55 * s], [0.42 * s, 0.55 * s], [0.3 * s, 1.55 * s], [-0.3 * s, 1.55 * s]] : [[-0.34 * s, 0.68 * s], [0.34 * s, 0.68 * s], [0.34 * s, 1.55 * s], [-0.34 * s, 1.55 * s]]);
    g.fillStyle = ink('#f2d6b6'); D.ell(g, 0, 1.78 * s, 0.3 * s, 0.31 * s);
    g.fillStyle = ink(hair); D.ell(g, 0, 1.95 * s, 0.3 * s, 0.17 * s);
    if (you) { g.fillStyle = ink('#c8452d'); D.ell(g, 0.06 * s, 2.08 * s, 0.24 * s, 0.08 * s); }
    g.fillStyle = ink('#2a1810', 'print'); D.ell(g, -0.1 * s, 1.76 * s, 0.035 * s, 0.045 * s); D.ell(g, 0.1 * s, 1.76 * s, 0.035 * s, 0.045 * s);
    g.fillStyle = ink('#e59a84', 'print'); D.ell(g, -0.17 * s, 1.68 * s, 0.05 * s, 0.03 * s); D.ell(g, 0.17 * s, 1.68 * s, 0.05 * s, 0.03 * s);
  }, { w: 1.1 * h / 2.2, h: h + 0.1, name: `person ${kind}` });
}
/** a ferris wheel: the wheel card with its spokes cut out (spins on its axle), and the A-frame stand */
export function wheelArt({ R = 3.2, col = '#d8576a', rim = '#f3e6c4', cabin = ['#f2c75a', '#6aa8c8', '#e8b8c0'] } = {}) {
  const outer = circlePts(R, 48), holes = [];
  for (let k = 0; k < 8; k++) { const a0 = (k / 8) * Math.PI * 2 + 0.1, a1 = ((k + 1) / 8) * Math.PI * 2 - 0.1, h = [[Math.cos((a0 + a1) / 2) * R * 0.2, Math.sin((a0 + a1) / 2) * R * 0.2]]; for (let i = 0; i <= 8; i++) { const a = a0 + (a1 - a0) * i / 8; h.push([Math.cos(a) * R * 0.8, Math.sin(a) * R * 0.8]); } holes.push(h); }
  const paint = (P) => {
    base(P, col, { k: 0.1, shadeAlpha: 0.2 });
    P.layer((g) => { g.fillStyle = rim; g.beginPath(); g.arc(0, 0, R * 0.97, 0, 7); g.arc(0, 0, R * 0.86, 0, 7, true); g.fill(); }, rim, { depth: 0.7 });
    P.layer((g) => { for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; g.fillStyle = cabin[k % 3]; D.rect(g, Math.cos(a) * R * 0.91 - 0.3, Math.sin(a) * R * 0.91 - 0.26, 0.6, 0.52, 0.12); } }, cabin[0], { depth: 0.8 });
    P.layer((g) => { g.fillStyle = shade(col, -0.25); D.ell(g, 0, 0, R * 0.16, R * 0.16); }, col);
  };
  const stand = P2.fromDrawing((g) => { D.poly(g, [[-R * 0.75, 0], [-R * 0.55, 0], [0.15, R * 1.15], [-0.15, R * 1.15]]); D.poly(g, [[R * 0.55, 0], [R * 0.75, 0], [0.15, R * 1.15], [-0.15, R * 1.15]]); D.ell(g, 0, R * 1.12, 0.3, 0.3); D.rect(g, -R * 0.8, 0, R * 1.6, 0.25); }, { w: R * 1.7, h: R * 1.3, name: 'wheel stand' });
  const standPaint = (P) => { base(P, '#7a4a5a', { k: 0.1 }); P.marks('rivet', { color: '#f3e6c4', alpha: 0.6, size: 0.06, density: 0.6 }); };
  return { wheel: [outer, paint, holes], stand: [stand, standPaint] };
}
/**
 * The bed (the bedroom's, and in the dream the time machine), built to fold flat: a parallel-fold platform (the foot
 * face on the page hinge, the quilt deck that stays level, a back support) with its parts standing on the deck as their
 * own pop-ups (headboard, footboard, pillow; in the machine a clock headboard and a chimney), a blanket flap on the deck
 * and, in the machine, four cog wheels under the deck's sides. The node's origin is the foot edge on the page; the bed
 * runs back along -z. Put it on the page with H.popup(null, null, { node, height: 3, x, z, yaw, level: true }).
 * userData: { deck, seat (sitting up), footSeat (lying: the feet), parts (deck pop-ups), clockH, hands, wheels,
 * chimneyH, blanketPiv, W, L, Hm }.
 */
export function makeBed(H, { machine = false, seed = 600, quilt = '#6a7ab8', quilt2 = '#f1c867', wood = '#8a5a3e', ppu = 70 } = {}) {
  const W = 2.8, Lb = 4.4, Hm = 1.15;
  const woodP = (c) => (P) => { base(P, c, { k: 0.1 }); P.marks('hatch', { color: shade(c, -0.3), alpha: 0.3, size: 0.05, angle: 1.55, width: 1.2 }); P.innerShade(shade(c, -0.6), { alpha: 0.3, blurPx: 6 }); };
  const quiltP = (P) => { base(P, quilt, { k: 0.06 }); P.layer((gg) => { const { box } = P; for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2 === 0) { gg.fillStyle = shade(quilt, 0.14); gg.fillRect(box.x0 + i * box.w / 6, box.y0 + j * box.h / 5, box.w / 6, box.h / 5); } }, quilt, { lip: 0.5, depth: 0.6 });
    P.layer((gg) => { const { box } = P; for (let i = 0; i < 8; i++) { const cx = box.x0 + ((i * 0.37 + 0.1) % 1) * box.w, cy = box.y0 + ((i * 0.61 + 0.2) % 1) * box.h; gg.fillStyle = quilt2; gg.beginPath(); starPts(0.2).forEach(([x, y], k) => (k ? gg.lineTo(x + cx, y + cy) : gg.moveTo(x + cx, y + cy))); gg.closePath(); gg.fill(); } }, quilt2, { depth: 0.6 }); };
  const g = platform({ w: W, d: Lb, h: Hm, paper: H.paper, seed: seed++, paints: { face: woodP(wood), deck: quiltP, support: woodP(shade(wood, -0.08)) }, print: { pxPerUnit: ppu } });
  const deck = g.userData.deck, parts = [];
  const onDeck = (pts, paint, x, z, o = {}) => { const h = H.popup(pts, paint, { parent: deck, x, z, yaw: 0, order: 0, level: true, res: ppu / 40, ...o }); h.extraDelay = 0.3 + (o.lag || 0); parts.push(h); return h; };
  // the blanket: a flap on the deck at the foot, lying back over the quilt (raised a little over a sleeper)
  const blanketPiv = new THREE.Group(); blanketPiv.position.set(0, 0.05, -0.25); deck.add(blanketPiv);
  const blanket = makeCard(rectPts(2.9, 3.0), { paint: (P) => { quiltP(P); P.layer((gg) => { gg.fillStyle = '#f3ead6'; gg.fillRect(-1.5, 2.6, 3.0, 0.4); }, '#f3ead6', { lip: 0.6 }); }, paper: H.paper, seed: seed++, pxPerUnit: ppu, folds: ['bottom'], back: 'mirror' });
  blanketPiv.add(blanket); blanketPiv.rotation.x = -Math.PI / 2;
  onDeck(rrectPts(1.9, 0.8, 0.34), (P) => { base(P, '#f3ead6', { k: 0.05 }); P.marks('dot', { color: '#c8b8e0', alpha: 0.5, size: 0.08, density: 0.6 }); }, 0, -Lb + 0.55, { lag: 0.15 });
  onDeck(rectPts(3.0, 0.5), woodP(shade(wood, 0.06)), 0, -0.05, { lag: 0.05 });
  let clockH = null, hands = [], wheels = [], chimneyH = null;
  if (machine) {
    const node = new THREE.Group();
    node.add(makeCard(rectPts(3.0, 1.5), { paint: woodP(wood), paper: H.paper, seed: seed++, pxPerUnit: ppu }));
    const face = new THREE.Group(); face.position.set(0, 2.45, 0.06); node.add(face);
    const [cp, cpaint] = clockFaceArt(1.45, { rim: '#6a4a7a', dial: '#f3e6c4' });
    face.add(makeCard(cp, { paint: cpaint, paper: H.paper, seed: seed++, pxPerUnit: ppu, folds: [], contact: null }));
    hands = [[0.85, 0.14], [1.2, 0.1]].map(([Lh, w], k) => { const p = new THREE.Group(); p.position.z = 0.06 + k * 0.05; face.add(p); const [hp, hpaint] = handArt(Lh, { w }); p.add(makeCard(hp, { paint: hpaint, paper: H.paper, seed: seed++, pxPerUnit: ppu * 1.4, folds: [], contact: null, thickness: 0.04 })); return p; });
    clockH = H.popup(null, null, { node, height: 4, parent: deck, x: 0, z: -Lb + 0.08, yaw: 0, order: 0, level: true }); clockH.extraDelay = 0.45; parts.push(clockH);
    for (const [sx, zz] of [[-1, -0.85], [1, -0.85], [-1, -Lb + 0.85], [1, -Lb + 0.85]]) {
      const [gp, gpaint] = gearArt({ R: 0.75, col: '#c9a25a', n: 10 });
      const ax = new THREE.Group(); ax.position.set(sx * (W / 2 + 0.1), -Hm + 0.74, zz); ax.rotation.y = Math.PI / 2 * sx; deck.add(ax);
      const m = makeCard(gp, { paint: gpaint, paper: H.paper, seed: seed++, pxPerUnit: ppu, folds: [], contact: null, back: 'mirror' }); ax.add(m); wheels.push(m);
    }
    const [lp, lpaint] = lampArt({ h: 2.0, iron: '#6a4a7a' });
    chimneyH = onDeck(lp, lpaint, W / 2 - 0.45, -0.55, { lag: 0.6 });
  } else {
    const hb = P2.fromDrawing((gg) => { D.rect(gg, -1.6, 0, 3.2, 1.6, 0.1); D.ell(gg, 0, 1.6, 1.4, 0.7); }, { w: 3.4, h: 2.4, name: 'headboard' });
    onDeck(hb, (P) => { woodP(wood)(P); P.layer((gg) => { gg.fillStyle = '#f1c867'; gg.beginPath(); starPts(0.42).forEach(([x, y], k) => (k ? gg.lineTo(x, y + 1.65) : gg.moveTo(x, y + 1.65))); gg.closePath(); gg.fill(); }, '#f1c867'); }, 0, -Lb + 0.06);
  }
  const seat = new THREE.Group(); seat.position.set(0, 0.08, -Lb + 2.7); deck.add(seat);
  const footSeat = new THREE.Group(); footSeat.position.set(0, 0.06, -0.5); deck.add(footSeat);
  Object.assign(g.userData, { seat, footSeat, parts, clockH, hands, wheels, chimneyH, blanketPiv, W, L: Lb, Hm });
  return g;
}
export { D, pick };
