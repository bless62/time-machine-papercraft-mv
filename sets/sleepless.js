/*
 * SECTION 6 · AFRAID TO SLEEP (142.30 - 166.64 s, storyboard v5 scenes 25-28). Present, night into first light.
 * The dream rolls shut into his bed and he jolts up, gasping. He fights sleep: the lamp on, cup after cup of coffee, a
 * slap on the cheeks, pacing; the quilt keeps reaching out to roll him back in and he pushes it away; the clock says
 * three. Dream cards with her smiling face drift in through the window and circle him; he turns them face down one by
 * one, runs to draw the curtains on the moon and slides down against them. Out in the meadow behind the house he tries
 * to build a time machine from a blueprint: cardboard, gears, an old clock, bicycle wheels, a ladder; the pieces stand
 * up taller than the houses, sway, and fall one after another while he shields his head. He sits among them, turns a
 * little gear in his fingers and puts it down; the sky pales; he gets up, brushes himself off and walks toward the lone
 * tree in the first light (one continuous shot into section 7).
 *
 * LAYOUT  his bedroom (open front toward +z) at (-7, 0); the workshop in the meadow at (3, 1) with the blueprint; the
 *         neighbours' houses asleep behind; the lone tree's hill far off at (34, -34).
 */
import { createHarness, MOODS } from '../harness.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { P2, THREE, film, cameraRig, track, POSE, shade, base, sstep, lerp, clamp01, lift, twinkle, crescentPts, circlePts, printText, clearView } from '../mv/core.js';
import * as K from '../mv/props.js';
import { memoryPhoto } from '../mv/memories.js';
import { actor, walkPlan } from '../mv/doll.js';
import { sketchReveal, frontAt } from '../mv/reveal.js';
import { solidWorld } from '../mv/solid.js';
import { building, gable, F as FURN } from '../mv/town.js';
import { D, card, withGlow, rect, seg, starAt, plainP, wallpaperP, boardsP, facadeP, roomBox, put, lay, tableLampArt, shelfArt } from '../mv/kit.js';

const PI = Math.PI;
const EASE_OUT = (u) => 1 - (1 - u) ** 3;

