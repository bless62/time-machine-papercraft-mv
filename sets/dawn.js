/*
 * SECTION 7 · DAWN AND GOODBYE (166.64 - 225.88 s, storyboard v5 scenes 29-34). Present: first light, then morning.
 * He reaches the lone tree, slides down its trunk into the grass and closes his eyes; opens them again, takes out the
 * photo and holds it up to the last star. She is there beside him, drawn in pencil; they watch the sky before sunrise,
 * she touches his hair, smiles, and folds back into the page, leaving a small flower. He puts the photo into the hollow
 * of the tree, pins the flower on his chest and walks down the hill; halfway down he stops and faces the sun as it comes
 * up, takes a breath, and goes on into the waking town: smoke from the chimneys, birds, the baker turning his sign to
 * "open", the paper boy on his bicycle, a dog and its walker, laundry going up on the line, a grandfather on a bench.
 * A girl's balloon slips away; he jumps, catches it, gives it back, and smiles for the first time. The camera rises over
 * the town; the world goes back to pencil from its edges, every piece folds flat, and the book closes under its cover.
 *
 * LAYOUT  the lone tree on its hill at the origin (front toward +z, the camera's side); the path runs east down to the
 *         town; the street along x 14 .. 58 at z ~4.5 with two rows of houses on its north side (all facing +z), the
 *         washing line, the bench and the lamps on its south side; the sun comes up in the north-east (62, -58).
 */
import { createHarness, MOODS } from '../harness.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { P2, THREE, film, cameraRig, track, POSE, shade, sstep, lerp, clamp01, clearView } from '../mv/core.js';
import * as K from '../mv/props.js';
import { actor, pathOf } from '../mv/doll.js';
import { sketchReveal, frontAt } from '../mv/reveal.js';
import { building } from '../mv/town.js';
import { card, photoArt } from '../mv/kit.js';
import { solidWorld } from '../mv/solid.js';
import { FOLK, folkActor, handAt, pencilize, faceKit, loneTree, flowerArt, dewTuftArt, balloonArt, strand, makeDog, makeBike, lineArt, garmentArt, openSign, breadStandArt, coverArt } from '../mv/dawn-kit.js';

const PI = Math.PI;
const EASE_OUT = (u) => 1 - (1 - u) ** 3;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** a flat puppet seen edge-on is a line: keep its yaw out of the profile zone (60-120 deg between its front and the camera) */
function noProfile(yaw, x, z, cam) {
  const toCam = Math.atan2(cam.x - x, cam.z - z), d = wrap(yaw - toCam), ad = Math.abs(d), lim = PI / 3;
  if (ad <= lim || ad >= PI - lim) return yaw;
  return toCam + Math.sign(d) * (ad < PI / 2 ? lim : PI - lim);
}

