/*
 * SECTION 3 · THE ALBUM AND THE AUTUMN (71.94 - 95.94 s, storyboard v5 scenes 13-16). A memory in warm gold.
 * The turned page is the album: he gets up from its edge and walks across the open spread past photos that stand up
 * (the bookshop where they met, the rainy eaves, the footbridge where they first held hands; each stirs when he
 * touches it) and steps into the last one: a golden autumn park. On a picnic blanket under a blossoming tree they fly a
 * kite; the string snaps, the kite drifts off, and she is lifted by the wind like a sheet of paper, folding as she
 * goes. He runs up the hill after them and reaches up; nothing comes down, the leaves fly up instead; the bench on the
 * hill is empty. Back at the album he lays the photos down, puts them in a box and tapes it shut while the gold fades
 * to pencil behind him; carrying the box he walks off through a rose arch (the cut into section 4, the garden).
 * Only one "him": the photos show her, or hands and umbrellas, never a second him.
 *
 * LAYOUT  the album open on the page around the origin (spine along z at x 0); the photos along his path; the last
 *         photo is a standing frame at (13, -3) facing +x... he walks through it into the park behind (x 16 .. 50);
 *         the blossom tree and blanket at (26, -6), the hill with its bench at (40, -16); the rose arch at (-14, 6).
 */
import { createHarness, MOODS } from '../harness.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { P2, THREE, film, cameraRig, track, POSE, shade, base, sstep, lerp, clamp01, lift, printText, starPts, clearView } from '../mv/core.js';
import * as K from '../mv/props.js';
import { memoryPhoto } from '../mv/memories.js';
import { actor } from '../mv/doll.js';
import { solidWorld } from '../mv/solid.js';
import { sketchReveal, frontAt } from '../mv/reveal.js';
import { D, card, withGlow, rect, seg, starAt, plainP, boardsP, put, cardboardBox, goldify } from '../mv/kit.js';

const PI = Math.PI;
const EASE_OUT = (u) => 1 - (1 - u) ** 3;

