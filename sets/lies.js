/*
 * SET: LIES (95.94 - 118.32 s). A beautiful pop-up stage at dusk: a heart arch, giant paper flowers, a fountain,
 * lanterns, a painted sunset flat, and the two of them dancing. The camera walks round behind it: every piece is a
 * flat with a bare kraft back, tape and a cardboard strut, and "you" is only a cut-out. The flats fall, rain comes,
 * one paper aeroplane is thrown and lands in a puddle. Then the wish: everything runs backwards (the rain rises, the
 * flats stand up again, the plane returns to the hand) until the lie is whole and lovely again.
 *
 * PAPER SPEC
 * BRIEF    a memory that is a lie: gorgeous from the front, empty from behind; regret; one try; going back
 * SUBJECT  the papercraft itself is the metaphor: fronts are printed, backs are kraft and tape
 * PALETTE  floor checks blush #e2cdd1 / cream #f2ebe4 on a rose page #957b8b; flowers coral #d2a29b, butter #d5c293,
 *          lilac #c3b5d1, mint #abc3b6 stems #7e957b; heart #c38b93; sunset flat peach #e5cabd -> lilac #bab3cc;
 *          kraft backs #beaf9e with cream tape #e8e2d3; rain mood grey-blue #8b92a0
 * LIGHT    stage dusk: a warm pink key from the front left, violet fill; rain: a cold grey-blue key, darker
 * LENS     fov 26, pitch 12-36 (the sunset flat closes the top from the front), band 0.32, blur 16
 */
import { createHarness, MOODS } from '../harness.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { P2, THREE, L, BAR, film, hangIn, cameraRig, track, POSE, shade, rgba, base, sstep, lerp, lerp3, clamp01, starPts, rrectPts } from '../mv/core.js';
import * as K from '../mv/props.js';
import { actor } from '../mv/doll.js';
import { sketchReveal, frontAt } from '../mv/reveal.js';