export default async function dawn(ctx) {
  const moods = {
    ...MOODS,
    predawn: { key: '#e8d0e4', ki: 2.1, dir: [0.85, 0.3, -0.4], fill: '#a8acd8', fi: 1.25, sky: '#b8a8d8', skyG: '#6a6488', si: 0.9, leak: '#7a6aa8', wrap: 0.42, glow: 1.3, lamp: 2,
      post: { exposure: 1.04, tint: [1.0, 0.98, 1.03], saturation: 1.1, contrast: 1.0, haze: '#b8a8d4', hazeStart: 70, hazeEnd: 230, hazeAmount: 0.3, vignette: 0.07, vignetteColor: '#2a2448', shadowTint: '#4a3e78', aoTint: '#4a3e78' } },
    sunrise: { key: '#ffcaa0', ki: 3.0, dir: [0.75, 0.3, -0.6], fill: '#d8c0d0', fi: 1.15, sky: '#f8c8b0', skyG: '#9a7a86', si: 0.7, leak: '#b8705e', wrap: 0.36, glow: 0.8, lamp: 0,
      post: { exposure: 1.0, tint: [1.05, 0.99, 0.95], saturation: 1.15, contrast: 1.02, haze: '#f4c0a8', hazeStart: 70, hazeEnd: 230, hazeAmount: 0.3, vignette: 0.06, vignetteColor: '#4a2a28', shadowTint: '#6a3c48', aoTint: '#7a4a52' } },
    morning: { key: '#fff4e4', ki: 3.3, dir: [0.7, 0.8, 0.4], fill: '#e4ecf6', fi: 1.08, sky: '#e8f2fb', skyG: '#a8b4a2', si: 0.5, leak: '#6a86a8', wrap: 0.3, glow: 0.3, lamp: 0,
      post: { exposure: 0.98, tint: [1.0, 1.0, 1.0], saturation: 1.12, contrast: 1.02, haze: '#e4ecf4', hazeStart: 70, hazeEnd: 230, hazeAmount: 0.2, vignette: 0.03, vignetteColor: '#233452', shadowTint: '#455972', aoTint: '#51617a' } },
  };
  const H = createHarness({ bounds: { x0: -70, x1: 70, z0: -75, z1: 75 }, ground: '#9cb793', stock: '#fbf8f2',
    view: { pitch: 30, dist: 30, target: [0, 1, 0], fov: 42 }, light: { keyDir: [0.85, 0.3, -0.4], shadowExtent: 70, distance: 160, mapSize: 4096, leak: '#7a6aa8' },
    lens: { focusBand: 0.46, ramp: 0.34, maxBlur: 12, greenDesat: 0, aoTint: '#4a3e78', haze: '#c8b4d8' }, moods, mood: 'predawn', autoOpen: false, roam: true, crossTurn: 40 });
  const F = film(H, ctx);
  const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: 1, ...o });
  const STREET = [[14, 6], [24, 4], [34, 4.5], [44, 4], [58, 5]];
  const DOWN = [[0.2, 1.6], [1.6, 2.6], [5, 4.2], [7.5, 4.9], [9, 5.2], [13, 5.8], [18.4, 5.0]];
  const SUN = [62, -58];

  // ---- the printed ground: a green hill and meadow with dew and flowers, the path down, the cobbled street ------------------------
  const sheet = H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, drifts }) => {
    washes(['#97b38e', '#a3bf99', '#8fab88', '#abc4a2', '#99b490']);
    torn(Array.from({ length: 40 }, (_, i) => { const a = i / 40 * PI * 2; return [Math.cos(a) * 12, -1 + Math.sin(a) * 9]; }), '#b3c9a5', 'rgba(240,248,230,0.45)');
    torn(bandOf(DOWN, 0.8), '#e7edd8');
    torn(bandOf(STREET, 2.0), '#d9d0be'); torn(bandOf(STREET, 1.7), '#f5f1e8');
    for (let i = 0; i < 300; i++) { const t = rnd(), sg = Math.floor(t * (STREET.length - 1)), u = t * (STREET.length - 1) - sg, x = lerp(STREET[sg][0], STREET[sg + 1][0], u), z = lerp(STREET[sg][1], STREET[sg + 1][1], u) + (rnd() - 0.5) * 3;
      g.fillStyle = ['#e6dfcf', '#d4cbb8', '#efe9dc'][i % 3]; g.beginPath(); g.ellipse(X(x), Z(z), 0.2 * ppu, 0.14 * ppu, rnd() * 3, 0, 7); g.fill(); }
    drifts((x, y) => { const t = rnd(); if (t < 0.7) { g.strokeStyle = `rgba(${rnd() < 0.5 ? '124,141,125' : '166,177,160'},0.7)`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 5 - rnd() * 5); g.stroke(); }
      else { g.fillStyle = ['#fbf3e6', '#f6cfd9', '#f6e3a3'][Math.floor(rnd() * 3)]; for (let q = 0; q < 5; q++) { const a = q / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(a) * 2.2, y + Math.sin(a) * 2.2, 1.6, 0, 7); g.fill(); } } }, { n: 15000 });
  });

  // ---- 1. the lone tree with its hollow and the carved heart; dew in the grass; low hills behind -----------------------------------
  const lt = loneTree(H, { seed: 4242, initials: ['Z', 'S'] });
  popup(null, null, { node: lt.node, height: lt.height, x: 0, z: 0, yaw: 0, level: true });
  const rnd = K.rnd(7701);
  for (let i = 0; i < 16; i++) { const a = rnd() * PI * 2, r = 3.2 + rnd() * 6; const x = Math.cos(a) * r, z = -1 + Math.sin(a) * r * 0.8; if (z > 0.8 && Math.abs(x) < 2.6) continue;
    popup(...dewTuftArt(rnd, { w: 1.2 + rnd() * 0.6, h: 0.9 + rnd() * 0.4 }), { x, z, sway: 0.5, res: 1.3 }); }
  for (let k = 0; k < 3; k++) popup(...K.hillArt(rnd, { w: 26 - k * 5, h: 3.4 - k * 0.9, col: shade('#7fae7a', k * 0.1), crest: shade('#a8c89a', k * 0.08), bumps: 1 }), { x: -2 - k * 0.6, z: -6 + k * 1.6, yaw: 0, res: 1.0 });
  const photoInHollow = card(H, photoArt({ w: 0.36, h: 0.42 }), { ppu: 300 });
  photoInHollow.position.set(lt.hollow[0], lt.hollow[1] - 0.2, lt.hollow[2] - 0.12); photoInHollow.visible = false; lt.node.add(photoInHollow);
  const FLOWER = [0.2, 2.45];
  const flower = popup(...flowerArt(1.0), { x: FLOWER[0], z: FLOWER[1], level: true, res: 2.0 });

  // ---- 2. the town: two rows of houses and shops north of the street (all facing the camera), the line, a bench, lamps --------------
  const pals = [{ wall: '#fbf3e6', roof: '#d9705f', accent: '#e0766a', door: '#b07a58' }, { wall: '#e3eefb', roof: '#6f86d6', accent: '#5ea6a0' }, { wall: '#f9e3e3', roof: '#c977a6', accent: '#7fb08a' },
    { wall: '#f3e6c6', roof: '#3fb0a6', wall2: '#e3eefb', roof2: '#c977a6' }, { wall: '#e2f3ea', roof: '#e0a35a', accent: '#e0766a' }, { wall: '#c97a62', roof: '#3c3f63', accent: '#e9c46a' }, { wall: '#f4e8f6', roof: '#8a7fd0' },
    { wall: '#fbf3e6', roof: '#5ea6a0' }, { wall: '#fdeccf', roof: '#b4664a', accent: '#5ea6a0' }];
  const houses = [];
  [[24, -2, 'bakery'], [31, -2.6, 'balcony'], [38, -2.2, 'florist'], [45, -2.8, 'twin'], [52, -2.0, 'cottage'], [27.5, -10.5, 'townhouse'], [34.8, -11, 'tower'], [42, -10.4, 'modern'], [49.5, -10.8, 'books']].forEach(([x, z, kind], i) => {
    const b = building(H, x, z, kind, { seed: 7800 + i * 13, pal: pals[i] });
    houses.push({ h: popup(null, null, { node: b.node, height: b.height, x, z, yaw: 0, level: true }), node: b.node, x, z, height: b.height });
  });
  const BAKERY = [24, -2];
  const sign = openSign(H); sign.position.set(BAKERY[0] + 1.25, 1.55, BAKERY[1] + 1.86); H.scene.add(sign);
  popup(...breadStandArt(), { x: BAKERY[0] - 1.6, z: BAKERY[1] + 2.7, level: true, res: 1.6 });
  const LINE = [41, 8.4];
  popup(...lineArt({ w: 4.4, h: 2.1 }), { x: LINE[0], z: LINE[1], yaw: 0, level: true, res: 1.4 });
  const garments = [['shirt', '#e0766a'], ['dress', '#a8d8f0'], ['towel', '#f6d36a'], ['shirt', '#c6e6b0'], ['sock', '#f2a9b6']].map(([kind, col], i) => {
    const p = new THREE.Group(); p.position.set(LINE[0] - 1.7 + i * 0.85, 2.04 - 0.1 * (1 - ((i - 2) / 2.6) ** 2), LINE[1] + 0.03); H.scene.add(p);
    const m = card(H, garmentArt(kind, col), { ppu: 140 }); m.position.y = -0.68; p.add(m); p.visible = false; return p; });
  popup(...K.benchArt({ wood: '#b07a58' }), { x: 33, z: 8.2, yaw: 0, level: true, res: 1.4 });
  for (const x of [20, 30, 40, 50]) popup(...K.lampArt({ h: 3.6 }), { x, z: 1.4, cross: true, res: 1.2 });
  for (const [x, z] of [[28, 8.6], [36.5, 9.2], [47, 8.2], [22, 9]]) popup(...K.flowerBedArt(rnd, { w: 2.6, h: 0.9 }), { x, z, res: 1.4 });
  for (let i = 0; i < 26; i++) { const x = -34 + rnd() * 100, z = -42 + rnd() * 82; if (Math.hypot(x, z + 1) < 13 || (x > 12 && x < 60 && z > -16 && z < 12)) continue;
    popup(...(rnd() < 0.5 ? K.treeArt(rnd, { w: 5, h: 7, crown: ['#58956b', '#659f78', '#528a74'][i % 3], acc: ['#b9d0a0', '#e5d9af'], trunk: '#71594e', blossom: rnd() < 0.3 ? ['#fbeef2', '#f6cfd9', '#f6e0a6'] : null }) : K.bushArt(rnd, { w: 2.4, h: 1.3, col: '#61956c', acc: ['#e7e1cf', '#f2a9b6'] })), { x, z, cross: rnd() < 0.5, sway: 0.5 }); }
  // the sky (a night sky, then a morning sky that stands up in front of it), far hills, the sun on its stick, the last star
  const far = [popup(...K.skyArt(rnd, { w: 420, h: 80, top: '#6a64a8', low: '#c8a8d0', cloud: '#d8b8d8', star: '#fff3c0', stars: 60 }), { x: 50, z: -72, yaw: 0, res: 0.25, effects: 0 })];
  const daySky = popup(...K.skyArt(K.rnd(515), { w: 420, h: 78, top: '#bfe0f6', low: '#fbe8dc', cloud: '#ffffff', star: '#ffffff', stars: 0 }), { x: 50, z: -70, yaw: 0, res: 0.25, effects: 0 }); far.push(daySky);
  for (let k = 0; k < 3; k++) for (let j = 0; j < 10; j++) far.push(popup(...K.hillArt(rnd, { w: 46, h: 13 - k * 3.5, col: ['#8a7aa8', '#9a8ab8', '#aa9ac8'][k], crest: ['#b0a0c8', '#c0b0d4', '#d0c0e0'][k], marks: '#f0e8f8', bumps: 2 }), { x: -120 + j * 40 + (k % 2) * 16, z: -60 + k * 6, res: 0.45 }));
  const sun = popup(...K.sunArt({ R: 6, col: '#f6a64a', face: '#fbd27a', stick: 26 }), { x: SUN[0], z: SUN[1], yaw: -0.6, res: 0.5, level: true }); far.push(sun);
  const lastStar = K.hanging(H, K.starArt(1.6, { col: '#fff3c0', inner: '#ffffff' }), { x: -30, z: -30, y: 20, seed: 77, swing: 0.2, ppu: 80, glow: 2.6 });
  // the cover of the book (closes over everything at the end): a pivot along the page's left edge
  const coverPiv = new THREE.Group(); coverPiv.position.set(-70, 0.4, 0); H.scene.add(coverPiv);
  const cover = card(H, coverArt({ W: 140, Dp: 150 }), { ppu: 8, back: 'kraft' }); cover.rotation.x = -PI / 2; cover.position.x = 70; coverPiv.add(cover); coverPiv.visible = false;

  // ---- 3. the people ------------------------------------------------------------------------------------------------------------
  const me = actor(H, 'dreamer', { x: -6, z: 7, yaw: 2.4 });
  const face = faceKit(H, me.doll);
  const [armL, armR] = me.doll.userData.arms;
  const holdIn = (arm, art, ppu) => { const m = card(H, art, { ppu }); m.position.set(0, -0.98, 0.07); m.visible = false; arm.add(m); return m; };
  const photo = holdIn(armR, photoArt({ w: 0.3, h: 0.36 }), 260); photo.position.set(0, -0.96, 0.12); photo.rotation.x = -0.3;
  const flowerR = holdIn(armR, flowerArt(0.5), 220), flowerL = holdIn(armL, flowerArt(0.5), 220);
  const chestFlower = card(H, flowerArt(0.45), { ppu: 220 }); chestFlower.position.set(-0.18, 1.3, 0.07); chestFlower.visible = false; me.doll.userData.body.add(chestFlower);
  const her = actor(H, 'you', { x: 0.6, z: 2.15, yaw: 0 }); const herInk = pencilize(her.doll);
  const baker = folkActor(H, FOLK.baker, { x: BAKERY[0] + 0.3, z: BAKERY[1] + 2.4, yaw: 0.2, seed: 910 });
  const paperboy = folkActor(H, FOLK.paperboy, { x: 48, z: 3.4, yaw: 0, seed: 920 });
  const bike = makeBike(H, { col: '#3d8fb8' }); H.scene.add(bike.group);
  const walker = folkActor(H, FOLK.walker, { x: 30, z: 3, yaw: -PI / 2, seed: 930 });
  const dog = makeDog(H, {}); H.scene.add(dog.group); const leash = strand(H, { col: '#e0566a' });
  const auntie = folkActor(H, FOLK.auntie, { x: LINE[0] + 0.4, z: LINE[1] + 0.7, yaw: 0, seed: 940 });
  const CHILD = [20.0, 6.4];
  const child = folkActor(H, FOLK.child, { x: CHILD[0], z: CHILD[1], yaw: -0.5, seed: 950 });
  const grandpa = folkActor(H, FOLK.grandpa, { x: 33, z: 8.5, yaw: 0, seed: 960 });
  const balloon = new THREE.Group(); H.scene.add(balloon); balloon.add(card(H, balloonArt('#e4566a'), { ppu: 160 })); const bString = strand(H, { col: '#3a3448' });
  const folk = [baker, paperboy, walker, auntie, child, grandpa];
  const props = [sign, dog.group, leash.mesh, balloon, bString.mesh];

  // ---- 4. life: birds over the waking town, chimney smoke, butterflies -------------------------------------------------------------
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 2.1, seed: 71, wind: [0.8, 0.3], box: { w: 24, d: 20, h: 6 } });
  life.puffs({ at: [0, 4, 5, 6, 8].map((i) => ({ object: houses[i].node, offset: [0.8, houses[i].height + 0.2, -1.2] })), perEmitter: 3, life: 4.0, rise: 0.4, size: [0.12, 0.26], colors: ['#f4f0e8', '#ebe6dc'], day: 1, night: 0 });
  life.flock({ size: 7, every: 7, cross: 12, height: 14, span: 70, colors: ['#5d5a6f', '#68647a'], day: 1, night: 0 });
  life.flyers({ count: 10, colors: ['#fbf3e6', '#f6d36a', '#f2a9b6'], anchors: [[-3, 3], [4, 1], [28, 8.6], [36.5, 9.2]], roam: 2.4, day: 1, night: 0 });
  life.reset(H.target); H.onStep((t, dt) => life.update(dt, H.target)); H.onRestart(() => life.reset(H.target));

  // ---- 5. the timeline ------------------------------------------------------------------------------------------------------------
  const { at, each } = F, cam = H.camera.position;
  // him, up to the walk down: arriving at the tree, sitting, the photo, her, the flower, the hollow, the flower on his chest
  const SIT = (o = {}) => POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.2, 1.15], ...o });
  const mPos = track([[165.64, [-6.0, 7.0, 2.37]], [167.1, [-0.7, 1.7, 2.37]], [167.4, [-0.7, 1.7, 0]], [170.9, [-0.7, 1.7, 0]], [171.4, [-0.45, 2.0, 0]], [182.0, [-0.45, 2.0, 0]],
    [182.6, [-0.25, 0.8, 0.15]], [184.6, [-0.25, 0.8, 0.15]], [185.0, [0.2, 1.6, 0.35]], [185.8, [0.2, 1.6, 0.35]]], 'inout');
  const mPose = track([
    [165.64, POSE({ arms: [0.2, 0.2], lean: 0.12, head: [0.3, 0] })], [167.1, POSE({ arms: [0.3, 0.3], lean: 0.15, head: [0.3, 0] })],
    [167.7, SIT({ arms: [0.4, 0.4], lean: -0.25, head: [0.2, 0] })], [168.2, SIT({ arms: [0.35, 0.35], lean: -0.3, head: [0.3, 0] })],
    [168.9, SIT({ arms: [0.4, 0.7], lean: -0.2, head: [-0.1, 0] })], [169.6, SIT({ arms: [0.4, 2.6], spread: [0, 0.35], lean: -0.15, head: [-0.45, 0.2] })], [170.7, SIT({ arms: [0.4, 2.6], spread: [0, 0.35], lean: -0.15, head: [-0.45, 0.2] })],   // the photo to the last star
    [171.4, SIT({ arms: [0.4, 0.5], head: [-0.2, 0.3] })], [173.0, SIT({ arms: [0.4, 0.5], head: [-0.4, 0.1] })],   // turns to her; the sky
    [176.2, SIT({ arms: [0.4, 0.5], head: [-0.35, 0.05] })], [177.0, SIT({ arms: [0.4, 0.5], head: [0.05, -0.45] })],
    [177.6, SIT({ arms: [0.4, 0.5], head: [0.15, -0.5], lean: 0.08 })], [179.6, SIT({ arms: [0.5, 0.6], head: [0.1, -0.45] })],
    [180.6, SIT({ arms: [0.6, 1.3], spread: [0, 0.4], lean: 0.3, head: [0.4, -0.2] })],   // picks up the flower
    [181.6, SIT({ arms: [0.5, 1.1], lean: 0.1, head: [0.35, 0] })], [182.0, POSE({ arms: [0.9, 0.4] })],
    [182.6, POSE({ arms: [0.3, 0.4], head: [0, -0.3] })], [183.2, POSE({ arms: [0.3, 0.3], spread: [0.1, 1.0], head: [0.05, -0.4] })], [184.2, POSE({ arms: [0.3, 0.3], spread: [0.1, 1.05], head: [0.08, -0.4] })], [184.6, POSE({ arms: [0.3, 0.3], spread: [0.1, 0.2], head: [0, -0.2] })],   // beside the hollow, facing us: he reaches out sideways and slips the photo in
    [185.0, POSE({ arms: [1.3, 0.3], spread: [-0.6, 0], head: [0.35, 0] })], [185.6, POSE({ arms: [1.3, 0.3], spread: [-0.6, 0], head: [0.3, 0] })], [185.8, POSE({ arms: [0.2, 0.2] })],   // the flower on his chest
  ]);
  const herPose = track([[170.9, SIT({ arms: [0.4, 0.4], head: [-0.1, -0.3] })], [173.0, SIT({ arms: [0.4, 0.4], head: [-0.4, 0] })],
    [176.2, SIT({ arms: [0.4, 0.4], head: [-0.3, 0] })], [177.0, SIT({ arms: [0.4, 0.4], head: [0.05, 0.45] })],
    [177.6, SIT({ arms: [1.9, 0.4], spread: [0.9, 0], lean: 0.1, head: [0.15, 0.45] })], [178.6, SIT({ arms: [2.0, 0.4], spread: [0.95, 0], lean: 0.1, head: [0.15, 0.45] })],
    [179.4, SIT({ arms: [0.4, 0.4], head: [0.05, 0.4] })]]);
  // the walk down: to the sun spot on the path, the sunrise, on into the town; the balloon; on along the street
  const pathA = pathOf(DOWN.slice(0, 4)), pathB = pathOf(DOWN.slice(3)), pathC = pathOf([[19.0, 5.4], [24, 4.5], [31, 4.6], [40, 4.8], [50, 4.6]]);
  const A0 = 185.8, A1 = A0 + pathA.total / 2.1, B0 = 191.6, B1 = B0 + pathB.total / 1.5, C0 = 204.4;
  const SUNYAW = Math.atan2(SUN[0] - 7.5, SUN[1] - 4.9);
  const sunPose = track([[A1, POSE({ arms: [0.2, 0.2] })], [190.3, POSE({ arms: [0.2, 0.2], head: [-0.1, 0] })], [190.9, POSE({ arms: [0.6, 0.6], spread: [0.45, 0.45], lean: -0.12, head: [-0.35, 0] })], [191.3, POSE({ arms: [0.2, 0.2] })]]);

  at(F.FROM, () => { far.forEach((h) => h.reset(1)); daySky.reset(0); me.h.reset(1); her.h.reset(1); her.h.group.visible = false; flower.reset(0); flower.group.visible = false; folk.forEach((a) => a.h.reset(1));
    for (const m of [photo, flowerR, flowerL, chestFlower, photoInHollow]) m.visible = false; coverPiv.visible = false; });
  at(168.9, () => { photo.visible = true; }); at(170.9, () => { photo.visible = false; });
  at(180.4, () => { flower.group.visible = true; H.fold(flower, true); });
  at(180.75, () => { flower.group.visible = false; flowerR.visible = true; });   // in his hand the moment he touches it
  at(182.2, () => { flowerR.visible = false; flowerL.visible = true; });
  at(183.0, () => { photo.visible = true; }); at(184.4, () => { photo.visible = false; photoInHollow.visible = true; });
  at(185.4, () => { flowerL.visible = false; chestFlower.visible = true; });
  at(186.4, () => H.fold(daySky, true));
  // the book shuts: every piece folds flat from the edges inward, the sky last, then the cover comes over
  at(215.2, () => { for (const h of H.hinges) if (h.group.visible && !far.includes(h)) H.fold(h, false, Math.max(0, (75 - Math.hypot((h.x ?? 0) - 20, h.z ?? 0)) * 0.025)); });
  at(216.6, () => far.forEach((h, i) => H.fold(h, false, i * 0.02)));

  each((T, dt) => {
    const k1 = sstep(166.64, 187.0, T), k2 = sstep(188.0, 197.0, T);
    if (k2 > 0) H.mixMood('sunrise', 'morning', k2); else H.mixMood('predawn', 'sunrise', k1);
    life.setNight(T > 215 ? 1 : 1 - sstep(186, 193, T));
    sun.group.position.y = lerp(-20, 0, sstep(186.0, 194.0, T));
    lastStar.card.userData.setGlow?.(2.6 * (1 - sstep(184, 188, T))); lastStar.update(T, cam); lastStar.group.visible = T < 189;
    for (const o of props) o.visible = T < 215.4;
    // the town wakes: the sign turns to open, the laundry goes up
    sign.rotation.y = PI * EASE_OUT(clamp01((T - 194.6) / 0.6));
    garments.forEach((p, i) => { p.visible = T > 196.4 + i * 0.8 && T < 215.4; p.rotation.z = Math.sin(T * 2 + i) * 0.08; });
    // the baker at his door; the paper boy riding down from the hill past him and along the street; the walker and the dog
    baker.place(BAKERY[0] + 0.3, BAKERY[1] + 2.4, 0.2); baker.pose(POSE({ arms: T > 194.3 && T < 195.3 ? [0.3, 1.5] : [0.2, 0.3], spread: [0, T > 194.3 && T < 195.3 ? 0.5 : 0], head: [0.05, 0.2], y: Math.sin(T * 2) * 0.01 }));
    const bx = lerp(50, -22, clamp01((T - 193.0) / 22)); bike.group.position.set(bx, 0, 3.3); bike.group.rotation.y = PI; bike.update(50 - bx);
    bike.group.visible = paperboy.h.group.visible = T > 192.6 && T < 215.4;
    paperboy.place(bx + 0.1, 3.36, 0, 0.36); paperboy.pose(POSE({ sit: 0.8, legs: [0.5 + Math.sin(bx * 2.7) * 0.35, 0.5 - Math.sin(bx * 2.7) * 0.35], arms: [1.1, bx > 22 && bx < 27 ? 2.3 : 1.1], spread: [0, bx > 22 && bx < 27 ? 0.6 : 0], lean: 0.2 }));
    const wx = lerp(30, 6, clamp01((T - 193.5) / 24)); walker.place(wx, 2.4, noProfile(-PI / 2, wx, 2.4, cam)); walker.stride((T - 193.5) * 1.4, T > 193.5 && T < 217.5 ? 1 : 0);
    dog.group.position.set(wx - 1.5, 0, 2.6); dog.group.rotation.y = PI; dog.update(T, T < 217.5 ? 1 : 0); leash.set(handAt(walker.doll, 1), V(wx - 1.85, 0.62, 2.62));
    auntie.place(LINE[0] + 0.4 + Math.sin(T * 0.3) * 0.5, LINE[1] + 0.7, 0); auntie.pose(POSE({ arms: T > 196.2 && T < 200.4 ? [2.5 + Math.sin(T * 3) * 0.2, 2.3] : [0.3, 0.3], head: [-0.25, 0] }));
    grandpa.place(33, 8.5, 0, 0.5); grandpa.pose(POSE({ sit: 1, legs: [1.45, 1.4], knees: [1.3, 1.25], arms: [0.5, 0.6], head: [0.1, Math.sin(T * 0.4) * 0.3], floor: -0.7 }));   // on the bench: thighs along the seat, shins down
    // him
    face.lids(T > 167.9 && T < 168.5 ? sstep(167.9, 168.1, T) * (1 - sstep(168.3, 168.5, T)) : 0);
    face.smile(sstep(178.4, 178.8, T) * (1 - sstep(180.6, 181.2, T)) + sstep(203.9, 204.3, T));
    let mx, mz, myaw;
    if (T < A0) { [mx, mz, myaw] = mPos(T); me.place(mx, mz, T < 167.4 ? noProfile(myaw, mx, mz, cam) : myaw, 0); if (T < 167.1) me.stride((T - 165.64) * 1.6 * 1.3, 1 - sstep(166.8, 167.1, T), { arms: [0.2, 0.2] }); else me.pose(mPose(T)); }
    else if (T < A1) { const s = (T - A0) * 2.1; [mx, mz, myaw] = pathA.at(s); me.place(mx, mz, noProfile(myaw, mx, mz, cam), 0); me.stride(s * 1.3, sstep(A0, A0 + 0.3, T) * (1 - sstep(A1 - 0.3, A1, T))); }
    else if (T < B0) { [mx, mz] = pathA.at(pathA.total); const ty = sstep(A1, A1 + 0.5, T) * (1 - sstep(191.2, B0, T)); myaw = lerp(pathA.at(pathA.total)[2], SUNYAW, ty); me.place(mx, mz, myaw, 0); me.pose(sunPose(T)); }
    else if (T < B1) { const s = (T - B0) * 1.5; [mx, mz, myaw] = pathB.at(s); me.place(mx, mz, noProfile(myaw, mx, mz, cam), 0); me.stride(8 + s * 1.3, sstep(B0, B0 + 0.3, T) * (1 - sstep(B1 - 0.3, B1, T))); }
    else if (T < C0) {   // the balloon: he watches the girl, the balloon slips, he jumps and catches it, steps over and gives it back
      const step = sstep(202.8, 203.4, T) * (1 - sstep(203.9, 204.4, T)); mx = lerp(18.4, 19.0, sstep(202.8, 203.4, T)); mz = lerp(5.0, 5.4, sstep(202.8, 203.4, T));
      myaw = lerp(pathB.at(pathB.total)[2], 0.5, sstep(B1, B1 + 0.5, T)); me.place(mx, mz, myaw, 0);
      const up = T > 201.6 && T < 203.6;
      me.pose(POSE({ arms: [0.3, up ? 2.7 : 0.4], spread: [0, 0.15], head: [T > 200.6 && T < 202.4 ? -0.45 : 0.05, 0.25], legs: step > 0 ? [0.3 * Math.sin(step * PI), -0.2 * Math.sin(step * PI)] : [0, 0], y: T > 201.9 && T < 202.5 ? Math.sin((T - 201.9) / 0.6 * PI) * 0.35 : 0 }));
    }
    else { const s = (T - C0) * 1.4; [mx, mz, myaw] = pathC.at(s); me.place(mx, mz, noProfile(myaw, mx, mz, cam), 0); me.stride(20 + s * 1.3, sstep(C0, C0 + 0.4, T) * (1 - sstep(214.6, 215.2, T))); }
    her.place(0.6, 2.15, 0, 0); her.pose(herPose(T)); her.h.group.visible = T > 170.9 && T < 180.4; herInk.setOpacity(sstep(170.9, 171.8, T) * (1 - sstep(179.5, 180.35, T)));
    // the girl and her balloon
    child.place(CHILD[0], CHILD[1], -0.5);
    child.pose(POSE({ arms: [0.3, T > 200.6 && T < 203.6 ? 2.4 : 1.3], spread: [0, 0.2], head: [T > 200.6 && T < 203.6 ? -0.45 : 0, 0.15], y: T > 204.0 && T < 205.0 ? Math.abs(Math.sin((T - 204.0) * 6.3)) * 0.15 : 0 }));
    const cHand = handAt(child.doll, 1, V(0, 0, 0), 0.7), mHand = handAt(me.doll, 1, V(0, 0, 0), 0.75);
    const atChild = cHand.clone().add(V(0.1, 1.5, 0)), atHim = mHand.clone().add(V(0, 1.4, 0));
    const u = clamp01((T - 200.6) / 1.6), drift = atChild.clone().add(V(-1.4 * u, 1.5 * u + Math.sin(u * 7) * 0.08, -0.6 * u));
    let bp = atChild, holder = cHand;
    if (T > 200.6 && T < 203.2) { const kc = sstep(201.8, 202.3, T); bp = drift.lerp(atHim, kc); holder = kc > 0.5 ? mHand : null; }
    else if (T >= 203.2 && T < 203.8) { bp = atHim.lerp(atChild, sstep(203.2, 203.8, T)); holder = T < 203.5 ? mHand : cHand; }
    balloon.position.copy(bp); balloon.rotation.set(0, Math.atan2(cam.x - bp.x, cam.z - bp.z), Math.sin(T * 1.5) * 0.12);
    bString.set(holder || bp.clone().add(V(0.15, -1.1, 0.05)), bp.clone().add(V(0, 0.01, 0)));
    // the cover closes over the book
    coverPiv.visible = T > 217.0; coverPiv.rotation.z = lerp(PI, 0, EASE_OUT(clamp01((T - 217.2) / 3.0)));
  });

  // ---- 6. the camera ---------------------------------------------------------------------------------------------------------------
  const meAt = (dy = 1.2) => () => [me.x, dy, me.z];
  const sunAz = THREE.MathUtils.radToDeg(Math.atan2(-(SUN[0] - 7.5), -(SUN[1] - 4.9)));   // the camera behind him, looking at the sun
  F.camera(cameraRig([
    // 29 up to the tree, down into the grass at its foot, eyes closed
    { t0: 165.64, t1: 168.4, path: (e) => ({ tgt: [lerp(-3, -0.6, e), 1.3, lerp(4.4, 2.2, e)], az: lerp(-20, 8, e), pitch: lerp(12, 22, e), dist: lerp(10, 6.5, e) }), ease: 'inout', focus: meAt(0.9), lens: { focusBand: 0.42, ramp: 0.34, maxBlur: 12 } },
    // 30 eyes open; the photo held up to the last star (low beside him, looking up past the crown)
    { t0: 168.4, t1: 170.74, a: { pos: [-3.5, 0.5, 7.5], tgt: [-4.3, 3.1, -2.5] }, b: { pos: [-3.3, 0.55, 7.1], tgt: [-4.5, 3.4, -2.8] }, ease: 'sine', focus: [-0.7, 1.3, 1.7], lens: { focusBand: 0.6, ramp: 0.45, maxBlur: 9 } },
    // 31 she sits beside him in pencil; the sky; her hand on his hair; she folds back; the flower; the photo into the hollow
    { t0: 170.74, t1: 180.8, a: { tgt: [0.1, 1.0, 2.1], az: 4, pitch: 8, dist: 6.4 }, b: { tgt: [0.1, 1.0, 2.1], az: -6, pitch: 7, dist: 5.2 }, ease: 'sine', focus: [0.1, 1.0, 2.1], lens: { focusBand: 0.42, ramp: 0.34, maxBlur: 12 } },
    { t0: 180.8, t1: 185.0, a: { tgt: [0.1, 1.0, 2.1], az: -6, pitch: 10, dist: 5.2 }, b: { tgt: [0.3, 1.2, 1.2], az: 30, pitch: 7, dist: 4.8 }, ease: 'inout', focus: (T) => (T < 182.4 ? [FLOWER[0], 0.6, FLOWER[1]] : [lt.hollow[0], lt.hollow[1], 0.6]), lens: { focusBand: 0.42, ramp: 0.34, maxBlur: 12 } },
    // 32 the flower on his chest; down the path; he stops and faces the sun as it comes up, breathes in, goes on to the town
    { t0: 185.0, t1: 189.6, path: (e) => ({ tgt: [me.x + 1.2, 1.4, me.z], az: lerp(20, 42, e), pitch: lerp(8, 11, e), dist: lerp(5.4, 9, e) }), ease: 'inout', focus: meAt(1.3), lens: { focusBand: 0.46, ramp: 0.36, maxBlur: 12 } },
    { t0: 189.6, t1: 194.0, path: (e) => ({ tgt: [me.x + 0.66 * 8, lerp(2.4, 4.4, e), me.z - 0.75 * 8], az: sunAz, pitch: lerp(-2, 2, e), dist: lerp(13, 16, e) }), ease: 'inout', focus: meAt(1.4), lens: { focusBand: 0.5, ramp: 0.38, maxBlur: 11 } },
    // 33 the town waking up (the sign, the bicycle, the dog, the laundry, smoke and birds); he arrives
    { t0: 194.0, t1: 198.6, a: { tgt: [26, 2.2, 1.5], az: 12, pitch: 15, dist: 20 }, b: { tgt: [22, 2.0, 3], az: 18, pitch: 13, dist: 15 }, ease: 'inout', focus: (T, e) => [lerp(24, me.x, e), 1.4, lerp(0, me.z, e)], lens: { focusBand: 0.55, ramp: 0.4, maxBlur: 10 } },
    // the girl's balloon; his first smile
    { t0: 198.6, t1: 205.4, a: { tgt: [19.0, 2.0, 5.6], az: 30, pitch: 10, dist: 9 }, b: { tgt: [19.2, 2.2, 5.6], az: 20, pitch: 9, dist: 7 }, ease: 'sine', focus: [19.2, 1.6, 5.6], lens: { focusBand: 0.44, ramp: 0.34, maxBlur: 12 } },
    // up and away over the whole morning town as he walks on along the street
    { t0: 205.4, t1: 215.0, a: { tgt: [19.2, 2.2, 5.6], az: 20, pitch: 9, dist: 7 }, b: { tgt: [28, 2, 0], az: -6, pitch: 36, dist: 46 }, ease: 'inout', focus: (T, e) => [lerp(me.x, 28, e * e), 1.6, lerp(me.z, 0, e * e)], lens: { focusBand: 0.55, ramp: 0.4, maxBlur: 10 } },
    // 34 the book shuts under its cover
    { t0: 215.0, t1: 225.9, a: { tgt: [28, 2, 0], az: -6, pitch: 36, dist: 46 }, b: { tgt: [0, 0.4, 0], az: 0, pitch: 89, dist: 118 }, ease: 'inout', lens: { focusBand: 0.9, ramp: 0.5, maxBlur: 4 } },
  ], { fov: 42 }));

  sketchReveal(H, F, sheet, { at: frontAt({ origin: [-3, 4], t0: 165.8, speed: 7.0, R: 9, wobble: 1.0 }), cell: 5.5, keepUp: [me.h, ...folk.map((a) => a.h)], ignore: [her.h, flower, ...far],
    unAt: (x, z) => 214.6 + Math.max(0, 75 - Math.hypot(x - 20, z)) * 0.035 });
  // the book closes: a puppet folded flat onto the page is put away (it never lies through the other folded pieces)
  F.each((T) => { if (T > 215.3) for (const a of [...folk, me]) if ((a.h.p ?? 1) < 0.04) a.h.group.visible = false; });
  paperboy.h.solid = false;
  solidWorld(H, F);
  window.__dbg = { me, her, child };
  H.start();
}
