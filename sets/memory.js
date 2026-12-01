/*
 * SET: MEMORY (79.97 - 89.36 s). The photograph comes alive: a golden-hour meadow, a blossom tree on a low hill, the
 * two of them on a checked picnic blanket, a kite on a string, petals and butterflies. On the word for what was lost,
 * "you" folds down flat; the kite's string slips and it drifts up out of reach; the memory folds away from its edges
 * in while the gold drains to dusk blue.
 *
 * PAPER SPEC
 * BRIEF    a remembered summer evening, warm, soft, a little too perfect; must: the photo's own composition, the loss
 * PALETTE  meadow ochre-green #c2b676 / washes #b8ad6a #cfc286 #a9a868; hills sage #8fa874 / #a8bc84; blossom #f0a8b8
 *          + cream #f6e2d0 on a plum crown #7a4a6a; blanket red #d8576a + cream; kite teal #3f8a8a + coral; leak amber
 * LIGHT    golden: key #ffc890 low from the left (28 up), cool fill, amber shadows; fading to a violet dusk
 * LENS     fov 26, pitch 10 (the photo's own eye level, hills close the top) -> 60, band 0.32, blur 16
 * LIFE     petals falling, butterflies at the flowers, a few birds
 */
import { createHarness, MOODS } from '../harness.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { P2, THREE, L, BAR, film, hangIn, cameraRig, track, POSE, shade, rgba, base, sstep, lerp, lerp3, clamp01, starPts } from '../mv/core.js';
import * as K from '../mv/props.js';
import { actor } from '../mv/doll.js';
import { sketchReveal, frontAt } from '../mv/reveal.js';