export default async function album(ctx) {
  const moods = {
    ...MOODS,
    autumn: { key: '#ffdcae', ki: 3.0, dir: [-0.7, 0.62, 0.5], fill: '#e9d2c0', fi: 1.1, sky: '#f7dfba', skyG: '#a08a70', si: 0.55, leak: '#b8763e', wrap: 0.35, glow: 0.6, lamp: 0,
      post: { exposure: 0.98, tint: [1.05, 1.0, 0.93], saturation: 1.14, contrast: 1.02, haze: '#f0cf9a', hazeStart: 70, hazeEnd: 220, hazeAmount: 0.3, vignette: 0.06, vignetteColor: '#4a2c18', shadowTint: '#7a4a26', shadowLift: 0.06, aoTint: '#7a5236' } },
  };
  const H = createHarness({ bounds: { x0: -50, x1: 80, z0: -70, z1: 40 }, ground: '#d9c19a', stock: '#fbf8f2',
    view: { pitch: 30, dist: 30, target: [0, 1, 0], fov: 42 }, light: { keyDir: [-0.7, 0.62, 0.5], shadowExtent: 60, distance: 140, mapSize: 4096, leak: '#b8763e' },
    lens: { focusBand: 0.42, ramp: 0.34, maxBlur: 12, greenDesat: 0, aoTint: '#7a5236', haze: '#eccb98' }, moods, mood: 'autumn', autoOpen: false, roam: true, crossTurn: 40 });
  const F = film(H, ctx);
  const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: 1, ...o });
  const BOOK = { w: 30, d: 20, h: 0.45 };             // the open album: two pages of 15 x 20 lying on the page, the spine along z
  const PY = BOOK.h + 0.02;
  const FRAME = [13, -3], TREE = [27, -6], HILL = [41, -17], ARCH = [-15.5, 7];

  // ---- the printed ground: a meadow strewn with ginkgo leaves round the album, the park's paths ---------------------------
  const sheet = H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, drifts }) => {
    washes(['#d6be8e', '#dcc597', '#cfb684', '#e2cb9e', '#d3ba88']);
    torn(Array.from({ length: 40 }, (_, i) => { const a = i / 40 * PI * 2; return [32 + Math.cos(a) * 20 * (1 + 0.06 * Math.sin(a * 5)), -10 + Math.sin(a) * 16]; }), '#c8b46a', 'rgba(255,240,200,0.4)');
    torn(bandOf([[16, -3], [22, -5], [27, -6], [34, -11], [41, -17]], 1.0), '#efe2c2');
    drifts((x, y) => { const t = rnd(); g.fillStyle = ['#f2c14a', '#e9a03a', '#d9703a', '#f6d36a', '#c9a06a'][Math.floor(t * 5)];
      g.save(); g.translate(x, y); g.rotate(rnd() * 6); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 3.2, -0.9, 0.9); g.closePath(); g.fill(); g.restore(); }, { n: 14000 });
  });

  // ---- 1. the album: two pages, the stack of page edges, the spine; the photos standing on it ------------------------------
  const bookG = new THREE.Group();
  const pageP = (P) => { base(P, '#f6eedd', { k: 0.03, felt: 0.12 }); P.layer((gg) => { const { x0, x1, y0, y1 } = P.box; gg.fillStyle = '#ead9bb'; for (const [px, py] of [[x0 + 1.2, y0 + 1.2], [x1 - 1.2, y0 + 1.2], [x0 + 1.2, y1 - 1.2], [x1 - 1.2, y1 - 1.2]]) D.poly(gg, [[px - 0.6, py - 0.6], [px + 0.6, py - 0.6], [px - 0.6, py + 0.6]]); }, '#ead9bb', { depth: 0.3 }); };
  for (const sx of [-1, 1]) { const m = card(H, [rect(BOOK.w / 2 - 0.1, BOOK.d, sx < 0 ? -BOOK.w / 2 : 0.1, -BOOK.d / 2), pageP], { ppu: 22 }); m.rotation.x = -PI / 2; m.position.y = BOOK.h; bookG.add(m); }
  for (const [x, z, ry, len] of [[0, BOOK.d / 2, 0, BOOK.w], [0, -BOOK.d / 2, PI, BOOK.w], [-BOOK.w / 2, 0, -PI / 2, BOOK.d], [BOOK.w / 2, 0, PI / 2, BOOK.d]]) {
    const m = card(H, [rect(len, BOOK.h), (P) => { base(P, '#efe4cc'); P.layer((gg) => { const { x0, x1 } = P.box; gg.fillStyle = '#d9c9a6'; for (let y = 0.04; y < BOOK.h; y += 0.07) gg.fillRect(x0, y, x1 - x0, 0.015); }, '#d9c9a6'); }], { ppu: 30 }); m.position.set(x, 0, z); m.rotation.y = ry; bookG.add(m); }
  const spine = card(H, [rect(0.5, BOOK.d, -0.25, -BOOK.d / 2), plainP('#8a3a3a')]); spine.rotation.x = -PI / 2; spine.position.y = BOOK.h - 0.02; bookG.add(spine);
  popup(null, null, { node: bookG, height: 1, x: 0, z: 0, yaw: 0, level: true });
  // the photos: a polaroid printed with the moment, and a cut-out layer in front that stirs when he touches it
  // where each cut-out stands on its photo: inside the picture (y 0.7 .. 3.3 on a 3.5 tall polaroid), the stir included
  const LAYY = { fireworks: 2.2, bikes: 2.55, tv: 2.35 }, STIR = 0.08;
  const layer = {
    fireworks: () => P2.drawnPiece((g, ink) => { for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; g.fillStyle = ink(i % 2 ? '#f6c85a' : '#f28ab0'); D.poly(g, [[Math.cos(a) * 0.08, 0.5 + Math.sin(a) * 0.08], [Math.cos(a + 0.12) * 0.45, 0.5 + Math.sin(a + 0.12) * 0.45], [Math.cos(a - 0.12) * 0.45, 0.5 + Math.sin(a - 0.12) * 0.45]]); }
      g.fillStyle = ink('#fff3c0'); D.ell(g, 0, 0.5, 0.1, 0.1); }, { w: 1.0, h: 1.0, name: 'a firework from the photo' }),
    bikes: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#3a3a4a'); for (const [x, y] of [[-0.2, 0.3], [0.2, 0.42]]) { D.poly(g, [[x - 0.18, y + 0.06], [x, y], [x + 0.18, y + 0.06], [x, y + 0.03]]); } }, { w: 0.9, h: 0.6, name: 'two birds from the photo' }),
    tv: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#e4566a'); g.beginPath(); g.moveTo(0, 0.05); g.bezierCurveTo(-0.45, 0.35, -0.3, 0.75, 0, 0.55); g.bezierCurveTo(0.3, 0.75, 0.45, 0.35, 0, 0.05); g.fill(); }, { w: 0.8, h: 0.8, name: 'a heart from the photo' }),
  };
  const photos = [['fireworks', -9.5, 3.2, 0.25], ['bikes', -4.0, -2.4, -0.1], ['tv', 2.6, 3.0, 0.15]].map(([kind, x, z, yaw], i) => {
    const g = new THREE.Group(); g.add(card(H, memoryPhoto(kind, { w: 3.0, h: 3.5, border: 0.067, bottom: 0.2 }), { ppu: 90 }));
    const lay = new THREE.Group(); lay.position.set(kind === 'bikes' ? 0.5 : kind === 'tv' ? 0.75 : -0.55, LAYY[kind], 0.12); g.add(lay); lay.add(card(H, layer[kind](), { ppu: 90 }));
    const h = popup(null, null, { node: g, height: 3.6, x, z, yaw, level: true }); h.group.position.y = PY;
    return { h, lay, x, z, kind, i };
  });
  // the last photo: a standing frame he steps through into the park (its picture is the park behind it)
  const frameG = new THREE.Group();
  frameG.add(card(H, [[[-2.3, 0], [-1.95, 0], [-1.95, 4.0], [1.95, 4.0], [1.95, 0], [2.3, 0], [2.3, 4.4], [-2.3, 4.4]], plainP('#fbf6ea')], { ppu: 50 }));
  const frame = popup(null, null, { node: frameG, height: 4.5, x: FRAME[0], z: FRAME[1], yaw: -PI / 2 + 0.25, level: true }); frame.group.position.y = PY;
  const frameTab = new THREE.Group(); frameTab.position.set(FRAME[0], PY + 0.006, FRAME[1]); frameTab.rotation.y = -PI / 2 + 0.25; H.scene.add(frameTab);
  { const t = card(H, [rect(4.6, 1.0, -2.3, -1.0), plainP('#fbf6ea')], { ppu: 50, t: 0.012 }); t.rotation.x = -PI / 2; frameTab.add(t); }
  // the box he packs them into, and his roll of tape
  const box = cardboardBox(H, { w: 1.1, d: 0.8, h: 0.6, label: 'CS' }); box.group.position.set(-1.6, PY, 6.2); box.group.rotation.y = 0.3; H.scene.add(box.group);
  // the tape: one strip over the closed top (the box's depth, no longer) and down a little over the front and the back
  const tape = new THREE.Group(); tape.position.y = 0.615; tape.visible = false; box.group.add(tape);
  const strip = card(H, [rect(0.25, 0.83, -0.125, -0.415), plainP('#c9a86a')], { ppu: 120 }); strip.rotation.x = -PI / 2; tape.add(strip);
  const tabs = [1, -1].map((sd) => { const m = card(H, [rect(0.25, 0.2, -0.125, -0.2), plainP('#c9a86a')], { ppu: 120 }); m.position.z = sd * 0.418; m.rotation.y = sd > 0 ? 0 : PI; tape.add(m); return m; });

  // ---- 2. the autumn park beyond the frame: the blossom tree, the blanket and basket, ginkgos, the hill with its bench ------
  let rnd = K.rnd(3301);
  const ginkgo = (x, z, s = 1, c = 0) => popup(...K.treeArt(rnd, { w: 5.6 * s, h: 7.6 * s, crown: ['#e9a930', '#d9792a', '#c9a24a', '#e0b84a'][c % 4], acc: [['#f6d36a', '#fbe6a0'], ['#f2a65a', '#f6d36a'], ['#e9c46a', '#f2a07a'], ['#fbe6a0', '#e0766a']][c % 4], trunk: '#6a4a3a', leaves: 24 }), { x, z, cross: true, sway: 0.6 });
  popup(...K.treeArt(K.rnd(4242), { w: 9, h: 11, crown: '#e9a0a8', acc: ['#fbe0e6', '#f6d36a'], trunk: '#6a4a3a', blossom: ['#fbeef2', '#f6cfd9', '#fff3c0'], leaves: 28 }), { x: TREE[0], z: TREE[1] - 1.5, cross: true, sway: 0.5, res: 1.6 });
  const blanketCard = card(H, [rect(3.2, 2.4, -1.6, -1.2), (P) => { base(P, '#e0766a'); P.layer((g) => { const { x0, x1, y0, y1 } = P.box; g.fillStyle = 'rgba(255,240,210,0.6)'; for (let x = x0 + 0.2; x < x1; x += 0.6) g.fillRect(x, y0, 0.2, y1 - y0); for (let y = y0 + 0.2; y < y1; y += 0.6) g.fillRect(x0, y, x1 - x0, 0.2); }, '#fff0d2', { depth: 0.3 }); }]);
  blanketCard.rotation.x = -PI / 2; blanketCard.position.set(TREE[0] - 0.5, 0.04, TREE[1] + 1.8); H.scene.add(blanketCard);
  const basket = put(H, H.scene, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#b07a58'); D.poly(g, [[-0.45, 0], [0.45, 0], [0.55, 0.5], [-0.55, 0.5]]); g.strokeStyle = '#8a5a40'; g.fillStyle = ink('#8a5a40'); seg(g, [-0.4, 0.5], [0, 0.95], 0.07); seg(g, [0, 0.95], [0.4, 0.5], 0.07);
    g.fillStyle = ink('#e0766a', 'print'); D.ell(g, -0.2, 0.55, 0.12, 0.1); g.fillStyle = ink('#f6d36a', 'print'); D.ell(g, 0.15, 0.55, 0.14, 0.08); }, { w: 1.2, h: 1.0, name: 'basket' }), { x: TREE[0] + 0.7, z: TREE[1] + 1.2, ry: -0.3 });
  for (const [x, z, s, c] of [[21, -14, 1.1, 0], [28, -17, 1.0, 1], [38, -29, 1.2, 2], [17, -9, 0.9, 3], [56, -8, 1.1, 1], [30, -22, 1.0, 0], [48, -26, 1.2, 2], [24, -28, 1.0, 3], [52, -14, 0.9, 0], [16, -20, 1.0, 1]]) ginkgo(x, z, s, c);
  for (let k = 0; k < 4; k++) popup(...K.hillArt(rnd, { w: 26 - k * 4, h: 6 - k * 1.3, col: ['#c9a24a', '#d4ae58', '#dfba66', '#e8c87a'][k], crest: ['#e4c070', '#ecca7c', '#f2d68c', '#f6e0a0'][k], bumps: 1 }), { x: HILL[0] + 2 - k * 0.6, z: HILL[1] - 4 + k * 1.6, yaw: -0.3, res: 0.9 });
  const bench = popup(...K.benchArt({ wood: '#a46b4a', iron: '#3a3046' }), { x: HILL[0], z: HILL[1] + 1.0, yaw: -0.4, res: 1.4 });
  // a lamp post, a bin, two more benches, leaf piles, a squirrel
  popup(...K.lampArt({ h: 3.6, iron: '#3a3046' }), { x: 22, z: -2, cross: true });
  for (let i = 0; i < 18; i++) { const x = 16 + rnd() * 40, z = -30 + rnd() * 34; if (Math.hypot(x - TREE[0], z - TREE[1]) < 5 || Math.hypot(x - HILL[0], z - HILL[1]) < 6) continue; popup(...K.bushArt(rnd, { w: 2.2, h: 1.1, col: ['#c9883a', '#b8a04a', '#d9a04a'][i % 3], acc: ['#f6d36a', '#e0766a'] }), { x, z, sway: 0.4 }); }
  // the rose arch he walks out through at the end, beside the album
  const arch = popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#4f8a6a'); g.beginPath(); g.arc(0, 3.2, 2.2, PI, 0, false); g.arc(0, 3.2, 1.7, 0, PI, true); g.closePath(); g.fill(); D.rect(g, -2.2, 0, 0.5, 3.2); D.rect(g, 1.7, 0, 0.5, 3.2);
    for (let i = 0; i < 16; i++) { const a = PI - i / 15 * PI, r = 1.95; g.fillStyle = ink(['#e0766a', '#f2a9b6', '#fbe0e6'][i % 3]); D.ell(g, Math.cos(a) * r, 3.2 + Math.sin(a) * r, 0.28, 0.26); }
    for (const x of [-1.95, 1.95]) for (let y = 0.6; y < 3.2; y += 0.7) { g.fillStyle = ink('#e0766a'); D.ell(g, x, y, 0.26, 0.24); } }, { w: 4.6, h: 5.6, name: 'rose arch' }), { x: ARCH[0], z: ARCH[1], yaw: 0.9, res: 1.4, level: true });
  // the sky flat and far hills (always up, always in colour)
  const far = [popup(...K.skyArt(rnd, { w: 240, h: 70, top: '#f4c98a', low: '#fbe8c4', cloud: '#f8d9b0', star: '#fff3d6', stars: 0 }), { x: 15, z: -68, yaw: 0, res: 0.3, effects: 0 })];
  for (let k = 0; k < 3; k++) for (let j = 0; j < 6; j++) { const w = 44 + rnd() * 12, x = -95 + j * 42 + (k % 2) * 16; far.push(popup(...K.hillArt(rnd, { w, h: 12 - k * 3 + rnd() * 2, col: ['#c49a6a', '#d0aa74', '#dcba82'][k], crest: ['#d8b07a', '#e2c088', '#ecd098'][k], marks: '#f6e3c4', bumps: 2 }), { x, z: -58 + k * 6, yaw: (rnd() - 0.5) * 0.08, res: 0.45 })); }

  // ---- 3. the people: him, and her (in the park only), the kite --------------------------------------------------------------
  const me = actor(H, 'dreamer', { x: -12, z: 6, yaw: 1.6 });
  const her = actor(H, 'you', { x: TREE[0] - 1.0, z: TREE[1] + 1.8, yaw: -0.5 });
  const kite = new THREE.Group(); H.scene.add(kite);
  kite.add(card(H, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#e0766a'); D.poly(g, [[0, 0], [0.8, 1.2], [0, 2.4], [-0.8, 1.2]]); g.fillStyle = ink('#f6d36a', 'print'); D.poly(g, [[0, 0], [0.8, 1.2], [0, 1.2]]); D.poly(g, [[0, 2.4], [-0.8, 1.2], [0, 1.2]]);
    for (let i = 0; i < 4; i++) { g.fillStyle = ink(['#a8d8f0', '#f2a9b6', '#c6e6b0', '#f6d36a'][i]); D.poly(g, [[-0.12, -0.3 - i * 0.45], [0.12, -0.3 - i * 0.45], [0, -0.1 - i * 0.45]]); } }, { w: 1.7, h: 4.3, name: 'kite' }), { ppu: 90 }));
  const stringLine = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 4), new THREE.MeshBasicMaterial({ color: '#fbf6ea' })); H.scene.add(stringLine);
  const leaves = Array.from({ length: 26 }, (_, i) => { const m = card(H, P2.drawnPiece((g, ink) => { g.fillStyle = ink(['#f2c14a', '#e9a03a', '#d9703a', '#f6d36a'][i % 4]); g.beginPath(); g.moveTo(0, 0.05); g.arc(0, 0.05, 0.32, PI * 0.2, PI * 0.8); g.closePath(); g.fill(); g.fillStyle = ink('#8a5a3a'); D.rect(g, -0.015, 0, 0.03, 0.12); }, { w: 0.7, h: 0.45, name: 'leaf' }), { ppu: 120 }); m.visible = false; H.scene.add(m); return m; });

  // ---- 4. life -------------------------------------------------------------------------------------------------------------
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 2.1, seed: 31, wind: [1.0, 0.3], box: { w: 22, d: 18, h: 6 } });
  life.motes({ count: 40, colors: ['#fff3d6', '#f6d6a0'], size: [0.04, 0.07], speed: [0.1, 0.25], height: [0.5, 4], glow: 0.6, day: 1, night: 1 });
  life.flyers({ count: 8, colors: ['#f6d36a', '#fbf6ea', '#f2a07a'], anchors: [[24, -4], [30, -8], [36, -12]], roam: 2.4, day: 1, night: 0 });
  life.flock({ size: 5, every: 9, cross: 10, height: 12, span: 60, colors: ['#6a5a5a', '#7a6a6a'], day: 1, night: 0 });
  life.reset(H.target); H.onStep((t, dt) => life.update(dt, H.target)); H.onRestart(() => life.reset(H.target));

  // ---- 5. the timeline -------------------------------------------------------------------------------------------------
  const { at, each } = F, cam = H.camera.position;
  // his path: up from the page edge, along the photos, through the frame, to the blanket, up the hill, back, the box, the arch
  const P = [
    [70.94, [-13.6, 7.0, 0.9]], [71.94, [-12.6, 6.4, 1.2]], [72.8, [-10.0, 5.0, 1.6]], [73.6, [-9.6, 4.6, 2.6]],        // up and over to the bookshop photo
    [74.0, [-7.4, 3.7, 2.0]], [74.4, [-5.6, 0.2, 2.4]], [75.0, [-4.6, -0.5, 1.6]], [75.8, [0.6, 3.7, 1.3]], [76.2, [2.0, 3.95, 1.6]],             // the rainy eaves, the footbridge
    [76.45, [4.8, 3.45, 1.7]], [77.0, [10.5, -2.0, 1.75]], [77.6, [13.0, -2.6, 1.6]], [78.6, [TREE[0] - 3.4, TREE[1] + 2.5, 1.55]], [79.0, [TREE[0] - 2.4, TREE[1] + 2.4, 0.4]],   // through the frame, to the blanket
    [83.0, [TREE[0] - 2.4, TREE[1] + 2.4, 0.4]], [83.9, [TREE[0] - 1.0, TREE[1] + 1.6, 2.4]], [86.5, [HILL[0] - 1.8, HILL[1] + 3.2, 2.2]], [89.3, [HILL[0] - 1.8, HILL[1] + 3.2, 0.5]],  // up the hill
    [91.4, [12.8, -2.4, -1.9]], [92.0, [7.5, 3.9, -1.7]], [92.6, [3.2, 4.1, -1.6]], [93.2, [-3.6, -1.2, -2.2]], [93.8, [-8.6, 4.3, -1.9]], [94.4, [-2.9, 5.2, 0.9]],   // back: the photos down, to the box
    [95.0, [-2.55, 5.55, 0.6]], [96.94, [-13.6, 7.4, -0.6]],
  ];
  const pos = track(P, 'inout');
  const WALKS = [[71.94, 73.6], [73.6, 76.2], [76.2, 78.6], [83.9, 86.5], [89.3, 94.4], [95.0, 96.94]];
  const pose = track([
    [70.94, POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.2, 1.15], arms: [0.3, 0.3], lean: 0.2, head: [0.2, 0] })], [71.94, POSE({ arms: [0.2, 0.2], head: [0, 0] })],
    [73.6, POSE({ arms: [0.2, 1.4], spread: [0, -0.1], head: [-0.1, 0.1] })], [74.0, POSE({ arms: [0.2, 0.3] })],
    [76.0, POSE({ arms: [0.2, 0.6], spread: [0, -0.1], head: [-0.05, 0.05] })], [76.3, POSE({ arms: [0.2, 0.3] })],
    [79.0, POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.2, 1.15], arms: [0.3, 2.0], spread: [0, 0.2], head: [-0.4, 0.1] })],   // sits, holds the kite string up
    [80.9, POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.2, 1.15], arms: [0.3, 2.1], spread: [0, 0.2], head: [-0.45, 0.35] })],
    [81.2, POSE({ sit: 1, legs: [0.15, 0.15], lspread: [1.2, 1.15], arms: [0.3, 1.5], lean: -0.15, head: [-0.5, 0] })],         // the string snaps
    [82.4, POSE({ arms: [0.4, 1.6], spread: [0, 0.4], lean: 0.25, head: [-0.3, -0.6] })], [83.0, POSE({ arms: [0.4, 2.2], spread: [0, 0.2], lean: 0.35, head: [-0.35, -0.6] })],   // reaches for her hand
    [86.5, POSE({ arms: [0.4, 2.8], spread: [0, 0.1], head: [-0.6, 0], y: 0.25 })], [87.6, POSE({ arms: [2.4, 2.8], spread: [0.15, 0.1], head: [-0.6, 0.1], y: 0.05 })],   // jumps, reaches up
    [88.6, POSE({ arms: [1.8, 2.0], head: [-0.5, 0] })], [89.3, POSE({ arms: [0.2, 0.25], head: [0.35, 0] })],
    [92.0, POSE({ arms: [0.2, 0.2] })], [92.6, POSE({ arms: [1.0, 1.1], lean: 0.45, head: [0.4, 0] })], [92.9, POSE({ arms: [0.3, 0.6] })],
    [93.2, POSE({ arms: [1.0, 1.1], lean: 0.45, head: [0.4, 0] })], [93.5, POSE({ arms: [0.3, 0.6] })], [93.8, POSE({ arms: [1.0, 1.1], lean: 0.45, head: [0.4, 0] })],
    [94.4, POSE({ arms: [0.9, 0.9], spread: [-0.2, -0.2], lean: 0.5, head: [0.45, 0] })], [94.7, POSE({ arms: [1.2, 1.0], spread: [-0.1, 0.2], lean: 0.4, head: [0.45, 0.2] })],   // the tape across
    [95.0, POSE({ arms: [0.85, 0.85], spread: [-0.05, -0.05], lean: 0.05, head: [0.1, 0] })],
  ]);
  // she sits on the blanket (its top a card's thickness above the grass: floor 0.09), knees drawn up, at its front edge
  // clear of the tree's crossed crown
  const SITB = { sit: 1, legs: [2.2, 2.15], knees: [1.3, 1.25], floor: 0.09 }, HER = [TREE[0] - 0.6, TREE[1] + 2.7];
  const herPose = track([[77.4, POSE({ ...SITB, arms: [0.3, 0.3], head: [0, 0.3] })], [79.4, POSE({ ...SITB, arms: [0.5, 1.8], spread: [0.4, 0.3], head: [-0.4, 0.2] })],
    [81.2, POSE({ ...SITB, arms: [0.5, 1.2], head: [-0.4, 0] })], [82.2, POSE({ floor: 0.09, arms: [1.8, 1.4], spread: [0.5, 0.5], head: [-0.3, 0] })]]);
  // the photos stir when touched, lie down when he lays them down, then go into the box
  const touch = [73.6, 74.9, 76.0], laydown = [93.8, 93.2, 92.6];
  at(F.FROM, () => { far.forEach((h) => h.reset(1)); me.h.reset(1); her.h.reset(1); frame.reset(0); photos.forEach((p) => p.h.reset(0)); box.open(0.0); tape.visible = false; });
  photos.forEach((p, i) => { at(71.95 + i * 0.6, () => H.fold(p.h, true)); at(laydown[i], () => H.fold(p.h, false)); });
  at(75.9, () => H.fold(frame, true));
  at(93.9, () => H.fold(frame, false));

  each((T, dt) => {
    life.setNight(0);
    // the photos' cut-outs stir when he touches them
    photos.forEach((p, i) => { const u = clamp01((T - touch[i]) / 1.2); p.lay.rotation.z = Math.sin(u * PI * 3) * 0.18 * (1 - u); p.lay.position.y = LAYY[p.kind] + Math.sin(u * PI) * STIR; p.h.group.visible = T < laydown[i] + 0.6; });
    frameTab.visible = (frame.p ?? 0) > 0.3;
    // the kite flies on its string until it snaps, then drifts away; she is lifted like a sheet and folds away
    // (up to the left of the blossom tree, over the lamp: in the frame of the park shot, its string clear of the crown)
    const kx = TREE[0] - 4.6 + Math.sin(T * 0.7) * 0.7, ky = 5.6 + Math.sin(T * 1.1) * 0.35, kz = TREE[1] + 5.0;
    if (T < 81.0) kite.position.set(kx, ky, kz); else { const u = T - 81.0; kite.position.set(kx - u * 1.6, ky + u * 2.0, kz - u * 2.2); }
    kite.rotation.set(0, Math.atan2(cam.x - kite.position.x, cam.z - kite.position.z), Math.sin(T * 1.7) * 0.25 + (T > 81 ? (T - 81) * 0.9 : 0)); kite.visible = T > 77.2 && T < 90;
    const hand = new THREE.Vector3(); me.doll.userData.arms[1].localToWorld(hand.set(0, -0.9, 0.05));
    const sv = T > 78.9 && T < 81.0; stringLine.visible = sv;   // from when he has sat down and raised it
    if (sv) { const a = hand, b = kite.position, mid = a.clone().add(b).multiplyScalar(0.5); stringLine.position.copy(mid); stringLine.scale.set(1, a.distanceTo(b), 1); stringLine.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); }
    her.h.group.visible = T > 77.0 && T < 86.5;
    if (T < 82.3) { her.place(HER[0], HER[1], -0.5, 0); her.pose(herPose(T)); her.h.group.rotation.set(0, -0.5, 0); }
    else { const u = T - 82.3; her.place(HER[0] + u * 2.2, HER[1] - u * 1.4, -0.5 + u * 1.6, u * 1.9 + u * u * 0.4); her.pose(POSE({ arms: [2.2, 2.0], spread: [0.6, 0.6], legs: [0.3, -0.2] })); her.h.group.rotation.set(u * 1.3, -0.5 + u * 1.6, Math.sin(u * 3) * 0.6); }
    // the leaves fly UP while he reaches (nothing falls back down)
    leaves.forEach((m, i) => { const t0 = 84.6 + (i % 13) * 0.3, u = clamp01((T - t0) / 4.2); m.visible = T > t0 && T < t0 + 4.2 && T < 89.8;
      if (m.visible) { const sx = HILL[0] - 6 + (i * 1.73) % 10, sz = HILL[1] + 2 + (i * 0.91) % 6; m.position.set(sx + Math.sin(u * 5 + i) * 0.8 + u * 2, 0.3 + u * (9 + (i % 4) * 2), sz - u * 2); m.rotation.set(T * 2 + i, T * 1.3 + i, T * 1.7); } });
    // the box: flaps open while the photos go in, then closed and taped; he carries it out
    box.open(sstep(92.0, 92.5, T) * (1 - sstep(94.2, 94.6, T)));
    tape.visible = T > 94.55; strip.scale.y = clamp01((T - 94.55) / 0.35) || 0.001; tabs.forEach((m) => (m.visible = T > 94.88));
    // him
    const [x, z, yaw] = pos(T); const onBook = Math.abs(x) < BOOK.w / 2 + 0.2 && Math.abs(z) < BOOK.d / 2 + 0.2;
    me.place(x, z, yaw, onBook ? PY : 0);
    const w = WALKS.find(([a, b]) => T > a && T < b), p = pose(T);
    if (w) me.stride((T - w[0]) * (w[0] === 83.9 ? 3.6 : 1.8), sstep(w[0], w[0] + 0.25, T) * (1 - sstep(w[1] - 0.25, w[1], T)), T > 95 ? { arms: [0.85, 0.85], spread: [-0.05, -0.05] } : { ...p, legs: undefined, arms: undefined });
    else me.pose({ ...p, y: (p.y || 0) + Math.sin(T * 2.2) * 0.012 });
  });

  // ---- 6. the camera --------------------------------------------------------------------------------------------------------
  const meAt = (dy = 1.2) => () => [me.x, me.h.group.position.y + dy, me.z];
  F.camera(cameraRig([
    // 13 up from the page's edge, along the standing photos, through the last one into the park
    { t0: 70.94, t1: 72.6, a: { tgt: [-12.4, 1.2, 6.4], az: 24, pitch: 40, dist: 9 }, b: { tgt: [-10.4, 1.6, 5.0], az: 26, pitch: 18, dist: 11 }, ease: 'inout', focus: meAt(), lens: { focusBand: 0.42, ramp: 0.34, maxBlur: 12 } },
    { t0: 72.6, t1: 76.4, path: (e, T) => ({ tgt: [lerp(-9.6, 2.4, e), 1.7, lerp(4.4, 3.0, e)], az: lerp(28, 18, e), pitch: 14, dist: lerp(11, 12, e) }), ease: 'inout', focus: meAt(), lens: { focusBand: 0.44, ramp: 0.36, maxBlur: 12 } },
    { t0: 76.4, t1: 77.6, a: { tgt: [9, 2.4, -1.4], az: 70, pitch: 10, dist: 12 }, b: { tgt: [13.6, 2.6, -2.8], az: 82, pitch: 8, dist: 7 }, ease: 'inout', focus: meAt(1.3), lens: { focusBand: 0.42, ramp: 0.34, maxBlur: 12 } },
    // 14 the park: the blanket, the kite, the snap, her lifted away
    { t0: 77.6, t1: 81.0, a: { tgt: [TREE[0] - 2, 3.2, TREE[1] + 1], az: 50, pitch: 14, dist: 15 }, b: { tgt: [TREE[0] - 1, 4.0, TREE[1]], az: 40, pitch: 12, dist: 15 }, ease: 'sine', focus: [TREE[0] - 1.7, 1.0, TREE[1] + 2.1], lens: { focusBand: 0.48, ramp: 0.38, maxBlur: 11 } },
    { t0: 81.0, t1: 83.86, a: { tgt: [TREE[0], 3.8, TREE[1]], az: 40, pitch: 12, dist: 15 }, b: { tgt: [TREE[0] + 2.4, 5.4, TREE[1] - 1.6], az: 32, pitch: 8, dist: 17 }, ease: 'inout', focus: () => [her.h.group.position.x, her.h.group.position.y + 1, her.h.group.position.z], lens: { focusBand: 0.5, ramp: 0.38, maxBlur: 11 } },
    // 15 up the hill after them; reaching; the leaves fly up; the empty bench
    { t0: 83.86, t1: 89.36, path: (e, T) => ({ tgt: [lerp(me.x, HILL[0] - 1, e * 0.5), lerp(1.8, 3.6, e), lerp(me.z, HILL[1] + 2, e * 0.5)], az: lerp(56, 36, e), pitch: lerp(12, 8, e), dist: lerp(13, 15, e) }), ease: 'inout', focus: meAt(1.2), lens: { focusBand: 0.48, ramp: 0.38, maxBlur: 11 } },
    // 16 back at the album: the photos down, the box taped, out through the arch
    { t0: 89.36, t1: 91.6, a: { tgt: [HILL[0] - 4, 2.4, HILL[1] + 4], az: 44, pitch: 14, dist: 17 }, b: { tgt: [12.4, 1.8, -2.2], az: 70, pitch: 14, dist: 13 }, ease: 'inout', focus: meAt(), lens: { focusBand: 0.46, ramp: 0.36, maxBlur: 12 } },
    { t0: 91.6, t1: 95.0, path: (e, T) => ({ tgt: [lerp(5, -2.2, e), 1.6, lerp(1.6, 4.4, e)], az: lerp(36, 22, e), pitch: lerp(18, 20, e), dist: lerp(13, 9.5, e) }), ease: 'inout', focus: meAt(0.9), lens: { focusBand: 0.42, ramp: 0.34, maxBlur: 12 } },
    { t0: 95.0, t1: 96.94, a: { tgt: [-4, 1.6, 5.4], az: 20, pitch: 14, dist: 10 }, b: { tgt: [ARCH[0] + 2, 2.4, ARCH[1] - 0.5], az: 64, pitch: 8, dist: 4.6 }, ease: 'in', focus: meAt(1.0), lens: { focusBand: 0.4, ramp: 0.34, maxBlur: 13 } },
  ], { fov: 42 }));

  // ---- 7. colour and pop-up from where he gets up; the park drains back to pencil after he leaves it ----------------------------
  sketchReveal(H, F, sheet, { at: frontAt({ origin: [-13, 7], t0: 71.0, speed: 6.5, R: 9, wobble: 1.0 }), cell: 5.0, keepUp: [me.h, her.h], ignore: [frame, ...photos.map((p) => p.h), ...far],
    unAt: (x, z) => (x > 15 ? 90.0 + Math.hypot(x - 15, z + 3) * 0.08 : 1e6) });
  solidWorld(H, F);
  // he carries the box: placed after everything has moved him this frame, just past his finger tips
  F.each((T) => {
    if (T > 95.0) { const yaw = me.h.group.rotation.y, am = me.doll.userData.arms, h0 = new THREE.Vector3(), h1 = new THREE.Vector3(); me.h.group.updateMatrixWorld(true);
      am[0].localToWorld(h0.set(0, -0.76, 0)); am[1].localToWorld(h1.set(0, -0.76, 0));
      const u = sstep(95.0, 95.35, T);   // lifted from where it stood
      box.group.position.set(lerp(-1.6, (h0.x + h1.x) / 2 + Math.sin(yaw) * 0.45, u), lerp(PY, Math.min(h0.y, h1.y) - 0.22, u), lerp(6.2, (h0.z + h1.z) / 2 + Math.cos(yaw) * 0.45, u)); box.group.rotation.y = lerp(0.3, yaw, u); }
  });
  window.__dbg = { me, her };
  H.start();
}
