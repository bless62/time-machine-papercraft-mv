/*
 * SECTION 5 · THE TIME MACHINE IN THE DREAM (118.32 - 142.30 s, storyboard v5 scenes 21-24). The dream, in violet.
 * Out of the rain into his room: he hangs the wet coat on the chair, falls on the bed with the photo and turns over; the
 * four walls fall outward and the bed floats up into a violet sky over a dream town whose houses hang upside down from
 * the stars, a paper whale drifting by. She stands at the end of a road paved with stars and waves; he sits up, rubs
 * his eyes, waves back. The bed grows wheels and a funnel, its headboard becomes a clock running backward, and he steers
 * it by the bedpost down the road while the seasons run backward along it (snow, autumn, summer, spring) past little
 * pictures of the two of them. At the lone tree he jumps down and runs to her; they hug and turn round holding hands; a
 * huge paper alarm clock rings in the sky, the dream rolls in from its edges and she fades to pencil while he holds on
 * (the cut into section 6: the rolls close over his bed).
 *
 * LAYOUT  his room at the origin (front open toward +z); the star road from (3, -7) along +x to the hill at (66, -12);
 *         seasons along it: snow x 10-22, autumn 22-34, summer 34-46, spring 46-58; the dream town over x -14 .. 20.
 */
import { createHarness, MOODS } from '../harness.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { P2, THREE, film, cameraRig, track, POSE, shade, base, sstep, lerp, clamp01, lift, hangIn, twinkle, starPts, circlePts, printText, clearView } from '../mv/core.js';
import * as K from '../mv/props.js';
import { memoryPhoto } from '../mv/memories.js';
import { actor, pathOf } from '../mv/doll.js';
import { sketchReveal, frontAt } from '../mv/reveal.js';
import { D, card, withGlow, rect, seg, starAt, plainP, wallpaperP, boardsP, put, lay, photoArt, tableLampArt, nightWindowArt, shelfArt } from '../mv/kit.js';
import { F as FURN } from '../mv/town.js';
import { pencilFade, edgeCurl, rainSheet, quiltCanvas } from '../mv/dreamland-kit.js';
import { solidWorld } from '../mv/solid.js';

const PI = Math.PI;
const EASE_OUT = (u) => 1 - (1 - u) ** 3;

