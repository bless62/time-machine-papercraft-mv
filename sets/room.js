/*
 * SET: ROOM. The dreamer's attic bedroom as a pop-up room on a starry page: a back wall with an arched window (the
 * moon's light falls through it onto the floor), a side wall, a bed with a star quilt, a nightstand with a lamp and an
 * alarm clock, a desk with a lamp and a mug, a bookshelf, a rug, a shoebox of photographs. Four instances:
 *   room-photos  71.9 - 80.0  photographs pop up from the shoebox; we fall into one of them
 *   room-forget  89.4 - 95.9  they fold down into the box, the lid closes, the lamp goes out
 *   room-sleep  118.3 - 122.4  into bed, the lamp off, asleep
 *   room-awake  141.9 - 166.6  trying to stay awake, the curtains closed on the stars, a paper time machine that will
 *                              not stand, then dawn through the opened curtains
 *
 * PAPER SPEC
 * BRIEF    an attic bedroom at night, lamp-lit and moonlit; then dawn. Must: the shoebox of photos, the bed, the window
 *          with stars, the curtains, the desk, the blueprint machine. Interior: the walls close the top of the frame.
 * STOCK    cardstock; wallpaper as printed sheets; quiet fibre
 * PALETTE  walls dusty blue #6a78a8 with cream stars, wainscot #4e5a86; floor honey planks #b08458; rug rose #c87a7a +
 *          cream; quilt indigo #5a68b0 with gold stars; wood #8a5a3e; curtains mustard #d8a84a (accent); lamp shades
 *          cream #f3e2b0 (glow); blueprint #3f6aa8 + white ink; leak navy #26306a by night, rose at dawn
 * LIGHT    the moon key from behind the back wall through the window (a light patch on the floor), a cool frontal fill,
 *          warm lamp pools (practicals); dawn: a warm low key through the window
 * LENS     fov 28, pitch 14-60 (walls close the top), band 0.3, blur 16-18
 */
import { createHarness, MOODS } from '../harness.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { P2, THREE, L, BAR, film, hangIn, cameraRig, track, POSE, shade, mix, rgba, base, sstep, lerp, lerp3, clamp01, twinkle, starPts, rrectPts, printText } from '../mv/core.js';
import * as K from '../mv/props.js';
import { actor, pathOf } from '../mv/doll.js';
import { sketchReveal, frontAt } from '../mv/reveal.js';

