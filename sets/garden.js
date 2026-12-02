/*
 * SECTION 4 · THE GARDEN OF PROMISES (95.94 - 118.32 s, storyboard v5 scenes 17-20), rewritten. Sunset, then rain.
 * 17  He comes through the rose gate into a garden too lovely to be true; she is waiting and takes his hand. They go
 *     round either side of the swing in the white gazebo and sit down together under its "forever" sign; she slips a
 *     paper ring on his finger. They swing, laughing.
 * 18  The camera goes round behind: the roses, the lanterns, the hedges and the sunset are painted flats on kraft-paper
 *     backs and taped braces; the sign has a price tag on its back. It starts to rain. She gets up, opens her umbrella
 *     and walks away north through the gate; he stays on the swing with the ring.
 * 19  He runs after her. The painted flats along her way fall flat one after another, away from him; the gate goes
 *     down in front of him; her umbrella is lost in the rain. He stops and sinks down on his heels.
 * 20  In the puddle at his side the garden is still sunny and the two of them are still on the swing. He reaches into
 *     it; the ripples break the picture. He gets up and walks off into the rain (into section 5).
 *
 * LAYOUT  the gazebo at (0, 1.5) facing south (+z, the camera's side), its swing across it; the gate at (0, -6); the
 *         painted flats in rows behind the gazebo (z -3.2, -9, -13) always more than 2.2 from the path (x = 0); the
 *         painted sky at z -24. Nobody walks through anything: the two of them pass the swing on its open sides.
 */
import { createHarness, MOODS } from '../harness.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { prismFold } from 'papercraft/lib/paperkit-3d.js';
import { P2, THREE, film, cameraRig, track, POSE, shade, base, sstep, lerp, clamp01, printText } from '../mv/core.js';
import * as K from '../mv/props.js';
import { actor } from '../mv/doll.js';
import { sketchReveal, frontAt } from '../mv/reveal.js';
import { D, card, withGlow, rect, seg, starAt, plainP } from '../mv/kit.js';
import { gable } from '../mv/town.js';
import { memoryPicture } from '../mv/memories.js';
import { solidWorld } from '../mv/solid.js';

const PI = Math.PI;

