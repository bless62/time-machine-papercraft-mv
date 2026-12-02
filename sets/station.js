/*
 * SECTION 2 · THE STATION AND THE CLOCK (47.60 - 71.94 s, storyboard v5 scenes 10-12). A memory in warm gold, then the
 * present. The day they parted: she pulls her suitcase along the platform and looks back; he stands at the far end
 * with his fists clenched and does not go to her; the train comes in. It leaves; he finally runs, throws his weight
 * against the minute hand of the platform's great clock to turn time back, the train even rolls back a little, then
 * the hand springs on, throws him off and the train goes. He sits on the empty platform in the dusk with a ticket; gears
 * turn out of the clock, its pages fly up, and a page turns over the whole picture (the cut into section 3, the album).
 *
 * LAYOUT  the platform along x (z 0 .. 4.5, top at y 0.9), the track behind it (z -2.4), the train stops with its
 *         locomotive at the left; the great clock on its pillar mid-platform (x 3, z 3); benches, lamps, a newsstand, a
 *         luggage cart, the conductor; the station house at the left end; fields, a village and hills beyond the track.
 * OPENING the picture starts as the photo on his knees (a white polaroid border lying over the page), the border flips
 *         away and the camera pulls back from top-down into the platform as the page stands up.
 */
import { createHarness, MOODS } from '../harness.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { prismFold } from 'papercraft/lib/paperkit-3d.js';
import { P2, THREE, film, cameraRig, track, POSE, shade, base, sstep, lerp, clamp01, lift, printText, circlePts, clearView } from '../mv/core.js';
import * as K from '../mv/props.js';
import { actor, walkPlan } from '../mv/doll.js';
import { solidWorld } from '../mv/solid.js';
import { sketchReveal, frontAt } from '../mv/reveal.js';
import { building, gable } from '../mv/town.js';
import { D, card, withGlow, rect, seg, plainP, boardsP, facadeP, put, bird } from '../mv/kit.js';

const PI = Math.PI;
const EASE_OUT = (u) => 1 - (1 - u) ** 3, EASE_IN = (u) => u * u * u;

