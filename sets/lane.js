/*
 * SET: LANE (71.94 - 95.94 s, verse 2). A golden autumn countryside seen from high up: a winding cream road through
 * stubble and wheat fields, autumn woods, farmhouses, a windmill, a ferris wheel on the far hills, and giant photo frames
 * standing along the road like signs, each one a memory. He walks the road; the world colours in round him and the
 * frames he passes stand up. Under a blossom tree beside the road "you" sits on a picnic blanket; he sits with her; on the
 * word for what was lost she folds down flat and her kite drifts away. He walks on, and behind him the frames fall, the
 * pieces fold flat and the colour drains back to pencil, until only the ground under his feet still has its colour.
 *
 * PAPER SPEC
 * BRIEF    a remembered autumn, golden and wide; memory, loss, trying to forget; must: the frames, the picnic, the loss,
 *          the world going back to pencil behind him
 * PALETTE  ground ochre-olive #b2a98d / washes #aba286 #bcb397 #a59c82; wheat #c4b68d, stubble #bbad8e, ploughed
 *          #9d8e79; road cream #e0d9c8 / edge #c3bba8; crowns rust #b4836c, amber #bb9c71, brick #a76e5d, gold #c4af7e;
 *          walls cream #e9e3d6, barn red #a7685d; frames cream #f3f0e9; leak amber #986f5d
 * LIGHT    golden: key #e8d0b8 low from the left (~30 up), cool fill; fading to a violet dusk at the end
 * LENS     fov 26, pitch 30-56, dist 54-88, band 0.36-0.42, blur 13-16
 * LIFE     falling leaves, butterflies, a flock crossing
 */
import { createHarness, MOODS } from '../harness.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { P2, THREE, L, film, hangIn, cameraRig, track, POSE, shade, rgba, base, sstep, lerp, lerp3, clamp01 } from '../mv/core.js';
import * as K from '../mv/props.js';
import { actor, pathOf } from '../mv/doll.js';
import { sketchReveal, frontAt } from '../mv/reveal.js';

