/*
 * SECTION 4 · THE GARDEN OF PROMISES (95.94 - 118.32 s, storyboard v5 scenes 17-20). A memory at sunset, then rain.
 * Through the rose arch she takes his hand into a garden too beautiful to be true: rose arches, lanterns, a fountain,
 * a "forever" sign; she slips a paper ring on his finger and they carve their initials into a tree. The camera circles
 * behind: every piece is a theatre flat, kraft paper propped on taped braces; the sign has a price tag on its back. It
 * starts to rain; she opens her umbrella and walks away. He runs after her; the flats topple like dominoes across his
 * way; he shoulders one, cannot hold it, goes down on one knee, and her umbrella is gone in the rain. Alone, he finds the
 * sunny garden still in a puddle with her laughing in it; he reaches in and the ripples break it. He gets up and walks
 * on as the rain thickens into a curtain (the cut into section 5, his room).
 *
 * LAYOUT  the path from the entrance arch (0, 12) back past two more arches to the fountain (0, -2) and on to the back
 *         gate (0, -18); the carving tree at (-5, 2); the flats in rows on both sides; the puddle at (1.5, 6).
 */
import { createHarness, MOODS } from '../harness.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { prismFold } from 'papercraft/lib/paperkit-3d.js';
import { P2, THREE, film, cameraRig, track, POSE, shade, base, sstep, lerp, clamp01, printText, circlePts, clearView } from '../mv/core.js';
import * as K from '../mv/props.js';
import { actor } from '../mv/doll.js';
import { sketchReveal, frontAt } from '../mv/reveal.js';
import { D, card, withGlow, rect, seg, starAt, plainP, put, lay } from '../mv/kit.js';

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
  const PATH = [[0, -18], [0, -12], [0, -6], [0, -1], [0, 4], [0, 10], [0, 16]], path = P2.pathLine(PATH);
  const FOUNTAIN = [0, 3.6, 3.0], TREE = [-5.4, -1.0], PUDDLE = [2.6, 9.4];

  // ---- the printed ground: lawns, a gravel path, flower borders, the fountain basin's ring -----------------------------
  const sheet = H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, drifts }) => {
    washes(['#b4c493', '#bccb9c', '#aebf8c', '#c2d0a2', '#b0c18f']);
    const ring = (cx, cz, r) => Array.from({ length: 44 }, (_, i) => { const a = i / 44 * PI * 2; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });
    torn(bandOf(PATH, 1.7), '#e9dcc6'); torn(ring(FOUNTAIN[0], FOUNTAIN[1], FOUNTAIN[2] + 2.2), '#e9dcc6');
    for (const sx of [-1, 1]) torn(bandOf(PATH.map(([x, z]) => [x + sx * 2.6, z]), 0.7), '#d98a96', 'rgba(255,230,230,0.4)');
    for (let i = 0; i < 120; i++) { const x = (rnd() - 0.5) * 6.4, z = -18 + rnd() * 34; g.fillStyle = ['#f6d36a', '#fbf3e6', '#f2a9b6'][i % 3]; g.beginPath(); g.arc(X(x), Z(z), 2.2, 0, 7); g.fill(); }
    drifts((x, y) => { g.strokeStyle = `rgba(${rnd() < 0.5 ? '120,150,90' : '100,130,80'},0.7)`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 5 - rnd() * 4); g.stroke(); }, { n: 12000 });
  });

  // ---- 1. the flats: every piece of the garden is a theatre flat with a kraft back, taped braces behind ------------------
  const flats = [];
  const flat = (piece, x, z, { yaw = 0, s = 1, res = 1.2, brace = true, tag = null } = {}) => {
    const g = new THREE.Group(); const front = card(H, piece, { ppu: 50 * res, back: 'kraft' }); front.scale.setScalar(s); g.add(front);
    if (brace) {   // a triangular brace behind, and tape strips
      const bb = P2.bbox(piece[0]), hh = (bb.y1 - bb.y0) * s * 0.7;
      const br = card(H, [[[0, 0], [hh * 0.55, 0], [0, hh]], plainP('#c9a879')], { ppu: 30, back: 'kraft' }); br.rotation.y = PI / 2; br.position.set(0, 0, -0.05); g.add(br);
      for (const y of [hh * 0.3, hh * 0.75]) { const t = card(H, [rect(0.5, 0.18, -0.25, 0), plainP('#e8d8b0')], { ppu: 60 }); t.position.set(0.12, y, -0.07); t.rotation.y = PI; g.add(t); }
    }
    if (tag) { const t = card(H, tag, { ppu: 120 }); t.position.set(0.5, 4.15, -0.08); t.rotation.y = PI; g.add(t); }
    const h = popup(null, null, { node: g, height: 4, x, z, yaw, level: true }); flats.push({ h, x, z, g }); return h;
  };
  const roseArchArt = (sign = null) => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#4f8a6a'); g.beginPath(); g.arc(0, 3.0, 2.3, PI, 0, false); g.arc(0, 3.0, 1.8, 0, PI, true); g.closePath(); g.fill(); D.rect(g, -2.3, 0, 0.5, 3.0); D.rect(g, 1.8, 0, 0.5, 3.0);
    for (let i = 0; i < 18; i++) { const a = PI - i / 17 * PI; g.fillStyle = ink(['#e0566a', '#f2a9b6', '#fbe0e6'][i % 3]); D.ell(g, Math.cos(a) * 2.05, 3.0 + Math.sin(a) * 2.05, 0.3, 0.28); }
    for (const x of [-2.05, 2.05]) for (let y = 0.5; y < 3.0; y += 0.62) { g.fillStyle = ink(['#e0566a', '#f2a9b6'][Math.round(y * 3) % 2]); D.ell(g, x, y, 0.28, 0.26); }
    if (sign) { g.fillStyle = ink('#8a5a48'); D.rect(g, -0.04, 4.6, 0.08, 0.5); g.fillStyle = ink('#fbf3e6'); D.rect(g, -1.1, 4.0, 2.2, 0.65, 0.1); printText(g, sign, 0, 4.17, 0.3, { color: '#c0405a', style: 'italic', weight: 'bold' }); }
  }, { w: 5.0, h: sign ? 5.3 : 5.4, name: 'rose arch' });
  const archHs = [[0, -12, null], [0, -6.5, null], [0, -1.8, 'forever']].map(([x, z, sign]) => flat(roseArchArt(sign), x, z, { res: 1.4,
    tag: sign ? P2.drawnPiece((g, ink) => { g.fillStyle = ink('#fbf3e6'); D.poly(g, [[0, 0], [0.9, 0], [1.1, 0.25], [0.9, 0.5], [0, 0.5]]); printText(g, '$9.99', 0.45, 0.12, 0.22, { color: '#c0405a', style: 'normal', weight: 'bold' }); }, { w: 1.2, h: 0.55, name: 'price tag' }) : null }));
  // lanterns on posts, hedges, rose bushes, topiaries, a bench, swans on the pond flat, the sunset sky flat
  const lanternArt = (c) => withGlow(P2.drawnPiece((g, ink) => { g.fillStyle = ink('#3a3046'); D.rect(g, -0.06, 0, 0.12, 2.8); D.rect(g, -0.4, 2.7, 0.8, 0.1); g.fillStyle = ink(c); D.rect(g, -0.28, 2.0, 0.56, 0.7, 0.2); g.fillStyle = ink('#3a3046'); D.rect(g, -0.3, 2.62, 0.6, 0.1); }, { w: 0.9, h: 2.9, name: 'lantern' }), (g) => D.rect(g, -0.28, 2.0, 0.56, 0.7, 0.2));
  const lanterns = [];
  for (const [x, z, c] of [[-2.4, -9.3, '#f6c56a'], [2.4, -9.3, '#f2a9b6'], [-2.4, -4.0, '#f6c56a'], [2.4, -4.0, '#a8d8f0'], [-3.4, 8.6, '#f2a9b6'], [3.4, 8.6, '#f6c56a']]) { const h = flat(lanternArt(c), x, z, { yaw: 0, res: 1.3 }); H.lamp(x, 2.4, z + 0.2, 0.8, 8); lanterns.push(h); }
  const hedgeArt = (w, c) => P2.drawnPiece((g, ink) => { g.fillStyle = ink(c); D.rect(g, -w / 2, 0, w, 1.6, 0.3); for (let x = -w / 2 + 0.3; x < w / 2; x += 0.55) D.ell(g, x, 1.6, 0.32, 0.3); g.fillStyle = ink('#f2a9b6', 'print'); for (let x = -w / 2 + 0.4; x < w / 2; x += 0.9) D.ell(g, x, 1.0 + (x * 3 % 0.4), 0.12, 0.12); }, { w: w + 0.3, h: 2.0, name: 'hedge' });
  // the domino rows across his way (they fall at 108-111 between him and her)
  const dominoes = [];
  for (let i = 0; i < 6; i++) { const z = [-3.4, -5.2, -8.0, -9.8, -13.6, -15.4][i]; dominoes.push(flat(hedgeArt(5.6, ['#5a9a6a', '#4f8a6a', '#6aa874'][i % 3]), (i % 2 ? 0.6 : -0.6), z, { yaw: 0, res: 1.1 })); }
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) flat(hedgeArt(4.2, '#5a9a6a'), sx * 6.2, -12 + i * 5.5, { yaw: sx * 0.2, res: 1.0 });
  let rnd = K.rnd(4401);
  const topiary = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#8a6a4a'); D.poly(g, [[-0.4, 0], [0.4, 0], [0.5, 0.6], [-0.5, 0.6]]); g.fillStyle = ink('#4f8a6a'); D.ell(g, 0, 1.4, 0.75, 0.75); D.ell(g, 0, 2.5, 0.5, 0.5); g.fillStyle = ink('#f2a9b6', 'print'); D.ell(g, 0.25, 1.6, 0.1, 0.1); }, { w: 1.6, h: 3.1, name: 'topiary' });
  for (const [x, z] of [[-4.2, -8], [4.2, -8], [-4.4, 4.6], [4.4, 4.6], [-7.5, 1], [7.5, 1]]) flat(topiary(), x, z, { res: 1.1 });
  for (let i = 0; i < 14; i++) { const x = (rnd() < 0.5 ? -1 : 1) * (9 + rnd() * 12), z = -16 + rnd() * 30; flat(K.bushArt(rnd, { w: 2.6, h: 1.4, col: '#5a9a6a', acc: ['#f2a9b6', '#e0566a'] }), x, z, { res: 0.9, brace: false }); }
  // the fountain: a basin box and a tiered card in the middle
  const fg = new THREE.Group();
  fg.add(prismFold(P2.shape.ngon(14, FOUNTAIN[2]), { h: 0.7, roof: 'flat', center: true, paper: H.paper, seed: 4410, print: H.cardOpts(0, -2, 1, null, 1.2), paints: { wall: (P) => { base(P, '#e9dcc6'); P.marks('brick', { color: '#cbb89a', alpha: 0.4, size: 0.2, density: 0.6 }); }, roof: (P) => { base(P, '#8ac4d8'); P.layer((gg) => { gg.fillStyle = '#bfe2ee'; for (let r = 0.6; r < 3; r += 0.7) { gg.beginPath(); gg.arc(0, 0, r, 0, 7); gg.arc(0, 0, r - 0.12, 0, 7, true); gg.fill(); } }, '#bfe2ee'); } } }));
  { const t = card(H, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#e9dcc6'); D.rect(g, -0.2, 0, 0.4, 2.6); D.ell(g, 0, 1.4, 1.1, 0.2); D.ell(g, 0, 2.4, 0.7, 0.15); g.fillStyle = ink('#a8d8f0'); for (const s of [-1, 1]) { seg(g, [0, 2.6], [s * 0.6, 2.9], 0.08); seg(g, [s * 0.6, 2.9], [s * 1.0, 1.5], 0.08); } }, { w: 2.4, h: 3.0, name: 'fountain' }), { ppu: 70 }); t.position.y = 0.7; fg.add(t); }
  popup(null, null, { node: fg, height: 3.6, x: FOUNTAIN[0], z: FOUNTAIN[1], yaw: 0, level: true });
  // the carving tree with its initials (cut in at 99.2), a bench by it
  popup(...K.treeArt(K.rnd(4242), { w: 6.5, h: 8.5, crown: '#5a9a6a', acc: ['#f2a9b6', '#fbe0e6'], trunk: '#8a6a4a', blossom: ['#fbeef2', '#f6cfd9', '#fff3c0'], leaves: 24 }), { x: TREE[0], z: TREE[1], cross: true, sway: 0.4, res: 1.5 });
  const initials = card(H, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#6a4a3a'); D.ell(g, 0, 0.35, 0.5, 0.38); g.fillStyle = ink('#fbe0c6', 'print'); g.beginPath(); g.moveTo(0, 0.12); g.bezierCurveTo(-0.45, 0.4, -0.2, 0.7, 0, 0.5); g.bezierCurveTo(0.2, 0.7, 0.45, 0.4, 0, 0.12); g.fill(); seg(g, [-0.42, 0.2], [0.42, 0.55], 0.04); }, { w: 1.1, h: 0.8, name: 'carved heart' }), { ppu: 160 });
  initials.position.set(TREE[0] + 0.02, 1.5, TREE[1] + 0.12); initials.visible = false; H.scene.add(initials);
  flat(K.benchArt({ wood: '#b07a58' }), TREE[0] + 2.6, TREE[1] + 0.8, { yaw: -0.3, res: 1.3 });
  // the sunset sky and hills as flats too (their backs show when we go behind)
  const far = [popup(...K.skyArt(rnd, { w: 200, h: 60, top: '#f2a0a0', low: '#fbd6b0', cloud: '#f6b8b8', star: '#fff3d6', stars: 0 }), { x: 0, z: -40, yaw: 0, res: 0.35, effects: 0 })];
  far.push(popup(...K.sunArt({ R: 4.2, col: '#f6a64a', face: '#fbd27a', stick: 18 }), { x: 10, z: -38, yaw: 0, res: 0.6, level: true }));
  for (let k = 0; k < 2; k++) for (let j = 0; j < 4; j++) far.push(popup(...K.hillArt(rnd, { w: 40, h: 9 - k * 3, col: ['#9a7a9a', '#b08aa8'][k], crest: ['#c0a0c0', '#d0b0c8'][k], bumps: 2 }), { x: -60 + j * 40 + k * 18, z: -34 + k * 5, res: 0.45 }));

  // ---- 2. the people: him, her (with her umbrella), the paper ring, the puddle ---------------------------------------------
  const me = actor(H, 'dreamer', { x: 0, z: -14, yaw: 0 });
  const her = actor(H, 'you', { x: 1.2, z: -11.2, yaw: 0.6 });
  const ring = card(H, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#fbf3e6'); g.beginPath(); g.arc(0, 0.14, 0.14, 0, 7); g.arc(0, 0.14, 0.08, 0, 7, true); g.fill(); g.fillStyle = ink('#f2a9b6'); starAt(g, 0, 0.3, 0.07); }, { w: 0.32, h: 0.4, name: 'paper ring' }), { ppu: 300 });
  ring.position.set(0, -0.95, 0.07); ring.visible = false; me.doll.userData.arms[0].add(ring);
  const umbrella = new THREE.Group(); umbrella.position.set(0, -0.9, 0.05); umbrella.visible = false; her.doll.userData.arms[1].add(umbrella);
  umbrella.add(card(H, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#3a3046'); D.rect(g, -0.025, 0, 0.05, 1.5); g.fillStyle = ink('#e0566a'); g.beginPath(); g.ellipse(0, 1.5, 0.95, 0.55, 0, PI, 0); g.fill(); g.fillStyle = ink('#fbf3e6', 'print'); for (const x of [-0.5, 0, 0.5]) D.rect(g, x - 0.02, 1.5, 0.04, 0.5); }, { w: 2.0, h: 2.1, name: 'umbrella' }), { ppu: 110 }));
  // the puddle: the sunny garden and her laughing in it, broken by ripples when he touches it
  const puddle = new THREE.Group(); puddle.position.set(PUDDLE[0], 0.04, PUDDLE[1]); H.scene.add(puddle);
  const pShape = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * PI * 2; return [Math.cos(a) * 1.6 * (1 + 0.08 * Math.sin(a * 3)), Math.sin(a) * 1.0]; });
  const reflection = card(H, [pShape, (P) => { base(P, '#f6c4a0', { k: 0.05 }); P.layer((g) => { g.fillStyle = '#e0566a'; g.beginPath(); g.arc(0, -0.2, 0.9, PI, 0, true); g.lineWidth = 0.2; g.strokeStyle = '#4f8a6a'; g.stroke(); g.fillStyle = '#e8b545'; D.poly(g, [[-0.25, 0.3], [0.25, 0.3], [0.2, -0.3], [-0.2, -0.3]]); g.fillStyle = '#f4dcc0'; D.ell(g, 0, -0.5, 0.2, 0.2); g.fillStyle = '#8c4a2b'; D.ell(g, -0.03, -0.62, 0.24, 0.14); g.fillStyle = '#f6d36a'; D.ell(g, 0.9, 0.5, 0.25, 0.25); }, '#e0566a', { depth: 0.4 }); P.glow((g) => { g.globalAlpha = 0.25; g.beginPath(); pShape.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); }); }], { ppu: 120, glow: 1.2 });
  reflection.rotation.x = -PI / 2; puddle.add(reflection);
  const rippled = card(H, [pShape, (P) => { base(P, '#6a7a94', { k: 0.05 }); P.layer((g) => { g.strokeStyle = '#a8b8d0'; g.lineWidth = 0.06; for (let r = 0.2; r < 1.6; r += 0.25) { g.beginPath(); g.ellipse(0.2, 0, r, r * 0.62, 0, 0, 7); g.stroke(); } }, '#a8b8d0'); }], { ppu: 100 });
  rippled.rotation.x = -PI / 2; rippled.position.y = 0.01; rippled.visible = false; puddle.add(rippled);
  const ripples = [0.3, 0.6, 0.95, 1.3].map((r) => { const m = card(H, [circlePts(r + 0.05, 32), (P) => { base(P, '#d8e4f0'); }], { ppu: 80, holes: [circlePts(r, 32)] }); m.rotation.x = -PI / 2; m.position.set(0.3, 0.02, 0); m.visible = false; puddle.add(m); return m; });

  // ---- 3. the rain (lines that fall), life -----------------------------------------------------------------------------------
  const RN = 900, rainGeo = new THREE.BufferGeometry(), rainPos = new Float32Array(RN * 6), rainSeed = new Float32Array(RN * 3);
  for (let i = 0; i < RN; i++) { rainSeed[i * 3] = (Math.random() - 0.5) * 50; rainSeed[i * 3 + 1] = Math.random() * 16; rainSeed[i * 3 + 2] = -22 + Math.random() * 44; }
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: '#dfe8f4', transparent: true, opacity: 0.55 })); rain.frustumCulled = false; H.scene.add(rain);
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 2.1, seed: 41, wind: [0.6, 0.2], box: { w: 20, d: 18, h: 5 } });
  life.flyers({ count: 10, colors: ['#fbf3e6', '#f2a9b6', '#f6d36a'], anchors: [[-3, 8], [3, 4], [-5, 2], [2, -3]], roam: 2.2, day: 1, night: 0 });
  life.motes({ count: 30, colors: ['#fff3d6'], size: [0.04, 0.07], speed: [0.1, 0.2], height: [0.5, 4], glow: 0.6, day: 1, night: 0 });
  life.reset(H.target); H.onStep((t, dt) => life.update(dt, H.target)); H.onRestart(() => life.reset(H.target));

  // ---- 4. the timeline -------------------------------------------------------------------------------------------------
  const { at, each } = F, cam = H.camera.position;
  const RAIN0 = 103.4;
  // they come in from the back of the garden toward the camera (the pretty side of every flat faces +z)
  const mPos = track([[94.94, [-0.4, -15.4, 0]], [95.94, [-0.4, -13.6, 0]], [97.2, [-0.6, -8.4, 0]], [98.0, [-0.8, -6.0, 0.1]], [99.0, [-3.4, -2.4, -0.6]], [99.6, [-3.8, -2.1, -0.75]],
    [102.3, [-3.8, -2.1, -0.75]], [104.6, [-1.2, -1.0, PI + 0.2]], [107.6, [-1.2, -1.0, PI + 0.2]], [110.2, [-0.5, -2.9, PI]], [113.0, [-0.5, -2.9, PI]],
    [114.4, [2.1, 7.8, 0.25]], [118.0, [2.1, 7.8, 0.25]], [119.32, [1.0, 11.8, 0.05]]], 'inout');
  const mWalk = [[95.94, 99.0], [102.3, 104.6], [107.6, 110.2], [113.0, 114.4], [118.0, 119.32]];
  const hPos = track([[94.94, [0.8, -16.0, 0.4]], [95.94, [0.8, -14.0, 0]], [97.2, [0.6, -8.8, 0]], [98.0, [0.2, -6.4, -0.4]], [99.0, [-2.4, -2.0, -0.9]], [99.6, [-2.8, -1.8, -1.4]],
    [104.0, [-2.8, -1.8, -1.4]], [105.0, [-1.4, -3.2, PI - 0.3]], [112.4, [0.6, -18.5, PI]]], 'inout');
  const hWalk = [[95.94, 99.0], [104.6, 112.4]];
  const mPose = track([
    [94.94, POSE({ arms: [0.2, 0.2] })], [96.0, POSE({ arms: [0.6, 0.2], head: [0, 0.2] })], [99.6, POSE({ arms: [0.7, 0.3], head: [0.15, 0.4] })],
    [100.2, POSE({ arms: [0.9, 0.4], head: [0.3, 0.45] })], [100.9, POSE({ arms: [0.9, 1.6], spread: [0, -0.1], head: [0, 0.2] })],               // the ring, then the carving
    [101.8, POSE({ arms: [0.5, 1.7], spread: [0, -0.2], lean: 0.15, head: [0.05, 0.25] })], [102.3, POSE({ arms: [0.3, 0.3], head: [0.1, 0.4] })],
    [104.6, POSE({ arms: [0.2, 0.2], head: [-0.1, 0.2] })], [107.4, POSE({ arms: [0.2, 0.6], head: [0.05, 0] })],
    [110.2, POSE({ arms: [1.6, 1.8], spread: [0.3, 0.3], lean: 0.55, head: [-0.1, 0] })], [111.6, POSE({ arms: [1.9, 2.0], spread: [0.4, 0.35], lean: 0.75, head: [0.2, 0], sit: 0.25 })],
    [112.4, POSE({ sit: 0.55, legs: [0.9, 0.1], arms: [0.6, 0.7], lean: 0.45, head: [0.4, 0] })], [113.2, POSE({ sit: 0.4, legs: [0.6, 0.1], arms: [0.3, 0.4], lean: 0.2, head: [0.1, 0] })],
    [114.4, POSE({ arms: [0.2, 0.2], head: [0.45, 0] })], [115.2, POSE({ sit: 0.6, legs: [0.6, 0.6], arms: [0.5, 1.4], spread: [0, -0.2], lean: 0.6, head: [0.6, 0] })],     // crouches, reaches into the puddle
    [116.3, POSE({ sit: 0.6, legs: [0.6, 0.6], arms: [0.5, 0.9], lean: 0.5, head: [0.55, 0] })], [117.4, POSE({ sit: 0.4, legs: [0.4, 0.4], arms: [0.9, 0.2], spread: [-0.2, 0], lean: 0.3, head: [0.5, -0.2] })],   // looks at the ring
    [118.3, POSE({ arms: [0.25, 0.2], lean: 0.08, head: [0.25, 0] })],
  ]);
  at(F.FROM, () => { far.forEach((h) => h.reset(1)); me.h.reset(1); her.h.reset(1); ring.visible = false; umbrella.visible = false; initials.visible = false; });
  at(100.4, () => { ring.visible = true; });
  at(101.6, () => { initials.visible = true; });
  at(104.2, () => { umbrella.visible = true; });
  // the dominoes topple one after another toward him; the one he shoulders falls last
  dominoes.forEach((h, i) => at(108.0 + (5 - i) * 0.32, () => i ? H.fold(h, false) : null));
  at(112.0, () => H.fold(dominoes[0], false));

  each((T, dt) => {
    const kR = sstep(102.6, 104.4, T);
    H.mixMood('sunset', 'rain', kR); life.setNight(kR);
    H.lampLights.forEach((Lt) => { Lt.intensity = 3.5 * 0.8 * (0.6 + 0.4 * kR); });
    // rain: lines falling, thicker toward the end, a curtain at the very end
    const dens = clamp01((T - RAIN0) / 1.5) * (0.7 + 0.3 * sstep(117, 119, T)), n = Math.floor(RN * dens);
    for (let i = 0; i < RN; i++) { const o = i * 6; if (i >= n) { rainPos.fill(0, o, o + 6); continue; }
      const x = rainSeed[i * 3], z = rainSeed[i * 3 + 2], y = (rainSeed[i * 3 + 1] - (T * 22 + i * 0.37) % 16 + 16) % 16;
      rainPos[o] = x + cam.x * 0.0; rainPos[o + 1] = y; rainPos[o + 2] = z; rainPos[o + 3] = x - 0.08; rainPos[o + 4] = y - 0.7; rainPos[o + 5] = z; }
    rainGeo.attributes.position.needsUpdate = true; rain.visible = n > 0;
    // the domino he holds: tilts toward him, held, then falls; it presses him down
    const d0 = dominoes[0]; if (T > 110.2 && T < 112.0) d0.group.rotation.x = 0.25 + Math.sin(T * 14) * 0.03 * sstep(110.4, 111.0, T);
    // the puddle: the sunny garden in it until his fingers touch, then ripples break it
    const tch = 115.6; reflection.visible = T < tch + 0.35; rippled.visible = T > tch + 0.2;
    ripples.forEach((m, i) => { const t0 = tch + i * 0.22; m.visible = T > t0 && T < t0 + 1.6; });
    // her: in through the arch holding his hand, the ring, the carving, the umbrella, away into the rain
    const [hx, hz, hy] = hPos(T); her.place(hx, hz, hy, 0); her.h.group.visible = T < 112.4;
    const hw = hWalk.find(([a, b]) => T > a && T < b);
    if (hw) her.stride((T - hw[0]) * 1.7, sstep(hw[0], hw[0] + 0.25, T) * (1 - sstep(hw[1] - 0.25, hw[1], T)), { arms: T > 104 ? [0.2, 1.3] : [0.2, 0.6] });
    else her.pose(POSE({ arms: T > 99.8 && T < 101 ? [0.9, 0.8] : [0.3, 0.6], head: [0.1, -0.3], y: Math.sin(T * 2.1) * 0.01 }));
    // him
    const [mx, mz, my] = mPos(T); me.place(mx, mz, my, 0);
    const mw = mWalk.find(([a, b]) => T > a && T < b), p = mPose(T);
    if (mw) me.stride((T - mw[0]) * (mw[0] === 107.6 ? 3.6 : 1.7), sstep(mw[0], mw[0] + 0.25, T) * (1 - sstep(mw[1] - 0.25, mw[1], T)), mw[0] === 95.94 ? { arms: [0.6, 0.2] } : {});
    else me.pose({ ...p, y: (p.y || 0) + Math.sin(T * 2.2) * 0.012 });
  });

  // ---- 5. the camera --------------------------------------------------------------------------------------------------------
  const meAt = (dy = 1.2) => () => [me.x, dy, me.z];
  F.camera(cameraRig([
    // 17 through the back arch she leads him in; the too-beautiful garden; the ring; the carved heart
    { t0: 94.94, t1: 96.2, a: { tgt: [0.2, 2.2, -13.2], az: 12, pitch: 6, dist: 5 }, b: { tgt: [0.2, 2.0, -12.2], az: 14, pitch: 10, dist: 8 }, ease: 'out', focus: meAt(), lens: { focusBand: 0.42, ramp: 0.34, maxBlur: 13 } },
    { t0: 96.2, t1: 99.0, a: { tgt: [0.2, 2.0, -12.2], az: 14, pitch: 10, dist: 8 }, b: { tgt: [-1.6, 2.4, -4.6], az: 24, pitch: 13, dist: 13 }, ease: 'inout', focus: meAt(), lens: { focusBand: 0.46, ramp: 0.36, maxBlur: 12 } },
    { t0: 99.0, t1: 102.08, a: { tgt: [-3.8, 1.4, -1.8], az: 32, pitch: 10, dist: 7 }, b: { tgt: [-4.4, 1.5, -1.6], az: 50, pitch: 10, dist: 6.5 }, ease: 'sine', focus: [-4.2, 1.3, -1.6], lens: { focusBand: 0.42, ramp: 0.34, maxBlur: 13 } },
    // 18 round to the back: kraft and tape, the price tag; the rain; she walks away under her umbrella
    { t0: 102.08, t1: 107.58, path: (e, T) => ({ tgt: [0, lerp(1.8, 2.6, e), lerp(-2.0, -4.0, e)], az: lerp(50, 168, e), pitch: lerp(10, 14, e), dist: lerp(8, 13, e) }), ease: 'inout', focus: (T) => (T < 104.6 ? [0, 3.8, -1.8] : [her.x, 1.4, her.z]), lens: { focusBand: 0.48, ramp: 0.38, maxBlur: 12 } },
    // 19 he runs after her; the flats topple across his way; he holds one, goes down on one knee
    { t0: 107.58, t1: 113.4, path: (e, T) => ({ tgt: [me.x * 0.5, 1.5, lerp(-3.0, -3.6, e)], az: lerp(168, 150, e), pitch: lerp(14, 9, e), dist: lerp(12, 8, e) }), ease: 'inout', focus: meAt(1.0), lens: { focusBand: 0.46, ramp: 0.36, maxBlur: 12 } },
    // 20 alone in the rain, back to the front; the puddle with the sunny garden in it; up and on into the rain
    { t0: 113.4, t1: 115.0, a: { tgt: [0.6, 1.4, 4.0], az: 20, pitch: 16, dist: 11 }, b: { tgt: [2.4, 0.7, 8.6], az: 22, pitch: 42, dist: 5.5 }, ease: 'inout', focus: meAt(0.8), lens: { focusBand: 0.42, ramp: 0.34, maxBlur: 13 } },
    { t0: 115.0, t1: 118.0, a: { tgt: [2.4, 0.7, 8.6], az: 22, pitch: 42, dist: 5.5 }, b: { tgt: [2.6, 0.4, 9.2], az: 14, pitch: 58, dist: 4.2 }, ease: 'sine', focus: [PUDDLE[0], 0.1, PUDDLE[1]], lens: { focusBand: 0.4, ramp: 0.32, maxBlur: 13 } },
    { t0: 118.0, t1: 119.32, a: { tgt: [2.6, 0.4, 9.2], az: 14, pitch: 58, dist: 4.2 }, b: { tgt: [1.0, 1.0, 12.8], az: 4, pitch: 12, dist: 4.6 }, ease: 'inout', focus: meAt(0.9), lens: { focusBand: 0.4, ramp: 0.34, maxBlur: 13 } },
  ], { fov: 42 }));

  sketchReveal(H, F, sheet, { at: frontAt({ origin: [0, -13], t0: 95.0, speed: 6.5, R: 9, wobble: 1.0 }), cell: 5.0, keepUp: [me.h, her.h], ignore: [...far] });
  window.__dbg = { me, her };
  clearView(H, F);   // nothing stands between the lens and the subject: it lies down as the camera passes
  H.start();
}