export default async function station(ctx) {
  const moods = {
    ...MOODS,
    golden: { key: '#ffd7a6', ki: 3.1, dir: [0.85, 0.5, 0.45], fill: '#e6c9b8', fi: 1.1, sky: '#f6d6b0', skyG: '#9c7f6e', si: 0.6, leak: '#b0744e', wrap: 0.35, glow: 0.9, lamp: 2.5,
      post: { exposure: 0.98, tint: [1.05, 0.99, 0.92], saturation: 1.12, contrast: 1.02, haze: '#efc794', hazeStart: 80, hazeEnd: 240, hazeAmount: 0.32, vignette: 0.07, vignetteColor: '#4a2c18', shadowTint: '#6a3f22', shadowLift: 0.06, aoTint: '#7a5236' } },
    dusk: { key: '#c9c4ee', ki: 2.2, dir: [0.8, 0.42, 0.4], fill: '#9fa6d4', fi: 1.15, sky: '#8a86c8', skyG: '#4d4a6e', si: 0.85, leak: '#5c5aa0', wrap: 0.4, glow: 1.4, lamp: 4.5,
      post: { exposure: 1.04, tint: [0.98, 0.98, 1.04], saturation: 1.08, contrast: 1.0, haze: '#6c6aa8', hazeStart: 80, hazeEnd: 240, hazeAmount: 0.32, vignette: 0.07, vignetteColor: '#1d1c45', shadowTint: '#35346e', shadowLift: 0.07, aoTint: '#35346e' } },
  };
  const H = createHarness({ bounds: { x0: -70, x1: 70, z0: -80, z1: 40 }, ground: '#d6b58a', stock: '#fbf8f2',
    view: { pitch: 30, dist: 30, target: [0, 1, 2], fov: 42 }, light: { keyDir: [0.85, 0.5, 0.45], shadowExtent: 60, distance: 140, mapSize: 4096, leak: '#b0744e' },
    lens: { focusBand: 0.42, ramp: 0.34, maxBlur: 12, greenDesat: 0, aoTint: '#7a5236', haze: '#e9c08e' }, moods, mood: 'golden', autoOpen: false, roam: true, crossTurn: 40 });
  const F = film(H, ctx);
  const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: 1, ...o });
  const PLAT = { x0: -20, x1: 20, z0: 0, z1: 4.5, h: 0.9 }, TRACK_Z = -2.4, PY = PLAT.h + 0.02;
  const CLOCK = [3, 3.0];

  // ---- the printed ground: warm fields, a gravel track bed with sleepers and rails, a path to the village -------------
  const sheet = H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, drifts }) => {
    washes(['#d4b287', '#dcbd92', '#cfac80', '#e0c49a', '#d8b78b']);
    for (const [cx, cz, w, h2, c] of [[-35, -20, 30, 14, '#c9b36e'], [10, -24, 34, 12, '#d6a96a'], [40, -16, 24, 14, '#b9b874'], [-20, 20, 30, 10, '#d0ad7a'], [30, 22, 26, 12, '#c7b27a']]) {
      const pts = Array.from({ length: 24 }, (_, i) => { const a = i / 24 * PI * 2; return [cx + Math.cos(a) * w / 2 * (1 + 0.05 * Math.sin(a * 5)), cz + Math.sin(a) * h2 / 2]; });
      torn(pts, c, 'rgba(255,240,210,0.4)');
      g.strokeStyle = 'rgba(120,90,50,0.25)'; g.lineWidth = 2; for (let k = -w / 2; k < w / 2; k += 1.2) { g.beginPath(); g.moveTo(X(cx + k), Z(cz - h2 / 2 + 1)); g.lineTo(X(cx + k + 2), Z(cz + h2 / 2 - 1)); g.stroke(); }   // furrows
    }
    torn(bandOf([[-70, TRACK_Z], [70, TRACK_Z]], 2.2), '#8f8274');                                     // the gravel bed
    for (let x = -70; x < 70; x += 0.9) { g.fillStyle = '#7a5a42'; g.fillRect(X(x), Z(TRACK_Z - 1.3), 0.34 * ppu, 2.6 * ppu); }   // sleepers
    for (const dz of [-0.75, 0.75]) { g.fillStyle = '#c9cdd6'; g.fillRect(X(-70), Z(TRACK_Z + dz) - 0.08 * ppu, 140 * ppu, 0.16 * ppu); }   // rails
    torn(bandOf([[-24, 6], [-30, 14], [-34, 30]], 1.2), '#efe1c4');
    drifts((x, y) => { const t = rnd(); if (t < 0.75) { g.strokeStyle = `rgba(${rnd() < 0.5 ? '170,140,80' : '150,130,70'},0.7)`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 5 - rnd() * 5); g.stroke(); }
      else { g.fillStyle = ['#f6e3b0', '#f2b29a', '#fbf3e6'][Math.floor(rnd() * 3)]; g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); } }, { n: 12000 });
    // the polaroid border he was looking at: printed on the page round the platform, under everything
  });

  // ---- 1. the platform, its things, the great clock, the station house --------------------------------------------------
  const platNode = prismFold([[PLAT.x0, 0], [PLAT.x1, 0], [PLAT.x1, -(PLAT.z1 - PLAT.z0)], [PLAT.x0, -(PLAT.z1 - PLAT.z0)]], { h: PLAT.h, roof: 'flat', paper: H.paper, seed: 2001, print: H.cardOpts(0, 2, 1, null, 1.2),
    paints: { wall: (P) => { base(P, '#c9b9a4'); P.marks('brick', { color: '#a8957c', alpha: 0.45, size: 0.18, density: 0.8 }); }, roof: (P) => { base(P, '#e9dccb', { k: 0.04 }); P.layer((gg) => { const { x0, x1, y0, y1 } = P.box; gg.fillStyle = '#d9c9b2'; for (let x = x0; x < x1; x += 0.9) gg.fillRect(x, y0, 0.05, y1 - y0); for (let y = y0; y < y1; y += 0.9) gg.fillRect(x0, y, x1 - x0, 0.05); gg.fillStyle = '#f2c94c'; gg.fillRect(x0, y1 - 0.55, x1 - x0, 0.22); }, '#d9c9b2', { depth: 0.3 }); } } });
  const plat = popup(null, null, { node: platNode, height: PLAT.h + 0.5, x: 0, z: PLAT.z1, yaw: 0, level: true });
  const onPlat = []; const putP = (piece, x, z, o = {}) => { const h = popup(...piece, { x, z, level: true, res: 1.3, ...o }); h.group.position.y = PY; onPlat.push(h); return h; };
  // the great clock on a pillar: face toward the camera, hour and minute hands, gears that come out behind it later
  const clockG = new THREE.Group();
  clockG.add(card(H, [rect(0.7, 1.6), (P) => { base(P, '#5a4a6e'); P.marks('rivet', { color: '#e9c46a', alpha: 0.6, size: 0.18, units: true, density: 0.4 }); }]));
  const face = new THREE.Group(); face.position.set(0, 1.6 + 1.8, 0.05); clockG.add(face);
  face.add(card(H, K.clockFaceArt(1.8, { rim: '#8a5a48', dial: '#fbf3e0', ink: '#4a3a5e' }), { ppu: 70 }));
  const hand = (Lh, w, z) => { const piv = new THREE.Group(); piv.position.z = z; face.add(piv); piv.add(card(H, K.handArt(Lh, { w, col: '#3a2f4a' }), { ppu: 90, t: 0.05 })); return piv; };
  const hourH = hand(1.0, 0.16, 0.08), minH = hand(1.62, 0.12, 0.14);
  const gears = [[-2.1, 1.0, 1.0, 11, '#c9a25a'], [2.2, 0.6, 1.2, 13, '#b89060'], [-1.6, -1.6, 0.8, 9, '#d4b070'], [1.9, -1.8, 0.9, 10, '#c49a6a']].map(([x, y, R, n, c], i) => {
    const p = new THREE.Group(); p.position.set(x, y, -0.25); face.add(p); const sp = new THREE.Group(); p.add(sp); sp.add(card(H, K.gearArt({ R, n, col: c }), { ppu: 60 })); p.visible = false; return { p, sp, R, i }; });
  const clock = popup(null, null, { node: clockG, height: 5.4, x: CLOCK[0], z: CLOCK[1], yaw: 0, level: true }); clock.group.position.y = PY;
  // benches, lamps, planters, a newsstand, a luggage cart, a sign
  for (const [x, z] of [[-9.5, 3.9], [9.5, 3.9]]) putP(K.benchArt({ wood: '#a46b4a', iron: '#3a3046' }), x, z, { yaw: 0 });
  for (const x of [-15, -4.5, 8, 15]) { const h = putP(K.lampArt({ h: 4.0, iron: '#3a3046' }), x, 4.1, { cross: true }); H.lamp(x, PY + 3.6, 4.3, 0.9, 10); }
  for (const [x, c] of [[-12, '#e0766a'], [12.5, '#f2c45a']]) putP(P2.drawnPiece((g, ink) => { g.fillStyle = ink('#8a5a48'); D.rect(g, -0.8, 0, 1.6, 0.6, 0.05); g.fillStyle = ink('#4f8a6a'); for (const xx of [-0.55, -0.2, 0.15, 0.5]) D.ell(g, xx, 0.85, 0.28, 0.3); g.fillStyle = ink(c, 'print'); for (const xx of [-0.5, -0.1, 0.3, 0.6]) D.ell(g, xx, 0.95, 0.08, 0.08); }, { w: 1.7, h: 1.2, name: 'planter' }), x, 4.0, { yaw: 0 });
  putP(P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5ea6a0'); D.rect(g, -1.0, 0, 2.0, 1.9, 0.06); g.fillStyle = ink('#e0766a'); D.poly(g, [[-1.2, 1.9], [1.2, 1.9], [1.0, 2.4], [-1.0, 2.4]]);
    const cols = ['#f6d36a', '#a8d8f0', '#f2a9b6', '#c6e6b0', '#fbf3e6']; for (let i = 0; i < 6; i++) { g.fillStyle = ink(cols[i % 5]); D.rect(g, -0.85 + (i % 3) * 0.58, 0.3 + Math.floor(i / 3) * 0.75, 0.48, 0.6, 0.03); }
    printText(g, 'news', 0, 2.03, 0.26, { color: '#fbf3e6', style: 'normal', weight: 'bold' }); }, { w: 2.5, h: 2.5, name: 'newsstand' }), -17, 3.3, { yaw: 0.25 });
  putP(P2.drawnPiece((g, ink) => { g.fillStyle = ink('#6a5a7a'); D.rect(g, -1.1, 0.35, 2.2, 0.12); for (const x of [-0.8, 0.8]) D.ell(g, x, 0.2, 0.2, 0.2); D.rect(g, 1.0, 0.4, 0.1, 1.1);
    for (const [x, w, h2, c] of [[-0.6, 0.9, 0.7, '#b07a58'], [0.3, 0.8, 0.55, '#e0766a'], [-0.2, 0.7, 0.5, '#5ea6a0']]) { g.fillStyle = ink(c); D.rect(g, x - w / 2, 0.47 + (c === '#5ea6a0' ? 0.6 : 0), w, h2, 0.06); } }, { w: 2.4, h: 1.8, name: 'luggage cart' }), 16.5, 2.4, { yaw: -0.3 });
  putP(P2.drawnPiece((g, ink) => { g.fillStyle = ink('#3a3046'); D.rect(g, -1.4, 2.2, 2.8, 0.75, 0.06); D.rect(g, -1.2, 0, 0.1, 2.2); D.rect(g, 1.1, 0, 0.1, 2.2);
    printText(g, 'platform 1', 0, 2.38, 0.38, { color: '#fbf3e6', style: 'normal' }); }, { w: 3, h: 3.05, name: 'platform sign' }), -6.5, 0.6, { yaw: 0 });
  // the station house at the left end of the platform, a water tower and a signal at the right
  const house = building(H, -27, 2.5, 'cottage', { seed: 2101, pal: { wall: '#f3e2c6', roof: '#b0533f', accent: '#5ea6a0', door: '#5a4a6e' } });
  popup(null, null, { node: house.node, height: house.height, x: -27, z: 2.5, yaw: 0.25, level: true });
  const towerG = new THREE.Group();
  towerG.add(prismFold(P2.shape.ngon(10, 1.6), { h: 2.4, roof: 'pyramid', roofH: 1.0, center: true, paper: H.paper, seed: 2120, print: H.cardOpts(26, -7, 1, null, 1.2), paints: { wall: (P) => { base(P, '#8a5a48'); P.layer((gg) => { const { x0, x1 } = P.box; gg.fillStyle = '#6a4a3a'; for (let y = 0.3; y < 2.4; y += 0.6) gg.fillRect(x0, y, x1 - x0, 0.1); }, '#6a4a3a'); }, roof: plainP('#5a4a6e') } }));
  towerG.children[0].position.y = 3.6; for (const dx of [-1, 1]) for (const dz of [-1, 1]) { const leg = card(H, [rect(0.2, 3.7), plainP('#5a4a6e')]); leg.position.set(dx * 1.0, 0, dz * 1.0); towerG.add(leg); }
  popup(null, null, { node: towerG, height: 7, x: 26, z: -7, yaw: 0, level: true });
  const signalArm = new THREE.Group();
  { const sg = new THREE.Group(); sg.add(card(H, [rect(0.22, 5.2), plainP('#3a3046')])); signalArm.position.set(0, 4.6, 0.1); sg.add(signalArm); signalArm.add(card(H, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#e0766a'); D.rect(g, 0, -0.18, 1.8, 0.36, 0.05); g.fillStyle = ink('#fbf3e6', 'print'); D.rect(g, 1.2, -0.15, 0.2, 0.3); }, { w: 1.9, h: 0.4, name: 'signal arm' }), { ppu: 80 }));
    popup(null, null, { node: sg, height: 5.5, x: 22, z: -0.6, yaw: 0, level: true }); }

  // ---- 2. the train: a locomotive with its funnel and two carriages, wheels that turn ------------------------------------
  // The train stands on a hinge at the track (so mv/solid.js can lift a puppet onto its real floors and plates); train.x is its
  // travel. Every carriage is built of cards: a platform-side wall with one narrow door near its left end and a row of windows,
  // far wall, ends, floor, roof, a footboard under the door that reaches the platform edge, and one sliding leaf that runs into a
  // pocket behind the wall (a real passenger car: a door the width of a person, not a pair of wide ones).
  const train = new THREE.Group(); train.position.set(80, 0, 0);
  const wheels = [];
  const SURF = 1.026, STEP = 0.094;   // the platform's walking surface (measured on the built page) and the height of each of the two steps up
  const CAR = { h: 3.55, y0: 0.55, floor: SURF + 2 * STEP, dw: 1.15, dh: 2.45, end: 0.95, hd: 1.3, plate: SURF + STEP, edge: 2.34 };   // body height and base, floor top, door width and height, door middle from the car's left end, half depth, footboard top, platform edge (z in the car's frame)
  const wheelAt = (g, x, R, z = 1.36, hub = '#e0766a') => { const w = new THREE.Group(); w.position.set(x, 0.55, z); g.add(w); w.add(card(H, K.gearArt({ R, n: 14, col: '#3a3046', hub }), { ppu: 80 })); wheels.push(w); };
  const carBody = (len, col, x0) => {   // the locomotive: a plain boiler box
    const g = new THREE.Group(); g.position.x = x0 + len / 2; train.add(g);
    const side = facadeP(col, { trim: '#fbf3e6', wins: [[len - 1.1, 1.6, 0.9, 0.9]], doorCol: shade(col, -0.25), bands: true });
    const box = prismFold([[-len / 2, 0], [len / 2, 0], [len / 2, -2.6], [-len / 2, -2.6]], { h: 2.6, roof: 'flat', paper: H.paper, seed: 2200 + wheels.length, print: H.cardOpts(0, -2, 1, null, 1.2), paints: { wall: [side, plainP(shade(col, -0.1)), side, plainP(shade(col, -0.1))], roof: plainP(shade(col, -0.3)) } });
    box.position.set(0, 0.55, 1.3); g.add(box);
    for (let x = -len / 2 + 0.9; x < len / 2 - 0.5; x += 1.3) wheelAt(g, x, 0.55);
    return g;
  };
  const doorList = [];   // every door of the train: { car, c (its middle in the car's frame), leaf, set(k) open 0..1, x() its middle in the world }
  const carriage = (len, col, x0) => {
    const g = new THREE.Group(); g.position.x = x0 + len / 2; train.add(g);
    const { h: CH, y0: Y0, floor: FL, dw, dh, hd } = CAR, trim = '#fbf3e6', hl = len / 2, fy = FL - Y0, doors = [-hl + CAR.end];
    const mk = (pts, paint, o = {}) => card(H, [pts, paint], { ppu: 60, ...o });
    const WINS = [[-0.75, 1.6, 1.0, 1.1], [0.6, 1.6, 1.0, 1.1], [1.95, 1.6, 1.0, 1.1]];   // the windows down the rest of the side
    // the inside of a wall: cream with a wooden dado and the windows (painted on the card's back)
    const inside = (wins) => (P) => {
      base(P, '#efe2c8', { k: 0.05 });
      const { x0, x1 } = P.box;
      P.layer((gg) => { gg.fillStyle = '#b98f62'; gg.fillRect(x0 - 1, 0, x1 - x0 + 2, 0.95); }, '#b98f62', { lip: 0.6 });
      for (const [cx, cy, w, h] of wins) P.draw((gg) => { gg.fillStyle = '#f7e1b0'; D.rect(gg, cx - w / 2, cy, w, h, 0.03); });
      for (const [cx, cy, w, h] of wins) P.glow((gg) => D.rect(gg, cx - w / 2, cy, w, h, 0.03));
    };
    // the door frames printed round the openings (trim, raised like the window frames)
    const frames = (P) => P.layer((gg) => {
      gg.fillStyle = trim;
      for (const c of doors) { D.rect(gg, c - dw / 2 - 0.13, fy, 0.13, dh + 0.13, 0.03); D.rect(gg, c + dw / 2, fy, 0.13, dh + 0.13, 0.03); D.rect(gg, c - dw / 2 - 0.13, fy + dh, dw + 0.26, 0.13, 0.03); }
    }, trim, { lip: 0.8 });
    const front = mk(rect(len, CH, -hl, 0), (P) => { facadeP(col, { trim, wins: WINS, bands: true })(P); frames(P); }, { holes: doors.map((c) => rect(dw, dh, c - dw / 2, fy)), back: inside(WINS) });
    front.position.set(0, Y0, hd); g.add(front);
    const farWins = [[-2.2, 1.6, 1.1, 1.1], [0, 1.6, 1.1, 1.1], [2.2, 1.6, 1.1, 1.1]];
    const far = mk(rect(len, CH, -hl, 0), facadeP(col, { trim, wins: farWins, bands: true }), { back: inside(farWins) });
    far.position.set(0, Y0, -hd); far.rotation.y = PI; g.add(far);
    const endWin = [[0, 1.6, 0.8, 1.0]];
    for (const sd of [-1, 1]) { const e = mk(rect(2 * (hd - 0.03), CH, -(hd - 0.03), 0), facadeP(shade(col, -0.1), { trim, wins: endWin, bands: true }), { back: inside(endWin) }); e.position.set(sd * (hl - 0.03), Y0, 0); e.rotation.y = sd * PI / 2; g.add(e); }
    const roof = mk(rect(len + 0.1, 2 * hd + 0.1, -(len + 0.1) / 2, -(hd + 0.05)), plainP(shade(col, -0.3)), { back: plainP('#efe6d2') }); roof.rotation.x = -PI / 2; roof.position.y = Y0 + CH + 0.03; g.add(roof);
    const floor = mk(rect(len - 0.1, 2 * hd - 0.08, -(len - 0.1) / 2, -(hd - 0.04)), boardsP('#b98a5e')); floor.rotation.x = -PI / 2; floor.position.y = FL - 0.03; g.add(floor);
    // the footboard under each door: wooden planks with the yellow edge line, from the wall to the platform's edge
    const PL = CAR.edge - hd - 0.03;
    const plateP = (P) => { boardsP('#a8845e')(P); P.layer((gg) => { const { x0, x1, y0 } = P.box; gg.fillStyle = '#f2c94c'; gg.fillRect(x0, y0, x1 - x0, 0.14); }, '#f2c94c', { lip: 0.6 }); };
    // the door's one leaf: a painted door with a lit pane, in a pocket a little behind the wall; it slides away toward the car's middle
    const leafP = (P) => {
      const dcol = shade(col, -0.28);
      base(P, dcol, { k: 0.05 });
      P.layer((gg) => { gg.fillStyle = shade(dcol, 0.16); D.rect(gg, -0.42, 0.3, 0.84, dh - 0.6, 0.05); }, shade(dcol, 0.16), { depth: 0.3 });
      P.draw((gg) => { gg.fillStyle = '#f7e1b0'; D.rect(gg, -0.28, dh * 0.5, 0.56, 0.8, 0.04); gg.fillStyle = '#e9c46a'; D.rect(gg, -0.5, dh * 0.42, 0.06, 0.3, 0.02); });
      P.glow((gg) => D.rect(gg, -0.28, dh * 0.5, 0.56, 0.8, 0.04));
    };
    const leaves = doors.map((c) => {
      const pl = mk(rect(dw, PL, -dw / 2, -PL), plateP, { t: 0.04 }); pl.rotation.x = -PI / 2; pl.position.set(c, CAR.plate - 0.02, hd + 0.03); g.add(pl);
      const leaf = mk(rect(dw + 0.06, dh, -(dw + 0.06) / 2, 0), leafP, { t: 0.05 }); leaf.position.set(c, Y0 + fy + 0.02, hd - 0.14); g.add(leaf);
      const d = { car: g, c, leaf, k: 0, set(k) { d.k = k; leaf.position.x = c + (dw + 0.12) * k; }, x: () => train.position.x + g.position.x + c };
      d.set(0); doorList.push(d); return d;
    });
    for (const x of [-3.0, 3.0]) wheelAt(g, x, 0.45);
    return { g, doors: leaves };
  };
  const loco = carBody(5.6, '#3c5a8a', -10), car1 = carriage(7, '#b0533f', -4.0), car2 = carriage(7, '#5ea6a0', 3.4);
  ['#e0a35a', '#8a7fd0', '#c977a6', '#6f86d6', '#7fb08a', '#d9705f'].forEach((c, i) => carriage(7, c, 10.8 + i * 7.4));   // a long train: eight cars in all, every one with its door
  const boardDoor = car2.doors[0], DOOR_X = car2.g.position.x + boardDoor.c;   // where the door she boards by stands once the train has stopped (train x = 0)
  const cab = prismFold([[-1.1, 0], [1.1, 0], [1.1, -2.4], [-1.1, -2.4]], { h: 1.6, roof: 'flat', paper: H.paper, seed: 2290, print: H.cardOpts(0, -2, 1, null, 1.2), paints: { wall: facadeP('#3c5a8a', { trim: '#fbf3e6', wins: [[0.62, 0.45, 0.7, 0.8]], door: [1.55, 0.7, 1.0], doorCol: '#2a3a5e' }), roof: plainP('#2a3a5e') } });
  cab.position.set(1.6, 3.15, 1.2); loco.add(cab);
  const funnel = new THREE.Group(); funnel.position.set(-1.9, 3.15, 0); loco.add(funnel);
  funnel.add(card(H, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#2a2a3a'); D.poly(g, [[-0.35, 0], [0.35, 0], [0.55, 1.3], [-0.55, 1.3]]); g.fillStyle = ink('#e9c46a'); D.rect(g, -0.6, 1.25, 1.2, 0.18, 0.05); }, { w: 1.3, h: 1.5, name: 'funnel' }), { ppu: 80 }));
  const steamAt = new THREE.Object3D(); steamAt.position.set(0, 1.5, 0); funnel.add(steamAt);
  { const cc = card(H, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#e0766a'); D.poly(g, [[-0.45, 0], [0.45, 0], [0.45, 0.9]]); }, { w: 1, h: 1, name: 'cowcatcher' })); cc.position.set(-3.1, 0.3, 1.32); loco.add(cc); }
  const trainH = popup(null, null, { node: train, height: 4.2, x: 0, z: TRACK_Z, yaw: 0, level: true }); trainH.group.position.y = 0;   // on the ground at the track; its x is train.position.x

  // ---- 3. the people: him (in the memory), her with her suitcase, the conductor ------------------------------------------
  const me = actor(H, 'dreamer', { x: -8, z: 2.4, yaw: 0.75 });
  const her = actor(H, 'you', { x: 2, z: 2.2, yaw: 1.2 });
  const suitcase = card(H, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#b07a58'); D.rect(g, -0.42, 0, 0.84, 0.62, 0.08); g.fillStyle = ink('#6a4a3a'); D.rect(g, -0.15, 0.62, 0.3, 0.12, 0.04); g.fillStyle = ink('#e9c46a', 'print'); D.rect(g, -0.42, 0.28, 0.84, 0.06); g.fillStyle = ink('#f2a9b6', 'print'); D.ell(g, 0.2, 0.15, 0.08, 0.08); }, { w: 0.9, h: 0.78, name: 'suitcase' }), { ppu: 120 });
  suitcase.position.set(0, -1.6, 0.05); her.doll.userData.arms[1].add(suitcase);
  const ticket = card(H, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#f6e3b0'); D.rect(g, -0.32, 0, 0.64, 0.36, 0.03); g.fillStyle = ink('#b0533f', 'print'); D.rect(g, -0.32, 0.26, 0.64, 0.06); printText(g, 'one way', 0, 0.08, 0.1, { color: '#5a4a6e', style: 'normal' }); }, { w: 0.66, h: 0.38, name: 'ticket' }), { ppu: 200 });
  ticket.position.set(0, -0.95, 0.06); ticket.rotation.x = -0.3; ticket.visible = false; me.doll.userData.arms[1].add(ticket);
  const conductorG = new THREE.Group();
  conductorG.add(card(H, conductorArt(), { ppu: 100 }));
  const flagArm = new THREE.Group(); flagArm.position.set(0.32, 1.45, 0.05); conductorG.add(flagArm);
  flagArm.add((card(H, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#3a3046'); D.rect(g, -0.06, -0.7, 0.12, 0.7); D.rect(g, -0.03, -0.1, 0.06, 0.9); g.fillStyle = ink('#3fa86a'); D.poly(g, [[0.03, 0.8], [0.55, 0.65], [0.03, 0.45]]); }, { w: 0.7, h: 1.6, name: 'flag arm' }), { ppu: 120 })));
  const conductor = popup(null, null, { node: conductorG, height: 2, x: 13.5, z: 1.4, yaw: -0.3, level: true }); conductor.group.position.y = PY;
  // pigeons on the station house, tickets that blow from the train, the album pages that fly out of the clock
  const pigeons = [[-25.5, 6.6, 3.4], [-26.6, 6.5, 3.2], [-27.8, 6.4, 3.0]].map(([x, y, z], i) => { const b = bird(H, { col: ['#8a8fa6', '#7a7f98', '#9a9fb6'][i], s: 0.5, seed: i }); b.group.position.set(x, y, z); H.scene.add(b.group); b.home = [x, y, z]; return b; });
  const tickets = Array.from({ length: 5 }, (_, i) => { const m = card(H, P2.drawnPiece((g, ink) => { g.fillStyle = ink(['#f6e3b0', '#fbf3e6', '#f2c9a0'][i % 3]); D.rect(g, -0.3, 0, 0.6, 0.34, 0.03); g.fillStyle = ink('#b0533f', 'print'); D.rect(g, -0.3, 0.24, 0.6, 0.05); }, { w: 0.62, h: 0.36, name: 'ticket' }), { ppu: 120 }); m.visible = false; H.scene.add(m); return m; });
  const pageArt = (i) => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#fbf6ea'); D.rect(g, -0.75, 0, 1.5, 1.05, 0.03); g.fillStyle = ink(['#f2c9a0', '#bfe2ee', '#f6dcd6', '#c6e6b0'][i % 4], 'print'); D.rect(g, -0.55, 0.18, 1.1, 0.7);
    g.fillStyle = ink('#3a3046', 'print'); for (const [x, y] of [[-0.6, 0.12], [0.5, 0.12], [-0.6, 0.85], [0.5, 0.85]]) D.poly(g, [[x, y], [x + 0.12, y], [x, y + 0.12]]); }, { w: 1.55, h: 1.1, name: 'album page' });
  const pages = Array.from({ length: 14 }, (_, i) => { const m = card(H, pageArt(i), { ppu: 90 }); m.visible = false; H.scene.add(m); return m; });
  // the page that turns over the picture at the end (placed in front of the camera each frame)
  const turnPage = new THREE.Group(); H.scene.add(turnPage); turnPage.visible = false;
  const tp = card(H, [rect(9, 6.5, 0, -3.25), (P) => { base(P, '#f6efe0', { k: 0.03 }); P.layer((g) => { const { x0, x1, y0, y1 } = P.box; g.fillStyle = '#e8dcc6'; g.fillRect(x0 + 0.4, y0 + 0.4, x1 - x0 - 0.8, y1 - y0 - 0.8); g.fillStyle = '#f6efe0'; g.fillRect(x0 + 0.6, y0 + 0.6, x1 - x0 - 1.2, y1 - y0 - 1.2); }, '#e8dcc6', { depth: 0.3 }); }], { ppu: 30, back: 'mirror' });
  turnPage.add(tp);
  // the polaroid border lying over the picture at the start (the photo on his knees)
  const border = new THREE.Group(); border.position.set(1.5, 1.6, 2.5); H.scene.add(border);
  const bw = 26, bh = 19, hole = [rect(23, 15.4, -11.5, -7.7)];
  { const m = card(H, [rect(bw, bh, -bw / 2, -bh / 2 - 1.2), plainP('#fbf6ea')], { holes: hole, ppu: 20 }); m.rotation.x = -PI / 2; border.add(m); }

  // ---- 4. the country beyond the track: a village, trees, hills, the sky ---------------------------------------------------
  let rnd = K.rnd(2301);
  [[-14, -22, 'cottage'], [-4, -27, 'balcony'], [8, -23, 'twin'], [20, -28, 'cottage'], [32, -21, 'tower'], [-30, -26, 'townhouse']].forEach(([x, z, kind], i) => {
    const b = building(H, x, z, kind, { seed: 2400 + i * 11, pal: [{ wall: '#f3e2c6', roof: '#b0533f' }, { wall: '#f6dcd6', roof: '#7a6aa8', accent: '#5ea6a0' }, { wall: '#f3e6c6', roof: '#5ea6a0', wall2: '#f6e3b0', roof2: '#b0533f' }, { wall: '#e9e0f2', roof: '#c47a4a' }, { wall: '#f3e2c6', roof: '#7a6aa8' }, { wall: '#c97a62', roof: '#4a4560', accent: '#e9c46a' }][i] });
    popup(null, null, { node: b.node, height: b.height, x, z, yaw: Math.atan2(-x * 0.3, 20) + (i % 2 ? 0.1 : -0.1), level: true });
  });
  const tree = (x, z, s) => { const ci = Math.floor(rnd() * 3); popup(...K.treeArt(rnd, { w: 5 * s, h: 7 * s, crown: ['#8a9a4a', '#b0883a', '#6f8a4a'][ci], acc: [['#e9c46a', '#f2a07a'], ['#f6d36a', '#e0766a'], ['#c6d68a', '#f6e3b0']][ci], trunk: '#6a4a3a' }), { x, z, cross: true, sway: 0.5 }); };
  for (let i = 0; i < 26; i++) { const x = -60 + rnd() * 120, z = -46 + rnd() * 30; if (Math.abs(z - TRACK_Z) < 6) continue; tree(x, z, 0.9 + rnd() * 0.5); }
  for (let i = 0; i < 10; i++) { const x = -60 + rnd() * 120, z = 10 + rnd() * 24; if (Math.abs(x + 30) < 6 || Math.abs(x - 1) < 20) continue; tree(x, z, 0.9 + rnd() * 0.4); }   // none in the camera's corridor in front of the platform
  for (let i = 0; i < 30; i++) { const x = -60 + rnd() * 120, z = -40 + rnd() * 70; if (Math.abs(z - 1.5) < 5 || Math.abs(z - TRACK_Z) < 3) continue; popup(...(rnd() < 0.5 ? K.bushArt(rnd, { w: 2.4, h: 1.2, col: '#8a9a4a', acc: ['#f6e3b0', '#e0766a'] }) : K.tuftArt(rnd, { w: 1.6, h: 1.2, col: '#a89a5a' })), { x, z, sway: 0.5 }); }
  const far = [popup(...K.skyArt(rnd, { w: 240, h: 70, top: '#f2b97a', low: '#f8dcae', cloud: '#f6c9a0', star: '#fff3d6', stars: 0 }), { x: 0, z: -78, yaw: 0, res: 0.3, effects: 0 })];
  for (let k = 0; k < 3; k++) for (let j = 0; j < 6; j++) { const w = 44 + rnd() * 12, x = -110 + j * 42 + (k % 2) * 16; far.push(popup(...K.hillArt(rnd, { w, h: 13 - k * 3.5 + rnd() * 2, col: ['#b08a7a', '#c49a7a', '#d4ae86'][k], crest: ['#c8a08a', '#d8b08a', '#e4c49a'][k], marks: '#f6e3c4', bumps: 2 }), { x, z: -66 + k * 6, yaw: (rnd() - 0.5) * 0.08, res: 0.45 })); }
  const sun = popup(...K.sunArt({ R: 5, col: '#f6a64a', face: '#fbd27a', stick: 30 }), { x: 30, z: -74, yaw: 0, res: 0.6, level: true }); far.push(sun);

  // ---- 5. life: steam from the funnel, dust motes in the low sun ---------------------------------------------------------
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 2.1, seed: 23, wind: [0.6, 0.2], box: { w: 22, d: 16, h: 6 } });
  life.motes({ count: 40, colors: ['#fff3d6', '#f6d6a0'], size: [0.04, 0.07], speed: [0.08, 0.2], height: [0.5, 4], glow: 0.8, day: 1, night: 1 });
  life.puffs({ at: [{ object: steamAt, offset: [0, 0, 0] }], perEmitter: 8, life: 3.4, rise: 0.7, size: [0.25, 0.6], colors: ['#fbf6ea', '#efe6d6'], day: 1, night: 1 });
  life.reset(H.target); H.onStep((t, dt) => life.update(dt, H.target)); H.onRestart(() => life.reset(H.target));

  // ---- 6. the timeline -------------------------------------------------------------------------------------------------
  const { at, each } = F, cam = H.camera.position;
  // her: along the platform with the suitcase, a look back at him; then the train has stopped, its door slides open, she walks
  // up to it, steps onto the footboard and over the sill into the carriage (floors from the cards: solidWorld lifts her onto
  // them), walks in, and the door closes behind her. She is hidden only by the carriage's own walls.
  const SX = DOOR_X + 0.1;                                     // she goes through the door a hair off its middle (the suitcase hand side)
  const herPlan = walkPlan([-0.2, 0, 2.4, 1.35], [
    { t0: 46.6, t1: 50.0, to: [[SX, 2.2]] },                                // along the platform to the door
    { t0: 50.3, t1: 50.85, yaw: -0.6 },                                     // turns to look back at him
    { t0: 51.3, t1: 55.1, to: [[SX, -2.0], [SX + 1.1, -2.7]] },             // turns to the train, walks to the door, up and in, then along the aisle toward the car's middle
  ]);
  const herRise = (z) => STEP * sstep(0.14, -0.06, z) + STEP * sstep(-0.85, -1.07, z);   // the footboard, then the sill: the body rises as the leading foot lands
  const doorOpen = (T) => sstep(52.3, 52.85, T) * (1 - sstep(53.75, 54.15, T));          // the boarding door: slides open as the train stops, closes behind her
  const stepLegs = (a, walkedDoll, k) => {   // the leg that swings lifts its knee higher while she climbs
    const { legs, shins, stepLen } = a.doll.userData;
    for (let i = 0; i < 2; i++) { const u = (((walkedDoll / stepLen) + i) % 2 + 2) % 2; if (u >= 1) continue; const b = Math.sin(Math.PI * u) * k; legs[i].rotation.x -= 0.5 * b; shins[i].rotation.x += 0.85 * b; }
  };
  // him: at the far end, fists, half a step, then the run to the clock, the push, thrown off, sitting in the dusk
  const mPos = track([[46.6, [-8.2, 2.4, 0.8]], [51.0, [-8.2, 2.4, 0.8]], [51.6, [-7.6, 2.4, 0.85]], [54.6, [-7.6, 2.4, 0.85]], [57.2, [1.9, 3.6, 0.35]], [57.4, [2.25, 3.75, 0.1]],
    [58.45, [2.3, 3.8, 0.05]], [58.9, [1.0, 3.5, 0.25]], [59.4, [0.6, 3.4, 0.35]], [72.9, [0.6, 3.4, 0.35]]], 'inout');
  const mWalk = [[51.0, 51.6], [54.6, 57.2]];
  const mPose = track([
    [46.6, POSE({ arms: [0.05, 0.05], spread: [0.12, 0.12], head: [0.05, 0.15] })], [49.5, POSE({ arms: [0.08, 0.08], spread: [0.1, 0.1], head: [0.1, 0.25] })],
    [50.4, POSE({ arms: [0.1, 0.1], spread: [0.06, 0.06], head: [-0.05, 0.3] })], [51.6, POSE({ arms: [0.15, 0.15], lean: 0.08, head: [0.1, 0.25] })],
    [52.6, POSE({ arms: [0.05, 0.05], spread: [0.04, 0.04], lean: 0.12, head: [0.45, 0.05] })], [54.4, POSE({ arms: [0.05, 0.05], lean: 0.12, head: [0.4, 0] })],
    [57.2, POSE({ arms: [2.6, 2.7], spread: [0.1, 0.1], lean: 0.15, head: [-0.5, 0] })], [58.4, POSE({ arms: [2.8, 2.9], spread: [0.05, 0.05], lean: 0.32, head: [-0.45, 0] })],
    [58.9, POSE({ arms: [1.6, 1.8], spread: [0.6, 0.6], lean: -0.35, head: [-0.2, 0] })], [59.4, POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.2, 1.15], arms: [0.5, 0.4], spread: [0.5, 0.5], lean: -0.1, head: [0.1, 0] })],
    [62.8, POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.2, 1.15], arms: [0.4, 0.3], spread: [0.3, 0.3], lean: 0.25, head: [0.45, 0] })],
    [63.8, POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.2, 1.15], arms: [0.4, 1.5], spread: [0.3, -0.2], lean: 0.35, head: [0.5, 0.1] })],     // picks up a ticket
    [64.8, POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.2, 1.15], arms: [0.4, 1.2], spread: [0.3, -0.25], lean: 0.1, head: [0.4, 0.05] })],
    [66.0, POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.2, 1.15], arms: [0.4, 1.1], spread: [0.3, -0.2], lean: -0.05, head: [-0.35, -0.2] })],     // looks up at the clock
    [70.0, POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.2, 1.15], arms: [0.5, 0.9], spread: [0.3, -0.1], lean: -0.1, head: [-0.45, -0.25] })],
  ]);
  const runPose = (T) => ({ lean: 0.25, head: [-0.1, 0] });
  // the clock: the second-by-second tick of the minute hand, the push back, the spring on; the hour hand slow
  const minAngle = (T) => {
    const tick = Math.floor((T - 46) * 2) * 0.05 + sstep(0, 0.12, ((T - 46) * 2) % 1) * 0.05;      // clicks forward twice a second
    const push = sstep(57.5, 58.35, T) * 0.9 * (1 - sstep(58.42, 58.6, T)) + (T > 58.42 ? Math.sin(clamp01((T - 58.42) / 0.5) * PI * 2.5) * 0.12 * (1 - clamp01((T - 58.42) / 0.8)) : 0);
    return -(PI + 0.35) - tick + push;
  };
  const pageFly = (m, i, T) => { const t0 = 67.6 + i * 0.2, u = clamp01((T - t0) / 3.2); m.visible = T > t0 && u < 1 && T < 71.95;
    if (!m.visible) return; const a = i * 2.39; m.position.set(CLOCK[0] + Math.cos(a) * 1.2 + u * (3 + i % 4) * (i % 2 ? 1 : -0.6), PY + 4.0 + Math.sin(a) * 1.2 + u * (5 + (i % 3) * 1.5), CLOCK[1] + 0.3 + u * 2.5);
    m.rotation.set(Math.sin(T * 2 + i) * 0.6, T * (1.5 + (i % 3) * 0.4) + i, Math.sin(T * 1.3 + i) * 0.5); };
  at(F.FROM, () => { far.forEach((h) => h.reset(1)); trainH.reset(1); me.h.reset(1); her.h.reset(1); conductor.reset(0); ticket.visible = false; });
  at(53.95, () => { suitcase.visible = true; });
  at(62.9, () => { ticket.visible = true; });

  each((T, dt) => {
    // light: the gold of the memory, the dusk after the train has gone (the present)
    H.mixMood('golden', 'dusk', sstep(58.4, 61.5, T));
    life.setNight(sstep(58.4, 61.5, T));
    sun.group.position.y = lerp(0, -18, sstep(58.0, 63.0, T));
    H.lampLights.forEach((Lt) => { Lt.intensity = 4.5 * 0.8 * sstep(59.5, 61.5, T); });
    // the photo border flips away from the picture
    border.visible = T < 49.3; border.rotation.x = -lerp(0, PI * 0.95, sstep(48.1, 49.2, T)); border.position.y = 1.6 + sstep(48.1, 49.2, T) * 6;
    // the train: in, stopped, out (with the little roll back while he pushes the hand), its wheels and steam
    let tx;
    if (T < 50.4) tx = 80; else if (T < 52.4) tx = lerp(80, 0, EASE_OUT((T - 50.4) / 2.0)); else if (T < 54.16) tx = 0;
    else { const u = T - 54.16; tx = -(u * u * 0.55) - (u > 2 ? (u - 2) * 2.5 : 0); tx += sstep(57.4, 58.2, T) * 2.4 * (1 - sstep(58.45, 58.9, T)) + sstep(58.45, 58.9, T) * 0; }
    train.position.x = tx; trainH.group.visible = tx > -140;
    boardDoor.set(doorOpen(T));
    const spin = (train.userData.last ?? tx) - tx; train.userData.last = tx; wheels.forEach((w) => { w.rotation.z += spin / 0.5; });
    // the clock hands and its gears
    minH.rotation.z = minAngle(T); hourH.rotation.z = -(PI * 0.62) - (T - 46) * 0.004;
    gears.forEach((gq) => { const t0 = 63.4 + gq.i * 0.35; gq.p.visible = T > t0; gq.p.rotation.y = lerp(PI / 2, 0, EASE_OUT(clamp01((T - t0) / 0.5)));
      gq.p.position.x = lerp(gq.p.position.x * 0 + [-2.1, 2.2, -1.6, 1.9][gq.i] * 0.6, [-2.1, 2.2, -1.6, 1.9][gq.i], EASE_OUT(clamp01((T - t0) / 0.8))); gq.sp.rotation.z = T * (gq.i % 2 ? 1 : -1) * 1.4 / gq.R; });
    // the signal drops for the departure; the conductor waves the train off
    signalArm.rotation.z = -0.65 * sstep(53.0, 53.5, T);
    if (T > 53.4 && conductor.p < 0.01 && T < 60) H.fold(conductor, true);
    flagArm.rotation.z = T > 53.8 && T < 56 ? -1.2 - Math.sin(T * 9) * 0.35 : -0.2;
    // the pigeons take off from the station house when the train pulls out
    pigeons.forEach((b, i) => { const u = clamp01((T - 54.4 - i * 0.15) / 3.5); if (u <= 0) { b.group.position.set(...b.home); b.update(0, 0); } else { const e = u * u; b.group.position.set(b.home[0] + 10 * e + i, b.home[1] + 8 * e + Math.sin(u * 8) * 0.3, b.home[2] - 6 * e); b.update(T); } });
    // the tickets blown from the departing train flutter down onto the platform round him
    tickets.forEach((m, i) => { const t0 = 58.2 + i * 0.35, u = clamp01((T - t0) / 3.6); m.visible = T > t0 && T < 72;
      if (m.visible) { m.position.set(lerp(-2 + i * 0.9, 0.2 + i * 0.5, u), lerp(4.2 + i * 0.3, PY + 0.03, EASE_OUT(u)), lerp(-0.5, 1.2 + (i % 2) * 0.6, u)); m.rotation.set(u < 1 ? Math.sin(T * 5 + i) * 0.8 : -PI / 2, T * 2 * (1 - u) + i, Math.sin(T * 4 + i) * 0.6 * (1 - u)); } });
    // the album pages fly up out of the clock
    pages.forEach((m, i) => pageFly(m, i, T));
    // the page that turns over the whole picture (in front of the camera)
    if (T > 70.8) {
      turnPage.visible = true;
      const fwd = new THREE.Vector3(); H.camera.getWorldDirection(fwd); const right = new THREE.Vector3().crossVectors(fwd, H.camera.up).normalize();
      const d = 4.2, halfW = d * Math.tan(THREE.MathUtils.degToRad(H.camera.fov / 2)) * H.camera.aspect;
      turnPage.position.copy(cam).addScaledVector(fwd, d).addScaledVector(right, -halfW - 0.2);
      turnPage.quaternion.copy(H.camera.quaternion);
      tp.rotation.y = lerp(-PI * 0.55, 0, EASE_OUT(clamp01((T - 70.8) / 1.1)));
    } else turnPage.visible = false;
    // her: the walk plan (feet planted: its walked is in world units, the doll's stride in doll units), the step up onto the footboard and over the sill
    const hp = herPlan(T), rise = herRise(hp.z), inCar = hp.z < -1.15;
    her.place(hp.x + (inCar ? tx : 0), hp.z, hp.yaw, SURF - 0.008 + rise); her.h.group.visible = trainH.group.visible;
    const look = sstep(50.3, 50.7, T) * (1 - sstep(51.1, 51.5, T)), wd = hp.walked / her.scale;
    if (hp.gait > 0.02) { her.stride(wd, hp.gait, { arms: [0.2, 0.05], head: [0.2 - 0.1 * look, 0.25 * look] }); stepLegs(her, wd, sstep(0.9, 0.3, hp.z) * sstep(-0.2, 0.2, hp.z) + sstep(-0.5, -0.8, hp.z) * sstep(-1.6, -1.3, hp.z)); }
    else her.pose(POSE({ arms: [0.12, 0.05], head: [0.2 - 0.1 * look, 0.25 * look], y: Math.sin(T * 2.1) * 0.01 }));
    // him
    const [mx, mz, myaw] = mPos(T); me.place(mx, mz, myaw, PY);
    const mw = mWalk.find(([a, b]) => T > a && T < b);
    if (mw) { const run = mw[0] > 54; me.stride((T - mw[0]) * (run ? 4.2 : 1.6), sstep(mw[0], mw[0] + 0.2, T) * (1 - sstep(mw[1] - 0.2, mw[1], T)), run ? runPose(T) : { arms: [0.1, 0.1] }); }
    else { const p = mPose(T); me.pose({ ...p, y: (p.y || 0) + Math.sin(T * 2.3) * 0.012 * (T < 57 ? 1 : 0.6) }); }
  });

  // ---- 7. the camera ---------------------------------------------------------------------------------------------------
  const meAt = (dy = 1.2) => () => [me.x, PY + dy, me.z];
  const rig = cameraRig([
    // 10 out of the photo: top-down on the picture, the border flips away, down into the platform beside her
    { t0: 46.6, t1: 47.6, a: { tgt: [1.5, 1.0, 2.5], az: 0, pitch: 84, dist: 21 }, b: { tgt: [1.5, 1.0, 2.5], az: 0, pitch: 84, dist: 20.5 }, ease: 'lin', lens: { focusBand: 0.6, ramp: 0.4, maxBlur: 8 } },
    { t0: 47.6, t1: 49.8, a: { tgt: [1.5, 1.0, 2.5], az: 0, pitch: 84, dist: 20.5 }, b: { tgt: [2.4, 2.1, 2.0], az: 22, pitch: 16, dist: 11 }, ease: 'inout', focus: () => [her.x, PY + 1.2, her.z], lens: { focusBand: 0.45, ramp: 0.36, maxBlur: 12 } },
    // her look back down the platform to him; his half step; the train comes in behind them
    { t0: 49.8, t1: 51.4, a: { tgt: [2.4, 2.1, 2.0], az: 22, pitch: 16, dist: 11 }, b: { tgt: [-1.5, 2.0, 2.0], az: 10, pitch: 12, dist: 16 }, ease: 'inout', focus: () => (T_() < 50.6 ? [her.x, PY + 1.4, her.z] : [me.x, PY + 1.3, me.z]), lens: { focusBand: 0.5, ramp: 0.38, maxBlur: 11 } },
    // she turns to the train and walks up; it stops, its door slides open, she steps up and in, the door closes (the camera comes to the door)
    { t0: 51.4, t1: 52.4, a: { tgt: [-1.5, 2.0, 2.0], az: 10, pitch: 12, dist: 16 }, b: { tgt: [DOOR_X - 1.1, 2.2, 1.0], az: 8, pitch: 10, dist: 12 }, ease: 'inout', focus: () => [her.x, her.h.group.position.y + 1.2, her.z], lens: { focusBand: 0.5, ramp: 0.38, maxBlur: 10 } },
    // cut in to the door: the door slides open, she steps up onto the footboard, over the sill and in; the door closes behind her
    { t0: 52.4, t1: 54.16, a: { pos: [DOOR_X + 0.7, 3.3, 5.2], tgt: [DOOR_X + 0.4, 2.3, -0.5] }, b: { pos: [DOOR_X + 0.5, 3.0, 4.5], tgt: [DOOR_X + 0.3, 2.2, -1.0] }, ease: 'sine', focus: () => [her.x, her.h.group.position.y + 1.2, her.z], lens: { focusBand: 0.55, ramp: 0.4, maxBlur: 9 } },
    // 11 the train leaves; he runs to the clock, pushes the hand back, is thrown off
    { t0: 54.16, t1: 57.2, path: (e, T) => ({ tgt: [lerp(-5, 1.6, e), PY + 1.4, 2.0], az: lerp(28, 18, e), pitch: 12, dist: lerp(13, 11, e) }), ease: 'inout', focus: meAt(1.2), lens: { focusBand: 0.46, ramp: 0.36, maxBlur: 12 } },
    { t0: 57.2, t1: 59.58, a: { tgt: [2.6, 3.4, 2.4], az: 22, pitch: 6, dist: 10 }, b: { tgt: [1.8, 2.6, 2.4], az: 16, pitch: 10, dist: 11 }, ease: 'sine', focus: (T) => (T < 58.5 ? [2.4, PY + 2.5, 2.9] : [me.x, PY + 0.8, me.z]), lens: { focusBand: 0.44, ramp: 0.34, maxBlur: 12 } },
    // 12 the empty platform at dusk, the ticket; gears out of the clock; the pages fly; a page turns over the picture
    { t0: 59.58, t1: 64.0, a: { tgt: [1.2, 1.6, 2.4], az: 30, pitch: 14, dist: 11 }, b: { tgt: [1.0, 1.7, 2.6], az: 20, pitch: 14, dist: 9.5 }, ease: 'sine', focus: meAt(0.6), lens: { focusBand: 0.42, ramp: 0.34, maxBlur: 12 } },
    { t0: 64.0, t1: 68.0, a: { tgt: [1.0, 1.7, 2.6], az: 20, pitch: 14, dist: 9.5 }, b: { tgt: [2.4, 3.6, 2.8], az: 2, pitch: 6, dist: 12 }, ease: 'inout', focus: (T) => (T < 65.5 ? [me.x, PY + 0.8, me.z] : [CLOCK[0], PY + 3.4, CLOCK[1]]), lens: { focusBand: 0.46, ramp: 0.36, maxBlur: 12 } },
    { t0: 68.0, t1: 72.95, a: { tgt: [2.4, 3.6, 2.8], az: 2, pitch: 6, dist: 12 }, b: { tgt: [2.8, 5.6, 3.0], az: -4, pitch: 4, dist: 14 }, ease: 'sine', focus: [CLOCK[0], PY + 4.5, CLOCK[1] + 1], lens: { focusBand: 0.5, ramp: 0.38, maxBlur: 11 } },
  ], { fov: 42 });
  const T_ = () => F.T();
  F.camera(rig);

  // ---- 8. the page stands up from the photo: colour and pop-up from her outward ------------------------------------------
  clock.extraDelay = 1.0;   // the clock stands up after she has walked past it (its card swings out over the platform as it rises)
  sketchReveal(H, F, sheet, { at: frontAt({ origin: [2, 2], t0: 47.5, speed: 7.5, R: 8, wobble: 1.0 }), cell: 5.0, keepUp: [me.h, her.h], ignore: [conductor, trainH, ...far] });
  solidWorld(H, F);
  H.start();
}
/** the conductor: navy uniform with brass buttons, a peaked cap, a moustache (nothing like him) */
function conductorArt() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#2a3458'); D.rect(g, -0.2, 0, 0.17, 0.72, 0.04); D.rect(g, 0.03, 0, 0.17, 0.72, 0.04);
    g.fillStyle = ink('#2f3c6a'); D.poly(g, [[-0.36, 0.62], [0.36, 0.62], [0.32, 1.5], [-0.32, 1.5]]);
    g.fillStyle = ink('#e9c46a', 'print'); for (const y of [0.8, 1.0, 1.2, 1.4]) D.ell(g, 0, y, 0.035, 0.035);
    g.fillStyle = ink('#f0d2b0'); D.ell(g, 0, 1.72, 0.25, 0.26);
    g.fillStyle = ink('#2a3458'); D.rect(g, -0.3, 1.88, 0.6, 0.16, 0.05); D.rect(g, -0.22, 1.98, 0.44, 0.16, 0.06);
    g.fillStyle = ink('#e9c46a', 'print'); D.rect(g, -0.05, 1.92, 0.1, 0.06);
    g.fillStyle = ink('#5a4030', 'print'); D.ell(g, -0.07, 1.62, 0.08, 0.03); D.ell(g, 0.07, 1.62, 0.08, 0.03);
    g.fillStyle = ink('#2a1810', 'print'); D.ell(g, -0.09, 1.74, 0.025, 0.03); D.ell(g, 0.09, 1.74, 0.025, 0.03);
  }, { w: 0.8, h: 2.2, name: 'conductor' });
}