export default async function memory(ctx) {
  const D = P2.draw2;
  const C = { ground: '#c2b676', wash: ['#b8ad6a', '#cfc286', '#a9a868', '#c6b878'], path: '#e9d9a8', hill: ['#8fa874', '#a8bc84', '#9cb07a'], crown: '#7a4a6a' };
  const moods = { ...MOODS,
    gold: { key: '#ffc890', ki: 3.3, dir: [-0.85, 0.5, 0.45], fill: '#b9bcd8', fi: 0.85, sky: '#ffe6c8', skyG: '#8a7a70', si: 0.45, leak: '#8f5034', wrap: 0.3, glow: 0.6, lamp: 0,
      post: { exposure: 0.9, tint: [1.02, 0.99, 0.98], saturation: 1.0, haze: '#e8c090', hazeStart: 30, hazeEnd: 110, hazeAmount: 0.35, vignette: 0.08, vignetteColor: '#2a170b', shadowTint: '#3a200c', aoTint: '#5a3214' } },
    fade: { key: '#a898d0', ki: 1.6, dir: [-0.85, 0.5, 0.45], fill: '#6a64a8', fi: 0.8, sky: '#8a7ab8', skyG: '#3a3050', si: 0.8, leak: '#4a3a7a', wrap: 0.35, glow: 0.3, lamp: 0,
      post: { exposure: 0.95, tint: [0.99, 0.98, 1.03], saturation: 0.8, haze: '#3a3468', hazeStart: 20, hazeEnd: 80, hazeAmount: 0.7, vignette: 0.2, vignetteColor: '#0e0a24', shadowTint: '#1a1440', aoTint: '#1a1440' } } };
  const H = createHarness({ bounds: { x0: -60, x1: 60, z0: -60, z1: 40 }, ground: C.ground, stock: '#f7f0e2',
    view: { pitch: 40, dist: 30, target: [0, 1.5, -2], fov: 26 }, light: { keyDir: [-0.85, 0.5, 0.45], shadowExtent: 40, distance: 110, mapSize: 4096, leak: '#8f5034', maxPenumbra: 0.9 },
    lens: { focusBand: 0.32, ramp: 0.3, maxBlur: 16, greenDesat: 0.2 }, moods, mood: 'gold', autoOpen: false, roam: true, crossTurn: 40 });
  const F = film(H, ctx), { at, each } = F;
  const popup = (pts, paint, o = {}) => H.popup(pts, paint, o);
  const TREE = [2.6, -3.2], PICNIC = [-0.6, -0.4];
  const lane = P2.pathLine([[-30, 22], [-18, 12], [-8, 8], [4, 6], [14, 2], [26, -6], [38, -16]]);

  const sheet = H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, drifts }) => {
    washes(C.wash);
    torn(bandOf(lane.pts, 1.3), shade(C.path, -0.12)); torn(bandOf(lane.pts, 1.05), C.path);
    // the checked blanket
    g.save(); g.translate(X(PICNIC[0]), Z(PICNIC[1])); g.rotate(-0.25);
    g.fillStyle = '#f6eed8'; g.fillRect(-2.0 * ppu, -1.4 * ppu, 4.0 * ppu, 2.8 * ppu);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2 === 0) { g.fillStyle = '#d8576a'; g.fillRect((-2 + i * 0.5) * ppu, (-1.4 + j * (2.8 / 6)) * ppu, 0.5 * ppu, (2.8 / 6) * ppu); }
    g.restore();
    drifts((x, y) => { const t = rnd(); if (t < 0.6) { g.strokeStyle = rgba(rnd() < 0.5 ? '#8a9a58' : '#a8b070', 0.75); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 5 - rnd() * 5); g.stroke(); }
      else { g.fillStyle = ['#f6e8d0', '#f0a8b8', '#e47a6a', '#f2c75a'][Math.floor(rnd() * 4)]; for (let q = 0; q < 5; q++) { const a = q / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(a) * 2.2, y + Math.sin(a) * 2.2, 1.7, 0, 7); g.fill(); } } }, { n: 22000 });
  });
  let rnd = K.rnd(81);
  const risers = [];
  const add = (h, x, z) => { h.rx = x; h.rz = z; risers.push(h); return h; };
  const free = (x, z, m = 0) => lane.dist(x, z) > 2.6 + m && Math.hypot(x - TREE[0], z - TREE[1]) > 5 + m && Math.hypot(x - PICNIC[0], z - PICNIC[1]) > 3.5 + m;
  // the low hill under the tree (nested sails), the blossom tree, far hills and a ferris wheel against them
  for (let k = 0; k < 3; k++) add(popup(...K.hillArt(rnd, { w: 18 - k * 3, h: 3.2 - k * 0.8, col: shade(C.hill[k], 0), crest: shade(C.hill[k], 0.14), marks: '#c8d0a0', bumps: 1 }), { x: TREE[0] + 1, z: TREE[1] - 4.5 + k * 1.4, yaw: 0, res: 0.9 }), TREE[0], TREE[1] - 4);
  const tree = add(popup(...K.treeArt(K.rnd(4321), { w: 8.2, h: 10.4, crown: C.crown, acc: ['#f0a8b8', '#f6e2d0'], trunk: '#5a3a3a', blossom: ['#f6e8d6', '#f0a8b8', '#f2c75a'], leaves: 26 }), { x: TREE[0], z: TREE[1], cross: true, sway: 0.35, res: 1.8 }), TREE[0], TREE[1]);
  for (let k = 0; k < 3; k++) for (let j = 0; j < 4; j++) add(popup(...K.hillArt(rnd, { w: 30 + rnd() * 8, h: 10 - k * 2.4 + rnd() * 1.5, col: shade(['#6f8a6a', '#7f9a74', '#8faa7c'][k], 0), crest: shade(['#86a07a', '#94ac84', '#a4bc8c'][k], 0), marks: '#c8d0a0', bumps: 2 }), { x: -45 + j * 30 + k * 8, z: -38 + k * 4, yaw: (rnd() - 0.5) * 0.1, res: 0.5 }), -45 + j * 30, -38);
  const fw = K.wheelArt({ R: 4.2 });
  const wheelG = new THREE.Group(); wheelG.add(makeCard(fw.stand[0], { paint: fw.stand[1], paper: H.paper, seed: 700, pxPerUnit: 40 }));
  const wax = new THREE.Group(); wax.position.set(0, 4.2 * 1.12, 0.15); wheelG.add(wax); wax.add(makeCard(fw.wheel[0], { paint: fw.wheel[1], holes: fw.wheel[2], paper: H.paper, seed: 701, pxPerUnit: 40, folds: [], back: 'mirror' }));
  add(popup(null, null, { node: wheelG, height: 9, x: -14, z: -26, yaw: 0.15, level: true }), -14, -26);
  // the picnic: a basket, a cake stand of cut paper, cups; a bicycle leaning by the lane
  const basket = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#b8864a'); D.rect(gg, -0.6, 0, 1.2, 0.7, 0.1); gg.fillStyle = ink('#8a5a2e'); D.rect(gg, -0.65, 0.62, 1.3, 0.14, 0.05); gg.fillStyle = ink('#8a5a2e', 'print'); for (let i = 0; i < 4; i++) D.rect(gg, -0.6, 0.1 + i * 0.14, 1.2, 0.04);
    gg.fillStyle = ink('#d8576a'); D.ell(gg, 0.25, 0.86, 0.2, 0.14); gg.fillStyle = ink('#f6eed8'); D.ell(gg, -0.2, 0.84, 0.16, 0.12); }, { w: 1.4, h: 1.05, name: 'basket' });
  add(popup(...basket, { x: PICNIC[0] + 1.4, z: PICNIC[1] + 0.8, yaw: -0.3, scale: 1.2, res: 2 }), PICNIC[0], PICNIC[1]);
  const bike = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#3d4f86'); for (const x of [-0.9, 0.9]) { gg.beginPath(); gg.arc(x, 0.55, 0.55, 0, 7); gg.arc(x, 0.55, 0.45, 0, 7, true); gg.fill(); }
    D.poly(gg, [[-0.9, 0.5], [-0.1, 0.5], [0.45, 1.25], [0.55, 1.2], [0.05, 0.55], [0.9, 0.6], [0.95, 0.5], [-0.05, 0.45]]); D.poly(gg, [[-0.9, 0.55], [-0.3, 1.25], [-0.2, 1.2], [-0.8, 0.5]]); D.rect(gg, -0.45, 1.2, 0.4, 0.1, 0.04); D.rect(gg, 0.4, 1.2, 0.06, 0.4); D.rect(gg, 0.3, 1.55, 0.4, 0.08, 0.03);
    gg.fillStyle = ink('#f2c75a'); D.rect(gg, 0.62, 1.15, 0.36, 0.26, 0.06); }, { w: 2.4, h: 1.75, name: 'bike' });
  add(popup(...bike, { x: TREE[0] + 4.6, z: TREE[1] + 1.4, yaw: -0.25, scale: 1.5, res: 1.8 }), TREE[0], TREE[1]);
  // groups of flowers, bushes, tufts, fences round the meadow
  for (let gz = -24; gz <= 22; gz += 3.4) for (let gx = -30; gx <= 30; gx += 3.4) {
    const x = gx + (rnd() - 0.5) * 2.6, z = gz + (rnd() - 0.5) * 2.6;
    if (!free(x, z, 0.4) || rnd() < 0.3) continue;
    const t = rnd(), art = t < 0.35 ? K.flowerBedArt(rnd, { w: 2 + rnd(), h: 0.9, col: '#6f8a4a', petals: ['#f6e8d0', '#f0a8b8', '#e47a6a', '#f2c75a'] })
      : t < 0.6 ? K.bushArt(rnd, { w: 2.6 + rnd(), h: 1.4 + rnd() * 0.5, col: ['#6a8a4a', '#7a9a52', '#5f7f48'][Math.floor(rnd() * 3)], acc: ['#f6e8d0', '#f0a8b8'] })
      : t < 0.85 ? K.tuftArt(rnd, { w: 1.6, h: 1.3, col: '#8a9a58' }) : K.treeArt(rnd, { w: 4.4, h: 6.2, crown: ['#6a8a4a', '#7a6a8a'][Math.floor(rnd() * 2)], acc: ['#a8c47a', '#f0d9a8'], trunk: '#5a4030', blossom: rnd() < 0.5 ? ['#f6e8d6', '#f0a8b8', '#f2c75a'] : null });
    add(popup(...art, { x, z, cross: t >= 0.85, sway: 0.5, res: Math.hypot(x, z) < 12 ? 1.5 : 1 }), x, z);
  }
  for (const [x, z, yaw] of [[-9, 4.5, 0.4], [9.5, 8.5, -0.2], [12, -10, -0.35]]) add(popup(...K.fenceArt({ w: 5, h: 1.3, n: 7, wood: '#c8b088' }), { x, z, yaw, res: 1.3 }), x, z);
  // the kite on its string (the string ties at "you"'s hand), hanging in the golden air
  const kiteArt = [[[0, 0], [0.9, 1.2], [0, 2.6], [-0.9, 1.2]], (P) => { base(P, '#3f8a8a', { k: 0.1 }); P.layer((gg) => { gg.fillStyle = '#e47a6a'; D.poly(gg, [[0, 0], [0.9, 1.2], [0, 1.2]]); D.poly(gg, [[0, 2.6], [-0.9, 1.2], [0, 1.2]]); }, '#e47a6a'); P.draw((gg) => { gg.strokeStyle = '#f6eed8'; gg.lineWidth = 0.05; gg.beginPath(); gg.moveTo(0, 0); gg.lineTo(0, 2.6); gg.moveTo(-0.9, 1.2); gg.lineTo(0.9, 1.2); gg.stroke(); }); }];
  const kite = K.hanging(H, kiteArt, { x: -5, z: -9, y: 12, top: 60, seed: 5, ppu: 80, glow: 0 });
  // the string: a thin card strip from the kite down to the hand, re-laid every frame
  const strGeo = new THREE.CylinderGeometry(0.02, 0.02, 1, 4, 1, true).translate(0, 0.5, 0);
  const str = new THREE.Mesh(strGeo, new THREE.MeshLambertMaterial({ color: '#f6eed8' })); H.scene.add(str);
  const tail = Array.from({ length: 4 }, (_, i) => { const m = makeCard([[-0.22, 0], [0.22, 0], [0, 0.5]], { paint: (P) => base(P, i % 2 ? '#f2c75a' : '#e47a6a'), paper: H.paper, seed: 40 + i, pxPerUnit: 80, folds: [], contact: null, back: 'mirror' }); m.castShadow = false; H.scene.add(m); return m; });
  // the two of them on the blanket
  const dreamer = actor(H, 'dreamer', { x: PICNIC[0] - 0.9, z: PICNIC[1] + 0.2, yaw: 0.35 });
  const you = actor(H, 'you', { x: PICNIC[0] + 0.9, z: PICNIC[1] - 0.2, yaw: -0.35 });

  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 9, wind: [0.9, 0.35], box: { w: 12, d: 10, h: 4.5 } });
  life.fallers({ count: 90, cut: 'petal', colors: ['#f6e2d6', '#f0b8c8', '#f6eed8'], size: [0.12, 0.2], fall: [0.4, 0.8], sway: 0.6, land: 4.5 });
  life.flyers({ count: 6, size: 0.09, colors: ['#fff6e0', '#f6c64a', '#ef8a3c'], anchors: [[-6, -7], [7, -6], [-9, -10], [10, -12]], roam: 1.6, day: 1, night: 0 });
  life.flock({ size: 5, every: 9, cross: 8, height: 9, span: 50, colors: ['#5a4a3a'], day: 1, night: 0 });
  life.reset(H.target); H.onStep((t, dt) => life.update(dt, H.target)); H.onRestart(() => life.reset(H.target));

  const cam = H.camera.position, _h = new THREE.Vector3(), _k = new THREE.Vector3();
  const rv = sketchReveal(H, F, sheet, { at: frontAt({ origin: PICNIC, t0: 80.4, speed: 4, wobble: 0.6 }), cell: 3.6, unAt: (x, z) => 85.4 + Math.max(0, 2.8 - Math.hypot(x - PICNIC[0], z - PICNIC[1]) * 0.07) + 1.0 });
  const RISE = rv.at(PICNIC[0], PICNIC[1]);
  const kiteL1 = kite.len;
  at(L.v2b_lost - 0.1, () => H.fold(you.h, false));
  // the memory folds away from its edges in (far and wide first), the tree and the dreamer last
  at(85.4, () => { for (const h of risers) { const d = Math.hypot(h.rx - PICNIC[0], h.rz - PICNIC[1]); H.fold(h, false, Math.max(0, 2.8 - d * 0.07)); } });
  at(88.2, () => H.fold(dreamer.h, false));
  const sitP = (o = {}) => POSE({ sit: 1, legs: [1.5, 1.4], arms: [0.4, 0.4], ...o });
  each((T) => {
    const kF = sstep(85.0, 89.2, T);
    H.mixMood('gold', 'fade', kF);
    wax.rotation.z = -(T - 79.97) * 0.25;
    // the dreamer: sitting beside "you", turns to her; she is gone; stands; looks up after the kite
    dreamer.place(PICNIC[0] - 0.9, PICNIC[1] + 0.2, lerp(0.35, 0.9, sstep(82.2, 82.9, T)) * (T < 84.4 ? 1 : 1));
    dreamer.pose(track([[79.9, sitP({ head: [-0.25, 0.1] })], [81.6, sitP({ head: [-0.3, 0.2], arms: [0.5, 0.9] })], [82.8, sitP({ head: [0, 0.5], arms: [0.4, 0.7] })], [83.4, sitP({ head: [0.2, 0.5], arms: [0.4, 1.2] })],
      [84.3, sitP({ head: [0.1, 0.2], arms: [0.4, 0.5] })], [85.0, POSE({ arms: [0.3, 0.3], head: [-0.2, 0] })], [86.2, POSE({ arms: [0.6, 2.4], head: [-0.6, 0], spread: [0, 0.2] })], [87.4, POSE({ arms: [0.4, 2.8], head: [-0.7, 0.1] })], [88.2, POSE({ arms: [0.2, 0.6], head: [0.2, 0] })]])(T));
    you.place(PICNIC[0] + 0.9, PICNIC[1] - 0.2, lerp(-0.35, -0.9, sstep(81.8, 82.6, T)));
    you.pose(track([[79.9, sitP({ arms: [0.4, 2.3], head: [-0.4, -0.1] })], [81.8, sitP({ arms: [0.4, 2.2], head: [-0.35, -0.2] })], [82.6, sitP({ arms: [0.6, 1.6], head: [0, -0.4] })]])(T));
    // the kite: tied to her hand, then loose, drifting up and away
    const loose = sstep(83.0, 83.3, T), up = sstep(83.2, 88.4, T);
    if (T < 83.1) hangIn(kite, T, rv.at(-5, -9) + 0.6, kiteL1, { L0: 30, dur: 1.4 }); else kite.setLen(lerp(kiteL1, 30, up * up));
    kite.group.position.x = lerp(-5, 6, up); kite.update(T, cam);
    const kiteOn = T > RISE + 1.2 && you.h.p > 0.85; str.visible = kiteOn || loose >= 1; tail.forEach((m) => (m.visible = T > RISE + 1.0));
    kite.card.getWorldPosition(_k);
    you.doll.userData.arms[1].updateWorldMatrix(true, false); _h.set(0, -0.8, 0.1).applyMatrix4(you.doll.userData.arms[1].matrixWorld);
    if (loose < 1) { const L2 = _k.distanceTo(_h); str.position.copy(_h); str.scale.set(1, L2, 1); str.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), _k.clone().sub(_h).normalize()); }
    else { str.position.copy(_k); str.scale.set(1, 3 + up * 2, 1); str.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.3, -1, 0.1).normalize()); }
    tail.forEach((m, i) => { m.position.set(_k.x + Math.sin(T * 3 + i) * 0.25, _k.y - 0.6 - i * 0.55, _k.z); m.rotation.set(0, Math.atan2(cam.x - m.position.x, cam.z - m.position.z), Math.sin(T * 4 + i) * 0.4); });
  });
  const mid = [PICNIC[0] + 0.3, 1.6, PICNIC[1]];
  F.camera(cameraRig([
    { t0: 79.97, t1: 83.86, a: { tgt: [PICNIC[0] + 1.2, 1.4, PICNIC[1] - 1.6], az: 0, pitch: 46, dist: 17 }, b: { tgt: [PICNIC[0] + 0.6, 2.4, PICNIC[1] - 0.6], az: 10, pitch: 15, dist: 11.5 }, ease: 'inout', focus: mid, lens: { focusBand: 0.34, ramp: 0.3, maxBlur: 16 } },
    { t0: 83.86, t1: 89.5, a: { tgt: [PICNIC[0], 2.4, PICNIC[1]], az: -18, pitch: 22, dist: 12 }, b: { tgt: [PICNIC[0], 1.4, PICNIC[1] - 2], az: -6, pitch: 62, dist: 34 }, ease: 'inout', focus: (T, e) => lerp3([PICNIC[0] - 0.9, 2.4, PICNIC[1] + 0.2], [PICNIC[0] - 0.9, 1.4, PICNIC[1] + 0.2], e), lens: { focusBand: 0.34, ramp: 0.32, maxBlur: 16 } },
  ], { fov: 26 }));
  H.start();
}