export default async function lies(ctx) {
  const D = P2.draw2;
  const C = { page: '#c18da8', check: ['#f3d9e2', '#fdf9fa'], kraft: '#c0b19e', tape: '#eeeade', heart: '#da8b99', stem: '#5ea781', petals: ['#dd9c95', '#d7c480', '#c1a9dd', '#7bbba6', '#eabed0'] };
  const moods = { ...MOODS,
    stage: { key: '#f2d8da', ki: 3.0, dir: [-0.55, 0.62, 0.85], fill: '#b7a9c9', fi: 1.10, sky: '#e9d4de', skyG: '#7e697e', si: 0.6, leak: '#946180', wrap: 0.3, glow: 1.2, lamp: 4,
      post: { exposure: 1.02, tint: [1.0, 0.99, 1.0], saturation: 0.94, contrast: 0.98, haze: '#e6c9d7', hazeStart: 75, hazeEnd: 220, hazeAmount: 0.18, vignette: 0.05, vignetteColor: '#442341', shadowTint: '#51274f', aoTint: '#693a5f' } },
    rain: { key: '#bfc6d5', ki: 1.7, dir: [-0.55, 0.75, 0.5], fill: '#8b92a0', fi: 1.10, sky: '#989fac', skyG: '#4a4a5a', si: 0.8, leak: '#4c546a', wrap: 0.35, glow: 0.35, lamp: 0.8,
      post: { exposure: 0.92, tint: [0.97, 0.99, 1.03], saturation: 0.65, haze: '#697083', hazeStart: 55, hazeEnd: 190, hazeAmount: 0.55, vignette: 0.22, vignetteColor: '#1c2434', shadowTint: '#282f40', aoTint: '#282f40' } } };
  const H = createHarness({ bounds: { x0: -66, x1: 66, z0: -52, z1: 54 }, ground: C.page, stock: '#fdfcfc',
    view: { pitch: 36, dist: 70, target: [0, 3, -2], fov: 26 }, light: { keyDir: [-0.55, 0.62, 0.85], shadowExtent: 60, distance: 90, mapSize: 4096, leak: '#946180', maxPenumbra: 0.8 },
    lens: { focusBand: 0.32, ramp: 0.3, maxBlur: 16, greenDesat: 0 }, moods, mood: 'stage', autoOpen: false, roam: true, crossTurn: 40 });
  const F = film(H, ctx), { at, each } = F;
  const PUDDLE = [4.6, 5.2];
  const RADIAL = [0, 90, 180, 270].map((deg) => { const a = deg * Math.PI / 180; return P2.pathLine([[Math.sin(a) * 15, -1 - Math.cos(a) * 13], [Math.sin(a) * 60, -1 - Math.cos(a) * 52]]); });
  const RING = P2.pathLine(Array.from({ length: 49 }, (_, i) => { const a = i / 48 * Math.PI * 2; return [Math.sin(a) * 30, -1 - Math.cos(a) * 25]; }));
  const pathDist = (x, z) => Math.min(RING.dist(x, z), ...RADIAL.map((r) => r.dist(x, z)));
  const sheet = H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, drifts }) => {
    washes(['#b8829d', '#cd9ab4', '#c290aa']);
    const ring = (r, n = 64, cx = 0, cz = -1) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [cx + Math.cos(a) * r * 1.2, cz + Math.sin(a) * r]; });
    // lawns, flower beds and cream gravel paths: a formal garden round the dance floor
    for (let k = 0; k < 16; k++) { const a = (k + 0.5) / 16 * Math.PI * 2, r0 = 37 + (k % 3) * 4; torn(Array.from({ length: 20 }, (_, i) => { const b = a + (i / 20 - 0.5) * 0.36, rr = r0 + Math.sin(i / 20 * Math.PI * 2) * 5; return [Math.sin(b) * rr * 1.2, -1 - Math.cos(b) * rr]; }), rgba('#a6d1be', 0.8), 'rgba(250,250,246,0.5)'); }
    for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * Math.PI * 2; torn(Array.from({ length: 18 }, (_, i) => { const b = a + (i / 18 - 0.5) * 0.5, rr = 21 + Math.sin(i / 18 * Math.PI * 2) * 2.6; return [Math.sin(b) * rr * 1.2, -1 - Math.cos(b) * rr]; }), rgba('#e7b4c1', 0.75), 'rgba(255,244,246,0.5)'); }
    for (const pl of [RING, ...RADIAL]) { torn(bandOf(pl.pts, 1.5), '#ead9e0'); torn(bandOf(pl.pts, 1.2), '#fdf9f8', 'rgba(255,255,255,0.6)'); }
    torn(ring(14.4), '#f2ebe4'); torn(ring(14), C.check[0]);
    g.save(); g.beginPath(); ring(13.4).forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.closePath(); g.clip();
    for (let i = -20; i < 20; i++) for (let j = -16; j < 16; j++) if ((i + j) % 2 === 0) { g.fillStyle = C.check[1]; g.fillRect(X(i * 1.6), Z(j * 1.6), 1.6 * ppu, 1.6 * ppu); }
    g.restore();
    // puddles (printed water: a darker grey-blue with pale ripple dashes)
    for (const [x, z, r] of [[PUDDLE[0], PUDDLE[1], 1.6], [-5.5, 6.5, 1.1], [7.5, -3.5, 1.2], [-2.5, 9.5, 0.9]]) {
      torn(Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2; return [x + Math.cos(a) * r * 1.4 * (1 + 0.1 * Math.sin(i * 3)), z + Math.sin(a) * r * (1 + 0.1 * Math.cos(i * 2))]; }), '#9aa0b1', 'rgba(240,240,255,0.5)');
      g.strokeStyle = 'rgba(240,244,255,0.75)'; g.lineWidth = 0.08 * ppu; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(X(x - 0.6 + k * 0.3), Z(z - 0.3 + k * 0.22)); g.lineTo(X(x - 0.2 + k * 0.3), Z(z - 0.3 + k * 0.22)); g.stroke(); }
    }
    drifts((x, y) => { g.fillStyle = rgba(['#f2ebe4', '#e4c4cb', '#d5c293'][Math.floor(rnd() * 3)], 0.7); g.beginPath(); g.arc(x, y, 1 + rnd() * 2, 0, 7); g.fill(); }, { n: 9000 });
  });
  // the backs: kraft with cream tape and pencil marks; struts are plain kraft
  const kraftBack = (seed) => (P) => {
    const r = K.rnd(seed); base(P, C.kraft, { k: 0.06, shadeAlpha: 0.15 });
    P.marks('hatch', { color: shade(C.kraft, -0.2), alpha: 0.18, size: 0.04, angle: 0.1, width: 1 });
    P.layer((g) => { g.fillStyle = 'rgba(239,226,192,0.85)'; for (let k = 0; k < 3; k++) { g.save(); g.translate(P.box.x0 + P.box.w * (0.2 + 0.6 * r()), P.box.y0 + P.box.h * (0.15 + 0.7 * r())); g.rotate((r() - 0.5) * 0.8); g.fillRect(-P.U * 0.18, -P.U * 0.05, P.U * 0.36, P.U * 0.1); g.restore(); } }, C.tape, { lip: 0.3, shadow: 0.4, depth: 0.5 });
    P.draw((g) => { g.strokeStyle = 'rgba(70,50,40,0.6)'; g.lineWidth = P.U * 0.012; const cx = P.box.x0 + P.box.w * 0.5, cy = P.box.y0 + P.box.h * 0.4, s = P.U * 0.08; g.beginPath(); g.moveTo(cx - s, cy - s); g.lineTo(cx + s, cy + s); g.moveTo(cx + s, cy - s); g.lineTo(cx - s, cy + s); g.stroke(); g.strokeRect(P.box.x0 + P.box.w * 0.12, P.box.y0 + P.box.h * 0.08, P.box.w * 0.3, P.box.h * 0.06); });
  };
  const strutPaint = (P) => base(P, shade(C.kraft, -0.06), { k: 0.05, shadeAlpha: 0.15 });
  let sn = 1;
  // a flat: a printed front, a kraft back, a triangular strut behind (a half cross whose second plane is the brace)
  const flat = (pts, paint, x, z, { yaw = 0, res = 1.2, sway = 0.2 } = {}) => {
    const bb = P2.bbox(pts), hgt = bb.h, s = sn++;
    const node = new THREE.Group();
    const front = makeCard(pts, { paint, paper: H.paper, seed: 2000 + s, back: kraftBack(3000 + s), pxPerUnit: 40 * res, backRes: 0.6 });
    node.add(front);
    const strut = makeCard([[0, 0], [-Math.min(2.2, hgt * 0.45), 0], [0, hgt * 0.62]], { paint: strutPaint, paper: H.paper, seed: 4000 + s, pxPerUnit: 30, back: false });
    strut.rotation.y = -Math.PI / 2; strut.position.z = -0.1; node.add(strut);
    return H.popup(null, null, { node, height: hgt, x, z, yaw, sway, level: true });
  };
  const rnd = K.rnd(12);
  const flats = [];
  // the sunset flat at the back, with cut clouds and a printed sun
  const sunset = [[-26, 0], [26, 0], [26, 22], ...Array.from({ length: 13 }, (_, i) => [26 - (i + 1) * 52 / 14, 22 + 1.2 * Math.sin(i * 1.3)]), [-26, 22]].map(([x, y]) => [x * 2.4, y * 1.5]);
  flats.push(flat(sunset, (P) => { P.gradient('#bab3cc', '#e5cabd', 0); P.felt(0.4); P.layer((g) => { g.fillStyle = '#e3d4b3'; D.ell(g, 6, 7, 3.6, 3.6); }, '#e3d4b3', { rim: 0.6 });
    for (let k = 0; k < 3; k++) P.layer((g) => { g.fillStyle = ['#dfc2cd', '#d1b5c7', '#c5acc2'][k]; g.beginPath(); g.moveTo(-23, -1); for (let i = 0; i <= 30; i++) { const x = -22 + i * 44 / 30; g.lineTo(x, 2.5 + k * 1.6 + 1.6 * Math.sin(i * 0.8 + k * 2) + (i % 3) * 0.3); } g.lineTo(23, -1); g.closePath(); g.fill(); }, '#dfc2cd', { rim: 0.6, depth: 2 });
    P.layer((g) => { g.fillStyle = '#f8eef2'; for (const [x, y, w] of [[-12, 14, 6], [-2, 16, 5], [14, 13, 7]]) { D.ell(g, x, y, w * 0.5, 1.1); D.ell(g, x - w * 0.2, y + 0.7, w * 0.25, 1.0); D.ell(g, x + w * 0.15, y + 0.8, w * 0.22, 0.9); } }, '#f8eef2', { rim: 0.7, depth: 1.5 }); }, 0, -48, { res: 0.3, sway: 0 }));
  // the heart arch: a heart ring on a stem
  const heartPts = (s, cy) => Array.from({ length: 60 }, (_, i) => { const t = i / 60 * Math.PI * 2; return [s * 16 * Math.sin(t) ** 3 / 16, cy + s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16]; });
  { const outer = heartPts(4.4, 4.675).map(([x, y]) => [x, Math.max(y, 0)]), hole = heartPts(3.0, 4.95);
    const node = new THREE.Group(); const sx = (p) => p.map(([x, y]) => [x, y]);
    const front = makeCard(sx(outer).concat([]), { paint: (P) => { base(P, C.heart, { k: 0.1 }); P.layer((g) => { g.fillStyle = '#e4c4cb'; g.beginPath(); heartPts(3.8, 4.82).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); }, '#e4c4cb', { rim: 0.6 }); P.layer((g) => { for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; P2.motif.flower(g, Math.sin(a) * 3.55, 4.85 + Math.cos(a) * 3.25, 0.36, k % 2 ? '#f2ebe4' : '#d5c293', '#d2a29b'); } }, '#f2ebe4', { depth: 0.8 }); },
      holes: [hole], paper: H.paper, seed: 2101, back: kraftBack(3101), pxPerUnit: 60 });
    node.add(front);
    const strut = makeCard([[0, 0], [-2.2, 0], [0, 5]], { paint: strutPaint, paper: H.paper, seed: 2102, pxPerUnit: 30, back: false }); strut.rotation.y = -Math.PI / 2; strut.position.z = -0.1; node.add(strut);
    flats.push(H.popup(null, null, { node, height: 10, x: 0, z: -6.5, yaw: 0, level: true })); }
  // giant flowers on stems (tulips and daisies), in two arcs round the floor
  const flower = (r, kind, h, col) => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.stem); D.rect(g, -0.14, 0, 0.28, h * 0.75); D.ell(g, -0.6, h * 0.35, 0.7, 0.24, 0.5); D.ell(g, 0.6, h * 0.5, 0.7, 0.24, -0.5);
    if (kind === 'tulip') { g.fillStyle = ink(col); D.poly(g, [[-1.0, h * 0.72], [1.0, h * 0.72], [1.1, h * 0.95], [0.5, h * 0.88], [0, h], [-0.5, h * 0.88], [-1.1, h * 0.95]]); D.ell(g, 0, h * 0.74, 1.0, 0.5); g.fillStyle = ink(shade(col, 0.15)); D.poly(g, [[-0.4, h * 0.74], [0.4, h * 0.74], [0, h * 0.95]]); }
    else { g.fillStyle = ink(col); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; D.ell(g, Math.cos(a) * 0.95, h * 0.8 + Math.sin(a) * 0.95, 0.55, 0.3, a); } g.fillStyle = ink('#d5c293'); D.ell(g, 0, h * 0.8, 0.5, 0.5); g.fillStyle = ink('#b49967', 'print'); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28; D.ell(g, Math.cos(a) * 0.25, h * 0.8 + Math.sin(a) * 0.25, 0.06, 0.06); } }
  }, { w: 3.4, h: h + 0.6, name: `flower ${kind}` });
  for (let k = 0; k < 14; k++) {
    const side = k % 2 ? 1 : -1, j = Math.floor(k / 2), x = side * (6 + j * 1.6 + rnd() * 0.8), z = -9 + j * 2.4 + rnd() * 0.6, h = 5.5 + rnd() * 3.2;
    flats.push(flat(...flower(rnd, rnd() < 0.5 ? 'tulip' : 'daisy', h, C.petals[k % 5]), x, z, { yaw: -side * 0.25, res: 1.1 }));
  }
  // round topiaries, a tiered fountain as flats, lanterns on posts
  for (const [x, z, s] of [[-9.5, 3.8, 1.2], [10, 3.2, 1.1], [-3.5, -9.5, 0.9], [4, -9.8, 0.95]]) flats.push(flat(...K.bushArt(rnd, { w: 3.4 * s, h: 3.2 * s, col: '#5ba384', acc: ['#fcf7f5', '#eabed0'] }), x, z, { res: 1.2 }));
  flats.push(flat(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#d7dee5'); D.rect(g, -2.2, 0, 4.4, 1.0, 0.2); D.rect(g, -0.4, 0.9, 0.8, 1.5); D.ell(g, 0, 2.5, 1.5, 0.4); D.rect(g, -0.25, 2.5, 0.5, 1.0); D.ell(g, 0, 3.5, 0.8, 0.25);
    g.fillStyle = ink('#acc0ce', 'print'); D.ell(g, 0, 2.55, 1.2, 0.18); D.rect(g, -2.0, 0.6, 4.0, 0.25); g.fillStyle = ink('#f9fafd', 'print'); for (let k = 0; k < 6; k++) D.ell(g, -1.2 + k * 0.5, 1.6 + (k % 2) * 0.3, 0.06, 0.25); }, { w: 4.6, h: 4, name: 'fountain' }), -6.2, 1.2, { yaw: 0.3, res: 1.4 }));
  // the garden of lies round the floor: every piece a flat with a kraft back and a strut, like the stage
  const freeL = (x, z, m = 0) => Math.hypot(x / 1.2, z + 1) > 16 + m && pathDist(x, z) > 2.0 + m && x > -62 && x < 62 && z > -40 && z < 50;
  const rg = K.rnd(31);
  for (let gz = -38; gz <= 48; gz += 3.6) for (let gx = -60; gx <= 60; gx += 3.6) {
    const x = gx + (rg() - 0.5) * 2.4, z = gz + (rg() - 0.5) * 2.4, r = Math.hypot(x / 1.2, z + 1);
    if (!freeL(x, z, 0.4) || rg() < 0.22) continue;
    const t = rg();
    if (r < 23) { flats.push(flat(...flower(rg, rg() < 0.5 ? 'tulip' : 'daisy', 4 + rg() * 2.6, C.petals[Math.floor(rg() * 5)]), x, z, { yaw: Math.atan2(-x, -z) * 0.3, res: 0.9 })); continue; }
    if (r < 27) { flats.push(flat(...K.bushArt(rg, { w: 4.2 + rg() * 1.4, h: 1.9 + rg() * 0.4, col: ['#5ba384', '#6dab90', '#4e9776'][Math.floor(rg() * 3)], acc: ['#fcf7f5', '#eabed0'] }), x, z, { yaw: Math.atan2(x, z + 1) + Math.PI / 2, res: 0.9 })); continue; }
    if (t < 0.22) flats.push(flat(...K.treeArt(rg, { w: 5, h: 7 + rg() * 1.5, crown: ['#cba0b2', '#ddbec8', '#bd93a4'][Math.floor(rg() * 3)], acc: ['#f3ebee', '#d5c293'], trunk: '#7d5d68', blossom: ['#fcf5f7', '#e4c4cb', '#d5c293'] }), x, z, { res: 0.8 }));
    else if (t < 0.45) flats.push(flat(...K.bushArt(rg, { w: 2.8, h: 3.0 + rg() * 0.8, col: '#5ba384', acc: ['#fcf7f5', '#eabed0'] }), x, z, { res: 0.9 }));
    else if (t < 0.7) flats.push(flat(...flower(rg, rg() < 0.5 ? 'tulip' : 'daisy', 3.6 + rg() * 2.4, C.petals[Math.floor(rg() * 5)]), x, z, { res: 0.9 }));
    else if (t < 0.8) flats.push(flat(...K.lampArt({ h: 4.2, iron: '#895e74', pane: '#e4d0aa' }), x, z, { res: 1 }));
    else flats.push(flat(...K.bushArt(rg, { w: 4.6, h: 1.8, col: '#6dab90', acc: ['#eabed0', '#d7c480'] }), x, z, { res: 0.9 }));
  }
  // rose arches where the paths leave the floor and cross the ring
  const archArt = P2.drawnPiece((g, ink) => { g.fillStyle = ink('#c38b93'); g.beginPath(); g.moveTo(-2.4, 0); g.lineTo(-2.4, 3.2); g.arc(0, 3.2, 2.4, Math.PI, 0, false); g.lineTo(2.4, 0); g.lineTo(1.9, 0); g.lineTo(1.9, 3.2); g.arc(0, 3.2, 1.9, 0, Math.PI, true); g.lineTo(-1.9, 0); g.closePath(); g.fill();
    for (let k = 0; k < 14; k++) { const a = Math.PI - k / 13 * Math.PI, rx = Math.cos(a) * 2.15, ry = 3.2 + Math.sin(a) * 2.15; P2.motif.flower(g, rx, ry, 0.3, k % 2 ? '#f2ebe4' : '#d5c293', '#d2a29b'); }
    for (let k = 0; k < 4; k++) { P2.motif.flower(g, -2.15, 0.6 + k * 0.75, 0.26, '#e4c4cb', '#d2a29b'); P2.motif.flower(g, 2.15, 0.9 + k * 0.75, 0.26, '#f2ebe4', '#d2a29b'); } }, { w: 5.2, h: 6.0, name: 'rose arch' });
  for (const deg of [0, 90, 180, 270]) for (const rr of [18.5, 30]) { const a = deg * Math.PI / 180, x = Math.sin(a) * rr * 1.2 * (rr > 20 ? 1 : 0.85), z = -1 - Math.cos(a) * rr; flats.push(flat(...archArt, x, z, { yaw: -a, res: 1 })); }
  const lanterns = [];
  for (const [x, z] of [[-4.5, -3], [4.5, -3.2], [-8, -6], [8, -6.5], [-16, 6], [16, 5], [-24, -14], [24, -15], [0, 22], [-30, 14], [30, 12], [0, -28]]) {
    const o = K.hanging(H, [K.lampArt({ h: 1.6, iron: '#895e74', pane: '#e4d0aa' })[0].map(([px, py]) => [px * 1.2, py * 1.2]), (P) => { base(P, '#c38b93'); P.layer((g) => { g.fillStyle = '#d5c293'; D.rect(g, -0.4, 0.4, 0.8, 1.0, 0.2); }, '#d5c293'); P.glow((g) => D.rect(g, -0.4, 0.4, 0.8, 1.0, 0.2)); }], { x, z, y: 7.2, top: 40, seed: 80 + lanterns.length, ppu: 90, glow: 1.4 });
    if (lanterns.length < 4) H.lamp(x, 6.4, z, 0.7, 9); lanterns.push(o);
  }
  // the two of them: the dreamer (a paper model) and "you" (only a cut-out, flat, kraft behind)
  const dreamer = actor(H, 'dreamer', { x: -0.9, z: 0, yaw: Math.PI / 2 });
  const youArt = K.personArt('you', { h: 3.5 });
  const youNode = new THREE.Group();
  youNode.add(makeCard(youArt[0], { paint: youArt[1], paper: H.paper, seed: 2500, back: kraftBack(3500), pxPerUnit: 110 }));
  { const st = makeCard([[0, 0], [-1.0, 0], [0, 1.8]], { paint: strutPaint, paper: H.paper, seed: 2501, pxPerUnit: 40, back: false }); st.rotation.y = -Math.PI / 2; st.position.z = -0.06; youNode.add(st); }
  const youH = H.popup(null, null, { node: youNode, height: 3.6, x: 0.9, z: 0, yaw: -Math.PI / 2, level: true });
  // the paper aeroplane
  const plane = new THREE.Group(); H.scene.add(plane); plane.visible = false;
  for (const sd of [-1, 1]) { const w = makeCard([[0, 0], [0.9 * sd, -0.2], [0, 1.6]].map((p) => p), { paint: (P) => { base(P, '#f5f3ef', { k: 0.05 }); P.marks('hatch', { color: '#d5d9e0', alpha: 0.3, size: 0.06, width: 1 }); }, paper: H.paper, seed: 2600 + sd, pxPerUnit: 160, folds: [], contact: null, back: 'mirror', thickness: 0.03 }); w.rotation.x = -Math.PI / 2; w.rotation.y = sd * 0.25; plane.add(w); }
  // rain: thin streaks whose fall is a pure function of a 'rain clock' that can run backwards
  const RN = 2600, rainGeo = new THREE.PlaneGeometry(0.07, 1.6), rainMat = new THREE.MeshBasicMaterial({ color: '#d8dde7', transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
  const rain = new THREE.InstancedMesh(rainGeo, rainMat, RN); rain.frustumCulled = false; H.scene.add(rain);
  const rr = K.rnd(77), RS = Array.from({ length: RN }, () => [(rr() - 0.5) * 100, rr() * 18, (rr() - 0.5) * 80 + 2, 0.8 + rr() * 0.4]);
  const _o = new THREE.Object3D();
  const rainClock = (T) => { // seconds of rain run: forward 103.2 - 113.4, backward fast 113.6 - 116.6
    const fwd = clamp01((T - 103.2) / 10.2) * 10.2, back = clamp01((T - 113.6) / 3.0) * 3.0 * 3.2; return fwd - back; };
  const rainOn = (T) => sstep(103.0, 104.0, T) * (1 - sstep(116.0, 116.8, T));

  // ---- timeline ------------------------------------------------------------------------------------------------
  const cam = H.camera.position;
  const front = frontAt({ origin: [0, 0], t0: 96.35, speed: 4.4, wobble: 0.8 }), late = flats.filter((h) => front(h.x, h.z) > 101.6);
  const rv = sketchReveal(H, F, sheet, { at: front, cell: 4.4, flatOnly: late });
  const lanL1 = lanterns.map((o) => o.len);
  // the flats fall, nearest to the far camera (behind) first... they fall back toward it
  const fallOrder = flats.map((h, i) => [h, i]).sort((a, b) => a[0].z - b[0].z);
  const zMin = Math.min(...flats.map((h) => h.z)), zMax = Math.max(...flats.map((h) => h.z));
  at(102.4, () => { for (const h of flats) H.fold(h, false, (h.z - zMin) * 0.045); H.fold(youH, false, 1.0); });
  at(114.0, () => { for (const h of flats) H.fold(h, true, (zMax - h.z) * 0.03); H.fold(youH, true, 2.2); });
  const THROW = 109.7, LAND = 112.84, BACK0 = 114.2, BACK1 = 116.0;
  const hand = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _p = new THREE.Vector3();
  const pathAt = (u, out) => { const a = (1 - u) ** 2, b = 2 * u * (1 - u), c = u * u; return out.set(a * _a.x + b * _b.x + c * _c.x, a * _a.y + b * _b.y + c * _c.y, a * _a.z + b * _b.z + c * _c.z); };
  each((T, dt) => {
    const kR = sstep(102.6, 104.5, T) * (1 - sstep(114.4, 117.0, T));
    H.mixMood('stage', 'rain', kR);
    H.lampLights.forEach((Lt) => { Lt.intensity = 4 * 0.7 * (1 - 0.75 * kR); });
    lanterns.forEach((o, i) => { hangIn(o, T, rv.at(o.x, o.z) + 0.4, lanL1[i], { L0: 3 }); o.update(T, cam); o.card.userData.setGlow?.(1.4 * (1 - 0.6 * kR)); });
    // the dance: a slow turn round their middle, then still in the rain; spinning back at the rewind
    const turn = T < 102.4 ? (T - 95.94) * 0.55 : T < 114 ? (102.4 - 95.94) * 0.55 : (102.4 - 95.94) * 0.55 - (T - 114) * 1.6 * sstep(114, 114.6, T);
    const ang = Math.max(0.45, turn), r0 = 0.95;
    const dx = -Math.cos(ang) * r0, dz = Math.sin(ang) * r0;
    dreamer.place(dx, dz, Math.atan2(-dx, -dz));
    if (T < 102.4 || T > 116.4) dreamer.pose(POSE({ arms: [1.2, 1.2], spread: [0.2, 0.2], head: [-0.1, 0], y: Math.abs(Math.sin(T * 3.1)) * 0.05 }));
    else dreamer.pose(track([[102.4, POSE({ arms: [1.2, 1.2] })], [103.4, POSE({ arms: [0.2, 0.2], head: [0.4, 0] })], [108.4, POSE({ arms: [0.2, 0.3], head: [0.35, 0.3] })], [109.2, POSE({ arms: [0.2, 2.6], head: [-0.2, 0.3], lean: -0.1 })], [109.7, POSE({ arms: [0.3, 1.0], head: [-0.25, 0.3], lean: 0.2 })], [111, POSE({ arms: [0.2, 0.4], head: [-0.1, 0.4] })], [113.2, POSE({ arms: [0.2, 0.2], head: [0.45, 0.3] })], [115.8, POSE({ arms: [0.3, 2.4], head: [-0.2, 0.3] })], [116.4, POSE({ arms: [1.2, 1.2] })]])(T));
    if (T < 102.4 || T > 115) { youH.group.position.set(-dx, 0.02, -dz); youH.group.rotation.y = Math.atan2(dx, dz); }
    // the aeroplane: in the hand, thrown on a long arc into the puddle, then back again
    dreamer.doll.userData.arms[1].updateWorldMatrix(true, false); hand.set(0, -0.9, 0.2).applyMatrix4(dreamer.doll.userData.arms[1].matrixWorld);
    _a.copy(hand); _c.set(PUDDLE[0], 0.08, PUDDLE[1]); _b.set((_a.x + _c.x) / 2 + 3, 6.5, (_a.z + _c.z) / 2 - 2);
    let u = null;
    if (T > 108.6 && T < THROW) u = 0; else if (T >= THROW && T < LAND) u = sstep(0, 1, (T - THROW) / (LAND - THROW)) * 0.85 + 0.15 * ((T - THROW) / (LAND - THROW));
    else if (T >= LAND && T < BACK0) u = 1; else if (T >= BACK0 && T < BACK1) u = 1 - sstep(BACK0, BACK1, T); else if (T >= BACK1 && T < 116.5) u = 0;
    plane.visible = u !== null;
    if (u !== null) { pathAt(u, plane.position); pathAt(Math.min(1, u + 0.01), _p); if (u < 0.995) plane.lookAt(_p.x, _p.y, _p.z); plane.rotateX(Math.PI / 2); if (u >= 1) { plane.rotation.set(0, 0.6, 0.15); plane.position.y = 0.1; } }
    // the rain
    const rc = rainClock(T), on = rainOn(T); rain.count = on > 0.01 ? RN : 0; rainMat.opacity = 0.55 * on;
    if (rain.count) { for (let i = 0; i < RN; i++) { const [x, y0, z, sp] = RS[i]; const y = 18 - ((18 - y0 + rc * 13 * sp) % 18 + 18) % 18; _o.position.set(x + y * 0.08, y, z); _o.rotation.set(0, Math.atan2(cam.x - x, cam.z - z), 0.08); _o.updateMatrix(); rain.setMatrixAt(i, _o.matrix); } rain.instanceMatrix.needsUpdate = true; }
  });
  const dancers = [0, 2.2, 0];
  F.camera(cameraRig([
    // S14 the pencil garden opens into a pink garden of lies round the two of them dancing
    { t0: 95.94, t1: 102.08, a: { tgt: [0, 2, -2], az: -16, pitch: 44, dist: 86 }, b: { tgt: [0, 2.4, -1], az: -4, pitch: 32, dist: 66 }, ease: 'inout', focus: dancers, lens: { focusBand: 0.4, ramp: 0.34, maxBlur: 14 } },
    // S15 round the back: kraft and tape, "you" only a cut-out; the flats fall row by row, the rain comes
    { t0: 102.08, t1: 107.58, a: { tgt: [0, 2.4, -1], az: -4, pitch: 32, dist: 66 }, b: { tgt: [0, 2.0, -0.5], az: 168, pitch: 34, dist: 64 }, ease: 'inout', focus: dancers, lens: { focusBand: 0.4, ramp: 0.34, maxBlur: 14 } },
    // S16 the paper aeroplane across the rainy garden into the puddle
    { t0: 107.58, t1: 113.4, path: (e, T) => { const k = sstep(109.6, 112.6, T); return { tgt: lerp3([-0.6, 2.2, 0.4], [PUDDLE[0] - 0.4, 0.8, PUDDLE[1] - 0.4], k), az: lerp(168, 128, e), pitch: lerp(34, 38, e), dist: lerp(62, 56, k) }; }, ease: 'lin', focus: (T) => (T < 109.7 ? [-0.6, 2.4, 0.4] : [plane.position.x, plane.position.y, plane.position.z]), lens: { focusBand: 0.38, ramp: 0.34, maxBlur: 15 } },
    // S17 everything runs backwards and the lie is whole and lovely again
    { t0: 113.4, t1: 118.4, path: (e, T) => { const k = sstep(114.2, 116.0, T); return { tgt: lerp3([PUDDLE[0] - 0.4, 0.8, PUDDLE[1] - 0.4], [0, 2.6, -1], k), az: lerp(128, -6, sstep(0.1, 0.85, e)), pitch: lerp(38, 32, sstep(0.1, 0.85, e)), dist: lerp(56, 72, e) }; }, ease: 'lin', focus: (T) => (T < 114.6 ? [PUDDLE[0], 0.3, PUDDLE[1]] : dancers), lens: { focusBand: 0.4, ramp: 0.34, maxBlur: 14 } },
  ], { fov: 26 }));
  H.start();
}
