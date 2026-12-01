/*
 * SET: TOWN. A small hill town at night under a mobile of paper stars and a paper moon, a meadow at its edge where the
 * dreamer lies watching them, a lone tree on a far hill. Two instances: town-night (0 - 47.6 s: the title, the town
 * rising, stars lowered on their threads, a trail of stars to "you", the falling star and the wish, the town going to
 * sleep) and town-dawn (166.6 s - end: the stars reeled up, the walk to the lone tree, the star left on a branch, the
 * sun, the town folding shut, the title again).
 *
 * PAPER SPEC
 * BRIEF    a moonlit hill town, night -> dawn; longing, waiting, letting go. Must: stars, the moon, a falling star, a
 *          wish, sleeping windows, a sunrise. No sky except the backdrop flat at the far edge.
 * SUBJECT  the paper sky is a mobile: every star and the moon hang on threads from above the frame, so the world below
 *          is a pop-up book under a hanging sky. The reader looks first at the dreamer on the meadow.
 * STOCK    cardstock, quiet fibre; cool stock '#f1f0ed' so creams stay cream under the moon
 * PALETTE  ground sage-blue #95a198 / washes #8b988f #9eaaa1; meadow #a3b09f; lane cobble #c9c3b5; walls cream #e5e1d5,
 *          rose #e0d0c9, sky-blue #d3dadd, butter #dfd4bc; roofs terracotta #a5766c, slate #707c92, teal #628684,
 *          plum #8a6b7a; stars butter-gold #d7c59a (accent), windows #e0cba0, ink #4a445f, shadow leak navy #505b93
 * LIGHT    night: moon key #dce2f4 1.7 from upper left (az ~-55, 50 up), blue fill 0.75, navy leak, lamps 4.5;
 *          dawn: rose key low from the east, cool fill; morning: warm day key
 * LENS     fov 24-30, pitch 40-64 (low 22-34 only against the sky flat), band 0.3, blur 16-18 px
 * GROUND   sage meadow washes, torn cobble lane, a round plaza, garden patches, a lighter meadow with a worn path
 * LAYOUT   the lane runs front-left to back-right through the plaza (clock tower); 12 box-fold houses; the meadow on
 *          the right; the trail from the dreamer's spot to the lone tree; far hills and the sky flat close the top
 * MOTION   rises ripple out from the plaza; stars lowered on threads with a small bounce; window lights blink on
 * LIFE     night: fireflies, low mist; dawn: birds, chimney smoke, butterflies
 * TYPES    houses box folds, tower prism + clock card, trees crosses, bushes/tufts/rocks cards, hills stacked sails,
 *          stars/moon hanging cards, sky a backdrop flat, people paper models
 */
import { createHarness, MOODS } from '../harness.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { P2, THREE, L, bar, film, hangIn, cameraRig, track, POSE, shade, mix, rgba, base, sstep, lerp, lerp3, clamp01, twinkle, rrectPts } from '../mv/core.js';
import * as K from '../mv/props.js';
import { actor, pathOf } from '../mv/doll.js';
import { sketchReveal, frontAt } from '../mv/reveal.js';