export default async function dreamland(ctx) {
  const moods = {
    ...MOODS,
    room: { key: '#f3e6cf', ki: 2.0, dir: [-0.6, 0.9, 0.6], fill: '#a9b2d0', fi: 1.2, sky: '#5a6490', skyG: '#33364e', si: 0.9, leak: '#4b57a0', wrap: 0.4, glow: 1.4, lamp: 4,
      post: { exposure: 1.04, tint: [1.0, 0.99, 1.02], saturation: 1.06, contrast: 1.0, haze: '#3a4470', hazeStart: 60, hazeEnd: 200, hazeAmount: 0.3, vignette: 0.08, vignetteColor: '#1a1c38', shadowTint: '#2f3570', shadowLift: 0.07, aoTint: '#2f3570' } },
    dream: { key: '#f0d8ff', ki: 2.3, dir: [-0.5, 0.85, 0.6], fill: '#b7a2e6', fi: 1.3, sky: '#7a5cc0', skyG: '#3c2c6a', si: 1.0, leak: '#6a4ac0', wrap: 0.45, glow: 1.8, lamp: 3,
      post: { exposure: 1.06, tint: [1.02, 0.97, 1.06], saturation: 1.16, contrast: 1.0, haze: '#6a50b0', hazeStart: 70, hazeEnd: 230, hazeAmount: 0.35, vignette: 0.08, vignetteColor: '#22164a', shadowTint: '#3a2a78', shadowLift: 0.08, aoTint: '#3a2a78' } },
  };
  const H = createHarness({ bounds: { x0: -40, x1: 90, z0: -70, z1: 30 }, ground: '#6a58a8', stock: '#fbf8f2',
    view: { pitch: 30, dist: 30, target: [0, 1, 0], fov: 42 }, light: { keyDir: [-0.5, 0.85, 0.6], shadowExtent: 60, distance: 140, mapSize: 4096, leak: '#6a4ac0' },
    lens: { focusBand: 0.44, ramp: 0.34, maxBlur: 12, greenDesat: 0, aoTint: '#3a2a78', haze: '#5c48a0' }, moods, mood: 'room', autoOpen: false, roam: true, crossTurn: 40 });
  const F = film(H, ctx);
  const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: 1, ...o });
  const ROAD = [[3, -7], [12, -6], [22, -8], [34, -6], [46, -8], [56, -7], [63, -9.5]], road = P2.pathLine(ROAD);
  const HILL = [67, -12], HER = [64.2, -9.6];
  const SEASONS = [[10, 22, 'snow'], [22, 34, 'autumn'], [34, 46, 'summer'], [46, 58, 'spring']];

  // ---- the printed ground: the dream's violet page, a road of stars, the seasons along it ------------------------------------
  const sheet = H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, drifts }) => {
    washes(['#6a58a8', '#7462b2', '#6050a0', '#7a68b8', '#5e4e9e']);
    for (const [x0, x1, kind] of SEASONS) { const c = { snow: 'rgba(240,244,255,0.85)', autumn: 'rgba(230,150,80,0.7)', summer: 'rgba(110,180,110,0.7)', spring: 'rgba(250,190,210,0.75)' }[kind];
      torn(Array.from({ length: 24 }, (_, i) => { const a = i / 24 * PI * 2; return [(x0 + x1) / 2 + Math.cos(a) * (x1 - x0) * 0.62, -7 + Math.sin(a) * 9]; }), c); }
    torn(bandOf(ROAD, 1.6), '#2c2a6a');
    for (let i = 0; i < 260; i++) { const t = rnd(), seg_ = Math.floor(t * (ROAD.length - 1)), u = t * (ROAD.length - 1) - seg_; const [ax, az] = ROAD[seg_], [bx, bz] = ROAD[seg_ + 1];
      const x = lerp(ax, bx, u), z = lerp(az, bz, u) + (rnd() - 0.5) * 2.6; g.fillStyle = ['#f6d36a', '#fff3c0', '#f2a9b6'][i % 3]; g.save(); g.translate(X(x), Z(z)); g.beginPath(); starPts(0.22 * ppu).forEach(([px, py], k) => (k ? g.lineTo(px, py) : g.moveTo(px, py))); g.closePath(); g.fill(); g.restore(); }
    drifts((x, y) => { g.fillStyle = ['#c9b8f0', '#f6e3ff', '#a898e0'][Math.floor(rnd() * 3)]; g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill(); }, { n: 9000 });
  });

  // ---- 1. his room: a floor, three walls on pivots (they fall outward), the window in the rain, his things ------------------------
  const RW = 6.4, RD = 5.0, RH = 3.2;
  const room = new THREE.Group();
  const fl = card(H, [rect(RW, RD, -RW / 2, -RD / 2), boardsP('#b98c66')]); fl.rotation.x = -PI / 2; fl.position.y = 0.02; room.add(fl);
  const walls = [];
  const wall = (x, z, ry, len, paint) => { const o = new THREE.Group(); o.position.set(x, 0, z); o.rotation.y = ry; room.add(o); const tilt = new THREE.Group(); o.add(tilt); const m = card(H, [rect(len, RH), paint], { back: 'kraft' }); tilt.add(m); walls.push(tilt); return tilt; };
  const paper = wallpaperP('#cfd6f0', '#f6efd8', { kind: 'stars' });
  const backW = wall(0, -RD / 2, 0, RW, paper); wall(-RW / 2, 0, PI / 2, RD, paper); wall(RW / 2, 0, -PI / 2, RD, paper);
  put(H, backW, nightWindowArt({ w: 1.4, h: 1.3 }), { x: 1.4, y: 1.3, z: 0.04 });
  const rainWin = rainSheet(H, { w: 1.4, h: 1.3, x: 1.4, y: 1.3, z: -RD / 2 - 0.05, rep: [1, 1], speed: 1.8, opacity: 0.8 }); room.add(rainWin.mesh);
  put(H, backW, shelfArt({ w: 1.2, h: 1.9 }), { x: -2.2, z: 0.05 });
  put(H, backW, FURN.frame(0), { x: -0.6, y: 1.9, z: 0.04 });
  const desk = new THREE.Group(); desk.position.set(2.2, 0, -1.6); room.add(desk);
  put(H, desk, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#a2785a'); D.rect(g, -0.8, 0.7, 1.6, 0.12); D.rect(g, -0.75, 0, 0.1, 0.72); D.rect(g, 0.65, 0, 0.1, 0.72); g.fillStyle = ink('#fbf6ea'); D.rect(g, -0.4, 0.82, 0.5, 0.06); }, { w: 1.7, h: 0.9, name: 'desk' }), {});
  const lamp = put(H, desk, tableLampArt({ col: '#f6c56a' }), { x: 0.5, y: 0.82, z: 0.05 }); lamp.scale.setScalar(0.7);
  put(H, desk, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#e0766a'); D.ell(g, 0, 0.22, 0.2, 0.2); g.fillStyle = ink('#fbf6ea'); D.ell(g, 0, 0.22, 0.15, 0.15); g.fillStyle = ink('#e0766a'); D.ell(g, -0.15, 0.42, 0.06, 0.06); D.ell(g, 0.15, 0.42, 0.06, 0.06); g.fillStyle = ink('#3a3046', 'print'); seg(g, [0, 0.22], [0, 0.33], 0.02); seg(g, [0, 0.22], [0.08, 0.22], 0.02); }, { w: 0.5, h: 0.5, name: 'alarm clock' }), { x: -0.45, y: 0.82, z: 0.05 });
  const chair = new THREE.Group(); chair.position.set(1.4, 0, -1.0); chair.rotation.y = 0.5; room.add(chair);
  put(H, chair, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#8a5a48'); D.rect(g, -0.35, 0.45, 0.7, 0.08); D.rect(g, -0.35, 0, 0.07, 1.25); D.rect(g, 0.28, 0, 0.07, 0.5); D.rect(g, -0.35, 1.1, 0.4, 0.15); }, { w: 0.8, h: 1.3, name: 'chair' }), {});
  const coat = put(H, chair, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#c9573f'); D.poly(g, [[-0.4, 0.5], [0.3, 0.5], [0.35, 1.25], [-0.45, 1.25]]); g.fillStyle = ink('#9c3f2c', 'print'); for (const x of [-0.3, -0.1, 0.1]) D.rect(g, x, 0.55, 0.04, 0.6); g.fillStyle = ink('#a8d8f0', 'print'); for (const [x, y] of [[-0.2, 0.7], [0.15, 0.9], [0, 0.6]]) D.ell(g, x, y, 0.03, 0.05); }, { w: 0.9, h: 1.3, name: 'wet coat' }), { z: 0.06 });
  coat.visible = false;
  lay(H, room, FURN.rug('#7a6ab8', '#f6d36a'), { x: -0.4, z: 0.8 });
  const roomH = popup(null, null, { node: room, height: RH + 0.5, x: 0, z: 0, yaw: 0, level: true });
  H.lamp(2.7, 1.6, -1.5, 0.8, 7);
  // the bed that becomes the time machine (built for a taller figure: scaled to his size)
  const bedNode = K.makeBed(H, { machine: true, seed: 5600, quilt: '#5f6fb8', quilt2: '#f3cf6a', wood: '#8a5a3e', ppu: 70 });   // full size: he lies and rides on it
  const bed = popup(null, null, { node: bedNode, height: 2.2, x: -0.6, z: 1.6, yaw: 0, level: true });
  const BU = bedNode.userData;
  const photo = card(H, photoArt({ w: 0.3, h: 0.36 }), { ppu: 260 });

  // ---- 2. the dream: houses hanging upside down from the stars, a paper whale, clouds, the road's seasons, the lone tree --------
  let rnd = K.rnd(5501);
  const houseArt = (wall, roof) => P2.drawnPiece((g, ink) => { g.fillStyle = ink(wall); D.rect(g, -1.1, 0, 2.2, 1.8, 0.05); g.fillStyle = ink(roof); D.poly(g, [[-1.35, 1.75], [1.35, 1.75], [0, 3.0]]);
    g.fillStyle = ink('#f6d36a'); D.rect(g, -0.7, 0.8, 0.5, 0.5, 0.04); D.rect(g, 0.25, 0.8, 0.5, 0.5, 0.04); g.fillStyle = ink(shade(roof, -0.2)); D.rect(g, -0.25, 0, 0.5, 0.75, 0.2); }, { w: 2.8, h: 3.1, name: 'dream house' });
  const upside = [];
  for (let i = 0; i < 12; i++) { const x = -14 + i * 3.2 + (rnd() - 0.5), z = -16 + rnd() * 8; const art = houseArt(['#f6dcf0', '#dcd6ff', '#fbe6c8', '#d6f0ec'][i % 4], ['#9a6ae0', '#e0766a', '#5ea6a0', '#c977a6'][i % 4]);
    const o = K.hanging(H, art, { x, z, y: 10 + rnd() * 4, seed: 560 + i, swing: 0.4, ppu: 70, glow: 1.2 }); o.card.rotation.z = PI; o.L1 = o.len; upside.push(o); }
  const whale = K.hanging(H, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#8ab4f0'); D.ell(g, 0, 1.0, 2.2, 0.9); D.poly(g, [[1.9, 1.0], [3.0, 1.7], [2.8, 0.5]]); g.fillStyle = ink('#dceaff'); D.ell(g, -0.2, 0.7, 1.6, 0.45);
    g.fillStyle = ink('#2a2a5a', 'print'); D.ell(g, -1.4, 1.2, 0.08, 0.08); g.fillStyle = ink('#f6d36a', 'print'); for (let i = 0; i < 5; i++) starAt(g, -0.8 + i * 0.5, 1.5 + (i % 2) * 0.2, 0.08); }, { w: 6.2, h: 2.2, name: 'paper whale' }),
    { x: 8, z: -12, y: 12, seed: 590, swing: 0.6, ppu: 60, glow: 1.0 }); whale.L1 = whale.len;
  for (let i = 0; i < 8; i++) { const o = K.hanging(H, K.cloudArt(rnd, { w: 5 + rnd() * 3, h: 2.2, col: '#e6d6ff' }), { x: -10 + i * 10, z: -22 - rnd() * 8, y: 14 + rnd() * 4, seed: 600 + i, swing: 0.3, ppu: 40, glow: 0.5 }); upside.push(o); o.L1 = o.len; }
  const stars = []; for (let i = 0; i < 28; i++) { const o = K.hanging(H, K.starArt(0.5 + rnd() * 0.5, { col: '#f6d36a', inner: '#fff3c0' }), { x: -16 + rnd() * 86, z: -30 + rnd() * 26, y: 12 + rnd() * 8, seed: 620 + i, swing: 0.5, ppu: 90, glow: 1.8 }); o.L1 = o.len; stars.push(o); }
  // the seasons along the road: trees in their colours, snowmen, piles of leaves, sunflowers, blossom
  const seasonTree = (x, z, kind) => popup(...K.treeArt(rnd, { w: 4.6, h: 6.4, crown: { snow: '#eef2fb', autumn: '#e08a3a', summer: '#5aa86a', spring: '#f2b6c8' }[kind], acc: { snow: ['#ffffff', '#cfd8f0'], autumn: ['#f6c56a', '#d9563a'], summer: ['#8ad08a', '#f6e36a'], spring: ['#fbe0e6', '#fff3c0'] }[kind], trunk: '#6a4a3a', blossom: kind === 'spring' ? ['#fbeef2', '#f6cfd9', '#fff3c0'] : null }), { x, z, cross: true, sway: 0.5 });
  for (const [x0, x1, kind] of SEASONS) for (let x = x0 + 1.5; x < x1; x += 3.6) { seasonTree(x, -12.5 - rnd() * 3, kind); if (rnd() < 0.7) seasonTree(x + 1.6, -1.5 + rnd() * 2, kind); }
  popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#fbfbff'); D.ell(g, 0, 0.6, 0.6, 0.6); D.ell(g, 0, 1.5, 0.42, 0.42); g.fillStyle = ink('#e0766a'); D.rect(g, -0.45, 1.15, 0.9, 0.15, 0.05); g.fillStyle = ink('#3a3046', 'print'); D.ell(g, -0.12, 1.6, 0.04, 0.04); D.ell(g, 0.12, 1.6, 0.04, 0.04); g.fillStyle = ink('#f2a24a', 'print'); D.poly(g, [[0, 1.5], [0.3, 1.45], [0, 1.4]]); }, { w: 1.3, h: 2.0, name: 'snowman' }), { x: 15, z: -3.2, res: 1.3 });
  popup(...P2.drawnPiece((g, ink) => { for (let i = 0; i < 3; i++) { g.fillStyle = ink('#5aa86a'); D.rect(g, -0.6 + i * 0.6 - 0.03, 0, 0.06, 1.6 + i * 0.2); g.fillStyle = ink('#f6c53a'); D.ell(g, -0.6 + i * 0.6, 1.7 + i * 0.2, 0.32, 0.32); g.fillStyle = ink('#8a5a3a', 'print'); D.ell(g, -0.6 + i * 0.6, 1.7 + i * 0.2, 0.14, 0.14); } }, { w: 1.9, h: 2.3, name: 'sunflowers' }), { x: 40, z: -3.6, res: 1.3 });
  // little pictures of the two of them along the road (flash past as he drives)
  const memKinds = [['#f2c9a0', '#e8b545'], ['#bfe2ee', '#e0766a'], ['#f6dcd6', '#f6d36a'], ['#c6e6b0', '#e0766a'], ['#f2a9b6', '#8ab4f0']];
  const memKinds2 = ['beach', 'ferris', 'picnic', 'snow', 'kitchen'];
  const memPics = [14, 24, 30, 38, 50].map((x, i) => popup(...memoryPhoto(memKinds2[i], { w: 1.8, h: 2.1 }), { x, z: -3.4 - (i % 2) * 7.6, yaw: (i % 2 ? 0.2 : -0.2), res: 1.4 }));
  // the lone tree on its hill at the end of the road, where she waits
  for (let k = 0; k < 3; k++) popup(...K.hillArt(rnd, { w: 18 - k * 3, h: 4.6 - k * 1.2, col: shade('#7a6ac0', k * 0.1), crest: shade('#a898e0', k * 0.08), bumps: 1 }), { x: HILL[0] + 1 - k * 0.6, z: HILL[1] - 4 + k * 1.5, yaw: -0.2, res: 1.0 });
  popup(...K.treeArt(K.rnd(4242), { w: 9, h: 11, crown: '#8a6ad0', acc: ['#f6d36a', '#fbe0e6'], trunk: '#5e4e7a', blossom: ['#fbeef2', '#f6cfd9', '#fff3c0'], leaves: 26 }), { x: HILL[0], z: HILL[1] - 1.4, cross: true, sway: 0.4, res: 1.6 });
  // the giant paper alarm clock in the sky
  const alarm = new THREE.Group(); alarm.position.set(60, 17, -26); H.scene.add(alarm);
  alarm.add(card(H, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#e0566a'); D.ell(g, 0, 3.2, 3.0, 3.0); D.ell(g, -2.2, 6.0, 1.0, 0.8); D.ell(g, 2.2, 6.0, 1.0, 0.8); D.rect(g, -2.4, 0, 0.4, 1.0); D.rect(g, 2.0, 0, 0.4, 1.0);
    g.fillStyle = ink('#fbf6ea'); D.ell(g, 0, 3.2, 2.4, 2.4); g.fillStyle = ink('#3a3046', 'print'); seg(g, [0, 3.2], [0, 4.9], 0.16); seg(g, [0, 3.2], [1.2, 3.2], 0.16); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; D.ell(g, Math.sin(a) * 2.0, 3.2 + Math.cos(a) * 2.0, 0.1, 0.1); } }, { w: 6.6, h: 7.0, name: 'alarm clock' }), { ppu: 40 }));
  const far = [popup(...K.skyArt(rnd, { w: 260, h: 80, top: '#3a2a7a', low: '#8a6ad0', cloud: '#a888e0', star: '#fff3c0', stars: 160 }), { x: 20, z: -64, yaw: 0, res: 0.3, effects: 0 })];
  for (let k = 0; k < 3; k++) for (let j = 0; j < 6; j++) far.push(popup(...K.hillArt(rnd, { w: 46, h: 12 - k * 3, col: ['#5a48a0', '#6a58b0', '#7a68c0'][k], crest: ['#7a68c0', '#8a78d0', '#9a88e0'][k], marks: '#d8c8ff', bumps: 2 }), { x: -80 + j * 42 + (k % 2) * 16, z: -54 + k * 6, res: 0.45 }));

  // ---- 3. the people ----------------------------------------------------------------------------------------------------------
  const me = actor(H, 'dreamer', { x: 2.4, z: 4.6, yaw: PI });
  const her = actor(H, 'you', { x: HER[0], z: HER[1], yaw: -1.2 });
  photo.position.set(0, -0.96, 0.12); photo.rotation.x = -0.3; photo.visible = false; me.doll.userData.arms[1].add(photo);
  const herPencil = pencilFade(her.doll);

  // ---- 4. life -----------------------------------------------------------------------------------------------------------
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 2.1, seed: 51, wind: [0.6, 0.2], box: { w: 22, d: 18, h: 6 } });
  life.motes({ count: 60, colors: ['#fff3c0', '#f6d6ff', '#c8e8ff'], size: [0.05, 0.09], speed: [0.1, 0.25], height: [0.5, 5], glow: 1.8, day: 0, night: 1 });
  life.reset(H.target); H.onStep((t, dt) => life.update(dt, H.target)); H.onRestart(() => life.reset(H.target));
  const snow = Array.from({ length: 40 }, (_, i) => { const m = card(H, [circlePts(0.09, 8), plainP('#ffffff')], { ppu: 120 }); m.visible = false; H.scene.add(m); return m; });

  // ---- 5. the timeline ------------------------------------------------------------------------------------------------------
  const { at, each } = F, cam = H.camera.position;
  // the bed: in the room, floats up (121.0-123.6) and across onto the road; drives (129.6-134.3) to the hill
  const bedPath = pathOf([[3, -7], ...ROAD.slice(1)]);
  const bedTrack = track([[117.32, [-0.6, 0, 1.6, 0]], [121.2, [-0.6, 0, 1.6, 0]], [123.6, [1.0, 3.0, -3.0, 0.8]], [127.4, [3.0, 0.4, -7.0, PI / 2]], [129.6, [3.0, 0, -7.0, PI / 2]]], 'inout');
  const driveS = (T) => sstep(129.6, 134.3, T) * (bedPath.total - 1.5);
  const seatPos = new THREE.Vector3(), footPos = new THREE.Vector3();
  const mPose = track([
    [117.32, POSE({ arms: [0.15, 0.1], head: [0.3, 0] })], [118.4, POSE({ arms: [2.4, 2.2], spread: [0.1, 0.1], head: [-0.1, 0] })], [119.0, POSE({ arms: [0.3, 0.3], head: [0.2, 0] })],
    [120.0, POSE({ lie: 1, arms: [1.2, 1.4], spread: [-0.3, -0.3], head: [0, 0.3] })], [120.8, POSE({ lie: 1, arms: [1.3, 1.5], spread: [-0.35, -0.35], twist: 0.6, head: [0, 0.5] })],     // hugs the photo, turns over
    [124.4, POSE({ lie: 1, arms: [1.3, 1.5], spread: [-0.35, -0.35], twist: 0.6, head: [0, 0.5] })], [125.0, POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.2, 1.15], arms: [0.4, 2.3], spread: [0, -0.3], head: [0.2, 0.1] })],   // sits up, rubs his eyes
    [125.6, POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.2, 1.15], arms: [0.4, 2.2], spread: [0, -0.25], head: [0.1, -0.1] })],
    [126.1, POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.2, 1.15], arms: [0.4, 2.9], spread: [0, 0.4], head: [-0.1, 0.4] })], [128.0, POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.2, 1.15], arms: [0.4, 2.9], spread: [0, 0.6], head: [-0.1, 0.4] })],   // waves
    [129.4, POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.2, 1.15], arms: [1.3, 1.3], spread: [-0.1, -0.1], lean: 0.2, head: [0.05, 0] })],     // hands on the bedpost
    [134.3, POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.2, 1.15], arms: [1.3, 1.3], spread: [-0.1, -0.1], lean: 0.25, head: [0, 0] })],
    [135.0, POSE({ arms: [1.4, 1.6], spread: [0.4, 0.4], head: [-0.1, 0], y: 0.4 })], [135.4, POSE({ arms: [0.4, 0.4] })],
    [137.0, POSE({ arms: [1.5, 1.5], spread: [-0.55, -0.55], head: [0.1, 0.3] })], [138.2, POSE({ arms: [1.5, 1.5], spread: [-0.55, -0.55], head: [0.15, 0.3] })],   // the hug
    [138.6, POSE({ arms: [0.9, 1.6], spread: [0.4, -0.2], head: [0, 0.3] })], [140.4, POSE({ arms: [0.9, 1.7], spread: [0.4, -0.3], head: [-0.2, 0.25] })],      // turning round holding hands
    [141.2, POSE({ arms: [1.2, 1.9], spread: [0.1, -0.35], lean: 0.2, head: [0.1, 0.3] })], [143.3, POSE({ arms: [1.3, 2.0], spread: [0.1, -0.35], lean: 0.25, head: [0.15, 0.3] })],   // holds on to her hand
  ]);
  const herPose = track([[122.4, POSE({ arms: [0.2, 0.2] })], [123.4, POSE({ arms: [0.2, 2.8], spread: [0, 0.5], head: [0, -0.2] })], [127.8, POSE({ arms: [0.2, 2.8], spread: [0, 0.7], head: [0, -0.2] })],
    [128.4, POSE({ arms: [0.3, 0.6], head: [0, 0] })], [135.6, POSE({ arms: [1.0, 1.0], spread: [0.3, 0.3], head: [-0.1, 0] })], [137.0, POSE({ arms: [1.5, 1.5], spread: [-0.55, -0.55], head: [0.1, -0.3] })],
    [138.6, POSE({ arms: [1.6, 0.9], spread: [-0.2, 0.4], head: [0, -0.3] })], [143.3, POSE({ arms: [1.9, 1.2], spread: [-0.35, 0.1], head: [0.05, -0.3] })]]);
  at(F.FROM, () => { far.forEach((h) => h.reset(1)); me.h.reset(1); her.h.reset(1); roomH.reset(1); bed.reset(1); coat.visible = false; photo.visible = false;
    (BU.parts || []).forEach((h) => h.reset(1)); if (BU.clockH) BU.clockH.reset(0); if (BU.chimneyH) BU.chimneyH.reset(0); BU.wheels.forEach((w) => (w.visible = false)); });
  at(118.9, () => { coat.visible = true; });
  at(119.5, () => { photo.visible = true; });
  at(121.6, () => H.fold(roomH, false));
  at(128.5, () => { if (BU.clockH) H.fold(BU.clockH, true); });
  at(128.9, () => { if (BU.chimneyH) H.fold(BU.chimneyH, true); BU.wheels.forEach((w) => (w.visible = true)); });

  each((T, dt) => {
    const kD = sstep(121.0, 123.0, T); H.mixMood('room', 'dream', kD); life.setNight(1);
    H.lampLights.forEach((Lt) => { Lt.intensity = 4 * 0.8 * (1 - kD); });
    rainWin.update(T, 1 - kD);
    // the walls fall outward
    walls.forEach((w, i) => { w.rotation.x = -(PI / 2 - 0.02) * EASE_OUT(clamp01((T - 120.9 - i * 0.18) / 0.8)); });
    // the dream: houses let down upside down, the whale, the stars twinkle
    upside.forEach((o, i) => { hangIn(o, T, 122.0 + i * 0.12, o.L1, { dur: 1.8, L0: 8 }); o.update(T, cam); });
    hangIn(whale, T, 122.8, whale.L1, { dur: 2.2, L0: 8 }); whale.group.position.x = 8 + (T - 122) * 1.1; whale.update(T, cam);
    stars.forEach((o, i) => { hangIn(o, T, 121.8 + (i % 10) * 0.1, o.L1, { dur: 1.6, L0: 6 }); o.card.userData.setGlow?.(1.2 + 0.8 * twinkle(T, i)); o.update(T, cam); });
    // the bed: floats, lands on the road, turns into the time machine, drives
    let bx, by, bz, byaw;
    if (T < 129.6) [bx, by, bz, byaw] = bedTrack(T);
    else { const [x, z, yaw] = bedPath.at(driveS(T)); bx = x; bz = z; byaw = Math.atan2(Math.cos(yaw) * 0 + 1, 0) * 0 + yaw; by = Math.abs(Math.sin(T * 9)) * 0.08 * (T < 134.3 ? 1 : 0); }
    bed.group.position.set(bx, by + 0.02, bz); bed.group.rotation.set(T > 129.6 && T < 134.3 ? Math.sin(T * 7) * 0.03 : 0, byaw, T > 129.6 && T < 134.3 ? Math.sin(T * 5) * 0.04 : 0);
    if (BU.hands?.length) { BU.hands[1].rotation.z = T > 128.6 ? (T - 128.6) * 6 : 0; BU.hands[0].rotation.z = T > 128.6 ? (T - 128.6) * 0.6 : 0; }
    BU.wheels.forEach((w) => { w.rotation.z = -driveS(T) / 0.45; });
    // snow over the snow stretch while he passes
    snow.forEach((m, i) => { const u = ((T * 0.4 + i * 0.137) % 1); m.visible = T > 129.4 && T < 132.5; m.position.set(10 + (i * 0.31) % 12, 7 - u * 7, -12 + (i * 0.53) % 10); m.lookAt(cam); });
    // the alarm clock rings; the dream rolls in from its edges; she fades to pencil
    alarm.rotation.z = T > 138.4 ? Math.sin(T * 42) * 0.12 : Math.sin(T * 0.5) * 0.03;
    herPencil.fade(clamp01((T - 139.2) / 2.4), T);
    // him: walk in, the coat, onto the bed, ride it, jump down, run to her
    if (T < 119.4) { const u = sstep(117.32, 118.3, T); me.place(lerp(2.4, 2.0, u), lerp(4.6, -0.4, u), lerp(PI + 0.1, PI - 0.6, u), 0); if (T < 118.3) me.stride((T - 117.32) * 1.6, 1 - sstep(118.0, 118.3, T)); else me.pose(mPose(T)); }
    else if (T < 120.0) { const u = sstep(119.2, 119.9, T); bed.group.updateMatrixWorld(true); BU.footSeat.getWorldPosition(footPos);
      me.place(lerp(2.0, footPos.x, u), lerp(-0.4, footPos.z, u), lerp(-0.9, byaw, u), lerp(0, footPos.y, u)); if (T < 119.6) me.stride((T - 119.0) * 1.6, 1 - sstep(119.4, 119.6, T)); else me.pose(mPose(T)); }
    else if (T < 134.4) { bed.group.updateMatrixWorld(true); const lying = T < 124.6; (lying ? BU.footSeat : BU.seat).getWorldPosition(lying ? footPos : seatPos);
      const p = lying ? footPos : seatPos; me.place(p.x, p.z, byaw, p.y - 0.02); me.pose(mPose(T)); }
    else { const jumpU = clamp01((T - 134.4) / 0.6); bed.group.updateMatrixWorld(true); BU.seat.getWorldPosition(seatPos);
      const runTo = [HER[0] - 1.05, HER[1] + 0.35], runU = sstep(135.0, 136.9, T);
      const rx = Math.cos(byaw), rz = -Math.sin(byaw), side = rx * (HER[0] - seatPos.x) + rz * (HER[1] - seatPos.z) >= 0 ? 1 : -1, land = [seatPos.x + rx * side * 2.1, seatPos.z + rz * side * 2.1];   // half the bed's width (1.4) and a step clear
      // she stands off the bed's head: he runs round its corner, never across it (the bed's frame: x across, -z to its head, 4.4 long)
      const lr = bed.group.worldToLocal(new THREE.Vector3(runTo[0], 0, runTo[1])), pts = [land];
      if (Math.abs(lr.x) < 2.1 && (lr.z < -4.4 || lr.z > 0)) { const c = bed.group.localToWorld(new THREE.Vector3(side * 2.1, 0, lr.z < -4.4 ? -5.1 : 0.7)); pts.push([c.x, c.z]); }
      pts.push(runTo);
      const segL = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])); let d = runU * segL.reduce((a, b) => a + b, 0), k = 0;
      while (k < segL.length - 1 && d > segL[k]) { d -= segL[k]; k++; }
      const f = segL[k] ? Math.min(1, d / segL[k]) : 1, hU = 1 - (1 - jumpU) * (1 - jumpU);   // off the side fast, then down: the feet clear the bed's edge
      const x = runU > 0 ? lerp(pts[k][0], pts[k + 1][0], f) : lerp(seatPos.x, land[0], hU), z = runU > 0 ? lerp(pts[k][1], pts[k + 1][1], f) : lerp(seatPos.z, land[1], hU), y = T < 135 ? lerp(seatPos.y, 0, jumpU) + Math.sin(jumpU * PI) * 0.7 : 0;
      const spin = T > 138.4 ? (T - 138.4) * 1.6 * (1 - sstep(140.2, 141.0, T)) + sstep(140.2, 141.0, T) * 1.6 * 1.8 : 0, cx = HER[0] - 0.525, cz = HER[1] + 0.175;
      const sx = cx + (x - cx) * Math.cos(spin) - (z - cz) * Math.sin(spin), sz = cz + (x - cx) * Math.sin(spin) + (z - cz) * Math.cos(spin);
      me.place(sx, sz, 0.9 + spin, y); if (T > 135.0 && T < 136.9) me.stride((T - 135) * 3.4, sstep(135.0, 135.2, T) * (1 - sstep(136.7, 136.9, T))); else me.pose(mPose(T));
      const hx = cx + (HER[0] - cx) * Math.cos(spin) - (HER[1] - cz) * Math.sin(spin), hz = cz + (HER[0] - cx) * Math.sin(spin) + (HER[1] - cz) * Math.cos(spin); her.place(hx, hz, -1.2 + spin, 0); }
    if (T < 134.4) her.place(HER[0], HER[1], -0.9, 0);
    her.h.group.visible = T > 122.4; her.pose({ ...herPose(T), y: Math.sin(T * 2.1) * 0.01 });
  });

  // ---- 6. the camera -------------------------------------------------------------------------------------------------------
  const bedAt = (dy = 1.2) => () => [bed.group.position.x, bed.group.position.y + dy, bed.group.position.z];
  F.camera(cameraRig([
    // 21 his room: the coat, the bed, the walls fall, the bed floats up
    { t0: 117.32, t1: 120.8, a: { tgt: [1.4, 1.4, 0.2], az: 10, pitch: 14, dist: 10 }, b: { tgt: [0.2, 1.2, 0.6], az: 18, pitch: 18, dist: 9 }, ease: 'sine', focus: () => [me.x, 1.2, me.z], lens: { focusBand: 0.42, ramp: 0.34, maxBlur: 12 } },
    { t0: 120.8, t1: 122.42, a: { tgt: [0.2, 1.2, 0.6], az: 18, pitch: 18, dist: 9 }, b: { tgt: [0.6, 3.2, -2.0], az: 24, pitch: 10, dist: 13 }, ease: 'inout', focus: bedAt(0.8), lens: { focusBand: 0.46, ramp: 0.36, maxBlur: 12 } },
    // 22 the dream town; her at the end of the road; he sits up, rubs his eyes, waves
    { t0: 122.42, t1: 124.4, a: { tgt: [0.6, 3.6, -3.0], az: 24, pitch: 8, dist: 16 }, b: { tgt: [6, 4.2, -6], az: 40, pitch: 6, dist: 20 }, ease: 'sine', focus: bedAt(0.8), lens: { focusBand: 0.52, ramp: 0.4, maxBlur: 11 } },
    { t0: 124.4, t1: 128.48, a: { tgt: [2.2, 2.0, -5.0], az: 64, pitch: 8, dist: 8 }, b: { tgt: [3.0, 1.6, -6.6], az: 70, pitch: 8, dist: 8.5 }, ease: 'sine', focus: () => [me.x, me.h.group.position.y + 0.9, me.z], lens: { focusBand: 0.44, ramp: 0.34, maxBlur: 12 } },
    // 23 the bed turns into the time machine and drives down the road through the seasons
    { t0: 128.48, t1: 134.34, path: (e, T) => { const [x, , z] = [bed.group.position.x, 0, bed.group.position.z]; return { tgt: [x + 1.5, 1.6, z], az: lerp(150, 30, e), pitch: lerp(10, 12, e), dist: lerp(9, 11, e) }; }, ease: 'lin', focus: bedAt(1.0), lens: { focusBand: 0.46, ramp: 0.36, maxBlur: 12 } },
    // 24 at the lone tree: down, running to her, the hug, turning round; the clock rings; the dream rolls up
    { t0: 134.34, t1: 137.2, a: { tgt: [62, 1.6, -8.4], az: 36, pitch: 10, dist: 11 }, b: { tgt: [63.6, 1.4, -9.0], az: 24, pitch: 10, dist: 8 }, ease: 'inout', focus: () => [me.x, 1.2, me.z], lens: { focusBand: 0.44, ramp: 0.34, maxBlur: 12 } },
    { t0: 137.2, t1: 143.3, a: { tgt: [63.7, 1.4, -9.2], az: 24, pitch: 10, dist: 8 }, b: { tgt: [63.8, 2.6, -9.4], az: 10, pitch: 6, dist: 10 }, ease: 'sine', focus: [63.75, 1.2, -9.4], lens: { focusBand: 0.46, ramp: 0.36, maxBlur: 12 } },
  ], { fov: 42 }));

  sketchReveal(H, F, sheet, { unAt: (x, z) => 139.0 + Math.max(0, 48 - Math.hypot(x - 63.7, z + 9.4)) * 0.05, at: frontAt({ origin: [0, -2], t0: 121.5, speed: 9, R: 9, wobble: 1.0 }), cell: 5.5, keepUp: [me.h, her.h], ignore: [roomH, bed, ...(BU.parts || []), ...far] });
  solidWorld(H, F);
  window.__dbg = { me, her, bed };
  H.start();
}