export default async function lane(ctx) {
  const D = P2.draw2;
  const C = { ground: '#b8c29c', wash: ['#b2bb95', '#c2cba8', '#acb58f', '#bdc6a2'], wheat: '#ddcb95', stubble: '#ddd0a9', plough: '#c7a88f', road: '#faf9f1', roadEdge: '#e0d6c3',
    crowns: ['#d79d80', '#d7b380', '#cd877e', '#d7c480', '#cc9e74'], acc: [['#e2c6a4', '#ede6c7'], ['#e4cfaa', '#c8867c'], ['#daa78b', '#ece5c2'], ['#ece5c2', '#d79d80'], ['#debc99', '#f5f2e1']],
    walls: ['#fcfaf5', '#f9f3ed', '#f5ebe0', '#ca877d'], roofs: ['#798ebc', '#56a0a0', '#c4847b', '#8d8dc1'], hill: ['#a5b689', '#b2c093', '#beca9f'] };
  const moods = { ...MOODS,
    gold: { key: '#f0e4d2', ki: 3.4, dir: [-0.85, 0.62, 0.45], fill: '#d6ddeb', fi: 1.10, sky: '#f8fafd', skyG: '#a3a98e', si: 0.5, leak: '#a9776c', wrap: 0.3, glow: 0.6, lamp: 0,
      post: { exposure: 0.98, tint: [1.0, 1.0, 1.0], saturation: 0.93, contrast: 0.98, haze: '#edf1f5', hazeStart: 75, hazeEnd: 230, hazeAmount: 0.15, vignette: 0.03, vignetteColor: '#412e36', shadowTint: '#65475e', aoTint: '#714e59' } },
    fade: { key: '#bab3cc', ki: 1.7, dir: [-0.85, 0.55, 0.45], fill: '#8d8aa8', fi: 0.98, sky: '#a29bb6', skyG: '#59516a', si: 0.8, leak: '#695e89', wrap: 0.35, glow: 0.3, lamp: 0,
      post: { exposure: 0.95, tint: [0.99, 0.98, 1.03], saturation: 0.82, haze: '#5c577c', hazeStart: 60, hazeEnd: 200, hazeAmount: 0.6, vignette: 0.18, vignetteColor: '#211b40', shadowTint: '#2d2757', aoTint: '#2d2757' } } };
  const H = createHarness({ bounds: { x0: -80, x1: 82, z0: -64, z1: 52 }, ground: C.ground, stock: '#fbfbf9',
    view: { pitch: 40, dist: 66, target: [-8, 1.5, 8], fov: 26 }, light: { keyDir: [-0.85, 0.55, 0.45], shadowExtent: 62, distance: 120, mapSize: 4096, leak: '#986f5d', maxPenumbra: 1.0 },
    lens: { focusBand: 0.38, ramp: 0.34, maxBlur: 15, greenDesat: 0 }, moods, mood: 'gold', autoOpen: false, roam: true, crossTurn: 40 });
  const F = film(H, ctx), { at, each } = F;
  const popup = (pts, paint, o = {}) => H.popup(pts, paint, o);

  // ---- the plan ----------------------------------------------------------------------------------------------------
  const ROADP = [[-66, 42], [-52, 32], [-38, 24], [-26, 19], [-14, 13.6], [-2, 6], [8, 1], [18, -4], [28, -8.5], [38, -14], [48, -22], [58, -32], [70, -46]];
  const road = P2.pathLine(ROADP), roadW = pathOf(ROADP);
  const PICNIC = [-5.6, 1.4], TREE = [-2.0, -2.6];
  // his walk: along the road to the picnic, sit, then on along the road
  const sOf = (x, z) => { let best = 0, bd = 1e9; for (let s = 0; s < roadW.total; s += 0.25) { const [px, pz] = roadW.at(s); const d = Math.hypot(px - x, pz - z); if (d < bd) { bd = d; best = s; } } return best; };
  const S_START = sOf(-15, 14), S_TURN = sOf(-5, 7.6), S_END = sOf(22, -6);
  const SEAT = [PICNIC[0] - 1.0, PICNIC[1] + 0.3], YOU_SEAT = [PICNIC[0] + 0.9, PICNIC[1] - 0.2];
  const W0 = 72.2, W1 = 76.9, SIT0 = 77.1, UP0 = 84.2, W2 = 84.9, W3 = 95.6;
  const turnPt = roadW.at(S_TURN);
  const toSeat = pathOf([[turnPt[0], turnPt[1]], [SEAT[0] + 0.2, SEAT[1] + 1.4], SEAT]);
  const back = pathOf([SEAT, [SEAT[0] + 0.9, SEAT[1] + 2.4], roadW.at(S_TURN + 3.2).slice(0, 2)]);
  const S_BACK = S_TURN + 3.2;
  const walker = (T) => {             // [x, z, yaw, distance walked or null]
    if (T < W0) { const [x, z, y] = roadW.at(S_START); return [x, z, y, null]; }
    if (T < W1) {
      const u = sstep(W0, W1, T), first = S_TURN - S_START, total = first + toSeat.total, d = u * total;
      if (d < first) { const [x, z, y] = roadW.at(S_START + d); return [x, z, y, d]; }
      const [x, z, y] = toSeat.at(d - first); return [x, z, y, d];
    }
    if (T < W2) return [SEAT[0], SEAT[1], 0.35, null];
    const u = sstep(W2, W3, T), first = back.total, total = first + (S_END - S_BACK), d = u * total;
    if (d < first) { const [x, z, y] = back.at(d); return [x, z, y, d]; }
    const [x, z, y] = roadW.at(S_BACK + d - first); return [x, z, y, d];
  };
  const FIELDS = [   // printed fields: [cx, cz, w, d, angle, kind]
    [-44, 4, 22, 14, 0.5, 'wheat'], [-30, -10, 18, 12, 0.35, 'plough'], [-12, -22, 22, 12, 0.2, 'stubble'], [12, -24, 20, 13, -0.1, 'wheat'],
    [30, -30, 18, 12, -0.3, 'plough'], [-50, 46, 20, 10, 0.6, 'stubble'], [16, 22, 22, 13, 0.4, 'plough'], [36, 12, 18, 14, 0.25, 'wheat'],
    [56, -6, 16, 12, 0.1, 'stubble'], [-26, 38, 18, 10, 0.5, 'wheat'], [62, 20, 16, 12, 0.3, 'plough'], [-64, 14, 14, 12, 0.4, 'plough'],
  ];
  const inField = (x, z) => FIELDS.some(([cx, cz, w, d, a]) => { const dx = x - cx, dz = z - cz, u = dx * Math.cos(a) + dz * Math.sin(a), v = -dx * Math.sin(a) + dz * Math.cos(a); return Math.abs(u) < w / 2 + 0.5 && Math.abs(v) < d / 2 + 0.5; });
  const FRAMES = [[-30, 25.6, 'tree'], [-20, 12.6, 'wheel'], [-9.5, 14.4, 'sea'], [4, 6.6, 'bike'], [12, -5.6, 'star'], [22, -2.0, 'tree'], [32, -14, 'sea'], [42, -13.6, 'wheel'], [-40, 28.6, 'bike']];
  const keep = [[PICNIC[0], PICNIC[1], 4.6], [TREE[0], TREE[1], 5.2], [-34, -36, 7], [26, 34, 5]];
  for (const [x, z] of FRAMES) keep.push([x, z, 2.6]);
  const free = (x, z, m = 0) => road.dist(x, z) > 2.9 + m && keep.every(([kx, kz, r]) => Math.hypot(x - kx, z - kz) > r + m);

  // ---- the printed ground ------------------------------------------------------------------------------------------
  const sheet = H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, drifts }) => {
    washes(C.wash);
    for (const [cx, cz, w, d, a, kind] of FIELDS) {
      const ca = Math.cos(a), sa = Math.sin(a), corner = (u, v) => [cx + u * ca - v * sa, cz + u * sa + v * ca];
      const poly = []; for (let i = 0; i < 24; i++) { const t = i / 24 * 4, side = Math.floor(t), f = t - side, j = (rnd() - 0.5) * 0.5;
        const [u, v] = [[-w / 2 + f * w, -d / 2 + j], [w / 2 + j, -d / 2 + f * d], [w / 2 - f * w, d / 2 + j], [-w / 2 + j, d / 2 - f * d]][side]; poly.push(corner(u, v)); }
      const col = kind === 'wheat' ? C.wheat : kind === 'plough' ? C.plough : C.stubble;
      torn(poly, col, 'rgba(246,236,200,0.45)');
      // furrows / stalk rows across the field
      g.save(); g.beginPath(); poly.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.closePath(); g.clip();
      g.strokeStyle = rgba(shade(col, kind === 'plough' ? -0.25 : -0.14), 0.75); g.lineWidth = (kind === 'plough' ? 0.32 : 0.16) * ppu;
      for (let v = -d / 2; v <= d / 2; v += kind === 'plough' ? 1.0 : 0.7) { const [x0, z0] = corner(-w / 2 - 1, v), [x1, z1] = corner(w / 2 + 1, v); g.beginPath(); g.moveTo(X(x0), Z(z0)); g.lineTo(X(x1), Z(z1)); g.stroke(); }
      g.restore();
    }
    torn(bandOf(road.pts, 1.85), C.roadEdge); torn(bandOf(road.pts, 1.5), C.road, 'rgba(255,250,236,0.5)');
    // the picnic blanket (red and cream checks)
    g.save(); g.translate(X(PICNIC[0]), Z(PICNIC[1])); g.rotate(-0.25);
    g.fillStyle = '#f2eee4'; g.fillRect(-2.0 * ppu, -1.4 * ppu, 4.0 * ppu, 2.8 * ppu);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2 === 0) { g.fillStyle = '#c38b93'; g.fillRect((-2 + i * 0.5) * ppu, (-1.4 + j * (2.8 / 6)) * ppu, 0.5 * ppu, (2.8 / 6) * ppu); }
    g.restore();
    // a pond under the far hills
    const pond = Array.from({ length: 30 }, (_, i) => { const a = i / 30 * Math.PI * 2; return [26 + Math.cos(a) * 4.6, 34 + Math.sin(a) * 3.0]; });
    torn(pond.map(([x, z]) => [26 + (x - 26) * 1.12, 34 + (z - 34) * 1.12]), '#e0d9c8'); torn(pond, '#9ba9b6', 'rgba(255,250,236,0.5)');
    drifts((x, y) => { const t = rnd(); if (t < 0.6) { g.strokeStyle = rgba(rnd() < 0.5 ? '#95956c' : '#aca589', 0.75); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 5 - rnd() * 5); g.stroke(); }
      else { g.fillStyle = ['#c4987e', '#b4836c', '#d5c096', '#a76e5d'][Math.floor(rnd() * 4)]; g.beginPath(); g.ellipse(x, y, 2.6, 1.4, rnd() * 3, 0, 7); g.fill(); } }, { n: 20000 });
  });

  // ---- pieces --------------------------------------------------------------------------------------------------------
  let rnd = K.rnd(181);
  const risers = [];
  const add = (h, x, z) => { h.rx = x; h.rz = z; risers.push(h); return h; };
  // far hills and a sky flat close the top of the low shots
  popup(...K.skyArt(rnd, { w: 200, h: 46, top: '#aac8dc', low: '#f0f7fa', cloud: '#ffffff', star: '#f7f2e6', stars: 0 }), { x: 0, z: -62, yaw: 0, res: 0.35, effects: 0 });
  for (let k = 0; k < 3; k++) for (let j = 0; j < 6; j++) add(popup(...K.hillArt(rnd, { w: 32 + rnd() * 10, h: 11 - k * 2.6 + rnd() * 2, col: shade(C.hill[k], -0.05), crest: shade(C.hill[k], 0.12), marks: '#d0c8b0', bumps: 2 }), { x: -78 + j * 32 + k * 9, z: -54 + k * 4.5, yaw: (rnd() - 0.5) * 0.1, res: 0.5 }), -78 + j * 32, -54);
  // the ferris wheel and a windmill on the far side
  { const fw = K.wheelArt({ R: 5.4 }), g = new THREE.Group(); g.add(makeCard(fw.stand[0], { paint: fw.stand[1], paper: H.paper, seed: 700, pxPerUnit: 34 }));
    const ax = new THREE.Group(); ax.position.set(0, 5.4 * 1.12, 0.15); g.add(ax); ax.add(makeCard(fw.wheel[0], { paint: fw.wheel[1], holes: fw.wheel[2], paper: H.paper, seed: 701, pxPerUnit: 34, folds: [], back: 'mirror' }));
    add(popup(null, null, { node: g, height: 12, x: -34, z: -36, yaw: 0.2, level: true }), -34, -36); var wheelAx = ax; }
  { const body = prismFold(P2.shape.ngon(6, 1.6), { h: 7, roof: 'pyramid', roofH: 2.2, center: true, paper: H.paper, seed: 720, print: H.cardOpts(26, 34, 1, null, 1),
      paints: { wall: (P) => { base(P, '#e9e3d6'); P.marks('brick', { color: '#c4b9a8', alpha: 0.4, size: 0.1, density: 0.6 }); P.layer((gg) => { gg.fillStyle = '#757580'; D.rect(gg, -0.3, 0, 0.6, 1.4, 0.2); }, '#757580'); }, roof: (P) => base(P, '#89695e') } });
    const sails = new THREE.Group(); sails.position.set(0, 7.2, 1.7); body.add(sails);
    const sailArt = P2.drawnPiece((gg, ink) => { for (let k = 0; k < 4; k++) { gg.save(); gg.rotate(k * Math.PI / 2); gg.fillStyle = ink('#947563'); D.rect(gg, -0.12, 0, 0.24, 4.2); gg.fillStyle = ink('#f3f0e9'); D.rect(gg, 0.12, 1.0, 1.0, 3.0); gg.restore(); } gg.fillStyle = ink('#725950'); D.ell(gg, 0, 0, 0.4, 0.4); }, { w: 9, h: 9, name: 'sails' });
    const sm = makeCard(sailArt[0], { paint: sailArt[1], paper: H.paper, seed: 721, pxPerUnit: 40, folds: [], back: 'mirror' }); sm.position.y = -4.5; const sp = new THREE.Group(); sp.add(sm); sails.add(sp);
    add(popup(null, null, { node: body, height: 11, x: 26, z: 34, yaw: 0.3, level: true }), 26, 34); var mill = sp; }
  // farmhouses and a barn
  const FARMS = [[-46, 18, 0.4, 0], [-22, 30, 0.3, 1], [8, 18, 0.1, 3], [30, 4, -0.1, 0], [46, -2, -0.2, 2], [-36, -20, 0.3, 1], [2, -30, 0.05, 3], [50, -36, -0.25, 0], [-58, 30, 0.5, 2], [60, 8, -0.2, 1]];
  FARMS.forEach(([x, z, yaw, pi], i) => {
    const w = 4.6 + (pi === 3 ? 1.2 : 0), d = 3.8, wallH = pi === 3 ? 4.4 : 3.4, roofH = 2.4;
    const node = K.makeHouse(H, x, z, { w, d, wallH, roofH, seed: 900 + i * 7, colors: { wall: C.walls[pi], roof: C.roofs[(pi + i) % 4], shutter: '#747e69', door: '#7d5b53', flower: '#c4987e' } });
    add(popup(null, null, { node, height: wallH + roofH, x, z, yaw, level: true }), x, z);
    keep.push([x, z - 1, 4.2]);
    add(popup(...K.fenceArt({ w: 5, h: 1.2, n: 7, wood: '#b6ac9b' }), { x: x + 3.4, z: z + 2.4, yaw: yaw + 0.4, res: 1 }), x, z);
  });
  // the blossom tree and the picnic: a basket, a bicycle against the tree, a kite on a string from her hand
  add(popup(...K.treeArt(K.rnd(4321), { w: 8.6, h: 10.8, crown: '#8a6b80', acc: ['#e4c4cb', '#f0e7df'], trunk: '#715a5a', blossom: ['#f1eae3', '#e4c4cb', '#d5c293'], leaves: 26 }), { x: TREE[0], z: TREE[1], cross: true, sway: 0.35, res: 1.6 }), TREE[0], TREE[1]);
  const basket = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#ad977c'); D.rect(gg, -0.6, 0, 1.2, 0.7, 0.1); gg.fillStyle = ink('#947457'); D.rect(gg, -0.65, 0.62, 1.3, 0.14, 0.05); gg.fillStyle = ink('#947457', 'print'); for (let i = 0; i < 4; i++) D.rect(gg, -0.6, 0.1 + i * 0.14, 1.2, 0.04);
    gg.fillStyle = ink('#c38b93'); D.ell(gg, 0.25, 0.86, 0.2, 0.14); gg.fillStyle = ink('#f2eee4'); D.ell(gg, -0.2, 0.84, 0.16, 0.12); }, { w: 1.4, h: 1.05, name: 'basket' });
  add(popup(...basket, { x: PICNIC[0] + 1.6, z: PICNIC[1] + 0.9, yaw: -0.3, scale: 1.3, res: 1.6 }), PICNIC[0], PICNIC[1]);
  const bike = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#626e92'); for (const x of [-0.9, 0.9]) { gg.beginPath(); gg.arc(x, 0.55, 0.55, 0, 7); gg.arc(x, 0.55, 0.45, 0, 7, true); gg.fill(); }
    D.poly(gg, [[-0.9, 0.5], [-0.1, 0.5], [0.45, 1.25], [0.55, 1.2], [0.05, 0.55], [0.9, 0.6], [0.95, 0.5], [-0.05, 0.45]]); D.poly(gg, [[-0.9, 0.55], [-0.3, 1.25], [-0.2, 1.2], [-0.8, 0.5]]); D.rect(gg, -0.45, 1.2, 0.4, 0.1, 0.04); D.rect(gg, 0.4, 1.2, 0.06, 0.4); D.rect(gg, 0.3, 1.55, 0.4, 0.08, 0.03);
    gg.fillStyle = ink('#d5c293'); D.rect(gg, 0.62, 1.15, 0.36, 0.26, 0.06); }, { w: 2.4, h: 1.75, name: 'bike' });
  add(popup(...bike, { x: TREE[0] + 4.2, z: TREE[1] + 1.8, yaw: -0.25, scale: 1.6, res: 1.6 }), TREE[0], TREE[1]);
  const kiteArt = [[[0, 0], [0.9, 1.2], [0, 2.6], [-0.9, 1.2]], (P) => { base(P, '#649494', { k: 0.1 }); P.layer((gg) => { gg.fillStyle = '#cfa19a'; D.poly(gg, [[0, 0], [0.9, 1.2], [0, 1.2]]); D.poly(gg, [[0, 2.6], [-0.9, 1.2], [0, 1.2]]); }, '#cfa19a'); }];
  const KITE = [PICNIC[0] - 3, -6];
  const kite = K.hanging(H, kiteArt, { x: KITE[0], z: KITE[1], y: 13, top: 60, seed: 5, ppu: 70, glow: 0 });
  const strGeo = new THREE.CylinderGeometry(0.03, 0.03, 1, 4, 1, true).translate(0, 0.5, 0);
  const str = new THREE.Mesh(strGeo, new THREE.MeshLambertMaterial({ color: '#f2eee4' })); H.scene.add(str);
  // the photo frames along the road: big polaroids standing like signs, facing the road
  const frames = FRAMES.map(([x, z, kind], i) => {
    const [fp, fpaint] = K.photoArt({ w: 3.4, h: 4.0, kind, tape: false });
    const s = sOf(x, z), [rx, rz] = roadW.at(s), yaw = Math.atan2(rx - x, rz - z) * 0.6 + 0.25;
    return add(popup(fp, fpaint, { x, z, yaw, res: 1.3, level: true }), x, z);
  });
  // the fill: autumn woods, hedges, haystacks, groups of small pieces; trees thin out over the fields
  const hay = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#c4b48d'); gg.beginPath(); gg.moveTo(-1.3, 0); gg.quadraticCurveTo(-1.4, 1.8, 0, 1.9); gg.quadraticCurveTo(1.4, 1.8, 1.3, 0); gg.closePath(); gg.fill();
    gg.strokeStyle = ink('#a9956c', 'print'); gg.lineWidth = 0.08; for (let k = 0; k < 5; k++) { gg.beginPath(); gg.moveTo(-1.1 + k * 0.1, 0.3 + k * 0.3); gg.quadraticCurveTo(0, 0.5 + k * 0.32, 1.1 - k * 0.1, 0.3 + k * 0.3); gg.stroke(); } }, { w: 2.8, h: 2.0, name: 'haystack' });
  const lush = (x, z) => 0.5 + 0.28 * Math.sin(x * 0.09 + 0.8) * Math.sin(z * 0.12 + 2.1) + 0.16 * Math.sin(x * 0.21 - z * 0.15 + 1.2);
  const placed = [];
  for (let gz = -46; gz <= 48; gz += 3.8) for (let gx = -76; gx <= 78; gx += 3.8) {
    const x = gx + (rnd() - 0.5) * 2.8, z = gz + (rnd() - 0.5) * 2.8;
    if (!free(x, z, 0.6) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.0)) continue;
    const field = inField(x, z), l = lush(x, z);
    if (field) { if (rnd() < 0.14) { placed.push([x, z]); add(popup(...hay, { x, z, scale: 0.9 + rnd() * 0.3, res: 1 }), x, z); } continue; }
    if (l > 0.5 && rnd() < 0.85) {
      placed.push([x, z]); const ci = Math.floor(rnd() * 5);
      if (rnd() < 0.8) add(popup(...K.treeArt(rnd, { w: 4.6 + rnd() * 1.4, h: 6.4 + rnd() * 1.8, crown: C.crowns[ci], acc: C.acc[ci], trunk: '#71594e' }), { x, z, cross: true, sway: 0.45 }), x, z);
      else add(popup(...K.cypressArt(rnd, { w: 2.0, h: 6 + rnd() * 2, col: '#6b9461', acc: '#cbce9d', trunk: '#655249' }), { x, z, cross: true, sway: 0.3 }), x, z);
      continue;
    }
    if (l < 0.34) continue;
    placed.push([x, z]);
    const n = 2 + Math.floor(rnd() * 2);
    for (let k = 0; k < n; k++) {
      const kx = x + (rnd() - 0.5) * 2.4, kz = z + (rnd() - 0.5) * 2.0, t = rnd();
      if (!free(kx, kz, 0.2) || inField(kx, kz)) continue;
      const art = t < 0.4 ? K.bushArt(rnd, { w: 2.4 + rnd(), h: 1.3 + rnd() * 0.5, col: ['#c69175', '#b4996c', '#cda47e'][Math.floor(rnd() * 3)], acc: ['#deca99', '#d89e84'] })
        : t < 0.7 ? K.tuftArt(rnd, { w: 1.5 + rnd() * 0.6, h: 1.2 + rnd() * 0.5, col: '#98a577' })
        : t < 0.85 ? K.flowerBedArt(rnd, { w: 2 + rnd(), h: 0.9, col: '#89895e', petals: ['#d5c096', '#c4987e', '#f0eadf'] })
        : K.rockArt(rnd, { w: 1.4 + rnd(), h: 0.8 + rnd() * 0.5, col: '#b0ada6', cap: rnd() < 0.5 ? '#9e9571' : null });
      add(popup(...art, { x: kx, z: kz, sway: t < 0.7 ? 0.5 : 0 }), kx, kz);
    }
  }
  // the two of them
  const dreamer = actor(H, 'dreamer', { x: roadW.at(S_START)[0], z: roadW.at(S_START)[1], yaw: roadW.at(S_START)[2] });
  const you = actor(H, 'you', { x: YOU_SEAT[0], z: YOU_SEAT[1], yaw: -0.35 });

  // ---- life ------------------------------------------------------------------------------------------------------------
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 19, wind: [1.0, 0.35], box: { w: 30, d: 24, h: 8 } });
  life.fallers({ count: 140, cut: 'leaf', colors: ['#bc956f', '#b47c67', '#c9b180', '#a76e5d'], size: [0.22, 0.34], fall: [0.6, 1.1], sway: 0.6, land: 9 });
  life.flyers({ count: 8, size: 0.12, colors: ['#f9f5eb', '#d4c089', '#cda17f'], anchors: [[-8, 4], [4, -2], [-16, 10], [12, -8]], roam: 3, day: 1, night: 0 });
  life.flock({ size: 7, every: 8, cross: 14, height: 14, span: 80, colors: ['#71665a'], day: 1, night: 0 });
  life.reset(H.target); H.onStep((t, dt) => life.update(dt, H.target)); H.onRestart(() => life.reset(H.target));

  // ---- the reveal: it follows him down the road; behind him the world goes back to pencil ------------------------------
  const walkS = []; for (let t = W0; t <= W3; t += 0.25) { const [x, z] = walker(t); walkS.push([t, x, z]); }
  const BEHIND = roadW.at(sOf(-60, 38));
  const unAt = (x, z) => 89.7 + Math.hypot(x - BEHIND[0], z - BEHIND[1]) * 0.088;
  const rv = sketchReveal(H, F, sheet, { at: frontAt({ origin: walker(W0).slice(0, 2), t0: 72.3, speed: 2.8, path: walkS, R: 10, ahead: 0.5, wobble: 1.0 }), cell: 4.8,
    keepUp: [dreamer.h], ignore: [you.h], unAt });
  // "you" appears with her ground, sitting on the blanket
  at(F.FROM, () => { you.h.reset(0); you.h.group.visible = false; dreamer.h.reset(1); });
  at(rv.at(YOU_SEAT[0], YOU_SEAT[1]) + 0.3, () => { you.h.group.visible = true; H.fold(you.h, true); });
  at(L.v2b_lost - 0.1, () => H.fold(you.h, false));
  // trying to forget: behind him the frames fall first, then everything else folds flat, far to near
  for (const h of frames) at(unAt(h.rx, h.rz) - 0.9, () => H.fold(h, false));
  for (const h of risers) if (!frames.includes(h)) at(unAt(h.rx, h.rz) - 0.5, () => H.fold(h, false));

  const cam = H.camera.position, _h = new THREE.Vector3(), _k = new THREE.Vector3();
  const kiteL1 = kite.len;
  const sitP = (o = {}) => POSE({ sit: 1, legs: [1.5, 1.4], arms: [0.4, 0.4], ...o });
  const dPose = track([[SIT0, sitP({ head: [-0.25, 0.1] })], [79.5, sitP({ head: [-0.3, 0.2], arms: [0.5, 0.9] })], [82.6, sitP({ head: [0, 0.5], arms: [0.4, 0.7] })], [83.3, sitP({ head: [0.2, 0.5], arms: [0.4, 1.2] })],
    [84.1, sitP({ head: [0.1, 0.2], arms: [0.4, 0.5] })], [84.8, POSE({ arms: [0.3, 0.3], head: [-0.2, 0] })]]);
  each((T) => {
    H.mixMood('gold', 'fade', sstep(89.8, 95.8, T));
    wheelAx.rotation.z = -(T - 71.9) * 0.2; mill.rotation.z = -(T - 71.9) * 0.6;
    // him: down the road, onto the blanket beside her, up again and on down the road
    const [x, z, yaw, d] = walker(T);
    if (T >= W1 && T < W2) { dreamer.place(SEAT[0], SEAT[1], lerp(yaw, 0.35, sstep(W1, SIT0, T)) + lerp(0, 0.55, sstep(82.2, 82.9, T))); dreamer.pose(T < SIT0 + 0.6 ? track([[W1, POSE({ arms: [0.3, 0.3] })], [SIT0 + 0.6, sitP({ head: [-0.25, 0.1] })]])(T) : dPose(T)); }
    else { dreamer.place(x, z, yaw); if (d !== null) dreamer.stride(d / 1.3, T < W1 ? sstep(W0, W0 + 0.5, T) * (1 - sstep(W1 - 0.4, W1, T)) : sstep(W2, W2 + 0.5, T) * (1 - sstep(W3 - 0.4, W3, T))); else dreamer.pose(POSE({ arms: [0.2, 0.2] })); }
    you.place(YOU_SEAT[0], YOU_SEAT[1], lerp(-0.35, -0.9, sstep(81.8, 82.6, T)));
    you.pose(track([[71.9, sitP({ arms: [0.4, 2.3], head: [-0.4, -0.1] })], [81.8, sitP({ arms: [0.4, 2.2], head: [-0.35, -0.2] })], [82.6, sitP({ arms: [0.6, 1.6], head: [0, -0.4] })]])(T));
    // the kite: tied to her hand, then loose, drifting up and away
    const loose = sstep(83.0, 83.3, T), up = sstep(83.2, 89.4, T);
    if (T < 83.1) hangIn(kite, T, rv.at(KITE[0], KITE[1]) + 0.6, kiteL1, { L0: 30, dur: 1.4 }); else kite.setLen(lerp(kiteL1, 40, up * up));
    kite.group.position.x = lerp(KITE[0], KITE[0] + 14, up); kite.update(T, cam);
    const kiteOn = you.h.group.visible && you.h.p > 0.85;
    kite.card.getWorldPosition(_k);
    you.doll.userData.arms[1].updateWorldMatrix(true, false); _h.set(0, -0.8, 0.1).applyMatrix4(you.doll.userData.arms[1].matrixWorld);
    str.visible = (kiteOn && loose < 1) || (loose >= 1 && up < 0.9);
    if (loose < 1) { const L2 = _k.distanceTo(_h); str.position.copy(_h); str.scale.set(1, L2, 1); str.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), _k.clone().sub(_h).normalize()); }
    else { str.position.copy(_k); str.scale.set(1, 4 + up * 3, 1); str.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.3, -1, 0.1).normalize()); }
  });
  const dNow = () => [dreamer.x, 1.6, dreamer.z], pic = [PICNIC[0] + 0.4, 1.8, PICNIC[1] + 0.4];
  F.camera(cameraRig([
    // S10 down the road; the world colours in round him and the frames stand up as he passes
    { t0: 71.94, t1: 77.38, path: (e, T) => ({ tgt: lerp3(dNow(), pic, sstep(0.6, 1, e)), az: lerp(-38, -26, e), pitch: lerp(40, 36, e), dist: lerp(68, 62, e) }), ease: 'lin', focus: dNow, lens: { focusBand: 0.38, ramp: 0.34, maxBlur: 15 } },
    // S11 on the blanket beside her; then she is gone
    { t0: 77.38, t1: 83.86, a: { tgt: pic, az: -26, pitch: 34, dist: 58 }, b: { tgt: pic, az: -10, pitch: 30, dist: 54 }, ease: 'sine', focus: pic, lens: { focusBand: 0.36, ramp: 0.32, maxBlur: 15 } },
    // S12 the leaves come down, the kite drifts off, he walks on
    { t0: 83.86, t1: 89.36, path: (e, T) => ({ tgt: lerp3(pic, dNow(), sstep(0.15, 0.7, e)), az: lerp(-10, 22, e), pitch: lerp(30, 36, e), dist: lerp(54, 64, e) }), ease: 'inout', focus: dNow, lens: { focusBand: 0.38, ramp: 0.34, maxBlur: 15 } },
    // S13 trying to forget: high and wide, the world behind him folds and goes back to pencil
    { t0: 89.36, t1: 96.0, path: (e, T) => ({ tgt: lerp3(dNow(), [4, 1.5, 2], 0.4), az: lerp(16, -6, e), pitch: lerp(46, 54, e), dist: lerp(80, 88, e) }), ease: 'inout', focus: dNow, lens: { focusBand: 0.42, ramp: 0.36, maxBlur: 13 } },
  ], { fov: 26 }));
  H.start();
}