export default async function sleepless(ctx) {
  const moods = {
    ...MOODS,
    night: { key: '#dfe6fa', ki: 2.0, dir: [-0.6, 0.9, 0.55], fill: '#a3b0d8', fi: 1.2, sky: '#4a5698', skyG: '#2c3050', si: 0.9, leak: '#4b57a0', wrap: 0.4, glow: 1.5, lamp: 4.5,
      post: { exposure: 1.05, tint: [0.99, 0.99, 1.03], saturation: 1.08, contrast: 1.02, haze: '#36407a', hazeStart: 70, hazeEnd: 220, hazeAmount: 0.32, vignette: 0.08, vignetteColor: '#161a3c', shadowTint: '#2a3474', shadowLift: 0.07, aoTint: '#2a3474' } },
    dawn: { key: '#ffd2c0', ki: 2.6, dir: [0.85, 0.35, -0.3], fill: '#b8b4d8', fi: 1.2, sky: '#f0c0c8', skyG: '#8a7a9a', si: 0.8, leak: '#9a6a9a', wrap: 0.38, glow: 1.0, lamp: 2,
      post: { exposure: 1.04, tint: [1.03, 0.98, 1.0], saturation: 1.1, contrast: 1.0, haze: '#e8b8c4', hazeStart: 70, hazeEnd: 220, hazeAmount: 0.3, vignette: 0.06, vignetteColor: '#3a2448', shadowTint: '#5a3a6a', aoTint: '#6a4a7a' } },
  };
  const H = createHarness({ bounds: { x0: -50, x1: 70, z0: -70, z1: 40 }, ground: '#5d6fa8', stock: '#fbf8f2',
    view: { pitch: 30, dist: 30, target: [0, 1, 0], fov: 42 }, light: { keyDir: [-0.6, 0.9, 0.55], shadowExtent: 60, distance: 140, mapSize: 4096, leak: '#4b57a0' },
    lens: { focusBand: 0.44, ramp: 0.34, maxBlur: 12, greenDesat: 0, aoTint: '#2a3474', haze: '#36407a' }, moods, mood: 'night', autoOpen: false, roam: true, crossTurn: 40 });
  const F = film(H, ctx);
  const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: 1, ...o });
  const ROOM = [-7, 0], WS = [3, 1], TREE = [34, -34];

  // ---- the printed ground: the night meadow, a worn path from his door to the far hill -----------------------------------------
  const sheet = H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, drifts }) => {
    washes(['#586aa4', '#6476ae', '#5466a0', '#6a7cb4', '#5062a0']);
    torn(bandOf([[-4, 3], [3, 4], [10, 0], [18, -10], [26, -22], [32, -30]], 1.0), 'rgba(220,228,246,0.7)');
    torn(Array.from({ length: 30 }, (_, i) => { const a = i / 30 * PI * 2; return [WS[0] + Math.cos(a) * 9, WS[1] + Math.sin(a) * 6]; }), 'rgba(120,140,190,0.6)');
    drifts((x, y) => { g.strokeStyle = `rgba(${rnd() < 0.5 ? '150,170,215' : '120,142,196'},0.75)`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 5 - rnd() * 5); g.stroke(); }, { n: 13000 });
  });

  // ---- 1. his bedroom: the bed whose quilt reaches for him, the desk, the coffee cups, the clock at three, window and curtains ------
  // the walls inside: star wallpaper over a panelled wainscot, a chair rail, a skirting board and a cornice
  const WAIN = '#8f7aa8';
  const roomWallP = (P) => { wallpaperP('#cfd6f0', '#f6efd8', { kind: 'stars' })(P);
    P.layer((g) => { const { x0, x1 } = P.box; g.fillStyle = WAIN; g.fillRect(x0 - 1, 0, x1 - x0 + 2, 1.0); }, WAIN, { lip: 0.5 });
    P.layer((g) => { const { x0, x1 } = P.box; g.fillStyle = shade(WAIN, 0.12); for (let x = Math.floor(x0 / 0.7) * 0.7; x < x1; x += 0.7) D.rect(g, x + 0.09, 0.2, 0.52, 0.66, 0.04); }, shade(WAIN, 0.12), { depth: 0.3 });
    P.layer((g) => { const { x0, x1, y1 } = P.box; g.fillStyle = '#f3ead6'; g.fillRect(x0 - 1, 0.97, x1 - x0 + 2, 0.08); g.fillRect(x0 - 1, y1 - 0.14, x1 - x0 + 2, 0.14); g.fillStyle = '#5e4c78'; g.fillRect(x0 - 1, 0, x1 - x0 + 2, 0.13); }, '#f3ead6', { lip: 0.8 }); };
  const rb = roomBox(H, { w: 6.4, d: 5.0, h: 3.2, front: false, inside: roomWallP, floor: boardsP('#b98c66'),
    outside: facadeP('#e9e3f2', { trim: '#ffffff', wins: [[0, 1.2, 1.2, 1.2]], shutter: '#7d78b8' }), roof: plainP('#8a86a8') });
  gable(H, rb.node, { w: 6.4 + 0.14, d: 5.0 + 0.14, h: 3.2 + 0.08, rh: 1.5, col: '#6f6aa8', tiles: 'scallop' });   // a tiled roof over it, not a flat lid
  const In = rb.inside;
  // a real doorway cut into the right wall (inside and outside card, 1.5 wide, 2.5 tall, at room z -0.45 .. 1.05): he leaves the room through it
  { const D0 = -0.45, D1 = 1.05, DH = 2.5, wallOf = (x) => rb.node.children.find((c) => c.userData.card && Math.abs(c.position.x - x) < 0.01 && c.position.z === 0);
    const redo = (old, paint, x0, x1) => { const m = card(H, [[[-2.5, 0], [x0, 0], [x0, DH], [x1, DH], [x1, 0], [2.5, 0], [2.5, 3.2], [-2.5, 3.2]], paint], { ppu: 50, back: 'kraft' });
      m.position.copy(old.position); m.rotation.copy(old.rotation); rb.node.add(m); rb.node.remove(old); rb.cards[rb.cards.indexOf(old)] = m; };
    redo(wallOf(3.2), (P) => { roomWallP(P); P.layer((g) => { g.fillStyle = '#f3ead6'; D.rect(g, D0 - 0.14, 0, 0.14, DH + 0.14, 0.02); D.rect(g, D1, 0, 0.14, DH + 0.14, 0.02); D.rect(g, D0 - 0.14, DH, D1 - D0 + 0.28, 0.14, 0.02); }, '#f3ead6', { lip: 0.8 }); }, D0, D1);   // inside wall (local x along room z), the doorway framed
    redo(wallOf(3.27), facadeP('#e9e3f2', { trim: '#ffffff' }), -D1, -D0); }                // outside wall: local x runs against room z
  // the window in the back wall with the moon outside, and the curtains that close
  const win = put(H, In, withGlow(P2.drawnPiece((g, ink) => { g.fillStyle = ink('#ffffff'); D.rect(g, -0.9, 0, 1.8, 1.6, 0.04); g.fillStyle = ink('#2c3474'); D.rect(g, -0.8, 0.1, 1.6, 1.4);
    g.fillStyle = ink('#f8e7a8', 'print'); D.ell(g, 0.3, 1.1, 0.24, 0.24); g.fillStyle = ink('#2c3474', 'print'); D.ell(g, 0.4, 1.16, 0.2, 0.2); g.fillStyle = ink('#f8e7a8', 'print'); for (const [x, y] of [[-0.5, 1.2], [-0.2, 0.5], [0.6, 0.4]]) starAt(g, x, y, 0.06); }, { w: 1.9, h: 1.7, name: 'moon window' }), (g) => { g.globalAlpha = 0.5; D.rect(g, -0.8, 0.1, 1.6, 1.4); }), { x: 1.2, y: 1.1, z: -2.46 });
  const curtains = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(1.2 + s * 1.05, 2.75, -2.38); In.add(p);
    p.add(card(H, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#c977a6'); D.poly(g, [[-0.5, 0], [0.5, 0], [0.45, -1.75], [-0.4, -1.8]]); g.fillStyle = ink('#f6d36a', 'print'); for (let y = -0.3; y > -1.7; y -= 0.4) starAt(g, 0, y, 0.07); }, { w: 1.05, h: 1.85, name: 'curtain' }), { ppu: 90 })); p.userData.s = s; return p; });
  const desk = new THREE.Group(); desk.position.set(-2.0, 0, -1.7); In.add(desk);
  put(H, desk, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#a2785a'); D.rect(g, -0.92, 0.7, 1.84, 0.12, 0.03); D.rect(g, -0.86, 0, 0.1, 0.72); D.rect(g, 0.2, 0, 0.66, 0.72, 0.03);
    g.fillStyle = ink(shade('#a2785a', 0.14), 'print'); for (const y of [0.06, 0.28, 0.5]) D.rect(g, 0.26, y, 0.54, 0.18, 0.02); g.fillStyle = ink('#e9c46a', 'print'); for (const y of [0.15, 0.37, 0.59]) D.ell(g, 0.53, y, 0.035, 0.035);
    g.fillStyle = ink('#fbf6ea'); D.rect(g, -0.6, 0.82, 0.5, 0.03); D.rect(g, -0.55, 0.85, 0.42, 0.03); g.fillStyle = ink('#6f86d6'); D.rect(g, -0.05, 0.82, 0.16, 0.2, 0.03); g.fillStyle = ink('#e0766a', 'print'); D.rect(g, -0.03, 1.0, 0.02, 0.12); D.rect(g, 0.04, 1.0, 0.02, 0.14); }, { w: 1.9, h: 1.2, name: 'desk' }), {});
  const deskLamp = put(H, desk, tableLampArt({ col: '#f6c56a' }), { x: 0.6, y: 0.82, z: 0.05 }); deskLamp.scale.setScalar(0.75);
  const cups = [0, 1, 2, 3, 4].map((i) => { const p = new THREE.Group(); p.position.set(-0.75 + i * 0.26, 0.82, 0.12 + (i % 2) * 0.1); desk.add(p); put(H, p, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#fbf6ea'); D.poly(g, [[-0.1, 0], [0.1, 0], [0.12, 0.24], [-0.12, 0.24]]); D.ell(g, 0.15, 0.13, 0.05, 0.05); g.fillStyle = ink(['#e0766a', '#6f8fd0', '#f6d36a', '#7fb08a', '#c977a6'][i], 'print'); D.rect(g, -0.11, 0.08, 0.22, 0.05); }, { w: 0.34, h: 0.26, name: 'cup' }), { ppu: 160 }); p.visible = false; return p; });
  const clockP = put(H, In, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#e0766a'); D.ell(g, 0, 0.3, 0.3, 0.3); g.fillStyle = ink('#fbf6ea'); D.ell(g, 0, 0.3, 0.24, 0.24); g.fillStyle = ink('#e0766a'); D.ell(g, -0.22, 0.58, 0.08, 0.08); D.ell(g, 0.22, 0.58, 0.08, 0.08);
    g.fillStyle = ink('#3a3046', 'print'); seg(g, [0, 0.3], [0, 0.48], 0.03); seg(g, [0, 0.3], [0.15, 0.3], 0.03); }, { w: 0.7, h: 0.7, name: 'clock at three' }), { x: 2.4, y: 0.62, z: -1.6 });
  put(H, In, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#8a6a5a'); D.rect(g, -0.36, 0, 0.72, 0.62, 0.04);
    g.fillStyle = ink(shade('#8a6a5a', 0.15), 'print'); D.rect(g, -0.3, 0.33, 0.6, 0.22, 0.03); D.rect(g, -0.3, 0.1, 0.6, 0.2, 0.03); g.fillStyle = ink('#e9c46a', 'print'); D.ell(g, 0, 0.44, 0.035, 0.035); D.ell(g, 0, 0.2, 0.035, 0.035); }, { w: 0.76, h: 0.64, name: 'bedside cabinet' }), { x: 2.4, z: -1.6 });
  lay(H, In, FURN.rug('#6a5aa8', '#f6d36a'), { x: 0.3, z: 0.7 });
  put(H, In, memoryPhoto('stars', { w: 0.9, h: 1.05 }), { x: -1.0, y: 1.75, z: -2.44, ppu: 160 });   // their photo on his wall
  // the door, open and standing back against the wall; a pendant lamp; his bookshelf and a small picture; the corkboard of
  // time-machine sketches over the desk, the chair pushed in, the waste basket and the crumpled drafts; slippers; a plant
  { const dl = card(H, [rect(1.5, 2.45, 0, 0), (P) => { base(P, '#b88a64', { k: 0.05 }); P.layer((g) => { g.fillStyle = shade('#b88a64', 0.12); D.rect(g, 0.15, 0.2, 1.2, 0.9, 0.04); D.rect(g, 0.15, 1.3, 1.2, 0.95, 0.04); }, shade('#b88a64', 0.12), { depth: 0.4 });
      P.layer((g) => { g.fillStyle = '#e9c46a'; D.ell(g, 1.32, 1.15, 0.05, 0.05); }, '#e9c46a'); }], { ppu: 70 });
    dl.position.set(3.1, 0.01, -0.5); dl.rotation.y = PI / 2; In.add(dl); }
  put(H, In, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#4a4560'); D.rect(g, -0.015, 0.3, 0.03, 0.55); g.fillStyle = ink('#f6e3b0'); D.poly(g, [[-0.32, 0], [0.32, 0], [0.16, 0.32], [-0.16, 0.32]]); g.fillStyle = ink('#e0a35a', 'print'); D.rect(g, -0.3, 0.04, 0.6, 0.05); }, { w: 0.7, h: 0.9, name: 'pendant lamp' }), { x: 0.3, y: 2.3, z: 0.2, ppu: 120 });
  put(H, In, shelfArt({ w: 1.2, h: 2.0 }), { x: -3.12, z: 1.0, ry: PI / 2 });
  put(H, In, FURN.frame(1), { x: -3.14, y: 1.65, z: -0.6, ry: PI / 2 }).scale.setScalar(0.9);
  put(H, In, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#b88a5a'); D.rect(g, -0.6, 0, 1.2, 0.8, 0.03); g.fillStyle = ink('#d9b07a'); D.rect(g, -0.55, 0.05, 1.1, 0.7);
      g.fillStyle = ink('#e9f0ff', 'print'); D.rect(g, -0.5, 0.1, 0.5, 0.36); D.rect(g, 0.06, 0.38, 0.42, 0.32); g.fillStyle = ink('#fbf6ea', 'print'); D.rect(g, 0.1, 0.08, 0.36, 0.26);
      g.strokeStyle = ink('#3c6ab8', 'print'); g.lineWidth = 0.02; g.beginPath(); g.arc(-0.33, 0.28, 0.1, 0, 7); g.stroke(); g.beginPath(); g.arc(-0.14, 0.24, 0.07, 0, 7); g.stroke(); g.strokeRect(0.12, 0.44, 0.3, 0.2);
      g.beginPath(); g.arc(0.28, 0.21, 0.08, 0, 7); g.stroke(); for (const [x, y] of [[-0.25, 0.47], [0.27, 0.71], [0.28, 0.35]]) { g.fillStyle = ink('#e0766a', 'print'); D.ell(g, x, y, 0.025, 0.025); } }, { w: 1.25, h: 0.85, name: 'corkboard of sketches' }), { x: -2.1, y: 1.65, z: -2.44, ppu: 130 });
  put(H, In, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#7d6a8f'); D.rect(g, -0.28, 0, 0.06, 0.5); D.rect(g, 0.22, 0, 0.06, 0.5); D.rect(g, -0.3, 0.46, 0.6, 0.08, 0.03); D.rect(g, -0.28, 0.54, 0.56, 0.5, 0.06); g.fillStyle = ink('#e0766a', 'print'); D.rect(g, -0.2, 0.62, 0.4, 0.34, 0.04); }, { w: 0.62, h: 1.06, name: 'desk chair' }), { x: -2.35, z: -1.5 });
  put(H, In, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#c9b8a0'); D.poly(g, [[-0.16, 0], [0.16, 0], [0.2, 0.36], [-0.2, 0.36]]); g.fillStyle = ink(shade('#c9b8a0', -0.15), 'print'); for (const x of [-0.08, 0, 0.08]) D.rect(g, x - 0.008, 0.04, 0.016, 0.3);
      g.fillStyle = ink('#fbf6ea'); D.ell(g, -0.06, 0.38, 0.09, 0.07); D.ell(g, 0.08, 0.4, 0.08, 0.07); }, { w: 0.45, h: 0.5, name: 'waste basket' }), { x: -3.0, z: -1.2 });
  for (const [x, z, r] of [[-3.0, -0.55, 0.09], [-2.85, 0.05, 0.08], [-0.95, -1.85, 0.08]]) lay(H, In, [circlePts(r, 9).map(([px, py], i) => [px * (i % 2 ? 0.8 : 1.1), py * (i % 2 ? 0.8 : 1.1)]), (P) => { base(P, '#fbf6ea', { k: 0.1 }); P.layer((g) => { g.strokeStyle = '#c9c0b0'; g.lineWidth = 0.012; g.beginPath(); g.moveTo(-r * 0.6, 0); g.lineTo(r * 0.5, r * 0.3); g.lineTo(-r * 0.2, -r * 0.5); g.stroke(); }, '#c9c0b0'); }], { x, z });   // crumpled drafts
  put(H, In, FURN.slippers(), { x: -2.6, z: 2.0 });
  put(H, In, FURN.plant('#4f8a6a'), { x: 2.85, z: 2.15 }).scale.setScalar(0.8);
  const roomH = popup(null, null, { node: rb.node, height: 3.6, x: ROOM[0], z: ROOM[1], yaw: 0.15, level: true });
  H.lamp(ROOM[0] - 1.4, 1.6, -1.6, 0.9, 7);
  const BS = 0.6, bedNode = K.makeBed(H, { seed: 6600, quilt: '#5f6fb8', quilt2: '#f3cf6a', wood: '#8a5a3e', ppu: 70 }); bedNode.scale.setScalar(BS);
  const bed = popup(null, null, { node: bedNode, height: 2.2, scale: BS, x: ROOM[0] - 0.64, z: ROOM[1] + 2.42, yaw: 0.15, level: true })   // room-local foot (-1.0, 2.3): its head ends at z -0.34, clear of the desk;
  const BU = bedNode.userData;
  // her silhouette in the moonlit window: she rises on the windowsill outside, in the moon's light, and waves to him
  // (thin cards between the window and the curtains, so the curtains close over her without touching her)
  const ghost = new THREE.Group(); ghost.position.set(1.32, 1.22, -2.415); ghost.scale.y = 0.02; ghost.visible = false; In.add(ghost);
  const SIL = '#232651';
  ghost.add(card(H, withGlow(P2.drawnPiece((g, ink) => { g.fillStyle = ink(SIL);
    D.poly(g, [[-0.15, 0.0], [-0.07, 0.0], [-0.06, 0.24], [0.06, 0.24], [0.07, 0], [0.15, 0], [0.13, 0.26], [0.19, 0.6], [-0.19, 0.6], [-0.13, 0.26]]);   // legs, the flared coat
    D.ell(g, 0, 0.62, 0.13, 0.2); D.ell(g, 0, 0.8, 0.12, 0.12); D.ell(g, 0.03, 0.92, 0.13, 0.045); D.ell(g, 0.12, 0.95, 0.03, 0.03);   // her hair, head, the beret
    D.rect(g, -0.24, 0.3, 0.07, 0.3, 0.03); }, { w: 0.62, h: 1.0, name: 'her silhouette' }), (g) => { g.globalAlpha = 0.45; D.ell(g, 0, 0.5, 0.3, 0.5); }), { ppu: 160, t: 0.015, glow: 1.6 }));
  const ghostArm = new THREE.Group(); ghostArm.position.set(0.17, 0.56, 0.004); ghost.add(ghostArm);
  ghostArm.add(card(H, P2.drawnPiece((g, ink) => { g.fillStyle = ink(SIL); D.rect(g, -0.035, 0.0, 0.07, 0.3, 0.03); D.ell(g, 0, 0.31, 0.045, 0.05); }, { w: 0.12, h: 0.38, name: 'her waving arm' }), { ppu: 200, t: 0.015 }));

  // ---- 2. the workshop in the meadow: the blueprint, the tools, the parts that stand taller than the houses -----------------------
  const bp = card(H, [rect(7, 5, -3.5, -2.5), (P) => { base(P, '#3c6ab8', { k: 0.04 }); P.layer((g) => { g.strokeStyle = '#e9f0ff'; g.lineWidth = 0.06; g.strokeRect(-3.2, -2.2, 6.4, 4.4);
    g.beginPath(); g.arc(-1.4, -0.6, 0.9, 0, 7); g.stroke(); g.beginPath(); g.arc(1.2, -0.8, 0.7, 0, 7); g.stroke(); g.strokeRect(-1.8, 0.2, 3.4, 1.2); g.beginPath(); g.moveTo(0.8, 1.4); g.lineTo(1.2, 2.0); g.lineTo(1.6, 1.4); g.stroke();
    g.beginPath(); g.arc(-0.2, 0.8, 0.45, 0, 7); g.stroke(); for (let x = -3; x < 3.2; x += 0.6) { g.beginPath(); g.moveTo(x, -2.2); g.lineTo(x, -2.05); g.stroke(); } }, '#e9f0ff', { depth: 0.2 }); }], { ppu: 40 });
  bp.rotation.x = -PI / 2; bp.position.set(WS[0], 0.03, WS[1] + 1.5); H.scene.add(bp);
  popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#e0566a'); D.rect(g, -0.6, 0, 1.2, 0.5, 0.05); g.fillStyle = ink('#3a3046'); D.rect(g, -0.25, 0.5, 0.5, 0.15, 0.05); g.fillStyle = ink('#c9cdd6', 'print'); D.rect(g, -0.5, 0.2, 0.3, 0.05); D.rect(g, 0.1, 0.25, 0.4, 0.05); }, { w: 1.3, h: 0.7, name: 'toolbox' }), { x: WS[0] - 3.6, z: WS[1] + 3.0, res: 1.4 });
  const lantern = popup(...withGlow(P2.drawnPiece((g, ink) => { g.fillStyle = ink('#3a3046'); D.rect(g, -0.05, 0, 0.1, 2.4); D.rect(g, -0.3, 2.3, 0.6, 0.08); g.fillStyle = ink('#f6c56a'); D.rect(g, -0.22, 1.7, 0.44, 0.6, 0.15); }, { w: 0.7, h: 2.5, name: 'work lantern' }), (g) => D.rect(g, -0.22, 1.7, 0.44, 0.6, 0.15)), { x: WS[0] + 4, z: WS[1] + 3.2, res: 1.4 });
  H.lamp(WS[0] + 4, 2.2, WS[1] + 3.4, 1.0, 12);
  const M0 = [WS[0], WS[1] - 4], parts = [];
  // each piece stands on its own pole (pole card + the piece above it), as one construction on a hinge
  const tall = (piece, dx, dz, lift0, poleCol = '#6a5a7a') => { const g = new THREE.Group();
    if (lift0 > 0) g.add(card(H, [rect(0.35, lift0 + 0.3), plainP(poleCol)]));
    const m = card(H, piece, { ppu: 50 }); m.position.y = lift0; g.add(m);
    const bb = P2.bbox(piece[0]); const h = popup(null, null, { node: g, height: lift0 + (bb.y1 - bb.y0), x: M0[0] + dx, z: M0[1] + dz, yaw: 0.25, level: true }); parts.push(h); return h; };
  tall(K.clockFaceArt(3.0, { rim: '#b07a58', dial: '#fbf3e0' }), -3.6, 0, 6.2);                       // the old clock, raised on a pole
  tall(P2.drawnPiece((g, ink) => { g.fillStyle = ink('#c9a879'); D.rect(g, -1.6, 0, 3.2, 7.5, 0.1); g.fillStyle = ink('#a8885a', 'print'); for (let y = 0.4; y < 7.4; y += 0.8) D.rect(g, -1.5, y, 3.0, 0.05); g.fillStyle = ink('#e8d8b0', 'print'); D.rect(g, -0.5, 6.4, 1.0, 0.5); }, { w: 3.3, h: 7.6, name: 'cardboard funnel' }), 0.4, -1.2, 0);
  tall(K.gearArt({ R: 2.4, n: 14, col: '#c9a25a' }), 3.6, 0.4, 5.0);
  tall(K.gearArt({ R: 1.6, n: 11, col: '#b89060' }), 2.2, -2.0, 7.6);
  tall(P2.drawnPiece((g, ink) => { g.fillStyle = ink('#3a3046'); for (const x of [-1.5, 1.5]) { g.beginPath(); g.arc(x, 1.5, 1.45, 0, 7); g.arc(x, 1.5, 1.3, 0, 7, true); g.fill(); for (let a = 0; a < PI; a += PI / 6) seg(g, [x - Math.cos(a) * 1.35, 1.5 - Math.sin(a) * 1.35], [x + Math.cos(a) * 1.35, 1.5 + Math.sin(a) * 1.35], 0.04); } }, { w: 6.2, h: 3.1, name: 'bicycle wheels' }), -0.4, 1.6, 0);
  const ladder = popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#a7825f'); D.rect(g, -0.45, 0, 0.12, 5.6, 0.04); D.rect(g, 0.33, 0, 0.12, 5.6, 0.04); for (let y = 0.4; y < 5.4; y += 0.5) D.rect(g, -0.4, y, 0.8, 0.09, 0.03); }, { w: 0.95, h: 5.7, name: 'ladder' }), { x: M0[0] + 2.0, z: M0[1] + 1.4, level: true, res: 1.2 });
  const smallGear = card(H, K.gearArt({ R: 0.18, n: 8, col: '#c9a25a' }), { ppu: 300 });
  // the neighbours asleep, the lone tree far off, the sky
  let rnd = K.rnd(6601);
  [[-16, -10, 'cottage'], [-4, -14, 'twin'], [12, -16, 'balcony'], [-22, 6, 'townhouse'], [20, 8, 'cottage']].forEach(([x, z, kind], i) => { const b = building(H, x, z, kind, { seed: 6700 + i * 9, pal: [{ wall: '#e9e3f2', roof: '#6f86d6' }, { wall: '#f3e6c6', roof: '#c977a6', wall2: '#e3eefb', roof2: '#5ea6a0' }, { wall: '#f9e3e3', roof: '#8a7fd0' }, { wall: '#c97a62', roof: '#3c3f63', accent: '#e9c46a' }, { wall: '#e2f3ea', roof: '#e0a35a' }][i] });
    popup(null, null, { node: b.node, height: b.height, x, z, yaw: Math.atan2(-x, -z) * 0.4, level: true }); });
  for (let k = 0; k < 3; k++) popup(...K.hillArt(rnd, { w: 16 - k * 3, h: 4.2 - k * 1.1, col: shade('#5a7ab0', k * 0.1), crest: shade('#8aa8d0', k * 0.08), bumps: 1 }), { x: TREE[0] + 1 - k * 0.6, z: TREE[1] - 3 + k * 1.4, yaw: -0.3, res: 1.0 });
  popup(...K.treeArt(K.rnd(4242), { w: 9, h: 11, crown: '#5a7fa6', acc: ['#b7d9e6', '#f2dfc0'], trunk: '#5e5068', blossom: ['#fbeef2', '#f6cfd9', '#f6e0a6'], leaves: 26 }), { x: TREE[0], z: TREE[1], cross: true, sway: 0.4, res: 1.4 });
  for (let i = 0; i < 26; i++) { const x = -40 + rnd() * 100, z = -45 + rnd() * 70; if (Math.hypot(x - WS[0], z - WS[1]) < 11 || Math.hypot(x - ROOM[0], z - ROOM[1]) < 6) continue;
    popup(...(rnd() < 0.45 ? K.treeArt(rnd, { w: 4.6, h: 6.4, crown: ['#3d5a96', '#365f86', '#47699a'][i % 3], acc: ['#9fd0d8', '#f0dfae'], trunk: '#3f3a5e' }) : K.bushArt(rnd, { w: 2.4, h: 1.2, col: '#40679c', acc: ['#f6e3b0', '#f29aa6'] })), { x, z, cross: rnd() < 0.45, sway: 0.5 }); }
  const far = [popup(...K.skyArt(rnd, { w: 240, h: 70, top: '#232c6a', low: '#4b56a6', cloud: '#5d63b0', star: '#f6e1a0', stars: 120 }), { x: 10, z: -66, yaw: 0, res: 0.3, effects: 0 })];
  const dawnSky = popup(...K.skyArt(K.rnd(515), { w: 240, h: 66, top: '#e9b8c4', low: '#fbe0d0', cloud: '#f6c9c9', star: '#fff6e6', stars: 10 }), { x: 10, z: -63, yaw: 0, res: 0.3, effects: 0 }); far.push(dawnSky);
  for (let k = 0; k < 3; k++) for (let j = 0; j < 6; j++) far.push(popup(...K.hillArt(rnd, { w: 44, h: 12 - k * 3, col: ['#4b5fa6', '#5870b0', '#6c82bb'][k], crest: ['#6577b8', '#7a8cc4', '#8b9dcc'][k], marks: '#c8d3f0', bumps: 2 }), { x: -90 + j * 42 + (k % 2) * 16, z: -56 + k * 6, res: 0.45 }));

  // ---- 3. him -----------------------------------------------------------------------------------------------------------------
  const me = actor(H, 'dreamer', { x: ROOM[0] - 0.9, z: ROOM[1] + 1.0, yaw: 0.15 });
  smallGear.position.set(0, -0.95, 0.08); smallGear.visible = false; me.doll.userData.arms[1].add(smallGear);
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 2.1, seed: 61, wind: [0.6, 0.2], box: { w: 20, d: 16, h: 5 } });
  life.motes({ count: 40, colors: ['#f4efc0', '#eadc9a'], size: [0.05, 0.08], speed: [0.1, 0.25], height: [0.4, 2.4], glow: 1.8, day: 0, night: 1 });
  life.flock({ size: 6, every: 6, cross: 10, height: 14, span: 60, colors: ['#5d5a6f', '#68647a'], day: 1, night: 0 });
  life.reset(H.target); H.onStep((t, dt) => life.update(dt, H.target)); H.onRestart(() => life.reset(H.target));

  // ---- 4. the timeline --------------------------------------------------------------------------------------------------------
  const { at, each } = F, cam = H.camera.position;
  const R = (x, z) => { const c = Math.cos(0.15), s = Math.sin(0.15); return [ROOM[0] + x * c + z * s, ROOM[1] - x * s + z * c]; };   // room-local to world
  const deskAt = R(-1.6, -1.0), winAt = R(1.2, -1.6), seatAt = R(1.2, -1.9), Rp = (x, z, yaw, y = 0) => [...R(x, z), yaw, y];
  const mPos = track([
    [141.3, Rp(-0.9, 1.3, 0.15, 0.7)], [142.9, Rp(-0.9, 1.3, 0.15, 0.7)], [143.15, Rp(-1.4, 1.3, 0.15, 0.7)],     // sitting up in bed; shuffles to its edge
    [143.45, Rp(-2.5, 1.25, -1.2)], [144.05, Rp(-2.55, -0.75, PI + 0.3)], [144.4, Rp(-1.6, -1.0, PI + 0.3)], [145.3, Rp(-1.6, -1.0, 0.3)],   // steps down; round the bed's head to the desk, coffee
    [146.1, Rp(0.45, -0.25, 1.6)], [146.6, Rp(0.9, 0.5, 0.2)], [147.3, Rp(0.9, 0.5, 0.2)],   // away from the desk, stops in the middle of the room
    [147.8, Rp(0.9, 0.35, PI + 0.25)], [149.0, Rp(0.9, 0.35, PI + 0.25)],   // turns to her in the window
    [149.4, Rp(0.9, 0.5, 0.15)], [150.0, Rp(0.9, 0.5, 0.1)], [150.6, [winAt[0], winAt[1], PI + 0.15, 0]], [151.0, [winAt[0], winAt[1], PI + 0.15, 0]], [151.3, [seatAt[0], seatAt[1], 0.15, 0]],   // the curtains
    [151.8, [seatAt[0], seatAt[1], 0.15, 0]],
    [155.3, [M0[0] + 2.0, M0[1] + 2.0, PI, 0]], [155.6, [M0[0] + 2.0, M0[1] + 1.7, PI, 2.2]], [156.0, [M0[0] + 2.0, M0[1] + 1.7, PI, 2.2]], [156.4, [M0[0] + 2.0, M0[1] + 2.0, PI, 0]],   // up the ladder with a gear
    [156.8, [M0[0] + 1.0, M0[1] + 4.4, 0.4, 0]], [157.6, [M0[0] + 0.6, M0[1] + 5.0, 0.3, 0]], [162.4, [M0[0] + 0.6, M0[1] + 5.0, 0.3, 0]],
    [163.0, [M0[0] + 0.9, M0[1] + 4.6, -0.7, 0]], [167.64, [M0[0] + 10.5, M0[1] - 9.5, 2.4, 0]],
  ], 'inout');
  const WALKS = [[143.45, 144.4, 2.6], [145.3, 146.6, 2.4], [150.0, 150.6, 1.8], [151.8, 155.3, 0], [156.4, 157.6, 1.8], [163.0, 167.64, 1.8]];
  const mPose = track([
    [141.3, POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.0, 0.95], arms: [1.3, 2.0], spread: [0.1, -0.35], lean: -0.1, head: [-0.2, 0] })],   // still holding on to her hand
    [142.5, POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.0, 0.95], arms: [0.9, 1.6], spread: [0.2, 0.2], lean: -0.25, head: [-0.3, 0], y: 0.05 })], [142.9, POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.0, 0.95], arms: [0.5, 0.6], lean: 0.2, head: [0.3, 0] })],
    [143.15, POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.0, 0.95], arms: [0.5, 0.5], lean: 0.2, head: [0.2, 0] })], [143.45, POSE({ arms: [0.3, 0.3] })],   // steps down
    [144.4, POSE({ arms: [0.3, 0.3] })], [144.65, POSE({ arms: [0.3, 1.7], spread: [0, -0.4], head: [-0.4, 0] })], [144.95, POSE({ arms: [0.3, 1.8], spread: [0, -0.4], head: [-0.45, 0] })],   // drinks
    [145.1, POSE({ arms: [1.8, 1.8], spread: [-0.5, -0.5], head: [0.1, 0] })], [145.3, POSE({ arms: [0.3, 0.3] })],       // slaps his cheeks
    [146.9, POSE({ arms: [0.3, 0.3] })], [147.3, POSE({ arms: [0.3, 0.3], head: [-0.15, 0.5] })], [147.8, POSE({ arms: [0.3, 0.3], head: [-0.2, 0] })],   // notices her, turns to the window
    [148.3, POSE({ arms: [0.5, 1.2], spread: [0, 0.45], head: [-0.2, 0] })], [148.7, POSE({ arms: [0.5, 1.2], spread: [0, 0.5], head: [-0.15, 0] })], [149.0, POSE({ arms: [0.3, 0.3], head: [0.3, 0] })],   // reaches toward her; lowers his hand
    [149.5, POSE({ arms: [2.4, 2.4], spread: [-0.5, -0.5], head: [0.35, 0] })], [149.9, POSE({ arms: [2.4, 2.4], spread: [-0.5, -0.5], head: [0.4, 0] })],   // turns away, hands over his eyes
    [150.6, POSE({ arms: [2.4, 2.4], spread: [0.6, 0.6], head: [-0.2, 0] })], [151.0, POSE({ arms: [2.0, 2.0], spread: [-0.2, -0.2], head: [0, 0] })],   // pulls the curtains shut
    [151.3, POSE({ sit: 1, legs: [0.3, 0.3], lspread: [0.8, 0.8], arms: [1.2, 1.2], spread: [-0.3, -0.3], lean: 0.3, head: [0.45, 0] })], [151.8, POSE({ sit: 1, legs: [0.3, 0.3], lspread: [0.8, 0.8], arms: [1.2, 1.2], spread: [-0.3, -0.3], lean: 0.35, head: [0.5, 0] })],
    [155.3, POSE({ arms: [1.2, 1.4], spread: [-0.2, -0.2], head: [-0.3, 0] })], [155.6, POSE({ arms: [2.6, 2.4], legs: [0.5, 0], head: [-0.4, 0] })], [156.0, POSE({ arms: [2.7, 2.8], spread: [0.1, 0.1], head: [-0.5, 0] })],   // up the ladder, fixes the gear
    [156.4, POSE({ arms: [0.3, 0.3] })], [156.8, POSE({ arms: [2.6, 2.6], spread: [-0.4, -0.4], lean: 0.2, head: [0.3, 0] })], [157.6, POSE({ arms: [2.4, 2.4], spread: [-0.4, -0.4], lean: 0.25, head: [0.35, 0] })],   // shields his head
    [158.6, POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.2, 1.15], arms: [0.4, 0.5], lean: 0.2, head: [0.35, 0] })], [159.6, POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.2, 1.15], arms: [0.4, 1.3], spread: [0, -0.2], lean: 0.25, head: [0.45, 0.1] })],   // the little gear
    [161.0, POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.2, 1.15], arms: [0.4, 1.2], spread: [0, -0.2], lean: 0.25, head: [0.4, 0.05] })], [161.6, POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.2, 1.15], arms: [0.4, 0.4], lean: 0.1, head: [-0.2, 0.3] })],   // puts it down, looks at the sky
    [162.4, POSE({ arms: [0.4, 0.5], head: [-0.1, 0.4] })], [162.8, POSE({ arms: [0.9, 0.8], spread: [-0.2, -0.2], lean: 0.35, head: [0.3, 0] })], [163.0, POSE({ arms: [0.3, 0.3], head: [0, 0] })],   // brushes off his trousers
  ]);
  // 151.8 - 155.3: out of the room through the doorway in its right wall (room z 0.3), across the meadow to the foot of the ladder, at a hurried jog
  const RUN = walkPlan([seatAt[0], 0, seatAt[1], 0.15], [{ t0: 151.8, t1: 155.3, run: true, yaw: PI, to: [R(2.7, 0.3), R(3.9, 0.3), [4.4, 0.4], [M0[0] + 2.0, M0[1] + 2.0]] }]);
  const RISE = [153.9, 154.5, 155.1, 155.7, 156.2];
  at(F.FROM, () => { far.forEach((h) => h.reset(1)); dawnSky.reset(0); me.h.reset(1); roomH.reset(1); bed.reset(1); (BU.parts || []).forEach((h) => h.reset(1)); parts.forEach((h) => h.reset(0)); ladder.reset(0); });
  parts.forEach((h, i) => at(RISE[i], () => H.fold(h, true)));
  at(153.6, () => H.fold(ladder, true));
  parts.slice().reverse().forEach((h, i) => at(156.7 + i * 0.22, () => H.fold(h, false)));
  at(157.5, () => H.fold(ladder, false));
  at(159.4, () => { smallGear.visible = true; }); at(161.2, () => { smallGear.visible = false; });
  at(160.0, () => H.fold(dawnSky, true));

  each((T, dt) => {
    const kD = sstep(158.6, 166.6, T); H.mixMood('night', 'dawn', kD * 0.85); life.setNight(1 - kD);
    rb.cards.forEach((c) => c.userData.setGlow?.(1.4)); deskLamp.userData.setGlow?.(2.0 * (1 - sstep(152, 153, T)));
    H.lampLights.forEach((Lt, i) => { Lt.intensity = (i === 0 ? 3.6 * (1 - sstep(152, 153.5, T)) : 3.6 * (1 - sstep(161, 164, T))); });
    // the coffee cups appear as he drinks
    cups.forEach((p, i) => { p.visible = T > 143.95 + i * 0.22; });
    if (BU.blanketPiv) BU.blanketPiv.rotation.x = -PI / 2;   // the quilt stays lying on the bed (a stiff card lifting off it read as the bed board standing up)
    // her silhouette in the window: rises on the sill, waves, lowers her hand when he reaches out, waves again; gone behind the curtains
    { const up = sstep(146.9, 147.5, T), shut = T > 151.05; ghost.visible = T > 146.85 && !shut;
      ghost.scale.y = Math.max(0.02, up + Math.sin(clamp01((T - 146.9) / 0.6) * PI) * 0.08);
      const wave = T > 148.2 && T < 149.3 ? 0.4 : 1;
      ghostArm.rotation.z = (T > 148.2 && T < 149.3 ? 2.6 : 0.35) + Math.sin(T * 7) * 0.32 * wave * sstep(147.4, 147.7, T);
      win.userData.setGlow?.(1.4 + 1.4 * up * (1 - sstep(150.6, 151.0, T))); }
    curtains.forEach((p) => { p.position.x = 1.2 + p.userData.s * lerp(1.05, 0.45, sstep(150.6, 151.0, T)); });
    // the machine's pieces turn while they stand, sway before they fall
    parts.forEach((h, i) => { h.group.rotation.z = Math.sin(T * 30 + i * 1.7) * 0.04 * sstep(156.3, 156.6, T) * (1 - sstep(157.2, 157.6, T)); });
    // him
    const w = WALKS.find(([a, b]) => T > a && T < b), p = mPose(T), run = w && w[0] === 151.8 ? RUN(T) : null;
    const [x, z, yaw, y] = run ? [run.x, run.z, run.yaw, 0] : mPos(T); me.place(x, z, yaw, y);
    if (w) me.stride(run ? run.walked / me.scale : (T - w[0]) * w[2], (run ? run.gait : sstep(w[0], w[0] + 0.25, T) * (1 - sstep(w[1] - 0.25, w[1], T))), w[0] === 156.4 ? { arms: [2.4, 2.4], spread: [-0.4, -0.4] } : {});
    else me.pose({ ...p, y: (p.y || 0) + Math.sin(T * (T < 143 ? 6 : 2.2)) * (T < 143 ? 0.03 : 0.012) });
  });

  // ---- 5. the camera ---------------------------------------------------------------------------------------------------------
  const meAt = (dy = 1.2) => () => [me.x, me.h.group.position.y + dy, me.z];
  F.camera(cameraRig([
    // 25 the dream rolls shut into his bed: he jolts up; coffee, slaps, pacing; the quilt reaching for him
    { t0: 141.3, t1: 143.2, a: { tgt: [R(-0.6, 0.8)[0], 1.3, R(-0.6, 0.8)[1]], az: 8, pitch: 24, dist: 10.5 }, b: { tgt: [R(-0.6, 0.8)[0], 1.5, R(-0.6, 0.8)[1]], az: 14, pitch: 18, dist: 7.5 }, ease: 'out', focus: meAt(1.0), lens: { focusBand: 0.4, ramp: 0.32, maxBlur: 13 } },
    { t0: 143.2, t1: 146.16, a: { tgt: [R(-0.6, 0.8)[0], 1.5, R(-0.6, 0.8)[1]], az: 14, pitch: 18, dist: 7.5 }, b: { tgt: [R(-0.4, 0.4)[0], 1.4, R(-0.4, 0.4)[1]], az: 6, pitch: 16, dist: 8.5 }, ease: 'sine', focus: meAt(1.1), lens: { focusBand: 0.42, ramp: 0.34, maxBlur: 12 } },
    // 26 her silhouette in the moonlit window, waving; he turns away; the curtains on the moon
    { t0: 146.16, t1: 151.8, a: { tgt: [R(0.2, 0.4)[0], 1.4, R(0.2, 0.4)[1]], az: 6, pitch: 12, dist: 7.5 }, b: { tgt: [R(0.8, -0.8)[0], 1.3, R(0.8, -0.8)[1]], az: 0, pitch: 12, dist: 7 }, ease: 'sine', focus: meAt(1.1), lens: { focusBand: 0.42, ramp: 0.34, maxBlur: 12 } },
    // 27 out to the workshop; the parts stand taller than the houses and fall
    { t0: 151.8, t1: 154.0, a: { tgt: [ROOM[0] + 1.6, 1.4, 0.4], az: 10, pitch: 14, dist: 9 }, b: { tgt: [WS[0] - 1, 2.4, WS[1]], az: 24, pitch: 16, dist: 14 }, ease: 'inout', focus: meAt(1.1), lens: { focusBand: 0.46, ramp: 0.36, maxBlur: 12 } },
    { t0: 154.0, t1: 158.48, a: { tgt: [M0[0], 4.2, M0[1] + 2], az: 18, pitch: 10, dist: 19 }, b: { tgt: [M0[0] + 0.6, 3.2, M0[1] + 3], az: 30, pitch: 8, dist: 18 }, ease: 'sine', focus: meAt(1.2), lens: { focusBand: 0.52, ramp: 0.4, maxBlur: 11 } },
    // 28 among the fallen parts; the little gear; first light; off toward the lone tree
    { t0: 158.48, t1: 162.8, a: { tgt: [M0[0] + 0.6, 1.0, M0[1] + 5.0], az: 30, pitch: 14, dist: 7 }, b: { tgt: [M0[0] + 0.6, 1.2, M0[1] + 5.0], az: 16, pitch: 12, dist: 6.5 }, ease: 'sine', focus: meAt(0.8), lens: { focusBand: 0.42, ramp: 0.34, maxBlur: 12 } },
    { t0: 162.8, t1: 167.64, path: (e, T) => ({ tgt: [me.x, 1.6, me.z], az: lerp(20, -30, e), pitch: lerp(12, 14, e), dist: lerp(7, 12, e) }), ease: 'lin', focus: meAt(1.2), lens: { focusBand: 0.46, ramp: 0.36, maxBlur: 12 } },
  ], { fov: 42 }));

  sketchReveal(H, F, sheet, { at: frontAt({ origin: [ROOM[0] + 4, 2], t0: 151.6, speed: 7.5, R: 9, wobble: 1.0 }), cell: 5.5, keepUp: [me.h], ignore: [roomH, bed, ...(BU.parts || []), ...parts, ladder, ...far] });
  ladder.collide = false;
  solidWorld(H, F);
  window.__dbg = { me };
  H.start();
}