export default async function town(ctx) {
  const PART = ctx.part || 'night', DAWN = PART === 'dawn', MACHINE = PART === 'machine';
  const NIGHT_PAGE = !DAWN;   // the night parts are printed on a blue page, the dawn on a fresh spring green one
  const C = {
    ...(NIGHT_PAGE ? {
      ground: '#6c7da5', wash: ['#6174a0', '#7585a9', '#687aa4', '#7b8bac', '#5d6f98'], meadow: '#8192b2', meadowPath: '#c0cde1', garden: '#5d719f',
      lane: '#f2f1f5', laneEdge: '#cccfde', plaza: '#ecebf2',
      crowns: ['#485c8a', '#3f5e7f', '#4d6b8b', '#44547c'], leafAcc: [['#9dc8cf', '#e7d9b4'], ['#b1d6ca', '#f0cfd6'], ['#c3dbec', '#ece2c2'], ['#aacadc', '#f2d8e2']],
      trunk: '#44405e', bush: ['#4a678e', '#4c7489', '#556498'], tuft: '#59769b', rock: '#b2bacf',
    } : {
      ground: '#9cb793', wash: ['#94af8c', '#a4c09c', '#8faa88', '#abc4a2', '#99b490'], meadow: '#b3c9a5', meadowPath: '#e7edd8', garden: '#87a683',
      lane: '#f5f1e8', laneEdge: '#d9d0be', plaza: '#ede7d8',
      crowns: ['#58956b', '#659f78', '#528a74', '#75a276'], leafAcc: [['#b9d0a0', '#e5d9af'], ['#c9deac', '#f0cfcf'], ['#b3d6ba', '#ece6c3'], ['#c2d7a5', '#f2d8df']],
      trunk: '#71594e', bush: ['#61956c', '#709f6c', '#568a74'], tuft: '#80a579', rock: '#c5c8cf',
    }),
    ink: '#3f4260',
    walls: ['#f8f5ee', '#f7e5e5', '#e5edf4', '#ede3c7', '#f4edf3'], roofs: ['#cd8d87', '#798bbc', '#50a6a0', '#c086a0', '#cfa27e'],
    shutters: ['#5ba099', '#798bbc', '#c086a0', '#8ca669'], doors: ['#798bbc', '#cd8d87', '#5ba099', '#937eb3'],
  };
  const moods = {
    ...MOODS,
    night: { key: '#e3e9f7', ki: 2.1, dir: [-0.75, 0.9, 0.5], fill: '#adb7d4', fi: 1.10, sky: '#6c7aa9', skyG: '#42445a', si: 0.9, leak: '#505b93', wrap: 0.4, glow: 1.4, lamp: 4.5,
      post: { exposure: 1.06, tint: [0.99, 0.99, 1.02], saturation: 0.94, contrast: 0.98, haze: '#434e7a', hazeStart: 75, hazeEnd: 230, hazeAmount: 0.4, vignette: 0.06, vignetteColor: '#1b1e40', shadowTint: '#343c68', shadowLift: 0.08, aoTint: '#343c68' } },
    golden: { key: '#e8d0b8', ki: 3.0, dir: [-0.85, 0.5, 0.5], fill: '#caccd8', fi: 0.98, sky: '#f4e9dc', skyG: '#97908c', si: 0.45, leak: '#986f5d', glow: 0.6, lamp: 1.5,
      post: { exposure: 0.9, tint: [1.02, 0.99, 0.98], saturation: 1.0, haze: '#d7c7af', hazeStart: 75, hazeEnd: 230, hazeAmount: 0.3, vignette: 0.06, vignetteColor: '#452d1c', shadowTint: '#53351d', aoTint: '#735239' } },
    dawn: { key: '#eacbbe', ki: 2.6, dir: [0.85, 0.42, 0.3], fill: '#aeb2ca', fi: 1.16, sky: '#e2cdd4', skyG: '#82798f', si: 0.8, leak: '#7f6288', wrap: 0.35, glow: 1.0, lamp: 2.5,
      post: { exposure: 1.04, tint: [1.01, 0.98, 1.0], saturation: 0.94, contrast: 0.98, haze: '#d9c1cc', hazeStart: 75, hazeEnd: 230, hazeAmount: 0.28, vignette: 0.05, vignetteColor: '#2e2748', shadowTint: '#4a3c67', aoTint: '#59476a' } },
    morning: { key: '#f8f2e9', ki: 3.3, dir: [0.8, 0.85, 0.45], fill: '#eceff4', fi: 1.04, sky: '#f8fafd', skyG: '#acb7a5', si: 0.5, leak: '#65819f', wrap: 0.3, glow: 0.3, lamp: 0,
      post: { exposure: 0.96, tint: [1.0, 1.0, 1.0], saturation: 0.94, contrast: 0.98, haze: '#e2eaf0', hazeStart: 75, hazeEnd: 230, hazeAmount: 0.16, vignette: 0.02, vignetteColor: '#233452', shadowTint: '#455972', aoTint: '#51617a' } },
  };
  const H = createHarness({ bounds: { x0: -80, x1: 90, z0: -80, z1: 56 }, ground: C.ground, stock: '#fbfaf9',
    view: { pitch: 48, dist: 46, target: [2, 1.5, -4], fov: 26 }, light: { keyDir: [-0.75, 0.9, 0.5], shadowExtent: 62, distance: 120, mapSize: 4096, leak: '#505b93' },
    lens: { focusBand: 0.3, ramp: 0.3, maxBlur: 17, greenDesat: 0, aoTint: '#343c68', haze: '#39426d' }, moods, mood: 'night', autoOpen: false, roam: true, crossTurn: 40 });
  const F = film(H, ctx);
  const R0 = 1;
  const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: R0, ...o });

  // ---- 1. the plan: lane, plaza, meadow, trail -----------------------------------------------------------------
  const lane = P2.pathLine([[-46, 38], [-33, 25], [-22, 14], [-11, 6], [-1, -1], [7, -7], [12, -15], [16, -26], [19, -40], [21, -60]]);
  const branch = P2.pathLine([[-1, -1], [6, 2.5], [12, 5.5], [17.5, 7]]);
  const PLAZA = [-1, -2, 6.4];
  const TRAILC = [[24.6, 3.6], [26.4, -0.8], [29.6, -5.8], [32.3, -10.8], [34.5, -15.2], [36.0, -18.2]];
  const trail = P2.pathLine(TRAILC);
  const DREAM_AT = [23.4, 5.6], LONE = [38.8, -22.8], YOU_AT = [36.7, -19.7], FALL_AT = [22.3, 0, 8.0];
  const HOME_WALK = [[9.6, 12.6], [12.6, 9.0], [17.5, 7.0], [20.6, 6.2], [23.2, 5.7]], homeWalk = P2.pathLine(HOME_WALK);
  const M0 = [38, 1.5], MSPOT = [31.5, 6.2];          // the time machine in the meadow (town-machine), where he stands
  const meadowPoly = Array.from({ length: 48 }, (_, i) => { const a = i / 48 * Math.PI * 2; return [31 + Math.cos(a) * 19 * (1 + 0.06 * Math.sin(a * 5)), -6 + Math.sin(a) * 30 * (1 + 0.05 * Math.sin(a * 7 + 1))]; });
  const inMeadow = (x, z) => ((x - 31) / 19) ** 2 + ((z + 6) / 30) ** 2 < 1;
  const HOUSES = [   // x, z, yaw, w, d, wallH, roofH, palette index
    [-31, 12.5, 0.38, 4.4, 3.6, 3.3, 2.3, 0], [-23, 3.2, 0.3, 4.8, 3.8, 4.7, 2.6, 1], [-14.5, -3.6, 0.22, 4.2, 3.4, 3.3, 2.3, 2],
    [-6.8, -14.2, 0.1, 4.6, 3.6, 4.7, 2.5, 3], [6.4, -16.4, -0.12, 4.4, 3.6, 3.4, 2.4, 4], [12.2, -25.6, -0.2, 4.2, 3.4, 3.3, 2.3, 1],
    [3.6, -27.6, 0.05, 3.8, 3.2, 3.2, 2.2, 2], [-16.5, -15.5, 0.25, 4.0, 3.4, 3.2, 2.2, 0], [-27.5, 26.5, 0.22, 4.4, 3.6, 3.3, 2.3, 3],
    [-13.2, 17.4, 0.1, 4.6, 3.6, 3.4, 2.4, 1], [9.4, 9.8, -0.15, 4.2, 3.4, 3.3, 2.3, 4], [-3.8, 12.4, 0.05, 4.0, 3.4, 3.2, 2.2, 2],
    [-36, -4, 0.35, 4.2, 3.4, 3.3, 2.3, 4], [22, -38, -0.25, 4.0, 3.4, 3.2, 2.2, 0],
  ];
  const TOWER = [-0.4, -11.2];
  const keep = [[TOWER[0], TOWER[1] - 1.5, 4.2], [DREAM_AT[0], DREAM_AT[1], 4.2], [LONE[0], LONE[1], 4.5], [FALL_AT[0], FALL_AT[2], 2.2], [YOU_AT[0], YOU_AT[1], 2.2], [0, 13, 8], [M0[0], M0[1], 7.5], [MSPOT[0], MSPOT[1], 2.4]];
  for (const [x, z, , w, d] of HOUSES) keep.push([x, z - d * 0.3, Math.max(w, d) * 0.85]);
  const free = (x, z, m = 0) => lane.dist(x, z) > 3.3 + m && branch.dist(x, z) > 2.2 + m && Math.hypot(x - PLAZA[0], z - PLAZA[1]) > PLAZA[2] + 1 + m
    && trail.dist(x, z) > 1.9 + m && homeWalk.dist(x, z) > 1.4 + m && keep.every(([kx, kz, r]) => Math.hypot(x - kx, z - kz) > r + m);

  // ---- 2. the printed ground -------------------------------------------------------------------------------------
  const sheet = H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, drifts }) => {
    washes(C.wash);
    torn(meadowPoly, rgba(C.meadow, 0.75), 'rgba(236,232,206,0.45)');
    for (const [x, z, yaw, w, d] of HOUSES) {   // garden patches behind and around the houses
      const pts = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return [x + Math.cos(a) * (w * 0.95) * (1 + 0.1 * Math.sin(i * 3.1)), z - d * 0.4 + Math.sin(a) * (d * 1.0) * (1 + 0.1 * Math.cos(i * 2.3))]; });
      torn(pts, rgba(C.garden, 0.6), 'rgba(236,232,206,0.35)');
    }
    const ring = (r) => Array.from({ length: 40 }, (_, i) => { const a = i / 40 * Math.PI * 2; return [PLAZA[0] + Math.cos(a) * r, PLAZA[1] + Math.sin(a) * r]; });
    torn(ring(PLAZA[2] + 0.5), C.laneEdge); torn(ring(PLAZA[2]), C.plaza);
    torn(bandOf(lane.pts, 1.85), C.laneEdge); torn(bandOf(lane.pts, 1.5), C.lane);
    torn(bandOf(branch.pts, 1.15), C.laneEdge); torn(bandOf(branch.pts, 0.9), C.lane);
    torn(bandOf(trail.pts, 0.62), rgba(C.meadowPath, 0.65), 'rgba(240,236,210,0.3)');
    // cobbles: fat rounded stones along the lane and in rings on the plaza, three tones
    const stone = (x, z, s) => { g.fillStyle = [shade(C.lane, -0.12), shade(C.lane, 0.06), shade(C.lane, -0.22)][Math.floor(rnd() * 3)]; g.beginPath(); g.ellipse(X(x), Z(z), s * ppu, s * 0.72 * ppu, rnd() * 3, 0, 7); g.fill(); };
    for (const pts of [lane.pts, branch.pts]) for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 5; k++) { const [x, z] = pts[i], w = pts === lane.pts ? 1.25 : 0.75; stone(x + (rnd() - 0.5) * 2 * w, z + (rnd() - 0.5) * 0.8, 0.17 + rnd() * 0.08); }
    for (let r = 1; r < PLAZA[2]; r += 0.8) for (let a = 0; a < Math.PI * 2; a += 0.55 / r) stone(PLAZA[0] + Math.cos(a) * r, PLAZA[1] + Math.sin(a) * r, 0.2 + rnd() * 0.06);
    g.fillStyle = shade(C.plaza, -0.25); g.beginPath(); g.arc(X(PLAZA[0]), Z(PLAZA[1]), 0.9 * ppu, 0, 7); g.fill();
    drifts((x, y) => {   // grass ticks and tiny flowers gathered in drifts
      const t = rnd();
      if (t < 0.7) { g.strokeStyle = rgba(rnd() < 0.5 ? '#7c8d7d' : '#a6b1a0', 0.7); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 5 - rnd() * 5); g.stroke(); }
      else { g.fillStyle = ['#e8e3d5', '#e2cdd1', '#d2cbdd'][Math.floor(rnd() * 3)]; for (let q = 0; q < 5; q++) { const a = q / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(a) * 2.2, y + Math.sin(a) * 2.2, 1.6, 0, 7); g.fill(); } }
    }, { n: 16000 });
  });

  // ---- 3. pieces -----------------------------------------------------------------------------------------------
  let rnd = K.rnd(101);
  const risers = [];                        // every hinge that rises in the opening, with its ripple delay
  const add = (h, x, z) => { h.rx = x; h.rz = z; risers.push(h); return h; };
  // the sky flat and the far hills close the top of the low shots
  const sky = popup(...K.skyArt(rnd, { w: 190, h: 46 }), { x: 6, z: -66, yaw: 0, res: 0.35, effects: 0 });
  // the dawn: a second sky flat that stands up in front of the night one when the sun comes
  const dawnSky = popup(...K.skyArt(K.rnd(515), { w: 190, h: 44, top: '#e1c3b2', low: '#e3d4dd', cloud: '#e6c9c9', star: '#f7f2e6', stars: 14 }), { x: 6, z: -63.5, yaw: 0, res: 0.35, effects: 0 });
  for (let k = 0; k < 3; k++) for (let j = 0; j < 5; j++) {
    const w = 34 + rnd() * 12, x = -70 + j * 34 + (k % 2) * 14 + (rnd() - 0.5) * 6;
    popup(...K.hillArt(rnd, { w, h: 13 - k * 3 + rnd() * 2, col: ['#576995', '#6277a0', '#7385a6'][k], crest: ['#7181a9', '#8291b3', '#8a9cba'][k], marks: '#c4cfe4', bumps: 2 }), { x, z: -58 + k * 4.5, yaw: (rnd() - 0.5) * 0.08, res: 0.5 });
  }
  // a mid row of hills behind the town and the meadow
  for (const [x, z, w, h, c] of [[-40, -40, 26, 8, '#567e8a'], [-12, -44, 30, 9, '#567496'], [20, -48, 26, 8.5, '#5b8694'], [52, -40, 26, 9, '#567e8a'], [-62, -24, 22, 7, '#5b8694']])
    for (let k = 0; k < 3; k++) popup(...K.hillArt(rnd, { w: w * (1 - k * 0.12), h: h * (1 - k * 0.2), col: shade(c, k * 0.12), crest: shade(c, 0.12 + k * 0.12) }), { x: x + (k - 1) * 1.5, z: z + k * 1.6, yaw: (rnd() - 0.5) * 0.1, res: 0.6 });

  // houses with little gardens
  const houses = [];
  HOUSES.forEach(([x, z, yaw, w, d, wallH, roofH, pi], i) => {
    const colors = { wall: C.walls[pi], roof: C.roofs[(pi + i) % C.roofs.length], shutter: C.shutters[i % 4], door: C.doors[(i + 1) % 4], flower: ['#cfa19a', '#e2cdd1', '#e4d9c4'][i % 3] };
    const node = K.makeHouse(H, x, z, { w, d, wallH, roofH, seed: 70 + i * 13, colors });
    const h = add(popup(null, null, { node, height: wallH + roofH, x, z, yaw, level: true }), x, z);
    houses.push({ h, node, x, z, yaw, w, d, i });
    // a door scene: 2-3 different small pieces at the front corner
    const u = (i % 2 ? 1 : -1) * (w / 2 + 1.1), v = 1.0, gx = x + u * Math.cos(yaw) + v * Math.sin(yaw), gz = z - u * Math.sin(yaw) + v * Math.cos(yaw);
    add(popup(...K.bushArt(rnd, { w: 2.4, h: 1.3, col: C.bush[i % 3], acc: ['#e7e1cf', '#cfa19a'] }), { x: gx, z: gz, sway: 0.4 }), gx, gz);
    add(popup(...K.flowerBedArt(rnd, { w: 2.2, h: 0.8 }), { x: gx + 0.9 * Math.cos(yaw), z: gz + 0.9, sway: 0.3 }), gx, gz);
    if (i % 3 === 0) add(popup(...K.fenceArt({ w: 3.6, h: 1.2, n: 5, wood: '#b9b2a4' }), { x: x - u * 0.2 + 1.2, z: z + d * 0.25 + 1.6, yaw: yaw + 0.1 }), x, z + 2);
  });
  // the clock tower on the plaza: a prism with a pyramid roof and a clock card with two hands
  const towerPaints = {
    wall: (P) => { base(P, '#d6d0c4', { k: 0.06 }); P.marks('brick', { color: '#aba596', alpha: 0.45, size: 0.09, density: 0.8 });
      P.layer((g) => { g.fillStyle = '#c3bcae'; g.fillRect(P.box.x0 - 1, P.box.y1 - 0.6, P.box.w + 2, 0.6); g.fillRect(P.box.x0 - 1, 0, P.box.w + 2, 0.7); }, '#c3bcae', { lip: 0.8 });
      P.layer((g) => { g.fillStyle = '#707c92'; const cx = (P.box.x0 + P.box.x1) / 2; g.beginPath(); g.moveTo(cx - 0.45, 2.2); g.lineTo(cx - 0.45, 3.6); g.arc(cx, 3.6, 0.45, Math.PI, 0, true); g.lineTo(cx + 0.45, 2.2); g.closePath(); g.fill(); }, '#707c92');
      P.draw((g) => { const cx = (P.box.x0 + P.box.x1) / 2; g.fillStyle = '#e0cba0'; g.fillRect(cx - 0.3, 2.35, 0.6, 1.1); });
      P.glow((g) => { const cx = (P.box.x0 + P.box.x1) / 2; g.fillRect(cx - 0.3, 2.35, 0.6, 1.1); });
      P.innerShade('#5b5040', { alpha: 0.3, blurPx: 10 }); },
    roof: (P) => { base(P, '#707c92', { k: 0.06, shadeAlpha: 0 }); P2.scallopTiles(P, P.box, { color: '#707c92', rows: 5 }); },
  };
  const towerNode = prismFold([[-1.7, 0], [1.7, 0], [1.7, -3.4], [-1.7, -3.4]], { h: 11, roof: 'pyramid', roofH: 4, paper: H.paper, seed: 901, paints: towerPaints, print: H.cardOpts(TOWER[0], TOWER[1], 1, null, 1.4) });
  const clock = new THREE.Group(); clock.position.set(0, 8.6, 0.16); towerNode.add(clock);
  { const [cp, cpaint] = K.clockFaceArt(1.35, { rim: '#707c92', dial: '#ece5d7', ink: '#4a445f' }); clock.add(makeCard(cp, { paint: cpaint, paper: H.paper, seed: 905, pxPerUnit: 110, folds: [], contact: null })); }
  const hands = [[0.75, 0.13], [1.05, 0.09]].map(([Lh, w], k) => { const piv = new THREE.Group(); piv.position.z = 0.07 + k * 0.05; clock.add(piv); const [pts, paint] = K.handArt(Lh, { w, col: '#4a445f' }); piv.add(makeCard(pts, { paint, paper: H.paper, seed: 910 + k, pxPerUnit: 140, folds: [], contact: null, thickness: 0.04 })); return piv; });
  const tower = add(popup(null, null, { node: towerNode, height: 15, x: TOWER[0], z: TOWER[1], yaw: 0, level: true }), TOWER[0], TOWER[1]);
  // lamps along the lane (practicals) and benches on the plaza
  const LAMPS = [];
  for (const [px, pz, sd] of [[-27.5, 19.5, 1], [-16.5, 10.5, -1], [-6.5, 2.8, 1], [3.5, -4.5, -1], [9.6, -11.2, 1], [14.6, -21, -1], [3.2, 3.2, 1], [-5.2, -6.6, -1]]) {
    const x = px + sd * 0.8, z = pz;
    add(popup(...K.lampArt({ h: 3.8 }), { x, z, cross: true, res: 1.4 }), x, z);
    H.lamp(x, 3.4, z + 0.2, 0.8, 10); LAMPS.push([x, z]);
  }
  for (const [x, z, yaw] of [[-4.6, 2.6, 0.5], [3.4, -0.2, -0.5]]) add(popup(...K.benchArt(), { x, z, yaw, res: 1.3 }), x, z);
  // trees: a few by hand (the plaza, the meadow edge), then the fill
  const tree = (x, z, s = 1, kind = 0) => {
    const ci = Math.floor(rnd() * 4), art = kind === 1 ? K.cypressArt(rnd, { w: 2.2 * s, h: 7.2 * s, col: shade(C.crowns[ci], -0.04), acc: C.leafAcc[ci][0] })
      : K.treeArt(rnd, { w: 5 * s, h: 7.2 * s, crown: C.crowns[ci], acc: C.leafAcc[ci], trunk: C.trunk, blossom: rnd() < 0.3 ? ['#ede8de', '#e2cdd1', '#d5c293'] : null });
    return add(popup(...art, { x, z, cross: true, sway: 0.5, res: inMeadow(x, z) ? 1.6 : 1 }), x, z);
  };
  for (const [x, z, s, k] of [[-6.5, -8.5, 0.9, 1], [5.6, -8.8, 0.85, 1], [-9, 1.5, 1.0, 0], [12.2, 15.5, 1.1, 0], [16.5, -2.5, 0.95, 0], [14.5, -9.5, 1.05, 1], [44, -8, 1.1, 0], [45, 6, 1.0, 0], [42, -30, 1.0, 1], [28, 16, 1.0, 0]]) tree(x, z, s, k);
  // the lone tree on its hill: a big tree on nested sails, where "you" waits and where the star is left at dawn
  for (let k = 0; k < 3; k++) popup(...K.hillArt(rnd, { w: 15 - k * 2.5, h: 3.6 - k * 0.9, col: shade('#699f79', k * 0.1), crest: shade('#95bb9b', k * 0.08), bumps: 1 }), { x: LONE[0] + 1.5 - k * 0.6, z: LONE[1] - 3.2 + k * 1.3, yaw: -0.25, res: 1.2 }); add(H.hinges[H.hinges.length - 1], LONE[0], LONE[1] - 3);
  const loneArt = K.treeArt(K.rnd(4242), { w: 7.4, h: 9.6, crown: '#677e8a', acc: ['#b2c2bd', '#e5dac5'], trunk: '#685951', blossom: ['#f1eae3', '#e9d5d7', '#d5c293'], leaves: 24 });
  const lone = add(popup(...loneArt, { x: LONE[0], z: LONE[1], cross: true, sway: 0.4, res: 2.2 }), LONE[0], LONE[1]);
  // the fill: trees where the plan is green and free, groups of different small pieces elsewhere
  rnd = K.rnd(202);
  const placed = [];
  const lush = (x, z) => 0.5 + 0.25 * Math.sin(x * 0.11 + 1.3) * Math.sin(z * 0.13 + 0.4) + 0.15 * Math.sin(x * 0.2 + z * 0.17 + 2.2);
  for (let gz = -40; gz <= 38; gz += 3.8) for (let gx = -54; gx <= 56; gx += 3.8) {
    const x = gx + (rnd() - 0.5) * 2.6, z = gz + (rnd() - 0.5) * 2.6, l = lush(x, z);
    if (!free(x, z, 0.6) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.2)) continue;
    const meadow = inMeadow(x, z);
    if (!meadow && l > 0.52 && rnd() < 0.85) { placed.push([x, z]); tree(x, z, 0.85 + rnd() * 0.35, rnd() < 0.25 ? 1 : 0); continue; }
    if (l < 0.36 && !meadow) continue;
    placed.push([x, z]);
    const kinds = meadow ? ['tuft', 'flowers', 'tuft', 'rock', 'bush'] : ['bush', 'tuft', 'flowers', 'rock'];
    const n = 2 + Math.floor(rnd() * 3), res = meadow ? 1.7 : 1;
    for (let k = 0; k < n; k++) {
      const kx = x + (rnd() - 0.5) * 2.4, kz = z + (rnd() - 0.5) * 2.0, kind = kinds[Math.floor(rnd() * kinds.length)];
      if (!free(kx, kz, 0.2)) continue;
      const art = kind === 'bush' ? K.bushArt(rnd, { w: 2.6 + rnd(), h: 1.3 + rnd() * 0.5, col: C.bush[Math.floor(rnd() * 3)] })
        : kind === 'tuft' ? K.tuftArt(rnd, { w: 1.4 + rnd() * 0.8, h: 1.1 + rnd() * 0.6, col: shade(C.tuft, (rnd() - 0.5) * 0.15) })
        : kind === 'flowers' ? K.flowerBedArt(rnd, { w: 1.8 + rnd(), h: 0.8 + rnd() * 0.3 })
        : K.rockArt(rnd, { w: 1.4 + rnd(), h: 0.8 + rnd() * 0.5, col: C.rock, cap: rnd() < 0.5 ? '#899882' : null });
      add(popup(...art, { x: kx, z: kz, sway: kind === 'rock' ? 0 : 0.5, res }), kx, kz);
    }
  }
  // a fence along the town side of the meadow, with a gate where the branch lane comes in
  for (const [x, z, yaw] of [[16.8, 15.5, 1.45], [16.2, -6.5, 1.35], [15.7, -11.8, 1.3]]) add(popup(...K.fenceArt({ w: 5, h: 1.3, n: 7, wood: '#bab3a5' }), { x, z, yaw, res: 1.5 }), x, z);
  // the title banner in front of the plaza (rises first, folds before the singing)
  const banner = popup(...K.bannerArt({ w: 18, h: 4.4, text: 'time machine', sub: 'mj apanay  ·  feat. aren park', col: '#eae5db', band: '#b3766a', ink: '#4a445f' }), { x: 0.5, z: 15, yaw: -0.05, res: 2.2, level: true });

  // the people
  const dreamer = actor(H, 'dreamer', { x: DREAM_AT[0], z: DREAM_AT[1], yaw: Math.PI / 2 });
  const you = actor(H, 'you', { x: YOU_AT[0], z: YOU_AT[1], yaw: -0.5 });
  // a star the dreamer can hold (rides the right arm, at the hand)
  const handStar = makeCard(K.starArt(0.42)[0], { paint: K.starArt(0.42)[1], paper: H.paper, seed: 990, back: 'mirror', folds: [], pxPerUnit: 160, contact: null, edgeWidth: 0.03, glow: 1.6 });
  handStar.position.set(0, -0.86, 0.18); handStar.visible = false; dreamer.doll.userData.arms[1].add(handStar);

  // the paper sky: stars on threads and the moon
  rnd = K.rnd(303);
  const STARS = [[20.6, 10.6, -0.6, 0.85], [26.2, 10.8, 9.5, 0.7], [18.6, 13.8, 3.2, 0.95], [29.5, 12.6, -6, 1.0], [33, 11.2, -14, 0.8], [24, 15.5, -10, 1.1], [12, 12, 4, 0.8]];
  while (STARS.length < 30) { const x = -36 + rnd() * 82, z = -34 + rnd() * 52; if (STARS.some(([sx, , sz]) => Math.hypot(x - sx, z - sz) < 6)) continue; STARS.push([x, 8.5 + rnd() * 9, z, 0.65 + rnd() * 0.6]); }
  const hangs = STARS.map(([x, y, z, s], i) => { const o = K.hanging(H, K.starArt(s, { col: ['#d7c59a', '#dccea7', '#d4bc96'][i % 3], dot: ['#c7a085', '#c38b93', '#c7aa85'][i % 3] }), { x, z, y, seed: 40 + i, swing: 0.5, ppu: 90 }); o.s = s; return o; });
  const FALLI = 0;                              // the star that falls, near the dreamer's meadow
  const moon = K.hanging(H, K.moonArt(2.8), { x: 9.5, z: -11, y: 15, seed: 7, swing: 0.4, spin: 0.25, ppu: 70, glow: 1.2 });
  // the star trail from the dreamer to "you": small stars standing on the meadow
  const trailStars = [];
  for (let i = 0; i < 14; i++) { const [x, z] = trail.pts[Math.min(trail.pts.length - 1, Math.round((i + 0.5) / 14 * (trail.pts.length - 1)))]; trailStars.push(popup(...K.starArt(0.5, { standing: true }), { x: x + (i % 2 ? 0.4 : -0.4), z, res: 2.2, level: true })); }
  // the falling star with a streamer tail
  const fall = new THREE.Group(); H.scene.add(fall); fall.visible = false;
  const fallStar = makeCard(K.starArt(0.85)[0], { paint: K.starArt(0.85)[1], paper: H.paper, seed: 991, back: 'mirror', folds: [], pxPerUnit: 120, contact: null, edgeWidth: 0.04, glow: 1.8 }); fall.add(fallStar);
  const tail = Array.from({ length: 6 }, (_, i) => { const s = 0.5 - i * 0.065; const sa = K.starArt(s, { col: '#dccea7', inner: '#f2ebd6' }); const m = makeCard(sa[0], { paint: sa[1], paper: H.paper, seed: 992 + i, back: 'mirror', folds: [], pxPerUnit: 90, contact: null, glow: 1.4 }); m.castShadow = false; H.scene.add(m); m.visible = false; return m; });
  // the sun on its stick behind the far hills (dawn)
  const sun = popup(...K.sunArt({ R: 3.6, stick: 22 }), { x: 46, z: -57, yaw: -0.15, res: 0.8, level: true });
  sun.group.position.y = -30;
  // the time machine he tries to build in the meadow (town-machine): first a blueprint lying in the grass, then giant
  // pieces taller than the houses, raised one by one on the beat, and the whole thing falling apart
  const machine = [];
  if (MACHINE) {
    const yawM = 0.55, D2 = P2.draw2;
    const at3 = (dx, dz) => [M0[0] + dx * Math.cos(yawM) + dz * Math.sin(yawM), M0[1] - dx * Math.sin(yawM) + dz * Math.cos(yawM)];
    const postPaint = (col) => (P) => { base(P, col, { k: 0.08 }); P.marks('rivet', { color: '#dfd7c2', alpha: 0.7, size: 0.25, units: true, density: 0.35 }); };
    { // the big clock face on a mast, with two hands
      const g = new THREE.Group(); g.add(makeCard(K.rectPts(0.9, 8.6), { paint: postPaint('#74697e'), paper: H.paper, seed: 1501, pxPerUnit: 40 }));
      const face = new THREE.Group(); face.position.set(0, 8.4, 0.12); g.add(face);
      const [cp, cpaint] = K.clockFaceArt(3.4, { rim: '#b3766a', dial: '#ece5d7' });
      face.add(makeCard(cp, { paint: cpaint, paper: H.paper, seed: 1502, pxPerUnit: 60, folds: [], back: 'mirror' }));
      const mh = [[2.0, 0.28], [2.8, 0.2]].map(([Lh, w], k) => { const piv = new THREE.Group(); piv.position.z = 0.08 + k * 0.05; face.add(piv); const [pp, ppaint] = K.handArt(Lh, { w, col: '#4a445f' }); piv.add(makeCard(pp, { paint: ppaint, paper: H.paper, seed: 1503 + k, pxPerUnit: 70, folds: [], contact: null, thickness: 0.05 })); return piv; });
      const [x, z] = at3(-0.5, -1.5);
      machine.push({ h: popup(null, null, { node: g, height: 12, x, z, yaw: yawM, level: true }), spin: (T) => { mh[1].rotation.z = -T * 2.2; mh[0].rotation.z = -T * 0.3; } });
    }
    for (const [dx, dz, Rg, n, col] of [[3.8, -0.6, 3.6, 16, '#baaa8a'], [6.4, 1.6, 2.3, 11, '#c8b898']]) {   // two big gears on posts
      const g = new THREE.Group(); g.add(makeCard(K.rectPts(0.6, Rg + 0.6), { paint: postPaint('#6b758a'), paper: H.paper, seed: 1510 + machine.length, pxPerUnit: 40 }));
      const ax = new THREE.Group(); ax.position.set(0, Rg + 0.6, 0.12); g.add(ax);
      const [gp, gpaint] = K.gearArt({ R: Rg, col, n }); ax.add(makeCard(gp, { paint: gpaint, paper: H.paper, seed: 1520 + machine.length, pxPerUnit: 50, folds: [], back: 'mirror' }));
      const [x, z] = at3(dx, dz), dir = machine.length % 2 ? 1 : -1;
      machine.push({ h: popup(null, null, { node: g, height: Rg * 2 + 0.6, x, z, yaw: yawM, level: true }), spin: (T) => { ax.rotation.z = dir * T * 1.2 / Rg; } });
    }
    { // the funnel: an octagonal chimney with a cone cap
      const node = prismFold(P2.shape.ngon(8, 1.1), { h: 8.5, roof: 'pyramid', roofH: 2.2, center: true, paper: H.paper, seed: 1530, print: H.cardOpts(M0[0], M0[1], 1, null, 1.2),
        paints: { wall: (P) => { base(P, '#8a6b7a'); P.marks('rivet', { color: '#d7c59a', alpha: 0.8, size: 0.25, units: true, density: 0.3 }); P.layer((gg) => { gg.fillStyle = '#baaa8a'; gg.fillRect(P.box.x0 - 1, 5.6, P.box.w + 2, 0.5); gg.fillRect(P.box.x0 - 1, 1.2, P.box.w + 2, 0.4); }, '#baaa8a'); }, roof: (P) => base(P, '#b3766a') } });
      const [x, z] = at3(-4.4, -0.4); machine.push({ h: popup(null, null, { node, height: 10.7, x, z, yaw: yawM, level: true }) });
    }
    for (const [dx, dz] of [[-2.4, 2.6], [2.2, 3.0]]) {   // two wheels
      const g = new THREE.Group(), ax = new THREE.Group(); ax.position.set(0, 2.3, 0); g.add(ax);
      const [wp, wpaint] = K.gearArt({ R: 2.3, col: '#947563', n: 18, hub: '#d7c59a' }); ax.add(makeCard(wp, { paint: wpaint, paper: H.paper, seed: 1540 + machine.length, pxPerUnit: 50, folds: [], back: 'mirror' }));
      const [x, z] = at3(dx, dz); machine.push({ h: popup(null, null, { node: g, height: 4.6, x, z, yaw: yawM, level: true }), spin: (T) => { ax.rotation.z = -T * 0.5; } });
    }
    { // a ladder and a pennant on a pole
      const ladder = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#bab3a5'); D2.rect(gg, -1.0, 0, 0.28, 9); D2.rect(gg, 0.72, 0, 0.28, 9); for (let k = 0; k < 9; k++) D2.rect(gg, -1.0, 0.7 + k * 0.95, 2.0, 0.22); }, { w: 2.2, h: 9.2, name: 'ladder' });
      const [x, z] = at3(1.0, -3.4); machine.push({ h: popup(...ladder, { x, z, yaw: yawM, res: 1.2, level: true }) });
      const flag = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#665a71'); D2.rect(gg, -0.14, 0, 0.28, 12); gg.fillStyle = ink('#b3766a'); D2.poly(gg, [[0.14, 11.8], [3.4, 10.9], [0.14, 10.0]]); gg.fillStyle = ink('#d7c59a', 'print'); D2.poly(gg, [[0.6, 11.3], [1.6, 10.9], [0.6, 10.5]]); }, { w: 3.6, h: 12.2, name: 'pennant' });
      const [fx, fz] = at3(-6.4, 1.2); machine.push({ h: popup(...flag, { x: fx, z: fz, yaw: yawM, res: 1.0, level: true }) });
    }
  }

  // ---- 4. life -------------------------------------------------------------------------------------------------
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 17, wind: [0.9, 0.3], box: { w: 18, d: 16, h: 4 } });
  life.motes({ count: 40, colors: ['#ede8c7', '#e7d9b4'], size: [0.05, 0.08], speed: [0.12, 0.3], height: [0.25, 1.6], glow: 1.6, day: 0, night: 1 });   // fireflies
  life.mist({ count: 6, y: 0.7, alpha: 0.07, color: '#c1c6d9', day: 0.3, night: 1 });
  const chimneys = [];
  for (const hs of houses) chimneys.push({ object: hs.node.userData.chimney, offset: [0, 1.45, 0] });
  life.puffs({ at: chimneys, perEmitter: 3, life: 4.0, rise: 0.4, size: [0.08, 0.2], colors: ['#eeeae0', '#e7e3d8'], day: 1, night: 0 });
  life.flock({ size: 6, every: 14, cross: 12, height: 16, span: 70, colors: ['#5d5a6f', '#68647a'], day: 1, night: 0 });
  life.flyers({ count: 10, colors: ['#f9f5eb', '#d4c089', '#cda17f'], anchors: [[30, -2], [33, -10], [27, 6], [36, -16], [24, 0]], roam: 2.4, day: 1, night: 0 });
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));

  // ---- 5. the timeline -----------------------------------------------------------------------------------------
  let rv = null, dawnWalk = null;
  const { at, each } = F;
  const cam = H.camera.position;
  const distFrom = (h, x, z) => Math.hypot(h.rx - x, h.rz - z);
  const houseGlow = houses.map(() => 0);
  const ripple = (h) => 0.25 + distFrom(h, 0, -4) * 0.105 + ((h.id * 0.618) % 1) * 0.25;
  const starLen = hangs.map((o) => o.len);
  const hideYou = () => { you.h.reset(0); you.h.group.visible = false; };
  const showYou = (x, z, yaw) => { you.place(x, z, yaw); you.h.reset(0); you.h.group.visible = true; };

  if (PART === 'night') {
    // -- opening: the title, then the world ripples up from the plaza, stars lowered in, windows blink on --------
    // the whole town is a flat printed page until the title has stood up; then it folds up, the dreamer already lying on the meadow
    at(0, () => { dreamer.h.reset(1); hideYou(); });
    at(0.69, () => H.fold(banner, true));
    at(10.85, () => H.fold(banner, false));
    at(12.6, () => { banner.group.visible = false; });
    // -- the trail of stars, and "you" under the lone tree -----------------------------------------------------
    at(18.2, () => trailStars.forEach((h, i) => H.fold(h, true, i * 0.27)));
    at(21.5, () => { showYou(YOU_AT[0], YOU_AT[1], -0.5); H.fold(you.h, true); });
    at(23.98, () => { hideYou(); trailStars.forEach((h) => h.reset(0)); });
    // -- the falling star ---------------------------------------------------------------------------------------
    const FS = 27.98, FE = 29.3;
    at(FS, () => { hangs[FALLI].group.visible = false; fall.visible = true; tail.forEach((m) => (m.visible = true)); });
    at(30.75, () => { fall.visible = false; tail.forEach((m) => (m.visible = false)); handStar.visible = true; });
    at(31.3, () => { showYou(DREAM_AT[0] - 2.5, DREAM_AT[1] + 1.9, 0.35); H.fold(you.h, true); });
    at(34.3, () => H.fold(you.h, false));
    at(35.6, () => { hideYou(); handStar.visible = false; });
    const fallFrom = new THREE.Vector3(...[STARS[FALLI][0], STARS[FALLI][1], STARS[FALLI][2]]), fallTo = new THREE.Vector3(...FALL_AT).setY(0.85), ctrl = new THREE.Vector3(26, 13, 2);
    const fallPos = (u, out = new THREE.Vector3()) => { const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; return out.set(a * fallFrom.x + b * ctrl.x + c * fallTo.x, a * fallFrom.y + b * ctrl.y + c * fallTo.y, a * fallFrom.z + b * ctrl.z + c * fallTo.z); };
    const _p = new THREE.Vector3();
    // -- the people's poses ------------------------------------------------------------------------------------
    const dPose = track([
      [0, POSE({ lie: 1, arms: [0.25, 0.25], spread: [0.5, 0.5], head: [0, 0] })],
      [23.6, POSE({ lie: 1, arms: [0.25, 0.25], spread: [0.5, 0.5] })],
      [24.6, POSE({ sit: 1, legs: [1.45, 1.35], arms: [1.05, 1.0], lean: 0.12, head: [-0.3, 0] })],
      [26.6, POSE({ sit: 1, legs: [1.45, 1.35], arms: [1.05, 1.0], lean: 0.1, head: [-0.38, 0.1] })],
      [27.9, POSE({ sit: 1, legs: [1.45, 1.35], arms: [0.7, 0.9], lean: -0.05, head: [-0.5, 0.5] })],
      [29.2, POSE({ sit: 1, legs: [1.4, 1.3], arms: [0.5, 0.6], lean: 0.05, head: [0.1, 0.3] })],
      [30.0, POSE({ legs: [0.1, -0.1], arms: [0.2, 0.3], lean: 0.05, head: [0.25, 0] })],
      [30.6, POSE({ legs: [0.25, -0.1], arms: [0.9, 1.25], lean: 0.42, head: [0.35, 0] })],
      [31.3, POSE({ arms: [1.15, 1.3], lean: 0.02, head: [0, 0] })],
      [32.6, POSE({ arms: [1.15, 1.3], head: [-0.05, 0.35] })],
      [34.2, POSE({ arms: [0.8, 1.4], head: [-0.05, 0.4] })],
      [35.6, POSE({ arms: [0.6, 1.2], head: [0.15, 0] })],
    ]);
    const dPlace = track([[0, [DREAM_AT[0], DREAM_AT[1], Math.PI / 2]], [23.6, [DREAM_AT[0], DREAM_AT[1], Math.PI / 2]], [24.6, [DREAM_AT[0], DREAM_AT[1], -0.95]], [29.3, [DREAM_AT[0], DREAM_AT[1], -0.95]], [30.1, [DREAM_AT[0] - 0.4, DREAM_AT[1] + 1.4, -0.7]], [31.4, [DREAM_AT[0] - 0.4, DREAM_AT[1] + 1.4, 0.05]], [32.6, [DREAM_AT[0] - 0.4, DREAM_AT[1] + 1.4, 0.05]], [33.4, [DREAM_AT[0] - 0.4, DREAM_AT[1] + 1.4, -0.45]]]);
    const WALK0 = 1.6, WALK1 = 10.0, homePath = pathOf(HOME_WALK);
    const lieDown = track([[WALK1, POSE({ arms: [0.2, 0.2], head: [-0.2, 0] })], [WALK1 + 0.7, POSE({ sit: 1, legs: [1.4, 1.3], arms: [0.4, 0.4], head: [-0.3, 0] })], [WALK1 + 1.4, POSE({ lie: 1, arms: [0.25, 0.25], spread: [0.5, 0.5], head: [0, 0] })]]);
    const yPose = track([[21.5, POSE({ arms: [0.1, 0.1] })], [22.6, POSE({ arms: [0.1, 0.1], head: [0.05, 0] })], [23.2, POSE({ arms: [0.1, 1.9], spread: [0, 0.3] })],
      [31.3, POSE({ arms: [0.15, 0.15] })], [32.8, POSE({ arms: [0.15, 0.15], head: [0, -0.2] })], [33.6, POSE({ arms: [1.1, 0.2], head: [0.05, -0.25] })]]);
    each((T, dt) => {
      // light: night, a gold swell while the wish is made
      const k = sstep(30.6, 32.4, T) * (1 - sstep(34.2, 35.8, T)), w = Math.sin(clamp01((T - 23.9) / 3) * Math.PI) * 0.32;
      if (k > 0.001) H.mixMood('night', 'golden', k * 0.72); else H.mixMood('night', 'dawn', w);
      // windows blink on as the houses rise, and go out one by one when the town sleeps
      houses.forEach((hs, i) => {
        const tr = rv.timeOf(hs.h), on = sstep(tr + 0.7, tr + 0.85, T) * (0.85 + 0.15 * Math.sin(T * 3 + i)), off = 1 - sstep(36.6 + i * 0.62, 36.75 + i * 0.62, T);
        const v = 1.5 * on * off * (k > 0 ? lerp(1, 0.6, k) : 1);
        if (Math.abs(v - houseGlow[i]) > 0.01) { K.setGlow(hs.node, v); houseGlow[i] = v; }
      });
      K.setGlow(towerNode, 1.2 * sstep(rv.timeOf(tower) + 0.8, rv.timeOf(tower) + 1.0, T) * (1 - sstep(45.2, 45.4, T)));
      H.lampLights.forEach((Lt, i) => { const t1 = rv.at(LAMPS[i][0], LAMPS[i][1]) + 0.9; Lt.intensity = 4.5 * 0.8 * sstep(t1, t1 + 0.25, T) * (1 - 0.65 * sstep(44, 46.5, T)); });
      // the clock: slow, then racing through the nights
      const spin = T < 24 ? T * 0.02 : T < 27 ? 0.48 + (T - 24) ** 2 * 1.6 : 14.88 + (T - 27) * 0.05;
      hands[1].rotation.z = -spin * Math.PI * 2; hands[0].rotation.z = -spin * Math.PI * 2 / 12 - 1.2;
      // the sky: stars lowered in on their threads (a small bounce), the moon after them; they twinkle
      hangs.forEach((o, i) => {
        hangIn(o, T, rv.at(o.x, o.z) + 0.35, starLen[i], { dur: 2.0, L0: 18 });
        const tw = twinkle(T, i), bright = 1 + 0.5 * sstep(36, 44, T);
        o.card.userData.setGlow?.((0.7 + 0.9 * tw) * bright);
        if (i === FALLI && T > 26.72 && T < FS) o.card.rotation.z = Math.sin(T * 40) * 0.12 * sstep(26.72, 27.8, T);
        o.update(T, cam);
      });
      hangIn(moon, T, rv.at(9.5, -11) + 0.4, 75, { dur: 2.6, L0: 20 }); moon.update(T, cam);
      // the falling star: an accelerating arc with a streamer of small stars, then it stands in the grass
      if (T >= FS && T < 30.75) {
        const u = clamp01((T - FS) / (FE - FS)), uu = u * u * (0.4 + 0.6 * u);
        fallPos(uu, fall.position); fall.rotation.set(0, Math.atan2(cam.x - fall.position.x, cam.z - fall.position.z), -T * 6 * (1 - u));
        if (u >= 1) { fall.position.copy(fallTo); fall.rotation.z = 0.25 + Math.sin((T - FE) * 14) * 0.2 * Math.exp(-(T - FE) * 4); }
        tail.forEach((m, i) => { const ui = clamp01(uu - (i + 1) * 0.045); fallPos(ui * ui > 0 ? ui : 0, _p); m.position.copy(_p); m.lookAt(cam); m.visible = u < 1; m.rotation.z += T * 3; });
      }
      // the people
      if (T < WALK1 + 1.4) {          // out of his front door, down the lane to the meadow, and down on his back in the grass
        const u = sstep(WALK0, WALK1, T), [wx, wz, wy] = homePath.at(homePath.total * u);
        if (T < WALK1) { dreamer.place(wx, wz, wy); dreamer.stride(homePath.total * u / 1.3, sstep(WALK0, WALK0 + 0.5, T) * (1 - sstep(WALK1 - 0.45, WALK1, T))); }
        else { dreamer.place(lerp(wx, DREAM_AT[0], sstep(WALK1, WALK1 + 1.0, T)), lerp(wz, DREAM_AT[1], sstep(WALK1, WALK1 + 1.0, T)), lerp(wy, Math.PI / 2, sstep(WALK1, WALK1 + 0.7, T))); dreamer.pose(lieDown(T)); }
      } else { const [dx, dz, dyaw] = dPlace(T); dreamer.place(dx, dz, dyaw); dreamer.pose(dPose(T)); }
      if (T < 30) you.pose(yPose(T)); else you.pose(yPose(T));
      if (T > 31.3 && T < 35.6) you.h.group.rotation.y = lerp(0.35, 1.05, sstep(32.4, 33.4, T));
      // life at night
      life.setNight(1);
    });
    // -- the camera ------------------------------------------------------------------------------------------------
    const D0 = [DREAM_AT[0], 1.0, DREAM_AT[1]], dNow = () => [dreamer.x, 1.6, dreamer.z];
    F.camera(cameraRig([
      // S1 the pencil town from high above; colour follows him out of his door and down the lane
      { t0: 0, t1: 11.88, a: { tgt: [6, 1.5, 4], az: -6, pitch: 46, dist: 98 }, b: { tgt: [17, 1.4, 6], az: -16, pitch: 40, dist: 74 }, ease: 'inout', focus: dNow, lens: { focusBand: 0.4, ramp: 0.34, maxBlur: 14 } },
      // S2 on his back in the meadow; the stars and the moon let down on their threads
      { t0: 11.88, t1: 17.94, a: { tgt: [17, 4.5, -2], az: 40, pitch: 32, dist: 66 }, b: { tgt: [16, 5, -3], az: 32, pitch: 30, dist: 62 }, ease: 'sine', focus: D0, lens: { focusBand: 0.36, ramp: 0.32, maxBlur: 15 } },
      // S3 the trail of stars from him to the lone tree, "you" under it
      { t0: 17.94, t1: 23.98, a: { tgt: [31, 2.2, -8], az: 64, pitch: 34, dist: 74 }, b: { tgt: [31, 2.4, -9], az: 54, pitch: 32, dist: 70 }, ease: 'sine', focus: (T) => (T < 21.4 ? trailFocus(T) : [YOU_AT[0], 2.2, YOU_AT[1]]), lens: { focusBand: 0.4, ramp: 0.34, maxBlur: 14 } },
      // S4 nights race by on the tower clock; the falling star across the whole town
      { t0: 23.98, t1: 26.72, a: { tgt: [6, 5, -6], az: 22, pitch: 30, dist: 74 }, b: { tgt: [8, 5, -5], az: 14, pitch: 30, dist: 72 }, ease: 'sine', focus: [TOWER[0], 6, TOWER[1]], lens: { focusBand: 0.38, ramp: 0.34, maxBlur: 15 } },
      { t0: 26.72, t1: 29.6, a: { tgt: [8, 5, -5], az: 14, pitch: 30, dist: 72 }, b: { tgt: [20, 3.5, 3], az: -8, pitch: 30, dist: 60 }, ease: 'inout', focus: () => (fall.visible ? [fall.position.x, fall.position.y, fall.position.z] : D0), lens: { focusBand: 0.38, ramp: 0.34, maxBlur: 15 } },
      // S5 the wish, gold; "you" beside him for a moment
      { t0: 29.6, t1: 35.6, a: { tgt: [22.4, 2.0, 7.4], az: -24, pitch: 28, dist: 48 }, b: { tgt: [22.0, 2.2, 7.2], az: 12, pitch: 30, dist: 50 }, ease: 'sine', focus: [22.2, 1.8, 7.2], lens: { focusBand: 0.34, ramp: 0.3, maxBlur: 16 } },
      // S6 the sleeping town, windows going out one by one, the stars brighter and brighter
      { t0: 35.6, t1: 41.42, a: { tgt: [-8, 2, 2], az: 32, pitch: 40, dist: 86 }, b: { tgt: [-2, 2, -2], az: 18, pitch: 42, dist: 90 }, ease: 'sine', lens: { focusBand: 0.42, ramp: 0.36, maxBlur: 13 } },
      { t0: 41.42, t1: 47.7, a: { tgt: [-2, 2, -2], az: 18, pitch: 42, dist: 90 }, b: { tgt: [4, 2, -6], az: -4, pitch: 54, dist: 100 }, ease: 'inout', lens: { focusBand: 0.42, ramp: 0.36, maxBlur: 13 } },
    ], { fov: 26 }));
    function trailFocus(T) { const i = clamp01((T - 18.2) / 3.6) * (trail.pts.length - 1), p = trail.pts[Math.round(i)]; return [p[0], 0.6, p[1]]; }
  } else if (MACHINE) {
    // ---- MACHINE (141.95 - 166.64): awake at night in the meadow, he tries to build a time machine. The blueprint lies in
    // the grass, the pieces stand up taller than the houses one by one, it shudders and falls apart; first light ----
    at(F.FROM, () => { dreamer.h.reset(1); hideYou(); banner.group.visible = false; });
    const ORDER = [4, 5, 1, 2, 3, 0, 6, 7];          // wheels, gears, funnel, clock, ladder, pennant
    ORDER.forEach((mi, k) => at(146.3 + k * 0.76, () => H.fold(machine[mi].h, true)));
    ORDER.slice().reverse().forEach((mi, k) => at(153.05 + k * 0.3, () => H.fold(machine[mi].h, false)));
    const faceM = Math.atan2(M0[0] - MSPOT[0], M0[1] - MSPOT[1]), faceTree = Math.atan2(LONE[0] - MSPOT[0], LONE[1] - MSPOT[1]);
    const lookPath = pathOf([[MSPOT[0], MSPOT[1]], [MSPOT[0] + 1.2, MSPOT[1] - 3.6]]);
    const raise = (T) => { let p = 0; for (let k = 0; k < 8; k++) { const t0 = 146.3 + k * 0.76 - 0.25, u = (T - t0) / 0.6; if (u > 0 && u < 1) p = Math.max(p, Math.sin(u * Math.PI)); } return p; };
    const mPose = track([[141.95, POSE({ arms: [0.2, 0.2], head: [0.35, 0] })], [145.6, POSE({ arms: [0.3, 0.3], head: [0.3, 0.2] })], [146.1, POSE({ arms: [0.6, 0.6], head: [-0.2, 0] })],
      [152.4, POSE({ arms: [0.6, 0.6], head: [-0.25, 0] })], [153.0, POSE({ arms: [1.2, 1.3], lean: -0.2, head: [-0.3, 0] })], [154.0, POSE({ arms: [0.3, 0.3], head: [0.2, 0] })],
      [154.9, POSE({ sit: 1, legs: [1.5, 1.4], arms: [0.4, 0.4], head: [0.45, 0] })], [158.4, POSE({ sit: 1, legs: [1.5, 1.4], arms: [0.5, 0.5], head: [0.5, 0.1] })],
      [159.2, POSE({ sit: 1, legs: [1.5, 1.4], arms: [0.5, 0.5], head: [-0.1, 0.3] })], [160.2, POSE({ arms: [0.2, 0.2], head: [-0.15, 0] })], [166.6, POSE({ arms: [0.2, 0.2], head: [-0.2, 0] })]]);
    each((T) => {
      const kD = 0.55 * sstep(158.5, 166.6, T);
      H.mixMood('night', 'dawn', kD);
      // the town sleeps; only his window is lit
      houses.forEach((hs, i) => { const tr = rv.timeOf(hs.h), v = i === 10 ? 1.5 * sstep(tr + 0.7, tr + 0.85, T) : 0; if (Math.abs(v - houseGlow[i]) > 0.01) { K.setGlow(hs.node, v); houseGlow[i] = v; } });
      K.setGlow(towerNode, 0);
      H.lampLights.forEach((Lt, i) => { const t1 = rv.at(LAMPS[i][0], LAMPS[i][1]) + 0.9; Lt.intensity = 4.5 * 0.8 * 0.4 * sstep(t1, t1 + 0.25, T) * (1 - sstep(160, 165, T)); });
      hands[1].rotation.z = -(T * 0.02) * Math.PI * 2; hands[0].rotation.z = -(T * 0.02) * Math.PI * 2 / 12 - 1.2;
      hangs.forEach((o, i) => { hangIn(o, T, rv.at(o.x, o.z) + 0.35, starLen[i], { dur: 2.0, L0: 18 }); o.card.userData.setGlow?.((0.7 + 0.9 * twinkle(T, i)) * (1 - kD * 0.6)); o.update(T, cam); });
      hangIn(moon, T, rv.at(9.5, -11) + 0.4, 75, { dur: 2.6, L0: 20 }); moon.update(T, cam);
      // the machine turns while it stands, shudders before it falls
      machine.forEach((m, i) => { m.spin?.(Math.max(0, T - 150.2)); m.h.group.rotation.z = Math.sin(T * 37 + i * 1.7) * 0.035 * sstep(152.3, 152.6, T) * (1 - sstep(153.6, 154.2, T)); });
      // him: watching the blueprint, raising each piece with both arms, stepping back as it falls, sitting, up again
      if (T < 160.4) {
        const back = sstep(152.9, 153.8, T) * 1.1, x = MSPOT[0] - Math.sin(faceM) * back, z = MSPOT[1] - Math.cos(faceM) * back;
        dreamer.place(x, z, T < 159.4 ? faceM : lerp(faceM, faceTree, sstep(159.4, 160.4, T)));
        const p = mPose(T), r = raise(T); dreamer.pose(r > 0 ? { ...p, arms: [p.arms[0] + 2.0 * r, p.arms[1] + 2.2 * r], head: [-0.35 * r, 0], y: 0.12 * r } : p);
      } else {
        const s = lookPath.total * sstep(161.2, 165.4, T), [x, z] = lookPath.at(s); dreamer.place(x - Math.sin(faceM) * 1.1, z - Math.cos(faceM) * 1.1, faceTree);
        if (T > 161.2 && T < 165.4) dreamer.stride(s / 1.3, sstep(161.2, 161.7, T) * (1 - sstep(164.9, 165.4, T))); else dreamer.pose(mPose(T));
      }
      life.setNight(1 - kD);
    });
    const mid = [M0[0] - 2, 4, M0[1] + 1], dNow = () => [dreamer.x, 1.6, dreamer.z];
    F.camera(cameraRig([
      // S22 the meadow at night, the blueprint in the grass
      { t0: 141.95, t1: 146.16, a: { tgt: [34, 2, 3], az: 30, pitch: 40, dist: 76 }, b: { tgt: [35, 2.5, 2.5], az: 22, pitch: 38, dist: 70 }, ease: 'sine', focus: dNow, lens: { focusBand: 0.4, ramp: 0.34, maxBlur: 14 } },
      // S23 the pieces rise, taller than the houses
      { t0: 146.16, t1: 152.4, a: { tgt: [35.5, 4, 1.5], az: 22, pitch: 32, dist: 68 }, b: { tgt: [36, 4.6, 1], az: 34, pitch: 28, dist: 62 }, ease: 'sine', focus: mid, lens: { focusBand: 0.4, ramp: 0.34, maxBlur: 14 } },
      // S24 it falls apart; he sits by the wreck
      { t0: 152.4, t1: 158.48, a: { tgt: [36, 3, 1.5], az: 36, pitch: 30, dist: 62 }, b: { tgt: [35, 2.4, 2.5], az: 48, pitch: 34, dist: 66 }, ease: 'sine', focus: dNow, lens: { focusBand: 0.38, ramp: 0.34, maxBlur: 15 } },
      // S25 first light in the east; he stands and looks to the lone tree
      { t0: 158.48, t1: 166.7, a: { tgt: [33, 3.5, -6], az: 12, pitch: 26, dist: 80 }, b: { tgt: [33, 4, -10], az: -2, pitch: 22, dist: 86 }, ease: 'inout', focus: dNow, lens: { focusBand: 0.42, ramp: 0.36, maxBlur: 13 } },
    ], { fov: 26 }));
  } else {
    // ---- DAWN: the stars reeled up, the walk to the lone tree, the star left on a branch, sunrise, the book shuts --
    const walkPath = pathOf([[18.6, 10.2], [21.4, 7.2], [24.6, 3.6], [26.4, -0.8], [29.6, -5.8], [32.3, -10.8], [34.6, -15.4], [36.2, -19.6]]);
    dawnWalk = (t) => walkPath.at(walkPath.total * sstep(167.75, 179.6, t));
    const back = pathOf([[36.2, -19.6], [34.2, -14.4], [32.0, -10.2], [29.4, -5.4], [26.6, -0.8], [24.0, 4.0]]);
    const W0 = 167.75, W1 = 179.6, B0 = 192.0, B1 = 206;
    const treeStar = K.hanging(H, K.starArt(0.42), { x: 37.4, z: -20.4, y: 4.25, top: 6.1, seed: 77, swing: 0.25, spin: 0.3, ppu: 160, glow: 1.6 });
    treeStar.group.visible = false;
    // the town opens again from a flat page, round the dreamer
    at(F.FROM, () => { banner.group.visible = false; hideYou(); sun.reset(1); handStar.visible = true; });
    // trail stars pop up as the dreamer passes, and lie down again behind
    trailStars.forEach((h, i) => { const s = (i + 0.5) / 14 * (walkPath.total - 6) + 6, tp = W0 + (s / walkPath.total) * (W1 - W0) - 0.6; at(tp, () => H.fold(h, true)); at(tp + 2.8, () => H.fold(h, false)); });
    at(182.6, () => { handStar.visible = false; treeStar.group.visible = true; });
    at(183.4, () => H.fold(dawnSky, true));
    // the book shuts: far rows first, toward the camera, then the title
    at(203.3, () => { for (const h of H.hinges) if (h !== banner && h.group.visible) { const d = Math.max(0, (h.z ?? 0) + 66); H.fold(h, false, Math.min(5.2, d * 0.062)); } });
    at(208.95, () => { banner.group.visible = true; banner.reset(0); H.fold(banner, true); });
    const dPose = (T) => {
      if (T < W0) return POSE({ arms: [0.5, 0.9] });
      if (T < W1 + 0.4) return null;                                   // walking
      return track([[W1 + 0.4, POSE({ arms: [0.4, 0.9] })], [181.0, POSE({ arms: [0.4, 1.2], head: [-0.2, 0] })], [182.0, POSE({ arms: [0.3, 2.75], spread: [0, 0.1], head: [-0.5, 0], lean: -0.08 })],
        [182.8, POSE({ arms: [0.3, 2.7], head: [-0.5, 0], lean: -0.08 })], [184.0, POSE({ arms: [0.1, 0.2], head: [-0.25, 0] })], [186, POSE({ arms: [0.05, 0.05], head: [-0.1, 0] })],
        [190.5, POSE({ arms: [0.05, 0.05], head: [-0.15, 0.1] })]])(T);
    };
    each((T, dt) => {
      // light: night -> dawn -> morning; the town wakes, windows on, then daylight
      const k1 = sstep(166.64, 184.5, T), k2 = sstep(184.5, 195, T);
      if (k2 > 0) H.mixMood('dawn', 'morning', k2); else H.mixMood('night', 'dawn', k1);
      life.setNight(1 - sstep(176, 192, T));
      houses.forEach((hs, i) => { const v = (1.4 * sstep(169 + i * 0.75, 169.15 + i * 0.75, T)) * (1 - 0.75 * k2); if (Math.abs(v - houseGlow[i]) > 0.01) { K.setGlow(hs.node, v); houseGlow[i] = v; } });
      K.setGlow(towerNode, 1.0 * (1 - k2));
      H.lampLights.forEach((Lt) => { Lt.intensity = 2.5 * 0.8 * (1 - sstep(183, 187, T)); });
      hands[1].rotation.z = -(T * 0.02) * Math.PI * 2; hands[0].rotation.z = -(T * 0.02) * Math.PI * 2 / 12 - 1.2;
      // the stars reeled up one by one, the moon last
      hangs.forEach((o, i) => { const t0 = 169.4 + ((i * 7) % 30) * 0.4, u = clamp01((T - t0) / 3.2), e = u * u * (3 - 2 * u); if (T < t0) hangIn(o, T, rv.at(o.x, o.z) + 0.35, starLen[i]); else o.setLen(lerp(starLen[i], 14, e)); o.card.userData.setGlow?.((0.6 + 0.6 * twinkle(T, i)) * (1 - k1 * 0.5)); o.update(T, cam); });
      if (T < 178) hangIn(moon, T, rv.at(9.5, -11) + 0.5, 75); else moon.setLen(lerp(75, 14, sstep(178, 182.5, T))); moon.update(T, cam);
      treeStar.update(T, cam); treeStar.card.userData.setGlow?.(1.4 * (1 - k2 * 0.6));
      // the sun on its stick rises behind the far hills
      sun.group.position.y = lerp(-14, 0, sstep(184, 194, T)) - (T < 183 ? 20 : 0);
      // the dreamer: walk out, hang the star, turn to the sun, walk back
      let x, z, yaw, p = dPose(T);
      if (T < W0) { [x, z] = walkPath.at(0); yaw = walkPath.at(0.1)[2]; }
      else if (T < W1 + 0.4) { const s = walkPath.total * sstep(W0, W1, T) ** 1.0 * 1; const q = walkPath.at(s); x = q[0]; z = q[1]; yaw = q[2]; const gait = sstep(W0, W0 + 0.6, T) * (1 - sstep(W1 - 0.4, W1 + 0.2, T)); dreamer.stride(s / 1.3, gait, { arms: undefined }); }
      else if (T < B0) { [x, z] = walkPath.at(walkPath.total); yaw = lerp(walkPath.at(walkPath.total)[2], 2.15, sstep(W1, 180.6, T)); yaw = lerp(yaw, 2.75, sstep(184.2, 186.4, T)); }
      else { const s = back.total * sstep(B0, B1, T); const q = back.at(s); x = q[0]; z = q[1]; yaw = q[2]; const gait = sstep(B0, B0 + 0.6, T) * (1 - sstep(B1 - 0.5, B1, T)); dreamer.stride(s / 1.3, gait); }
      dreamer.place(x, z, yaw);
      if (p) dreamer.pose(p);
    });
    const dreamerAt = (T, y = 1.6) => { const s = walkPath.total * sstep(W0, W1, T); const q = walkPath.at(s); return [q[0], y, q[1]]; };
    F.camera(cameraRig([
      // S26 the walk to the lone tree; the world colours round him, the stars are reeled up
      { t0: 166.64, t1: 173.92, path: (e, T) => ({ tgt: dreamerAt(T, 1.6), az: lerp(-30, -18, e), pitch: lerp(38, 36, e), dist: lerp(64, 62, e) }), ease: 'lin', focus: (T) => dreamerAt(T, 1.6), lens: { focusBand: 0.38, ramp: 0.34, maxBlur: 15 } },
      { t0: 173.92, t1: 180.0, path: (e, T) => ({ tgt: lerp3(dreamerAt(T, 2.0), [36.8, 3.2, -20.4], sstep(0.4, 1, e)), az: lerp(30, 24, e), pitch: lerp(32, 26, e), dist: lerp(62, 56, e) }), ease: 'lin', focus: (T) => dreamerAt(T, 1.8), lens: { focusBand: 0.36, ramp: 0.32, maxBlur: 15 } },
      // S27 the star hung on a branch of the lone tree
      { t0: 180.0, t1: 185.64, a: { tgt: [36.8, 4.2, -21], az: 24, pitch: 22, dist: 54 }, b: { tgt: [36.9, 4.6, -21.2], az: 16, pitch: 20, dist: 50 }, ease: 'sine', focus: [36.8, 3.6, -20.6], lens: { focusBand: 0.34, ramp: 0.32, maxBlur: 16 } },
      // S28 the sun comes up behind the far hills, him small under the tree
      { t0: 185.64, t1: 191.5, a: { pos: [8, 14, 32], tgt: [42, 9.5, -52] }, b: { pos: [9.5, 15, 31], tgt: [43, 12, -52] }, ease: 'sine', focus: (T, e) => lerp3([36.4, 2.6, -19.8], [44, 12, -55], sstep(0.45, 0.95, e)), lens: { focusBand: 0.38, ramp: 0.34, maxBlur: 15 } },
      // S29 the whole town in the morning (the reference framing)
      { t0: 191.5, t1: 198.0, a: { tgt: [34, 5, -26], az: 12, pitch: 18, dist: 60 }, b: { tgt: [10, 2, -14], az: -6, pitch: 32, dist: 80 }, ease: 'inout', focus: (T, e) => lerp3([36.4, 2.6, -19.8], [10, 2, -14], sstep(0.1, 0.8, e)), lens: { focusBand: 0.38, ramp: 0.34, maxBlur: 14 } },
      { t0: 198.0, t1: 208.9, a: { tgt: [10, 2, -14], az: -6, pitch: 32, dist: 80 }, b: { tgt: [4, 2, -8], az: 6, pitch: 38, dist: 74 }, ease: 'sine', lens: { focusBand: 0.38, ramp: 0.34, maxBlur: 14 } },
      { t0: 208.9, t1: 226, a: { tgt: [1, 2.2, 10], az: 4, pitch: 40, dist: 64 }, b: { tgt: [0.5, 2.3, 14], az: 0, pitch: 34, dist: 34 }, ease: 'inout', focus: [0.5, 2.3, 15], lens: { focusBand: 0.4, ramp: 0.34, maxBlur: 14 } },
    ], { fov: 26 }));
  }
  // ---- 6. the pencil page and its reveal ---------------------------------------------------------------------------
  if (PART === 'night') {
    const homeS = []; { const hp = pathOf(HOME_WALK); for (let t = 1.6; t <= 10.0; t += 0.25) { const q = hp.at(hp.total * sstep(1.6, 10.0, t)); homeS.push([t, q[0], q[1]]); } }
    rv = sketchReveal(H, F, sheet, { at: frontAt({ origin: HOME_WALK[0], t0: 1.0, speed: 3.0, path: homeS, R: 9, ahead: 0.4, wobble: 1.0 }), cell: 5.2, flatOnly: trailStars, keepUp: [dreamer.h], ignore: [banner, you.h, sun, dawnSky] });
  } else if (MACHINE) {
    rv = sketchReveal(H, F, sheet, { at: frontAt({ origin: MSPOT, t0: 142.4, speed: 3.2, wobble: 1.0 }), cell: 5.2, flatOnly: [...trailStars, ...machine.map((m) => m.h)], keepUp: [dreamer.h], ignore: [banner, you.h, sun, dawnSky] });
  } else {
    const walkS = []; for (let t = 167.75; t <= 179.6; t += 0.25) { const q = dawnWalk(t); walkS.push([t, q[0], q[1]]); }
    rv = sketchReveal(H, F, sheet, { at: frontAt({ origin: [18.6, 10.2], t0: 167.0, speed: 3.2, path: walkS, R: 11, ahead: 0.6, wobble: 1.0 }), cell: 5.2, flatOnly: trailStars, ignore: [banner, you.h, sun, dawnSky],
      unAt: (x, z) => 203.3 + Math.min(5.2, Math.max(0, z + 66) * 0.062) + 1.1 });
  }
  window.__dbg = { trailStars, hangs, dreamer, you, houses };
  H.start();
}