export default async function garden(ctx) {
  const moods = {
    ...MOODS,
    sunset: { key: '#ffc9a0', ki: 3.0, dir: [0.8, 0.4, -0.45], fill: '#e8c0c8', fi: 1.1, sky: '#f6c4b4', skyG: '#9a7080', si: 0.6, leak: '#b0645e', wrap: 0.38, glow: 1.0, lamp: 3.5,
      post: { exposure: 1.0, tint: [1.05, 0.98, 0.95], saturation: 1.15, contrast: 1.02, haze: '#f0b8a8', hazeStart: 70, hazeEnd: 220, hazeAmount: 0.32, vignette: 0.07, vignetteColor: '#4a2030', shadowTint: '#6a3050', shadowLift: 0.06, aoTint: '#7a4a5a' } },
    rain: { key: '#c4ccdc', ki: 1.9, dir: [0.4, 0.8, 0.5], fill: '#a8b4c8', fi: 1.25, sky: '#8a94aa', skyG: '#4a5064', si: 0.9, leak: '#5a6a8a', wrap: 0.45, glow: 1.3, lamp: 4,
      post: { exposure: 1.02, tint: [0.97, 0.99, 1.03], saturation: 0.98, contrast: 0.98, haze: '#8a94ac', hazeStart: 40, hazeEnd: 160, hazeAmount: 0.45, vignette: 0.09, vignetteColor: '#1e2436', shadowTint: '#3a4460', shadowLift: 0.08, aoTint: '#3a4460' } },
  };
  const H = createHarness({ bounds: { x0: -60, x1: 60, z0: -70, z1: 40 }, ground: '#b9c89a', stock: '#fbf8f2',
    view: { pitch: 30, dist: 30, target: [0, 1, 0], fov: 42 }, light: { keyDir: [0.8, 0.4, -0.45], shadowExtent: 50, distance: 130, mapSize: 4096, leak: '#b0645e' },
    lens: { focusBand: 0.44, ramp: 0.34, maxBlur: 12, greenDesat: 0, aoTint: '#7a4a5a', haze: '#eeb4a4' }, moods, mood: 'sunset', autoOpen: false, roam: true, crossTurn: 40 });
  const F = film(H, ctx);
  const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: 1, ...o });
  const GAZ = [0, 1.5], GATE = [0, -6], SEAT_Y = 0.7, PUDDLE = [0.85, -4.75];
  const PATH = [[0, -26], [0, -16], [0, -6], [0, -1], [0, 4]];

  // ---- the printed ground: lawn, the gravel path north to the gate, flower borders, the gazebo's paving -----------------
  const sheet = H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, drifts }) => {
    washes(['#b4c493', '#bccb9c', '#aebf8c', '#c2d0a2', '#b0c18f']);
    const ring = (cx, cz, r) => Array.from({ length: 44 }, (_, i) => { const a = i / 44 * PI * 2; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });
    torn(bandOf(PATH, 1.5), '#e9dcc6'); torn(ring(GAZ[0], GAZ[1], 3.2), '#e9dcc6');
    for (const sx of [-1, 1]) torn(bandOf(PATH.map(([x, z]) => [x + sx * 2.0, z]).slice(0, 4), 0.5), '#d98a96', 'rgba(255,230,230,0.4)');
    for (let i = 0; i < 140; i++) { const x = (rnd() < 0.5 ? -1 : 1) * (2.6 + rnd() * 9), z = -20 + rnd() * 30; g.fillStyle = ['#f6d36a', '#fbf3e6', '#f2a9b6'][i % 3]; g.beginPath(); g.arc(X(x), Z(z), 2.2, 0, 7); g.fill(); }
    drifts((x, y) => { g.strokeStyle = `rgba(${rnd() < 0.5 ? '120,150,90' : '100,130,80'},0.7)`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 5 - rnd() * 4); g.stroke(); }, { n: 12000 });
  });

  // ---- 1. the painted flats: a front print on a kraft back, a taped brace behind (the "too beautiful" garden) -----------
  const flats = [];
  const flat = (piece, x, z, { yaw = 0, res = 1.2, brace = true, braceAt = [0] } = {}) => {
    const g = new THREE.Group(); g.add(card(H, piece, { ppu: 50 * res, back: 'kraft' }));
    if (brace) {
      const bb = P2.bbox(piece[0]), hh = (bb.y1 - bb.y0) * 0.7;
      for (const bx of braceAt) {
        const br = card(H, [[[0, 0], [hh * 0.5, 0], [0, hh]], plainP('#c9a879')], { ppu: 30, back: 'kraft' }); br.rotation.y = PI / 2; br.position.set(bx, 0, -0.06); g.add(br);
        for (const y of [hh * 0.35, hh * 0.8]) { const t = card(H, [rect(0.45, 0.16, -0.22, 0), plainP('#e8d8b0')], { ppu: 60 }); t.position.set(bx + 0.14, y, -0.07); t.rotation.y = PI; g.add(t); }
      }
    }
    const h = popup(null, null, { node: g, height: 4, x, z, yaw, level: true }); flats.push({ h, x, z }); return h;
  };
  const roseWall = (w, c) => P2.drawnPiece((g, ink) => { g.fillStyle = ink(c); D.rect(g, -w / 2, 0, w, 1.7, 0.3); for (let x = -w / 2 + 0.3; x < w / 2; x += 0.55) D.ell(g, x, 1.7, 0.32, 0.3);
    for (let x = -w / 2 + 0.35; x < w / 2 - 0.1; x += 0.5) { g.fillStyle = ink(['#e0566a', '#f2a9b6', '#fbe0e6'][Math.round(x * 7) % 3 < 0 ? 0 : Math.round(x * 7) % 3]); D.ell(g, x, 0.7 + ((x * 3.7) % 0.6 + 0.6) % 0.6, 0.16, 0.15); } }, { w: w + 0.4, h: 2.1, name: 'rose wall' });
  const lanternArt = (c) => withGlow(P2.drawnPiece((g, ink) => { g.fillStyle = ink('#3a3046'); D.rect(g, -0.06, 0, 0.12, 2.8); D.rect(g, -0.4, 2.7, 0.8, 0.1); g.fillStyle = ink(c); D.rect(g, -0.28, 2.0, 0.56, 0.7, 0.2); g.fillStyle = ink('#3a3046'); D.rect(g, -0.3, 2.62, 0.6, 0.1); }, { w: 0.9, h: 2.9, name: 'lantern' }), (g) => D.rect(g, -0.28, 2.0, 0.56, 0.7, 0.2));
  const topiary = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#8a6a4a'); D.poly(g, [[-0.4, 0], [0.4, 0], [0.5, 0.6], [-0.5, 0.6]]); g.fillStyle = ink('#4f8a6a'); D.ell(g, 0, 1.4, 0.75, 0.75); D.ell(g, 0, 2.5, 0.5, 0.5); g.fillStyle = ink('#f2a9b6', 'print'); D.ell(g, 0.25, 1.6, 0.1, 0.1); D.ell(g, -0.2, 2.6, 0.08, 0.08); }, { w: 1.6, h: 3.1, name: 'topiary' });
  // a real moon gate: the card is cut as an open arch (3.6 wide, 4.8 tall at the crown, nothing across the opening), not as the
  // traced silhouette of its drawing, whose outline closed the opening with a sliver of paper that she and he walked through
  const archCut = [[-2.3, 0], [-1.8, 0], [-1.8, 3.0], ...Array.from({ length: 25 }, (_, i) => { const a = PI - i / 24 * PI; return [Math.cos(a) * 1.8, 3.0 + Math.sin(a) * 1.8]; }), [1.8, 0], [2.3, 0], [2.3, 3.0], ...Array.from({ length: 25 }, (_, i) => { const a = i / 24 * PI; return [Math.cos(a) * 2.3, 3.0 + Math.sin(a) * 2.3]; })];
  const roseArch = () => { const [, paint] = P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#4f8a6a'); g.beginPath(); g.arc(0, 3.0, 2.3, PI, 0, false); g.arc(0, 3.0, 1.8, 0, PI, true); g.closePath(); g.fill(); D.rect(g, -2.3, 0, 0.5, 3.0); D.rect(g, 1.8, 0, 0.5, 3.0);
    for (let i = 0; i < 18; i++) { const a = PI - i / 17 * PI; g.fillStyle = ink(['#e0566a', '#f2a9b6', '#fbe0e6'][i % 3]); D.ell(g, Math.cos(a) * 2.05, 3.0 + Math.sin(a) * 2.05, 0.3, 0.28); }
    for (const x of [-2.05, 2.05]) for (let y = 0.5; y < 3.0; y += 0.62) { g.fillStyle = ink(['#e0566a', '#f2a9b6'][Math.round(y * 3) % 2]); D.ell(g, x, y, 0.28, 0.26); }
  }, { w: 5.0, h: 5.4, name: 'rose gate' }); return [archCut, paint]; };
  // row 1 behind the gazebo, the gate, rows 2 and 3 along her way out (all well clear of the path)
  const row1 = [[-6.4, '#5a9a6a'], [-3.7, '#4f8a6a'], [3.7, '#4f8a6a'], [6.4, '#5a9a6a']].map(([x, c]) => flat(roseWall(2.4, c), x, -3.2, { res: 1.1 }));
  const gate = flat(roseArch(), GATE[0], GATE[1], { res: 1.4, braceAt: [-2.05, 2.05] });   // the opening stays clear: they walk through it
  const row2 = [[-3.6, 'lantern'], [3.6, 'lantern'], [-6.2, 'topiary'], [6.2, 'topiary']].map(([x, k]) => flat(k === 'lantern' ? lanternArt(x < 0 ? '#f6c56a' : '#f2a9b6') : topiary(), x, -9.0, { res: 1.2 }));
  const row3 = [[-3.4, '#6aa874'], [3.4, '#5a9a6a'], [-6.4, '#4f8a6a'], [6.4, '#6aa874']].map(([x, c]) => flat(roseWall(2.2, c), x, -13.0, { res: 1.0 }));
  for (const [x, z] of [[-3.6, -9.0], [3.6, -9.0]]) H.lamp(x, 2.4, z + 0.2, 0.8, 8);
  // the lawn in front: lanterns, topiaries and rose bushes beside (never on) the way in
  for (const [x, z, c] of [[-2.7, 4.6, '#f6c56a'], [2.7, 4.6, '#a8d8f0']]) { flat(lanternArt(c), x, z, { res: 1.3, brace: false }); H.lamp(x, 2.4, z + 0.2, 0.8, 8); }
  let rnd = K.rnd(4401);
  for (const [x, z] of [[-4.6, 3.8], [4.6, 3.8], [-8.5, 0.5], [8.5, 0.5]]) flat(topiary(), x, z, { res: 1.1, brace: false });
  for (let i = 0; i < 16; i++) { const x = (rnd() < 0.5 ? -1 : 1) * (4.0 + rnd() * 9), z = -1 + rnd() * 12; popup(...K.bushArt(rnd, { w: 2.2, h: 1.3, col: '#5a9a6a', acc: ['#f2a9b6', '#e0566a'] }), { x, z, sway: 0.4, res: 0.9 }); }
  // the painted sunset: a sky flat, a sun on its stick, hills (all with kraft backs)
  const far = [popup(...K.skyArt(rnd, { w: 110, h: 34, top: '#f2a0a0', low: '#fbd6b0', cloud: '#f6b8b8', star: '#fff3d6', stars: 0 }), { x: 0, z: -26, yaw: 0, res: 0.35, effects: 0 })];
  far.push(popup(...K.sunArt({ R: 3.4, col: '#f6a64a', face: '#fbd27a', stick: 11 }), { x: 9, z: -24.5, yaw: 0, res: 0.6, level: true }));
  for (let j = 0; j < 5; j++) far.push(popup(...K.hillArt(rnd, { w: 30, h: 7 - (j % 2) * 2, col: ['#9a7a9a', '#b08aa8'][j % 2], crest: ['#c0a0c0', '#d0b0c8'][j % 2], bumps: 2 }), { x: -48 + j * 24, z: -21 + (j % 2) * 1.5, res: 0.5 }));

  // ---- 2. the gazebo with its swing and the "forever" sign (price tag on the back) ------------------------------------------
  const gz = new THREE.Group();
  gz.add(prismFold(P2.shape.ngon(8, 2.6), { h: 0.04, roof: 'flat', center: true, paper: H.paper, seed: 4410, print: H.cardOpts(0, -2, 1, null, 1.2),
    paints: { wall: (P) => base(P, '#e9dcc6'), roof: (P) => { base(P, '#f3ead8'); P.layer((g) => { const { x0, x1, y0, y1 } = P.box; g.fillStyle = '#e2d4bc'; for (let x = x0; x < x1; x += 0.4) g.fillRect(x, y0, 0.03, y1 - y0); }, '#e2d4bc'); } } }));
  const postArt = [rect(0.16, 2.62), plainP('#fbf3e6')];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const ry of [0, PI / 2]) { const p = card(H, postArt, { ppu: 60 }); p.position.set(sx * 2.0, 0.1, sz * 1.5); p.rotation.y = ry; gz.add(p); }
  const roofG = new THREE.Group(); roofG.position.y = 0.1; gz.add(roofG); gable(H, roofG, { w: 4.4, d: 3.4, h: 2.62, rh: 1.1, col: '#e0766a', tiles: 'scallop' });
  const bar = card(H, [rect(2.2, 0.1), plainP('#b07a58')], { ppu: 60 }); bar.position.set(0, 2.55, 0); gz.add(bar);
  const swing = new THREE.Group(); swing.position.set(0, 2.55, 0); gz.add(swing);
  for (const sx of [-1, 1]) { const rp = card(H, [rect(0.04, 2.55 - SEAT_Y), plainP('#6a4a3a')], { ppu: 80 }); rp.position.set(sx * 0.95, -(2.55 - SEAT_Y), 0); swing.add(rp); }
  const seatBox = prismFold([[-1.0, 0.25], [1.0, 0.25], [1.0, -0.25], [-1.0, -0.25]], { h: 0.08, roof: 'flat', paper: H.paper, seed: 4420, print: H.cardOpts(0, -2, 1, null, 1.2), paints: { wall: plainP('#b07a58'), roof: plainP('#c98a62') } });
  seatBox.position.set(0, -(2.55 - SEAT_Y) - 0.08, 0); swing.add(seatBox);
  const seatAt = new THREE.Object3D(); seatAt.position.set(0, -(2.55 - SEAT_Y), 0); swing.add(seatAt);
  const sign = new THREE.Group(); sign.position.set(0, 2.25, 1.52); gz.add(sign);
  sign.add(card(H, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#fbf3e6'); D.rect(g, -0.8, 0, 1.6, 0.42, 0.08); printText(g, 'forever', 0, 0.12, 0.26, { color: '#c0405a', style: 'italic', weight: 'bold' }); g.fillStyle = ink('#e0566a', 'print'); starAt(g, -0.62, 0.21, 0.06); starAt(g, 0.62, 0.21, 0.06); }, { w: 1.7, h: 0.46, name: 'forever sign' }), { ppu: 160, back: 'kraft' }));
  { const tag = card(H, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#fbf3e6'); D.poly(g, [[-0.42, 0], [0.32, 0], [0.48, 0.18], [0.32, 0.36], [-0.42, 0.36]]); printText(g, '$9.99', -0.05, 0.08, 0.2, { color: '#c0405a', style: 'normal', weight: 'bold' }); g.fillStyle = ink('#3a3046', 'print'); D.ell(g, 0.32, 0.18, 0.04, 0.04); }, { w: 1.0, h: 0.4, name: 'price tag' }), { ppu: 200 });
    tag.position.set(0.25, 0.04, -0.05); tag.rotation.y = PI; sign.add(tag); }
  for (const sx of [-1, 1]) { const r = card(H, [rect(0.03, 0.3), plainP('#6a4a3a')], { ppu: 80 }); r.position.set(sx * 0.6, 0.42, 0); sign.add(r); }
  const gzH = popup(null, null, { node: gz, height: 4.2, x: GAZ[0], z: GAZ[1], yaw: 0, level: true });
  gzH.extraDelay = -0.7;   // the gazebo stands up before she sets off (it used to unfold over her at 96.5 s)

  // ---- 3. the people, her umbrella, the paper ring, the puddle -------------------------------------------------------------
  const me = actor(H, 'dreamer', { x: -0.3, z: -7.4, yaw: 0 });
  const her = actor(H, 'you', { x: 3.0, z: -2.3, yaw: PI });
  const ring = card(H, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#fbf3e6'); g.beginPath(); g.arc(0, 0.09, 0.08, 0, 7); g.arc(0, 0.09, 0.045, 0, 7, true); g.fill(); g.fillStyle = ink('#f2a9b6'); starAt(g, 0, 0.18, 0.045); }, { w: 0.22, h: 0.26, name: 'paper ring' }), { ppu: 300, t: 0.012 });
  ring.position.set(0, -0.66, 0.07); ring.visible = false; me.doll.userData.arms[1].add(ring);
  // the umbrella stands up from her right hand, its canopy above her head (on her body: it stays upright)
  const umbrella = new THREE.Group(); umbrella.position.set(0.52, 1.0, 0.1); umbrella.visible = false; her.doll.userData.body.add(umbrella);
  umbrella.add(card(H, [rect(0.05, 1.95), plainP('#3a3046')], { ppu: 100, t: 0.03 }));
  const canopy = new THREE.Group(); canopy.position.y = 1.9; umbrella.add(canopy);
  canopy.add(card(H, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#e0566a'); g.beginPath(); g.ellipse(0, 0.02, 1.0, 0.55, 0, 0, PI); g.fill(); g.fillStyle = ink('#f2a9b6', 'print'); for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(0, 0.55); g.lineTo(i * 0.38, 0.04); g.lineTo(i * 0.38 + 0.08, 0.04); g.closePath(); g.fill(); } }, { w: 2.1, h: 0.62, name: 'umbrella' }), { ppu: 120 }));
  // the puddle: the garden as it was (the two of them on the swing at sunset), broken by ripples when he touches it
  const puddle = new THREE.Group(); puddle.position.set(PUDDLE[0], 0.035, PUDDLE[1]); puddle.rotation.y = 2.62; H.scene.add(puddle);
  const pShape = Array.from({ length: 30 }, (_, i) => { const a = i / 30 * PI * 2; return [Math.cos(a) * 1.0 * (1 + 0.08 * Math.sin(a * 3)), Math.sin(a) * 0.68]; });
  const swingPic = memoryPicture('swing');
  const reflection = card(H, [pShape, (P) => { base(P, '#f6c4a0', { k: 0.04 }); P.draw((g) => { g.save(); g.globalAlpha = 0.92; swingPic(g, (c) => c, -0.95, -0.62, 1.9, 1.24); g.restore(); }); P.innerShade('#3a4460', { alpha: 0.4, blurPx: 10 }); }], { ppu: 160, t: 0.01 });
  reflection.rotation.x = -PI / 2; puddle.add(reflection);
  const rippled = card(H, [pShape, (P) => { base(P, '#6a7a94', { k: 0.05 }); P.layer((g) => { g.strokeStyle = '#a8b8d0'; g.lineWidth = 0.05; for (let r = 0.15; r < 1.1; r += 0.18) { g.beginPath(); g.ellipse(0.1, 0, r, r * 0.62, 0, 0, PI * 2); g.stroke(); } }, '#a8b8d0'); }], { ppu: 120, t: 0.01 });
  rippled.rotation.x = -PI / 2; rippled.position.y = 0.004; rippled.visible = false; puddle.add(rippled);

  // ---- 4. the rain, life ---------------------------------------------------------------------------------------------------
  const RN = 900, rainGeo = new THREE.BufferGeometry(), rainPos = new Float32Array(RN * 6), rainSeed = new Float32Array(RN * 3);
  { const r2 = K.rnd(907); for (let i = 0; i < RN; i++) { rainSeed[i * 3] = (r2() - 0.5) * 40; rainSeed[i * 3 + 1] = r2() * 16; rainSeed[i * 3 + 2] = -24 + r2() * 34; } }
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: '#dfe8f4', transparent: true, opacity: 0.55 })); rain.frustumCulled = false; H.scene.add(rain);
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 2.1, seed: 41, wind: [0.6, 0.2], box: { w: 20, d: 18, h: 5 } });
  life.flyers({ count: 10, colors: ['#fbf3e6', '#f2a9b6', '#f6d36a'], anchors: [[-5, 3], [5, 3], [-6, 8], [6, 8]], roam: 2.0, day: 1, night: 0 });
  life.motes({ count: 30, colors: ['#fff3d6'], size: [0.04, 0.07], speed: [0.1, 0.2], height: [0.5, 4], glow: 0.6, day: 1, night: 0 });
  life.reset(H.target); H.onStep((t, dt) => life.update(dt, H.target)); H.onRestart(() => life.reset(H.target));

  // ---- 5. the timeline ------------------------------------------------------------------------------------------------------
  const { at, each } = F, cam = H.camera.position;
  const RAIN0 = 103.4;
  const sp = new THREE.Vector3();
  const sb = new THREE.Box3();
  // how far the legs may hang: the gazebo floor (top ~0.15) below where the puppet is now, in its own units (getting on and off the swing too)
  const seatFloor = (yy, a) => Math.min(0, -(yy - 0.15) / a.scale);
  const onSeat = (dx, dz = 0.05) => { gz.updateMatrixWorld(true); sb.setFromObject(seatBox); return [(sb.min.x + sb.max.x) / 2 + dx, sb.max.z + dz, sb.max.y + 0.01]; };   // world x, z, y on the seat's front edge
  // him: through the gate to her, round the west side of the swing, sit; later up, after her, stop by the fallen gate
  const mPos = track([[94.94, [-0.3, -7.4, 0]], [97.2, [-0.25, -1.5, 0]], [97.5, [-0.25, -1.5, 0]], [98.3, [-1.4, -0.2, 0.3]], [99.0, [-1.4, 1.9, 0.1]], [99.4, [-0.5, 1.8, 0]]], 'inout');
  const mWalk = [[94.94, 97.2], [97.5, 99.4]];
  const runPos = track([[107.6, [-0.42, 2.1, -1.5]], [108.0, [-1.45, 1.95, PI]], [108.7, [-1.45, -0.3, PI]], [109.7, [-0.35, -3.4, PI]], [110.5, [-0.3, -5.0, PI]], [113.4, [-0.3, -5.0, PI]], [116.9, [-0.3, -5.0, PI]], [117.4, [-0.2, -4.8, 0.6]], [119.32, [2.0, -2.0, 0.75]]], 'inout');
  const mRun = [[107.6, 110.5], [117.4, 119.32]];
  const SITM = (o = {}) => POSE({ sit: 1, legs: [0.5, 0.5], lspread: [0.08, 0.08], floor: -0.88, ...o });
  const mPose = track([
    [94.94, POSE({ arms: [0.2, 0.2] })], [97.2, POSE({ arms: [0.2, 0.3], head: [0.1, 0.2] })], [97.5, POSE({ arms: [0.2, 0.2], spread: [0, 0.42], head: [0.05, 0.3] })],   // she takes his hand
    [99.4, POSE({ arms: [0.2, 0.3] })], [99.7, SITM({ arms: [0.3, 0.3] })],
    [99.9, SITM({ arms: [0.3, 0.15], spread: [0, 0.45], head: [0.1, 0.3] })], [100.5, SITM({ arms: [0.3, 0.15], spread: [0, 0.5], head: [0.15, 0.25] })],   // holds out his hand: the ring
    [101.0, SITM({ arms: [0.3, 0.3], spread: [0, 0.2], head: [-0.05, 0.25] })], [102.0, SITM({ arms: [0.35, 0.3], spread: [0.1, 0.25], head: [-0.1, 0.1] })],
    [104.4, SITM({ arms: [0.3, 0.3], head: [0, 0.3] })], [105.2, SITM({ arms: [0.3, 0.8], spread: [0, 0.6], head: [-0.1, 0.4] })], [106.0, SITM({ arms: [0.3, 0.4], spread: [0, 0.3], head: [0.3, 0.1] })],   // reaches after her; looks down at the ring
    [107.4, SITM({ arms: [0.3, 0.5], spread: [0, 0.4], head: [0.35, 0] })], [107.6, POSE({ arms: [0.3, 0.3] })],
    [110.5, POSE({ arms: [0.3, 0.3] })], [111.0, POSE({ arms: [0.4, 1.0], spread: [0.2, 0.6], head: [-0.15, 0] })], [111.6, POSE({ arms: [0.3, 0.3], head: [0.3, 0] })],   // reaches toward where she went
    [112.3, POSE({ sit: 1, legs: [0.15, 0.15], arms: [0.3, 0.3], lean: 0.15, head: [0.45, 0] })], [113.4, POSE({ sit: 1, legs: [0.15, 0.15], arms: [0.3, 0.3], lean: 0.15, head: [0.5, -0.3] })],   // sinks down to the ground
    [114.4, POSE({ sit: 1, legs: [0.15, 0.15], arms: [0.3, 0.3], spread: [0.6, 0], lean: 0.1, head: [0.5, -0.4] })], [115.2, POSE({ sit: 1, legs: [0.15, 0.15], arms: [0.3, 0.3], spread: [1.05, 0], lean: 0.1, head: [0.55, -0.45] })],   // reaches into the puddle
    [116.0, POSE({ sit: 1, legs: [0.15, 0.15], arms: [0.3, 0.3], spread: [0.25, 0], lean: 0.15, head: [0.4, -0.2] })], [116.9, POSE({ arms: [0.3, 0.3], head: [0.2, 0] })], [119.32, POSE({ arms: [0.2, 0.2] })],
  ]);
  // her: waiting, takes his hand, round the east side of the swing, sits; gets up, the umbrella, away through the gate
  const hPos = track([[94.94, [3.0, -2.3, PI]], [96.0, [3.0, -2.3, PI]], [96.3, [2.8, -2.2, -1.3]], [97.0, [0.75, -1.55, -1.3]], [97.2, [0.55, -1.5, 0]], [97.5, [0.55, -1.5, 0]], [98.3, [1.45, -0.2, -0.3]], [99.0, [1.45, 1.9, -0.1]], [99.4, [0.5, 1.87, 0]]], 'inout');
  const hWalk = [[96.0, 97.2], [97.5, 99.4]];
  const awayPos = track([[104.9, [0.42, 2.1, 1.5]], [105.4, [1.45, 2.0, PI]], [106.4, [1.45, -0.3, PI]], [107.6, [0.4, -3.0, PI]], [108.8, [0.3, -5.5, PI]], [113.2, [0.3, -18.5, PI]]], 'inout');
  const hPose = track([
    [94.94, POSE({ arms: [0.3, 0.3] })], [96.0, POSE({ arms: [0.3, 0.3], head: [0, 0.2] })], [97.5, POSE({ arms: [0.2, 0.3], spread: [0.42, 0], head: [0.05, -0.3] })],
    [99.4, POSE({ arms: [0.2, 0.2] })], [99.7, SITM({ arms: [0.3, 0.3] })],
    [99.9, SITM({ arms: [0.15, 0.3], spread: [0.45, 0], head: [0.1, -0.35] })], [100.5, SITM({ arms: [0.15, 0.3], spread: [0.5, 0], head: [0.15, -0.3] })],   // slips the ring on his finger
    [101.0, SITM({ arms: [0.3, 0.3], head: [-0.05, -0.3] })], [102.0, SITM({ arms: [0.35, 0.3], head: [0.0, -0.2] })], [104.4, SITM({ arms: [0.3, 0.3], head: [0.2, 0] })],
    [104.8, POSE({ arms: [0.3, 0.4], spread: [0, 0.25] })], [113.2, POSE({ arms: [0.3, 0.4], spread: [0, 0.25] })],
  ]);
  const FALL = [[row1, 108.4], [row2, 109.4], [row3, 109.9]];
  at(F.FROM, () => { far.forEach((h) => h.reset(1)); me.h.reset(1); her.h.reset(1); ring.visible = false; umbrella.visible = false; rippled.visible = false; reflection.visible = true; });
  at(100.2, () => { ring.visible = true; });
  at(107.1, () => { umbrella.visible = true; });
  for (const [row, t] of FALL) row.forEach((h, i) => at(t + i * 0.18, () => H.fold(h, false)));
  at(110.95, () => H.fold(gate, false));   // once she is past its reach (it is 5.4 tall and falls her way)
  at(115.25, () => { rippled.visible = true; reflection.visible = false; });

  each((T, dt) => {
    const kR = sstep(RAIN0 - 0.4, RAIN0 + 2.4, T); H.mixMood('sunset', 'rain', kR); life.setNight(kR);
    H.lampLights.forEach((Lt) => { Lt.intensity = 3.5 * 0.8 * (0.6 + 0.4 * kR); });
    // the swing: a gentle sway while they sit, still when they are gone
    swing.rotation.x = Math.sin(T * 1.7) * 0.06 * sstep(99.8, 100.6, T) * (1 - sstep(104.2, 104.8, T)) + Math.sin(T * 1.1) * 0.02 * sstep(104.8, 105.4, T) * (1 - sstep(107.4, 107.7, T));
    canopy.scale.x = lerp(0.12, 1, sstep(107.1, 107.5, T));
    // rain: lines falling, thicker toward the end
    const dens = clamp01((T - RAIN0) / 1.5) * (0.7 + 0.3 * sstep(116, 118.3, T)), n = Math.floor(RN * dens);
    for (let i = 0; i < RN; i++) { const o = i * 6; if (i >= n) { rainPos.fill(0, o, o + 6); continue; }
      const x = rainSeed[i * 3], z = rainSeed[i * 3 + 2], y = (rainSeed[i * 3 + 1] - (T * 22 + i * 0.37) % 16 + 16) % 16;
      rainPos[o] = x; rainPos[o + 1] = y; rainPos[o + 2] = z; rainPos[o + 3] = x - 0.08; rainPos[o + 4] = y - 0.7; rainPos[o + 5] = z; }
    rainGeo.attributes.position.needsUpdate = true; rain.visible = n > 0;
    // him
    if (T < 99.4) { const [x, z, yaw] = mPos(T); me.place(x, z, yaw, 0); const w = mWalk.find(([a, b]) => T >= a && T < b);
      if (w) me.stride((T - w[0]) * 2.0, sstep(w[0], w[0] + 0.2, T) * (1 - sstep(w[1] - 0.2, w[1], T)), { arms: T > 97.5 ? [0.2, 0.2] : undefined, spread: T > 97.5 ? [0, 0.42] : undefined }); else me.pose(mPose(T)); }
    else if (T < 107.6) { const [x, z, y] = onSeat(-0.5), up = sstep(107.3, 107.6, T), yy = T < 99.7 ? lerp(0, y, sstep(99.4, 99.7, T)) : lerp(y, 0, up); me.place(x, lerp(z, 2.1, up), 0, yy); me.pose({ ...mPose(T), floor: seatFloor(yy, me) }); }
    else { const [x, z, yaw] = runPos(T); me.place(x, z, yaw, 0); const w = mRun.find(([a, b]) => T >= a && T < b);
      if (w) { const run = w[0] < 110; me.stride((T - w[0]) * (run ? 3.4 : 1.5), sstep(w[0], w[0] + 0.25, T) * (1 - sstep(w[1] - 0.3, w[1], T)), run ? { arms: [0.9, 0.9] } : {}); } else me.pose(mPose(T)); }
    // her
    if (T < 99.4) { const [x, z, yaw] = hPos(T); her.place(x, z, yaw, 0); const w = hWalk.find(([a, b]) => T >= a && T < b);
      if (w) her.stride((T - w[0]) * 2.0, sstep(w[0], w[0] + 0.2, T) * (1 - sstep(w[1] - 0.2, w[1], T)), { arms: T > 97.5 ? [0.2, 0.2] : undefined, spread: T > 97.5 ? [0.42, 0] : undefined }); else her.pose(hPose(T)); }
    else if (T < 104.9) { const [x, z, y] = onSeat(0.5, 0.12), up = sstep(104.4, 104.85, T), yy = T < 99.7 ? lerp(0, y, sstep(99.4, 99.7, T)) : lerp(y, 0, up); her.place(x, lerp(z, 2.1, up), 0, yy); her.pose({ ...hPose(T), floor: seatFloor(yy, her) }); }
    else { const [x, z, yaw] = awayPos(T); her.place(x, z, yaw, 0); her.stride((T - 104.9) * 2.4, sstep(104.9, 105.2, T), { arms: [0.3, 0.4], spread: [0, 0.25] }); }
    her.h.group.visible = T < 113.2;
    me.h.noPair = T > 99.3 && T < 107.7; her.h.noPair = T > 99.3 && T < 105.0;
  });

  // ---- 6. the camera ---------------------------------------------------------------------------------------------------------
  const meAt = (dy = 1.2) => () => [me.x, dy, me.z];
  F.camera(cameraRig([
    // 17 through the gate she is waiting; she takes his hand; round the swing; they sit; the ring
    { t0: 94.94, t1: 98.4, a: { tgt: [0.2, 1.4, -4.0], az: 38, pitch: 11, dist: 10.5 }, b: { tgt: [0.1, 1.3, -1.5], az: 30, pitch: 11, dist: 9 }, ease: 'inout', focus: meAt(1.2), lens: { focusBand: 0.46, ramp: 0.36, maxBlur: 12 } },
    { t0: 98.4, t1: 100.6, a: { tgt: [0.1, 1.3, -1.5], az: 30, pitch: 11, dist: 9 }, b: { tgt: [0, 1.3, 1.6], az: 6, pitch: 9, dist: 5.8 }, ease: 'inout', focus: [0, 1.1, 1.6], lens: { focusBand: 0.42, ramp: 0.34, maxBlur: 12 } },
    { t0: 100.6, t1: 102.08, a: { tgt: [0, 1.3, 1.6], az: 6, pitch: 9, dist: 5.8 }, b: { tgt: [0, 1.35, 1.6], az: -6, pitch: 8, dist: 5.4 }, ease: 'sine', focus: [0, 1.1, 1.6], lens: { focusBand: 0.42, ramp: 0.34, maxBlur: 12 } },
    // 18 round the back: kraft backs, braces, the price tag; the rain begins
    { t0: 102.08, t1: 104.4, path: (e) => ({ tgt: [0, lerp(1.4, 1.8, e), lerp(1.6, -0.6, e)], az: lerp(-6, -152, e), pitch: lerp(8, 14, e), dist: lerp(5.4, 10.5, e) }), ease: 'inout', focus: (T) => (T < 103.2 ? [0, 1.1, 1.6] : [0, 2.2, 1.5]), lens: { focusBand: 0.5, ramp: 0.38, maxBlur: 11 } },
    // she gets up, opens the umbrella and walks away through the gate; he stays on the swing with the ring
    { t0: 104.4, t1: 107.58, a: { tgt: [0, 1.4, -1.2], az: 5, pitch: 9, dist: 10.5 }, b: { tgt: [0, 1.4, -1.8], az: 3, pitch: 8, dist: 9.6 }, ease: 'sine', focus: (T) => (T < 106 ? [0.2, 1.3, 1.5] : [-0.4, 1.1, 1.55]), lens: { focusBand: 0.5, ramp: 0.38, maxBlur: 11 } },
    // 19 he runs after her; the flats fall away from him one after another; the gate goes down in front of him
    { t0: 107.58, t1: 110.9, path: () => ({ tgt: [me.x, 1.3, me.z - 3.4], az: 8, pitch: 33, dist: 10.5 }), ease: 'lin',   // high enough to look over the gazebo roof as they leave it
      focus: meAt(1.2), lens: { focusBand: 0.48, ramp: 0.38, maxBlur: 11 } },
    { t0: 110.9, t1: 113.4, path: (e) => ({ tgt: [me.x, lerp(1.3, 0.9, e), me.z], az: lerp(8, 152, e), pitch: lerp(33, 14, e), dist: lerp(10.5, 5.6, e) }), ease: 'inout', focus: meAt(1.0), lens: { focusBand: 0.44, ramp: 0.34, maxBlur: 12 } },
    // 20 the puddle at his side: the two of them still on the swing in the sun; his hand; the ripples
    { t0: 113.4, t1: 117.0, a: { tgt: [0.45, 0.45, -4.85], az: 152, pitch: 32, dist: 4.4 }, b: { tgt: [0.5, 0.4, -4.8], az: 140, pitch: 26, dist: 4.8 }, ease: 'sine', focus: [PUDDLE[0] - 0.2, 0.2, PUDDLE[1]], lens: { focusBand: 0.46, ramp: 0.36, maxBlur: 12 } },
    { t0: 117.0, t1: 119.32, path: (e) => ({ tgt: [me.x, 1.3, me.z], az: lerp(140, 110, e), pitch: lerp(16, 22, e), dist: lerp(6.5, 10, e) }), ease: 'inout', focus: meAt(1.2), lens: { focusBand: 0.46, ramp: 0.36, maxBlur: 12 } },
  ], { fov: 42 }));

  sketchReveal(H, F, sheet, { at: frontAt({ origin: [0, -4], t0: 95.0, speed: 7.0, R: 9, wobble: 1.0 }), cell: 5.0, keepUp: [me.h, her.h], ignore: [...far] });
  solidWorld(H, F);
  window.__dbg = { me, her, gzH };
  H.start();
}