export default async function room(ctx) {
  const PART = ctx.part;   // photos | forget | sleep | awake
  const D = P2.draw2;
  const C = { page: '#262b52', floor: '#b08458', wall: '#6a78a8', wain: '#4e5a86', rug: '#c8946a', wood: '#8a5a3e', curtain: '#d8a84a', shade: '#f3e2b0', print: '#3f6aa8' };
  const moods = { ...MOODS,
    room: { key: '#c4d2ff', ki: 3.0, dir: [-0.22, 0.47, -0.85], fill: '#9aa4d8', fi: 1.05, sky: '#5a6ab8', skyG: '#2a2a40', si: 1.0, leak: '#26306a', wrap: 0.38, glow: 1.3, lamp: 5,
      post: { exposure: 1.18, tint: [0.99, 0.98, 1.03], saturation: 1.0, haze: '#1a2050', hazeStart: 30, hazeEnd: 90, hazeAmount: 0.5, vignette: 0.16, vignetteColor: '#0a0c24', shadowTint: '#141a44', shadowLift: 0.04, aoTint: '#141a44' } },
    dark: { key: '#9aaef0', ki: 2.6, dir: [-0.22, 0.47, -0.85], fill: '#6a76b8', fi: 0.85, sky: '#3a4488', skyG: '#16162a', si: 0.9, leak: '#1c2460', wrap: 0.4, glow: 0.7, lamp: 0,
      post: { exposure: 1.18, tint: [0.98, 0.98, 1.04], saturation: 1.0, haze: '#10163a', vignette: 0.2, vignetteColor: '#05061a', shadowTint: '#0e1238', shadowLift: 0.035, aoTint: '#0e1238' } },
    dawn: { key: '#ffc8a0', ki: 3.6, dir: [-0.2, 0.4, -0.88], fill: '#a898c8', fi: 0.8, sky: '#f0c0b8', skyG: '#6a5070', si: 0.7, leak: '#7a4060', wrap: 0.32, glow: 0.5, lamp: 1,
      post: { exposure: 0.95, tint: [1.03, 0.98, 0.97], saturation: 1.02, haze: '#e0a8a0', vignette: 0.08, vignetteColor: '#2a1420', shadowTint: '#3a1c30', aoTint: '#4a2430' } } };
  const H = createHarness({ bounds: { x0: -50, x1: 50, z0: -40, z1: 50 }, ground: C.page, stock: '#f3efe8',
    view: { pitch: 44, dist: 30, target: [0, 2, -2], fov: 28 }, light: { keyDir: [-0.22, 0.47, -0.85], shadowExtent: 28, distance: 70, mapSize: 4096, leak: '#26306a', maxPenumbra: 0.8 },
    lens: { focusBand: 0.3, ramp: 0.3, maxBlur: 17, greenDesat: 0.05, aoTint: '#141a44' }, moods, mood: 'room', autoOpen: false, roam: true, crossTurn: 40 });
  const F = film(H, ctx), { at, each } = F;
  const popup = (pts, paint, o = {}) => H.popup(pts, paint, o);
  const XW = 11, ZB = -8, ZF = 8, WH = 10;                    // the room: x -11..11, back wall z -8, height 10
  const WIN = { x: -1.5, y0: 3.0, w: 4.4, h: 4.6 };

  // ---- the printed page: starry outside, plank floor, rug -----------------------------------------------------
  const sheet = H.printGround(({ g, ppu, X, Z, rnd, washes, torn, drifts }) => {
    washes(['#20264a', '#2e3460', '#262c56']);
    drifts((x, y) => { g.fillStyle = rgba('#f3e2b0', 0.4 + rnd() * 0.5); g.beginPath(); g.arc(x, y, 0.6 + rnd() * 1.4, 0, 7); g.fill(); }, { n: 14000, inside: 0.5, outside: 0.06 });
    torn([[-XW - 0.6, ZB - 0.6], [XW + 0.6, ZB - 0.6], [XW + 0.6, ZF + 0.6], [-XW - 0.6, ZF + 0.6]], shade(C.floor, -0.3));
    g.fillStyle = C.floor; g.fillRect(X(-XW), Z(ZB), 2 * XW * ppu, (ZF - ZB) * ppu);
    for (let x = -XW, i = 0; x < XW; x += 1.25, i++) {               // planks: three tones, darker gaps, nail dots
      g.fillStyle = [C.floor, shade(C.floor, -0.08), shade(C.floor, 0.06)][i % 3]; g.fillRect(X(x) + 1, Z(ZB), 1.25 * ppu - 2, (ZF - ZB) * ppu);
      for (let z = ZB + (i % 3) * 1.7; z < ZF; z += 5.2) { g.fillStyle = shade(C.floor, -0.35); g.fillRect(X(x), Z(z), 1.25 * ppu, 0.06 * ppu); g.beginPath(); g.arc(X(x + 0.2), Z(z + 0.25), 0.05 * ppu, 0, 7); g.arc(X(x + 1.05), Z(z + 0.25), 0.05 * ppu, 0, 7); g.fill(); }
      g.strokeStyle = rgba(shade(C.floor, -0.25), 0.5); g.lineWidth = 0.05 * ppu; g.beginPath(); g.moveTo(X(x + 0.5), Z(ZB)); g.bezierCurveTo(X(x + 0.7), Z(-2), X(x + 0.3), Z(2), X(x + 0.6), Z(ZF)); g.stroke();
    }
    // the rug: rose with a cream border and a star in the middle
    const rug = (r, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(X(1.0), Z(1.6), r * 1.3 * ppu, r * ppu, 0, 0, 7); g.fill(); };
    rug(4.6, '#f3e6c4'); rug(4.3, C.rug); rug(3.5, '#f3e6c4'); rug(3.3, shade(C.rug, 0.08));
    g.fillStyle = '#f3e6c4'; g.beginPath(); starPts(1.2).forEach(([x, z], i) => (i ? g.lineTo(X(1 + x), Z(1.6 - z)) : g.moveTo(X(1 + x), Z(1.6 - z)))); g.closePath(); g.fill();
    // the moonlight patch is real (the window); a blueprint lies on the floor (awake)
  });

  // ---- walls: wallpaper cards, the arched window cut through the back wall ---------------------------------------
  let rnd = K.rnd(7);
  const wallPaint = (w) => (P) => {
    base(P, C.wall, { k: 0.05, shadeAlpha: 0.2 });
    P.draw((g) => { for (let y = 4.3; y < WH; y += 1.2) for (let x = -w / 2 + ((y * 0.83) % 1.2); x < w / 2; x += 1.6) { g.fillStyle = rgba('#efe2c0', 0.55); g.beginPath(); starPts(0.18).forEach(([sx, sy], i) => (i ? g.lineTo(x + sx, y + sy) : g.moveTo(x + sx, y + sy))); g.closePath(); g.fill(); } });
    P.layer((g) => { g.fillStyle = C.wain; g.fillRect(-w / 2 - 1, -0.1, w + 2, 3.4); }, C.wain, { lip: 0.8 });
    P.draw((g) => { g.strokeStyle = shade(C.wain, -0.25); g.lineWidth = 0.06; for (let x = -w / 2 + 0.8; x < w / 2; x += 1.6) { g.beginPath(); g.moveTo(x, 0.5); g.lineTo(x, 3.0); g.stroke(); } });
    P.layer((g) => { g.fillStyle = shade(C.wood, 0.1); g.fillRect(-w / 2 - 1, 3.2, w + 2, 0.28); g.fillRect(-w / 2 - 1, -0.1, w + 2, 0.45); }, C.wood, { lip: 0.8 });
    P.innerShade('#141a44', { alpha: 0.3, blurPx: 14 });
  };
  const arch = (cx, y0, w, h, n = 16) => { const r = w / 2, pts = [[cx - r, y0], [cx + r, y0]]; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI; pts.push([cx + Math.cos(a) * r, y0 + h - r + Math.sin(a) * r]); } pts.push([cx - r, y0 + h - r]); return pts.slice(0, 2).concat(pts.slice(2)); };
  const winHole = (() => { const r = WIN.w / 2, pts = [[WIN.x - r, WIN.y0], [WIN.x + r, WIN.y0]]; for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI; pts.push([WIN.x + Math.cos(a) * r, WIN.y0 + WIN.h - r + Math.sin(a) * r]); } return pts; })();
  const backWall = popup(K.rectPts(2 * XW + 0.4, WH), wallPaint(2 * XW), { x: 0, z: ZB, yaw: 0, holes: [winHole], res: 0.9, level: true });
  const sideWall = popup(K.rectPts(ZF - ZB + 0.4, WH), wallPaint(ZF - ZB), { x: -XW, z: (ZB + ZF) / 2 - 0.2, yaw: Math.PI / 2, res: 0.9, level: true });
  // the window frame (a card ring round the hole, a cross bar) and the night outside
  const frame = makeCard(winHole.map(([x, y]) => [(x - WIN.x) * 1.12, (y - WIN.y0) * 1.06 - 0.15]), { paint: (P) => base(P, '#e9dcc0'), holes: [winHole.map(([x, y]) => [x - WIN.x, y - WIN.y0])], paper: H.paper, seed: 31, pxPerUnit: 70, folds: [] });
  frame.position.set(WIN.x, WIN.y0, 0.12); backWall.pivot.children[0].add(frame);
  const bars = makeCard(P2.fromDrawing((g) => { D.rect(g, -0.09, 0, 0.18, WIN.h - 0.1); D.rect(g, -WIN.w / 2, WIN.h * 0.48, WIN.w, 0.16); }, { w: WIN.w + 0.1, h: WIN.h, name: 'window bars' }), { paint: (P) => base(P, '#e9dcc0'), paper: H.paper, seed: 32, pxPerUnit: 80, folds: [] });
  bars.position.set(WIN.x, WIN.y0, 0.1); backWall.pivot.children[0].add(bars);
  const skyPaint = (P) => { P.gradient('#1c2350', '#4a4a86', 0); P.felt(0.4); P.draw((g) => { for (let k = 0; k < 40; k++) { const x = (rnd() - 0.5) * 15, y = 1 + rnd() * 12; g.fillStyle = rgba('#f3dc9a', 0.5 + rnd() * 0.5); g.beginPath(); g.arc(x, y, 0.06 + rnd() * 0.1, 0, 7); g.fill(); } }); P.glow((g) => { g.globalAlpha = 0.35; g.fillRect(-8, 0, 16, 14); }); };
  const skyH = popup(K.rectPts(16, 14), skyPaint, { x: WIN.x, z: ZB - 4.5, yaw: 0, res: 0.65, level: true }); const sky = skyH.pivot.children[0]; sky.castShadow = false;
  const outside = [[-3.2, 7.6, ZB - 2.2, 0.55], [0.4, 6.1, ZB - 2.8, 0.45], [-0.6, 8.4, ZB - 3.6, 0.38], [1.2, 4.8, ZB - 1.9, 0.32]].map(([x, y, z, s], i) => K.hanging(H, K.starArt(s), { x, z, y, top: 30, seed: 50 + i, ppu: 120, glow: 1.6 }));
  const outMoon = K.hanging(H, K.moonArt(0.95), { x: -3.8, z: ZB - 3.2, y: 5.6, top: 30, seed: 59, ppu: 120, glow: 1.4 });
  for (const o of [...outside, outMoon]) o.card.castShadow = false;
  // curtains: two mustard cards hinged at the window's sides (a vertical fold), closed over it or drawn back
  const curtain = (side) => {
    const w = WIN.w / 2 + 0.5, h = WIN.h + 1.2;
    const pts = P2.roughen([[0, 0], [w * side, 0.25], [w * side, h], [0, h]].map(([x, y]) => [x, y]), K.rnd(60 + side));
    const ordered = side > 0 ? pts : pts.slice().reverse();
    const m = makeCard(ordered, { paint: (P) => { base(P, C.curtain, { k: 0.08 }); P.marks('stripe', { color: shade(C.curtain, -0.18), alpha: 0.4, size: 0.12, angle: 0 }); P.draw((g) => { g.strokeStyle = shade(C.curtain, -0.3); g.lineWidth = 0.05; for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(side * k * w / 6, 0.2); g.lineTo(side * k * w / 6, h); g.stroke(); } }); }, paper: H.paper, seed: 61 + side, pxPerUnit: 60, folds: [], back: 'mirror' });
    const piv = new THREE.Group(); piv.position.set(WIN.x - side * (WIN.w / 2 + 0.6), WIN.y0 - 0.6, 0.35); backWall.pivot.children[0].add(piv); piv.add(m);
    return piv;
  };
  const curtains = [curtain(1), curtain(-1)];
  const setCurtains = (k) => { curtains[0].rotation.y = lerp(-1.45, 0, k); curtains[1].rotation.y = lerp(1.45, 0, k); };   // k 1 = closed
  // the photo string on the back wall
  const strPts = (() => { const top = [], bot = []; for (let i = 0; i <= 24; i++) { const x = i / 24 * 7.4 - 3.7, y = -0.55 * Math.sin(i / 24 * Math.PI); top.push([x, y + 0.05]); bot.push([x, y - 0.05]); } return [...bot, ...top.reverse()].map(([x, y]) => [x, y + 0.62]); })();
  const string = makeCard(strPts, { paint: (P) => P.fill('#3a3040'), paper: H.paper, seed: 70, pxPerUnit: 60, folds: [], contact: null });
  string.position.set(5.6, 8.6, 0.14); backWall.pivot.children[0].add(string);
  ['sea', 'wheel', 'bike', 'star'].forEach((kind, i) => { const [pp, ppaint] = K.photoArt({ w: 1.25, h: 1.45, kind }); const m = makeCard(pp, { paint: ppaint, paper: H.paper, seed: 71 + i, pxPerUnit: 110, folds: [] }); m.position.set(2.8 + i * 1.85, 7.55 - Math.sin((i + 0.5) / 4 * Math.PI) * 0.45, 0.2); m.rotation.z = (i - 1.5) * 0.06; backWall.pivot.children[0].add(m); });

  // ---- furniture ---------------------------------------------------------------------------------------------------
  const woodP = (c) => (P) => { base(P, c, { k: 0.1 }); P.marks('hatch', { color: shade(c, -0.3), alpha: 0.3, size: 0.05, angle: 1.55, width: 1.2 }); P.innerShade(shade(c, -0.6), { alpha: 0.3, blurPx: 6 }); };
  const bedNode = K.makeBed(H, { machine: false, seed: 400, ppu: 80 });
  const BED = [-6.2, -3.6];
  const bed = popup(null, null, { node: bedNode, height: 3, x: BED[0], z: BED[1] + 2.2, yaw: 0, level: true });
  // nightstand (a box), its lamp (glowing shade), the alarm clock
  const box = (w, d, h, paint, seed) => { const n = prismFold([[-w / 2, 0], [w / 2, 0], [w / 2, -d], [-w / 2, -d]], { h, roof: 'flat', paper: H.paper, seed, paints: { wall: paint, roof: paint }, print: { pxPerUnit: 70 } }); n.userData.follow(1); return n; };
  const NS = [-9.6, -5.9];
  const nsNode = box(1.9, 1.6, 2.0, woodP(shade(C.wood, 0.08)), 410);
  popup(null, null, { node: nsNode, height: 2, x: NS[0], z: NS[1] + 0.8, level: true });
  const onTop = (node, top, x, z, o = {}) => { const h = popup(o.pts || null, o.paint || null, { node: o.pts ? null : node, parent: top, x, z, yaw: o.yaw || 0, order: 0, level: true, height: o.height || 2, res: o.res || 3 }); h.extraDelay = 0.45; return h; };
  const tableLamp = (h = 2.1, shadeCol = C.shade, baseCol = '#5a8a8a') => P2.drawnPiece((g, ink) => { g.fillStyle = ink(baseCol); D.rect(g, -0.4, 0, 0.8, 0.18, 0.06); D.rect(g, -0.08, 0.1, 0.16, h * 0.55); D.ell(g, 0, h * 0.3, 0.32, 0.3);
    g.fillStyle = ink(shadeCol); D.poly(g, [[-0.75, h * 0.55], [0.75, h * 0.55], [0.45, h], [-0.45, h]]); g.fillStyle = ink(shade(shadeCol, -0.2), 'print'); D.rect(g, -0.75, h * 0.55, 1.5, 0.08); }, { w: 1.6, h: h + 0.05, name: 'lamp' });
  const glowShade = (art, h = 2.1) => [art[0], (P) => { art[1](P); P.glow((g) => { g.beginPath(); g.moveTo(-0.75, h * 0.55); g.lineTo(0.75, h * 0.55); g.lineTo(0.45, h); g.lineTo(-0.45, h); g.closePath(); g.fill(); }); }];
  const bedLamp = makeCard(...[glowShade(tableLamp())].map(([p]) => p), { paint: glowShade(tableLamp())[1], paper: H.paper, seed: 420, pxPerUnit: 110, back: 'mirror', glow: 1.6 });
  const lampG = new THREE.Group(); lampG.add(bedLamp); bedLamp.rotation.y = 0.5; onTop(lampG, nsNode.userData.top, -0.35, 0.2);
  H.lamp(NS[0] - 0.3, 3.6, NS[1] + 0.8, 1.0, 12);
  const alarm = new THREE.Group(); alarm.rotation.y = 0.35;
  { const [ap, apaint] = K.clockFaceArt(0.42, { rim: '#c8452d', numerals: false }); const face = makeCard(ap, { paint: apaint, paper: H.paper, seed: 430, pxPerUnit: 200, folds: [], contact: null }); face.position.y = 0.55; alarm.add(face);
    for (const sx of [-1, 1]) { const b = makeCard(P2.shape.ngon(10, 0.17).map(([x, y]) => [x, y]), { paint: (P) => base(P, '#e8c25a'), paper: H.paper, seed: 431 + sx, pxPerUnit: 200, folds: [], contact: null }); b.position.set(sx * 0.3, 0.98, -0.02); alarm.add(b); }
    for (const sx of [-1, 1]) { const l = makeCard(K.rectPts(0.07, 0.2), { paint: (P) => base(P, '#3a2a2a'), paper: H.paper, seed: 434 + sx, pxPerUnit: 120, folds: [] }); l.position.set(sx * 0.25, 0, -0.03); alarm.add(l); } }
  const alarmHands = [[0.22, 0.05], [0.32, 0.035]].map(([Lh, w], k) => { const p = new THREE.Group(); p.position.set(0, 0.55, 0.05 + k * 0.02); alarm.add(p); const [hp, hpaint] = K.handArt(Lh, { w }); p.add(makeCard(hp, { paint: hpaint, paper: H.paper, seed: 440 + k, pxPerUnit: 300, folds: [], contact: null, thickness: 0.02 })); return p; });
  { const ag = new THREE.Group(); ag.add(alarm); onTop(ag, nsNode.userData.top, 0.5, 0.35, { height: 1.2 }); }
  // the desk against the back wall, its lamp, the mug, books; a chair
  const DESK = [6.2, -6.3];
  const deskNode = box(5.0, 2.4, 2.7, woodP(C.wood), 450);
  popup(null, null, { node: deskNode, height: 2.7, x: DESK[0], z: DESK[1] + 1.2, level: true });
  const deskLamp = makeCard(glowShade(tableLamp(2.3, '#f3e2b0', '#3f7a78'), 2.3)[0], { paint: glowShade(tableLamp(2.3, '#f3e2b0', '#3f7a78'), 2.3)[1], paper: H.paper, seed: 460, pxPerUnit: 110, back: 'mirror', glow: 1.6 });
  const dlG = new THREE.Group(); dlG.add(deskLamp); deskLamp.rotation.y = -0.4; onTop(dlG, deskNode.userData.top, 1.6, -0.3);
  H.lamp(DESK[0] + 1.4, 4.3, DESK[1] + 0.6, 1.0, 12);
  const mug = makeCard(P2.drawnPiece((g, ink) => { g.fillStyle = ink('#e8dcc0'); D.rect(g, -0.3, 0, 0.6, 0.7, 0.1); g.fillStyle = ink('#e8dcc0'); D.ell(g, 0.36, 0.38, 0.18, 0.2); g.fillStyle = ink('#c8452d', 'print'); D.rect(g, -0.3, 0.3, 0.6, 0.1); }, { w: 1.0, h: 0.75, name: 'mug' })[0], { paint: P2.drawnPiece((g, ink) => { g.fillStyle = ink('#e8dcc0'); D.rect(g, -0.3, 0, 0.6, 0.7, 0.1); g.fillStyle = ink('#e8dcc0'); D.ell(g, 0.36, 0.38, 0.18, 0.2); g.fillStyle = ink('#c8452d', 'print'); D.rect(g, -0.3, 0.3, 0.6, 0.1); }, { w: 1.0, h: 0.75, name: 'mug' })[1], paper: H.paper, seed: 470, pxPerUnit: 160, back: 'mirror' });
  { const mg = new THREE.Group(); mg.add(mug); mug.rotation.y = 0.3; onTop(mg, deskNode.userData.top, -1.2, 0.2, { height: 0.8 }); }
  const books = makeCard(...[P2.drawnPiece((g, ink) => { ['#c8452d', '#3f6a8a', '#d8a84a', '#5a7a5a'].forEach((c, i) => { g.fillStyle = ink(c); D.rect(g, -0.7, i * 0.28, 1.4 - (i % 2) * 0.2, 0.26, 0.04); }); }, { w: 1.5, h: 1.2, name: 'books' })].map((a) => a[0]), { paint: P2.drawnPiece((g, ink) => { ['#c8452d', '#3f6a8a', '#d8a84a', '#5a7a5a'].forEach((c, i) => { g.fillStyle = ink(c); D.rect(g, -0.7, i * 0.28, 1.4 - (i % 2) * 0.2, 0.26, 0.04); }); }, { w: 1.5, h: 1.2, name: 'books' })[1], paper: H.paper, seed: 471, pxPerUnit: 120 });
  { const bg = new THREE.Group(); bg.add(books); onTop(bg, deskNode.userData.top, -0.2, -0.6, { height: 1.2 }); }
  const chair = popup(P2.fromDrawing((g) => { D.rect(g, -0.9, 1.4, 1.8, 0.22, 0.05); D.rect(g, -0.85, 0, 0.18, 3.2); D.rect(g, 0.67, 0, 0.18, 3.2); D.rect(g, -0.85, 2.3, 1.7, 0.2); D.rect(g, -0.85, 2.9, 1.7, 0.3, 0.08); D.rect(g, 0.67, 0, 0.18, 1.5); }, { w: 2, h: 3.3, name: 'chair' }), woodP('#9a6a48'), { x: DESK[0] - 0.4, z: DESK[1] + 3.3, yaw: Math.PI, cross: 'half', res: 1.4, level: true });
  // bookshelf on the side wall, a plant, star stickers
  const shelf = makeCard(K.rectPts(3.2, 4.6), { paint: (P) => { woodP(C.wood)(P); P.layer((g) => { const cols = ['#c8452d', '#3f6a8a', '#d8a84a', '#5a7a5a', '#7a4a62', '#e8dcc0']; for (let s = 0; s < 3; s++) for (let i = 0; i < 9; i++) { g.fillStyle = cols[(i * 3 + s) % 6]; D.rect(g, -1.4 + i * 0.3, 0.35 + s * 1.45, 0.26, 0.9 + ((i * 7 + s) % 3) * 0.12, 0.03); } }, '#c8452d', { depth: 0.6 }); }, paper: H.paper, seed: 480, pxPerUnit: 80 });
  { const sg = new THREE.Group(); sg.add(shelf); popup(null, null, { node: sg, height: 4.6, x: -XW + 0.35, z: 3.0, yaw: Math.PI / 2, level: true }); }
  popup(...K.bushArt(rnd, { w: 1.8, h: 2.0, col: '#4a7a5a', acc: ['#f3e2b0', '#e8b8c0'] }), { x: 9.4, z: -1.5, sway: 0.2, res: 1.6 });
  // the shoebox (a prism without a lid) and its lid on a hinge at the back edge
  const SB = [1.0, 1.2];
  const shoebox = box(2.4, 1.6, 1.0, (P) => { base(P, '#e8b8a0'); P.layer((g) => { g.fillStyle = '#c87a7a'; g.fillRect(P.box.x0 - 1, P.box.y0 + P.box.h * 0.35, P.box.w + 2, P.box.h * 0.3); }, '#c87a7a', { lip: 0.6 }); }, 490);
  const sbh = popup(null, null, { node: shoebox, height: 1, x: SB[0], z: SB[1] + 0.8, level: true, yaw: 0.15 });
  const lidPiv = new THREE.Group(); lidPiv.position.set(0, 1.0, -1.6); shoebox.add(lidPiv);
  const lid = makeCard(K.rectPts(2.6, 1.8), { paint: (P) => { base(P, '#e8b8a0'); P.layer((g) => { g.fillStyle = '#c87a7a'; D.rect(g, -0.6, 0.5, 1.2, 0.8, 0.1); }, '#c87a7a'); P.draw((g) => printText(g, '♡', 0, 0.75, 0.4, { color: '#f3e6c4', style: 'normal' })); }, paper: H.paper, seed: 495, pxPerUnit: 100, folds: ['bottom'], back: 'kraft' });
  lidPiv.add(lid);
  const setLid = (k) => { lidPiv.rotation.x = lerp(-0.62, Math.PI / 2 - 0.03, k); };   // k 0 = leaning open behind the box, 1 = closed over it
  // photographs on little stands round the box (they pop up one per beat)
  const PH = ['sea', 'wheel', 'bike', 'star', 'sea', 'wheel'];
  const photoHs = PH.map((kind, i) => {
    const a = -1.15 + i * (2.3 / (PH.length - 1)), r = 3.0, x = SB[0] + Math.sin(a) * r * 1.3, z = SB[1] - Math.cos(a) * r * 0.7 - 0.9 + (i % 2) * 0.35;
    const [pp, ppaint] = K.photoArt({ w: 1.7, h: 2.0, kind });
    return popup(pp, ppaint, { x, z, yaw: -a * 0.55, res: 2.0, level: true });
  });
  { const [pp, ppaint] = K.photoArt({ w: 1.7, h: 2.0, kind: 'tree' }); const h = popup(pp, ppaint, { x: SB[0], z: SB[1] - 0.15, yaw: 0, res: 5.0, level: true }); h.group.position.y = 0.55; photoHs.push(h); }
  // the blueprint on the floor and the little paper machine that will not stand
  const BP = [3.6, 3.2];
  const bpCard = makeCard(K.rectPts(5.2, 3.6), { paint: (P) => { P.gradient('#4a78b8', '#3a62a0', 0.5); P.felt(0.4); P.draw((g) => { g.strokeStyle = 'rgba(236,244,255,0.85)'; g.lineWidth = 0.05; g.strokeRect(-2.4, 0.2, 4.8, 3.2); for (let x = -2.4; x < 2.4; x += 0.4) { g.globalAlpha = 0.18; g.beginPath(); g.moveTo(x, 0.2); g.lineTo(x, 3.4); g.stroke(); } g.globalAlpha = 1; g.beginPath(); g.rect(-1.6, 1.1, 3.0, 0.9); g.stroke(); for (const cx of [-1.0, 0.9]) { g.beginPath(); g.arc(cx, 1.0, 0.45, 0, 7); g.stroke(); } g.beginPath(); g.arc(-1.5, 2.6, 0.55, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-1.5, 2.6); g.lineTo(-1.5, 3.0); g.moveTo(-1.5, 2.6); g.lineTo(-1.2, 2.6); g.stroke(); printText(g, 'TIME MACHINE  v.1', 0.3, 3.0, 0.22, { color: '#ecf4ff', style: 'normal' }); printText(g, '?', 1.7, 2.3, 0.5, { color: '#ecf4ff', style: 'normal' }); }); }, paper: H.paper, seed: 500, pxPerUnit: 120, folds: [], contact: null });
  bpCard.rotation.x = -Math.PI / 2; bpCard.rotation.z = 0.2; bpCard.position.set(BP[0], 0.04, BP[1] + 1.8); H.scene.add(bpCard);
  const machine = [
    [K.gearArt({ R: 0.7, n: 10 }), -1.4, 0.3], [K.clockFaceArt(0.65, { rim: '#6a4a7a', numerals: false }), 0.0, -0.4], [K.gearArt({ R: 0.5, n: 8, col: '#d8b46a' }), 1.3, 0.2],
    [[K.rectPts(1.6, 0.9), (P) => { base(P, '#5a68b0'); P.marks('dot', { color: '#f1c867', alpha: 0.8, size: 0.12, density: 0.5 }); }], -0.3, 0.7], [K.starArt(0.45, { standing: true }), 0.9, 0.9],
  ].map(([[pts, paint], dx, dz], i) => {
    const art = pts.some(([, y]) => y < -0.01) ? [pts.map(([x, y]) => [x, y + Math.max(...pts.map((p) => -p[1]))]), paint] : [pts, paint];
    return popup(art[0], art[1], { x: BP[0] + dx * 1.3, z: BP[1] + dz * 1.3, yaw: 0.2, scale: 1.6, res: 2.0, level: true });
  });
  // the people
  const dreamer = actor(H, 'dreamer', { x: 0, z: 0, yaw: 0 });

  // ---- life ----------------------------------------------------------------------------------------------------
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 31, wind: [0.2, 0.1], box: { w: 8, d: 8, h: 3 } });
  life.motes({ count: 30, colors: ['#f3e6c4', '#e8dcff'], size: [0.025, 0.045], speed: [0.05, 0.15], height: [0.5, 3] });
  life.puffs({ at: [{ object: mug, offset: [0, 0.85, 0] }], perEmitter: 3, life: 3.2, rise: 0.25, size: [0.03, 0.07], colors: ['#f3ece2'], day: 1, night: 1 });
  life.reset(H.target); H.onStep((t, dt) => life.update(dt, H.target)); H.onRestart(() => life.reset(H.target));

  // ---- common per-frame bits ------------------------------------------------------------------------------------------
  const cam = H.camera.position;
  const lampsOn = (bedK, deskK) => { bedLamp.userData.setGlow(1.8 * bedK); deskLamp.userData.setGlow(1.8 * deskK); if (H.lampLights[0]) H.lampLights[0].intensity = 5 * bedK; if (H.lampLights[1]) H.lampLights[1].intensity = 5 * deskK; };
  const skyTick = (T) => { lidPiv.visible = sbh.p > 0.75; hangIn(outMoon, T, rv.at(outMoon.x, outMoon.z) + 0.5, L1.get(outMoon), { L0: 2 }); for (const [i, o] of outside.entries()) { hangIn(o, T, rv.at(o.x, o.z) + 0.3, L1.get(o), { L0: 2 }); o.update(T, cam); o.card.userData.setGlow?.(1.0 + 0.8 * twinkle(T, i)); } outMoon.update(T, cam); };
  const tick = (T) => { alarmHands[1].rotation.z = -T * 0.4; alarmHands[0].rotation.z = -T * 0.035 - 0.7; };
  const L1 = new Map(); for (const o of [...outside, outMoon]) L1.set(o, o.len);
  let rv = null;
  const opening = (origin, flat = []) => {
    rv = sketchReveal(H, F, sheet, { at: frontAt({ origin, t0: F.FROM + 0.4, speed: { photos: 3.2, forget: 3.4, sleep: 5.5, awake: 2.8 }[PART], wobble: 0.5 }), cell: 2.8, flatOnly: [...flat, ...(PART === 'awake' ? machine : [])], ignore: PART === 'awake' ? [] : machine });
    at(F.FROM, () => { machine.forEach((h) => { h.reset(0); h.group.visible = false; }); bpCard.visible = PART === 'awake'; });
  };
  const sitFloor = POSE({ sit: 1, legs: [1.5, 1.45], arms: [0.5, 0.5], head: [0.2, 0] });
  const inBed = (head = [0, 0], arms = [0.1, 0.1]) => POSE({ lie: 1, arms, head });
  const seat = (bedOn) => { bedNode.userData.blanketPiv.position.y = 0.05 + (bedOn ? 0.92 : 0); };

  if (PART === 'photos') {
    opening([SB[0] - 2.5, SB[1] + 1.7], photoHs); at(F.FROM, () => { setLid(0); setCurtains(0); });
    photoHs.forEach((h, i) => at(72.75 + i * BAR / 4 + (i === photoHs.length - 1 ? BAR * 0.75 : 0), () => H.fold(h, true)));
    each((T) => {
      H.mixMood('room'); lampsOn(1, 0.8); skyTick(T); tick(T); setLid(0); setCurtains(0); seat(false);
      dreamer.place(SB[0] - 2.5, SB[1] + 1.7, 2.3);
      dreamer.pose(track([[71.9, sitFloor], [74, POSE({ ...sitFloor, head: [0.25, -0.3] })], [76, POSE({ ...sitFloor, head: [0.15, 0.3], arms: [0.9, 0.5] })], [77.5, POSE({ ...sitFloor, head: [0.3, 0.05], arms: [1.0, 1.0] })]])(T));
    });
    const tgtP = [SB[0], 0.55 + 1.24, SB[1] - 0.15];
    F.camera(cameraRig([
      { t0: 71.94, t1: 77.38, a: { tgt: [SB[0] - 0.2, 1.3, SB[1] + 0.4], az: -24, pitch: 40, dist: 14 }, b: { tgt: [SB[0], 1.3, SB[1]], az: 14, pitch: 34, dist: 12.5 }, ease: 'sine', focus: [SB[0] - 0.2, 1.4, SB[1] + 0.4], lens: { focusBand: 0.32, ramp: 0.3, maxBlur: 17 } },
      { t0: 77.38, t1: 80.0, path: (e) => ({ tgt: lerp3([SB[0], 1.3, SB[1]], tgtP, sstep(0, 0.6, e)), az: lerp(14, 0, sstep(0, 0.7, e)), pitch: lerp(34, 5, e), dist: lerp(12.5, 3.05, e) }), ease: 'inq', focus: tgtP, lens: { focusBand: 0.3, ramp: 0.3, maxBlur: 18 } },
    ], { fov: 28 }));
  } else if (PART === 'forget') {
    opening([SB[0] - 0.6, SB[1] + 2.4]);
    photoHs.slice().reverse().forEach((h, i) => at(90.6 + i * 0.3, () => H.fold(h, false)));
    each((T) => {
      const off = sstep(94.9, 95.1, T);
      H.mixMood('room', 'dark', off); lampsOn(1 - off, 0.8 * (1 - off)); skyTick(T); tick(T); setCurtains(0); seat(false);
      setLid(sstep(92.8, 93.6, T));
      const walk = sstep(93.9, 94.7, T), px = lerp(SB[0] - 0.6, NS[0] + 1.6, walk), pz = lerp(SB[1] + 2.4, NS[1] + 2.2, walk);
      dreamer.place(px, pz, walk > 0 && walk < 1 ? Math.atan2(NS[0] + 1.6 - SB[0], NS[1] + 2.2 - SB[1] - 2.4) : walk >= 1 ? -2.4 : Math.PI);
      if (walk > 0 && walk < 1) dreamer.stride(walk * 5.6, 1);
      else dreamer.pose(track([[89.36, POSE({ lean: 0.2, head: [0.4, 0], arms: [0.3, 0.3] })], [92.4, POSE({ lean: 0.2, head: [0.45, 0.1], arms: [0.3, 0.3] })], [92.9, POSE({ lean: 0.55, arms: [1.1, 1.1], head: [0.3, 0] })], [93.6, POSE({ lean: 0.4, arms: [0.8, 0.8], head: [0.2, 0] })], [94.7, POSE({ arms: [0.2, 0.2] })], [94.85, POSE({ arms: [0.3, 1.3], head: [0.1, 0] })], [95.3, POSE({ arms: [0.2, 0.4], head: [0.25, 0] })]])(T));
    });
    F.camera(cameraRig([
      { t0: 89.36, t1: 93.9, a: { tgt: [SB[0] - 0.4, 1.2, SB[1] + 0.8], az: -62, pitch: 44, dist: 13 }, b: { tgt: [SB[0] - 0.2, 1.0, SB[1] + 0.6], az: -40, pitch: 50, dist: 10.5 }, ease: 'sine', lens: { focusBand: 0.3, ramp: 0.3, maxBlur: 17 } },
      { t0: 93.9, t1: 96, a: { tgt: [-2, 2.2, -2], az: 34, pitch: 30, dist: 20 }, b: { tgt: [-4, 2.4, -3], az: 26, pitch: 26, dist: 18 }, ease: 'sine', focus: (T) => [dreamer.x, 2.0, dreamer.z], lens: { focusBand: 0.34, ramp: 0.3, maxBlur: 16 } },
    ], { fov: 28 }));
  } else if (PART === 'sleep') {
    opening([BED[0], BED[1]], [...photoHs, dreamer.h]);
    const _f = new THREE.Vector3();
    each((T) => {
      const off = sstep(119.4, 119.6, T);
      H.mixMood('room', 'dark', off); lampsOn(1 - off * 0.8, 0); skyTick(T); tick(T); setLid(1); setCurtains(0); seat(true);
      // lying in bed: the dreamer's own pop-up stays folded flat (on the back), riding the deck as the bed stands up
      bedNode.userData.footSeat.updateWorldMatrix(true, false); _f.set(0, 0, 0).applyMatrix4(bedNode.userData.footSeat.matrixWorld);
      dreamer.h.group.position.set(_f.x, _f.y + 0.62, _f.z); dreamer.h.group.rotation.y = 0;
      dreamer.pose(track([[118.3, POSE({ head: [0, 0.2], arms: [0.1, 0.1] })], [118.9, POSE({ head: [0, -0.6], arms: [0.1, 0.1], spread: [1.3, 0] })], [119.5, POSE({ head: [0, -0.6], arms: [0.2, 0.1], spread: [1.4, 0] })], [120.2, POSE({ head: [0, -0.2], arms: [0.1, 0.1] })], [121.4, POSE({ head: [0, 0.5], arms: [0.1, 0.1] })]])(T));
    });
    F.camera(cameraRig([{ t0: 118.32, t1: 122.6, a: { tgt: [BED[0], 1.8, BED[1] - 0.6], az: 40, pitch: 38, dist: 12.5 }, b: { tgt: [BED[0], 1.6, BED[1] - 0.8], az: 18, pitch: 66, dist: 9.5 }, ease: 'sine', lens: { focusBand: 0.3, ramp: 0.3, maxBlur: 18 } }], { fov: 28 }));
  } else {
    // ======== awake ========
    machine.forEach((h, i) => at(152.65 + i * BAR / 2, () => H.fold(h, true)));
    machine.slice().reverse().forEach((h, i) => at(156.3 + i * 0.22, () => H.fold(h, false)));
    const CH = [DESK[0] - 0.4, DESK[1] + 2.9], WINAT = [WIN.x + 0.3, ZB + 2.6], BPAT = [BP[0] - 1.2, BP[1] + 4.3];
    opening([CH[0], CH[1]], photoHs);
    const route = (T) => {                     // [x, z, yaw, walking]
      const legs = [[146.4, 148.4, CH, WINAT], [151.8, 152.6, WINAT, BPAT], [158.9, 160.9, BPAT, WINAT]];
      for (const [t0, t1, a, b] of legs) if (T >= t0 && T < t1) { const u = sstep(t0, t1, T); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[0] - a[0], b[1] - a[1]), (T - t0) * 2.6]; }
      if (T < 146.4) return [CH[0], CH[1], Math.PI, null];
      if (T < 151.8) return [WINAT[0], WINAT[1], Math.PI, null];
      if (T < 158.9) return [BPAT[0], BPAT[1], Math.PI - 0.2, null];
      return [WINAT[0], WINAT[1], Math.PI, null];
    };
    const poseAt = track([
      [141.9, POSE({ legs: [0.95, 0.9], arms: [1.1, 1.0], lean: 0.25, head: [0.25, 0], y: 0.26 })], [142.9, POSE({ legs: [0.95, 0.9], arms: [1.1, 1.0], lean: 0.4, head: [0.75, 0], y: 0.26 })],
      [143.2, POSE({ legs: [0.95, 0.9], arms: [1.1, 1.0], lean: 0.15, head: [-0.2, 0], y: 0.26 })], [144.6, POSE({ legs: [0.95, 0.9], arms: [1.2, 1.4], lean: 0.45, head: [0.8, 0.1], y: 0.26 })],
      [145.0, POSE({ legs: [0.95, 0.9], arms: [0.9, 0.9], lean: 0.1, head: [-0.3, -0.2], y: 0.26 })], [146.3, POSE({ arms: [0.2, 0.2] })],
      [148.5, POSE({ arms: [0.2, 0.2], head: [-0.25, 0] })], [150.2, POSE({ arms: [0.2, 0.2], head: [-0.35, 0.1] })], [150.6, POSE({ arms: [1.3, 1.3], spread: [0.9, 0.9], head: [-0.1, 0] })], [151.6, POSE({ arms: [1.2, 1.2], spread: [0.1, 0.1], head: [0.2, 0] })],
      [152.7, POSE({ sit: 1, legs: [1.5, 1.45], arms: [0.6, 0.6], head: [0.35, 0] })], [155.6, POSE({ sit: 1, legs: [1.5, 1.45], arms: [0.9, 0.7], head: [0.25, 0.2], lean: 0.1 })],
      [156.6, POSE({ sit: 1, legs: [1.5, 1.45], arms: [0.3, 0.3], head: [0.6, 0], lean: 0.35 })], [158.6, POSE({ sit: 1, legs: [1.5, 1.45], arms: [0.3, 0.3], head: [0.55, 0], lean: 0.35 })],
      [158.9, POSE({ arms: [0.2, 0.2] })], [160.9, POSE({ arms: [0.2, 0.2], head: [-0.1, 0] })], [161.4, POSE({ arms: [1.25, 1.25], spread: [0.1, 0.1] })], [162.6, POSE({ arms: [1.2, 1.2], spread: [1.0, 1.0], head: [-0.2, 0] })],
      [164.0, POSE({ arms: [0.4, 0.4], head: [-0.25, 0] })],
    ]);
    each((T) => {
      const kD = sstep(158.6, 166, T);
      H.mixMood('room', 'dawn', kD); lampsOn(0, 1 - kD * 0.8); skyTick(T); tick(T); setLid(1); seat(false);
      setCurtains(T < 150.4 ? 0 : T < 161.4 ? sstep(150.4, 151.6, T) : 1 - sstep(161.4, 162.6, T));
      const [x, z, yaw, w] = route(T); dreamer.place(x, z, yaw);
      if (w !== null) dreamer.stride(w, 1); else dreamer.pose(poseAt(T));
      // the sky outside the window warms at dawn
      sky.userData.setGlow?.(lerp(0.9, 1.6, kD));
    });
    F.camera(cameraRig([
      { t0: 141.95, t1: 146.16, a: { tgt: [CH[0], 2.4, CH[1] - 1.0], az: 98, pitch: 42, dist: 12.5 }, b: { tgt: [CH[0], 2.9, CH[1] - 1.0], az: 80, pitch: 26, dist: 9.5 }, ease: 'sine', focus: [CH[0], 3.2, CH[1] - 0.4], lens: { focusBand: 0.3, ramp: 0.28, maxBlur: 18 } },
      { t0: 146.16, t1: 152.4, a: { tgt: [WIN.x + 1.2, 4.2, ZB + 2.4], az: 24, pitch: 16, dist: 15 }, b: { tgt: [WIN.x + 0.3, 4.6, ZB + 1.8], az: 8, pitch: 13, dist: 11.5 }, ease: 'sine', focus: (T) => [dreamer.x, 3.0, dreamer.z], lens: { focusBand: 0.32, ramp: 0.3, maxBlur: 18 } },
      { t0: 152.4, t1: 158.48, a: { tgt: [BP[0], 1.0, BP[1] + 1.6], az: 40, pitch: 36, dist: 13 }, b: { tgt: [BP[0] - 0.4, 1.0, BP[1] + 2.0], az: 18, pitch: 32, dist: 11 }, ease: 'sine', focus: [BP[0], 0.6, BP[1] + 1.8], lens: { focusBand: 0.32, ramp: 0.3, maxBlur: 17 } },
      { t0: 158.48, t1: 166.7, a: { tgt: [WIN.x + 0.6, 3.8, ZB + 4], az: 30, pitch: 24, dist: 20 }, b: { tgt: [WIN.x, 5.0, ZB + 0.5], az: 2, pitch: 6, dist: 7.5 }, ease: 'inout', focus: (T) => (T < 162.6 ? [dreamer.x, 3.0, dreamer.z] : [WIN.x, 5.0, ZB]), lens: { focusBand: 0.32, ramp: 0.3, maxBlur: 18 } },
    ], { fov: 28 }));
  }
  window.__dbg = { dreamer, photoHs, machine };
  H.start();
}
