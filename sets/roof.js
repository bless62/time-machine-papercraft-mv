/*
 * SECTION 1 · THE ROOF AT NIGHT (0 - 47.60 s, storyboard v5 scenes 1-9). Present time, cool blue night.
 * After they broke up, he finds their photo in a box in his attic, climbs onto the roof where they used to watch the
 * stars, waits through the nights, catches a falling star and wishes; for a moment the street turns gold into the fair
 * of their first date; constellations draw their memories; the town sleeps in its open dollhouses and only his attic
 * stays lit. Ends pushing into the photo on his knees (the cut into section 2, the station).
 *
 * LAYOUT  his house at the origin, front (+z) toward the camera: a closed ground floor and an attic open at the front
 *         like a dollhouse, a roof deck on top (blanket, cushions, weathervane, a light string, calendar, tea, jars) with
 *         a hatch above a ladder. The street and a round plaza in front (+z, where the fair appears). A row of four
 *         dollhouses to the left (-x). A meadow trail from the back-right corner of the roof to the lone tree on its hill
 *         (back right). Far hills, the sky flat, and the moon and the constellations on sticks behind the hills.
 * SCALE   he is 3.6 tall; most shots 24-40 away (20-30 % of the frame), wider only to open.
 */
import { createHarness, MOODS } from '../harness.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { P2, THREE, film, cameraRig, track, POSE, shade, base, sstep, lerp, lerp3, clamp01, twinkle, lift, hangIn, starPts, circlePts, crescentPts, printText } from '../mv/core.js';
import * as K from '../mv/props.js';
import { solidWorld } from '../mv/solid.js';
import { actor, walkPlan } from '../mv/doll.js';
import { sketchReveal, frontAt } from '../mv/reveal.js';
import { building, gable, F } from '../mv/town.js';
import { D, card, withGlow, rect, seg, starAt, plainP, wallpaperP, boardsP, facadeP, roomBox, put, lay, goldify, bird, lightStringArt, cardboardBox, ladderArt, photoArt, tableLampArt, nightWindowArt, shelfArt, scarfArt } from '../mv/kit.js';

const PI = Math.PI;

export default async function roof(ctx) {
  // ---- light: night (a touch more colour than before), the gold of a memory ------------------------------------------
  const moods = {
    ...MOODS,
    night: { key: '#e6ebfa', ki: 2.2, dir: [-0.7, 0.9, 0.55], fill: '#a9b6dc', fi: 1.2, sky: '#5f6fb0', skyG: '#3d4160', si: 0.9, leak: '#4b57a0', wrap: 0.4, glow: 1.5, lamp: 4.5,
      post: { exposure: 1.06, tint: [0.99, 0.99, 1.03], saturation: 1.1, contrast: 1.02, haze: '#3f4b86', hazeStart: 90, hazeEnd: 260, hazeAmount: 0.3, vignette: 0.07, vignetteColor: '#191c45', shadowTint: '#2f3a78', shadowLift: 0.07, aoTint: '#2f3a78' } },
    golden: { key: '#ffd9ae', ki: 3.0, dir: [-0.8, 0.6, 0.5], fill: '#e0c8c0', fi: 1.05, sky: '#f4dcc0', skyG: '#9a7f78', si: 0.55, leak: '#b0744e', glow: 1.0, lamp: 3,
      post: { exposure: 0.98, tint: [1.04, 0.99, 0.94], saturation: 1.14, contrast: 1.0, haze: '#e8c39a', hazeStart: 70, hazeEnd: 220, hazeAmount: 0.3, vignette: 0.06, vignetteColor: '#4a2c18', shadowTint: '#6a3f22', aoTint: '#7a5236' } },
  };
  const H = createHarness({ bounds: { x0: -86, x1: 86, z0: -98, z1: 58 }, ground: '#5e70ae', stock: '#fbfaf9',
    view: { pitch: 40, dist: 50, target: [0, 2, 0], fov: 42 }, light: { keyDir: [-0.7, 0.9, 0.55], shadowExtent: 80, distance: 160, mapSize: 4096, leak: '#4b57a0' },
    lens: { focusBand: 0.34, ramp: 0.3, maxBlur: 16, greenDesat: 0, aoTint: '#2f3a78', haze: '#36407a' }, moods, mood: 'night', autoOpen: false, roam: true, crossTurn: 40 });
  const F = film(H, ctx);
  const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: 1, ...o });
  const C = { ground: '#5e70ae', wash: ['#5669a8', '#6476b2', '#596da9', '#6a7cb5', '#5266a3'], street: '#eeeef6', streetEdge: '#c7cbe2', plaza: '#e8e7f2',
    meadow: '#6f86b3', trail: '#d9e2f3', crowns: ['#3d5a96', '#365f86', '#47699a', '#3c4f8c'], leafAcc: [['#9fd0d8', '#f0dfae'], ['#b6e0cf', '#f6cbd6'], ['#c4def4', '#f2e6bd'], ['#a9cde6', '#f6d4e2']],
    trunk: '#3f3a5e', bush: ['#40679c', '#3f7590', '#4f5fa2'], tuft: '#4f74a6', rock: '#aab4d4' };

  // ---- the plan ---------------------------------------------------------------------------------------------------
  const HW = 5.2, HD = 4.4, H1 = 3.4, H2 = 3.0, ATTIC_Y = H1 + 0.08, ROOF_Y = ATTIC_Y - 0.03 + H2 + 0.06;
  const PLAZA = [0, 17, 10];                                                   // the town spread out: room between things
  const TREE = [32.5, -47];
  const CORNER = [2.3, -2.0];                                                  // the roof's back-right corner, toward the tree
  const U = (() => { const dx = TREE[0] - CORNER[0], dz = TREE[1] - CORNER[1], L = Math.hypot(dx, dz); return [dx / L, dz / L]; })();
  const along = (s) => [CORNER[0] + U[0] * s, CORNER[1] + U[1] * s];
  const TRAIL = [along(6.5), along(14), along(22), along(30), along(Math.hypot(TREE[0] - CORNER[0], TREE[1] - CORNER[1]) - 2.5)];
  const trail = P2.pathLine(TRAIL);
  const DOLLS = [[-12, 3.2], [-21, 1.6], [-30, 0], [-39, -1.6]];      // the dollhouse row, fronts toward the camera of scene 9
  const DOLL_YAW = 0.24;
  const street = P2.pathLine([[-80, 17.5], [-40, 17], [-11, 17], [11, 17], [40, 16.5], [80, 17]]);
  const lane = P2.pathLine([[-50, 5.5], [-36, 5.8], [-21, 7.2], [-8, 10.5], [-3, 15]]);
  const keep = [[0, 0, 5.2], [PLAZA[0], PLAZA[1], PLAZA[2] + 1], [TREE[0], TREE[1], 6], ...DOLLS.map(([x, z]) => [x, z, 3.6])];
  const free = (x, z, m = 0) => street.dist(x, z) > 3 + m && lane.dist(x, z) > 2.2 + m && trail.dist(x, z) > 2.6 + m && keep.every(([kx, kz, r]) => Math.hypot(x - kx, z - kz) > r + m);

  // ---- the printed ground ------------------------------------------------------------------------------------------
  const meadowPoly = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * PI * 2; return [21 + Math.cos(a) * 23 * (1 + 0.07 * Math.sin(a * 5)), -30 + Math.sin(a) * 27 * (1 + 0.06 * Math.sin(a * 3 + 1))]; });
  const sheet = H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, drifts }) => {
    washes(C.wash);
    torn(meadowPoly, 'rgba(111,134,179,0.8)', 'rgba(230,236,250,0.4)');
    const ring = (cx, cz, r) => Array.from({ length: 44 }, (_, i) => { const a = i / 44 * PI * 2; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });
    torn(bandOf(street.pts, 2.2), C.streetEdge); torn(bandOf(street.pts, 1.8), C.street);
    torn(bandOf(lane.pts, 1.4), C.streetEdge); torn(bandOf(lane.pts, 1.1), C.street);
    torn(ring(PLAZA[0], PLAZA[1], PLAZA[2] + 0.5), C.streetEdge); torn(ring(PLAZA[0], PLAZA[1], PLAZA[2]), C.plaza);
    torn(bandOf(trail.pts, 0.8), 'rgba(217,226,243,0.75)', 'rgba(255,255,255,0.3)');
    for (const [x, z] of [[0, 0], ...DOLLS]) torn(ring(x, z, 4.8), 'rgba(80,104,160,0.55)', 'rgba(230,236,250,0.3)');   // little gardens
    const stone = (x, z, s) => { g.fillStyle = [shade(C.street, -0.1), shade(C.street, 0.04), shade(C.street, -0.2)][Math.floor(rnd() * 3)]; g.beginPath(); g.ellipse(X(x), Z(z), s * ppu, s * 0.7 * ppu, rnd() * 3, 0, 7); g.fill(); };
    for (let r = 1; r < PLAZA[2]; r += 0.75) for (let a = 0; a < PI * 2; a += 0.5 / r) stone(PLAZA[0] + Math.cos(a) * r, PLAZA[1] + Math.sin(a) * r, 0.19 + rnd() * 0.06);
    for (const pts of [street.pts, lane.pts]) for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 24; k++) { const t = rnd(), x = lerp(pts[i][0], pts[i + 1][0], t), z = lerp(pts[i][1], pts[i + 1][1], t); stone(x + (rnd() - 0.5) * 2.6, z + (rnd() - 0.5) * 2.2, 0.16 + rnd() * 0.07); }
    drifts((x, y) => { const t = rnd();
      if (t < 0.7) { g.strokeStyle = `rgba(${rnd() < 0.5 ? '150,170,215' : '120,142,196'},0.75)`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 5 - rnd() * 5); g.stroke(); }
      else { g.fillStyle = ['#f3ecd2', '#f2c9d6', '#cfe0f6'][Math.floor(rnd() * 3)]; for (let q = 0; q < 5; q++) { const a = q / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(a) * 2.2, y + Math.sin(a) * 2.2, 1.6, 0, 7); g.fill(); } } }, { n: 15000 });
  });

  // ---- 1. his house: ground floor, the open attic, the roof deck ----------------------------------------------------------
  const house = new THREE.Group();
  const ground1 = roomBox(H, { w: HW, d: HD, h: H1, openFront: false, roofDeck: false, inside: plainP('#d9d2c8'),
    outside: facadeP('#f4e7d4', { trim: '#ffffff', wins: [[-1.2, 1.2, 0.9, 1.1], [1.2, 1.2, 0.9, 1.1]], shutter: '#5ea6a0' }),
    front: facadeP('#f4e7d4', { trim: '#ffffff', wins: [[-1.4, 1.3, 1.0, 1.2], [1.6, 1.3, 1.0, 1.2]], door: [0.1, 1.0, 2.1], doorCol: '#e0766a', shutter: '#5ea6a0' }) });
  house.add(ground1.node);
  const attic = roomBox(H, { w: HW, d: HD, h: H2, front: false, hatch: [-1.55, -1.5, 0.9], inside: wallpaperP('#cfdaf2', '#f6f0d8'), floor: boardsP('#c99a72'),
    outside: facadeP('#f0d9cf', { trim: '#ffffff', wins: [[0, 1.0, 1.0, 1.0, true]] }), roof: boardsP('#b8a690'), ceiling: plainP('#efe9e0') });
  attic.node.position.y = ATTIC_Y - 0.03; house.add(attic.node);
  // the attic: a shelf, her scarf on a hook, the round window, a lamp, a rug, the box of her things, the ladder up to the
  // hatch at the back left (it comes up inside the stair hut on the roof)
  const I = attic.inside;
  put(H, I, shelfArt({ w: 1.4, h: 2.2 }), { x: 1.75, z: -HD / 2 + 0.12 });
  put(H, I, nightWindowArt({ w: 1.1, h: 1.1, round: true }), { x: -0.35, y: 1.1, z: -HD / 2 + 0.06 });
  put(H, I, scarfArt(), { x: -HW / 2 + 0.06, y: 0.9, z: -0.8, ry: PI / 2 });
  const atticLamp = put(H, I, tableLampArt(), { x: 0.9, y: 0.55, z: 0.4 });
  put(H, I, [rect(0.8, 0.55), plainP('#9a7b66')], { x: 0.9, z: 0.4 });                                       // the stool under it
  lay(H, I, [circlePts(1.0, 28), (P) => { base(P, '#d77f86'); P.layer((g) => { g.fillStyle = '#f3d9a0'; D.ell(g, 0, 0, 0.7, 0.7); g.fillStyle = '#d77f86'; D.ell(g, 0, 0, 0.45, 0.45); }, '#f3d9a0'); }], { x: -0.6, z: 0.5 });
  const box = cardboardBox(H, { w: 0.85, d: 0.62, h: 0.5, label: 'CS' }); box.group.position.set(-0.78, 0, 0.68); box.group.rotation.y = -0.45; I.add(box.group);
  // what is in it: a bundle of her letters tied with a ribbon, a little plush star (he finds the photo under them)
  { const lt = card(H, [rect(0.42, 0.3, -0.21, -0.15), (P) => { base(P, '#f6efe0', { k: 0.04 }); P.layer((g) => { g.fillStyle = '#e9a9b2'; g.fillRect(-0.03, -0.15, 0.06, 0.3); g.fillRect(-0.21, -0.03, 0.42, 0.06); g.fillStyle = '#c9b8a0'; for (const y of [0.08, -0.09]) g.fillRect(-0.17, y, 0.1, 0.015); }, '#e9a9b2'); }], { ppu: 160 });
    lt.rotation.set(-PI / 2, 0, 0.35); lt.position.set(-0.08, 0.3, 0.06); box.group.add(lt);
    const ps = card(H, K.starArt(0.15, { col: '#f6d36a', inner: '#fff2c8' }), { ppu: 160 }); ps.position.set(0.2, 0.05, -0.14); box.group.add(ps); }
  put(H, I, ladderArt({ h: H2 + 0.5, w: 0.75 }), { x: -1.55, z: -1.88 });
  // the roof deck: a railing, the weathervane, the light string, plants
  const R = attic.top;
  for (const [x, z, ry, w] of [[0, -HD / 2 - 0.05, 0, HW], [-HW / 2 - 0.05, 0, PI / 2, HD], [HW / 2 + 0.05, 0, PI / 2, HD]]) put(H, R, K.fenceArt({ w, h: 0.75, n: Math.round(w * 1.6), wood: '#f2ede4' }), { x, z, ry });
  const vane = new THREE.Group(); vane.position.set(2.4, 0, -2.05); R.add(vane);
  put(H, vane, [rect(0.1, 2.3), plainP('#4a4560')], {});
  const vaneHead = new THREE.Group(); vaneHead.position.y = 2.25; vane.add(vaneHead);
  put(H, vaneHead, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#e9c46a'); D.poly(g, [[-0.6, 0], [0.4, 0], [0.55, 0.35], [0.35, 0.75], [0.1, 0.6], [-0.2, 0.75], [-0.7, 0.45]]); D.ell(g, 0.45, 0.62, 0.14, 0.14);
    g.fillStyle = ink('#e0766a'); D.poly(g, [[0.4, 0.78], [0.5, 0.95], [0.58, 0.76]]); seg(g, [-1.0, -0.1], [1.0, -0.1], 0.06); }, { w: 2.1, h: 1.1, name: 'rooster' }), { y: 0 });
  put(H, R, lightStringArt({ w: HW, h: 2.5, sag: 0.45, n: 11 }), { z: HD / 2 + 0.05 });
  for (const [x, z, c, s] of [[2.25, 1.75, '#f2c45a', 1], [1.0, 1.95, '#e0766a', 0.7]]) put(H, R, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#4f8a6a'); D.ell(g, 0, 0.8, 0.45, 0.4); D.ell(g, -0.25, 0.55, 0.25, 0.25); D.ell(g, 0.25, 0.6, 0.25, 0.25);
    g.fillStyle = ink(c, 'print'); for (const [a, b] of [[-0.2, 0.9], [0.15, 0.75], [0.05, 1.05]]) D.ell(g, a, b, 0.08, 0.08); g.fillStyle = ink('#c7785a'); D.poly(g, [[-0.3, 0], [0.3, 0], [0.38, 0.45], [-0.38, 0.45]]); }, { w: 1.0, h: 1.25, name: 'pot' }), { x, z }).scale.setScalar(s);
  // their stargazing bed, made up from the start: a low futon (a folded box) on the right of the deck, the plaid quilt
  // over its foot (its turned-back edge printed on it, so whoever lies on it lies on top), two pillows flat at the head
  // (the front): his blue one on the left, hers, pink with a star, on the right
  const plaid = (P) => { base(P, '#d9665a', { k: 0.05 }); P.layer((g) => { const { x0, x1, y0, y1 } = P.box; g.fillStyle = 'rgba(255,236,200,0.55)'; for (let x = x0 + 0.15; x < x1; x += 0.5) g.fillRect(x, y0, 0.14, y1 - y0); for (let y = y0 + 0.15; y < y1; y += 0.5) g.fillRect(x0, y, x1 - x0, 0.14); }, '#ffecc8', { depth: 0.4 }); };
  const FU = { x0: 0.1, x1: 2.05, z0: -1.25, z1: 1.05, h: 0.12 };                      // the futon on the deck (low: one easy step)
  const futon = new THREE.Group(); futon.position.set((FU.x0 + FU.x1) / 2, 0, (FU.z0 + FU.z1) / 2); R.add(futon);
  { const fw = FU.x1 - FU.x0, fd = FU.z1 - FU.z0;
    const ticking = (P) => { base(P, '#f3eee2', { k: 0.04 }); P.layer((g) => { const { x0, x1, y0, y1 } = P.box; g.fillStyle = '#a9b8dc'; for (let x = x0 + 0.1; x < x1; x += 0.26) g.fillRect(x, y0, 0.05, y1 - y0); }, '#a9b8dc', { depth: 0.3 }); };
    for (const [len, x, z, ry] of [[fw, 0, fd / 2, 0], [fw, 0, -fd / 2, PI], [fd, -fw / 2, 0, -PI / 2], [fd, fw / 2, 0, PI / 2]]) { const m = card(H, [rect(len, FU.h), ticking], { ppu: 90 }); m.position.set(x, 0, z); m.rotation.y = ry; futon.add(m); }
    const top = card(H, [rect(fw, fd, -fw / 2, -fd / 2), ticking], { ppu: 60 }); top.rotation.x = -PI / 2; top.position.y = FU.h; futon.add(top);
    // the quilt: over the foot two thirds, its edges hanging down the sides, the top edge turned back
    const qd = fd * 0.62, quilt = card(H, [rect(fw + 0.12, qd, -fw / 2 - 0.06, 0), (P) => { plaid(P); P.layer((g) => { const { x0, x1, y1 } = P.box; g.fillStyle = '#f6e7cf'; g.fillRect(x0, y1 - 0.3, x1 - x0, 0.3); g.fillStyle = '#d9665a'; g.fillRect(x0, y1 - 0.1, x1 - x0, 0.05); }, '#f6e7cf', { depth: 0.5 }); }], { ppu: 60 });
    quilt.rotation.x = -PI / 2; quilt.position.set(0, FU.h + 0.02, -fd / 2 - 0.04 + qd); futon.add(quilt);
    for (const sd of [-1, 1]) { const m = card(H, [rect(qd, FU.h - 0.03, -qd / 2, 0), plaid], { ppu: 60 }); m.position.set(sd * (fw / 2 + 0.07), 0.03, -fd / 2 - 0.04 + qd / 2); m.rotation.y = sd * PI / 2; futon.add(m); }
  }
  const pillow = (col, star) => P2.drawnPiece((g, ink) => { g.fillStyle = ink(col); D.rect(g, -0.55, 0, 1.1, 0.62, 0.24); if (star) { g.fillStyle = ink('#f6d36a'); starAt(g, 0, 0.31, 0.17); } else { g.fillStyle = ink(shade(col, 0.2), 'print'); D.rect(g, -0.4, 0.28, 0.8, 0.06); } }, { w: 1.15, h: 0.66, name: 'pillow' });
  const PILLOW = { me: FU.x0 + (FU.x1 - FU.x0) * 0.25, you: FU.x0 + (FU.x1 - FU.x0) * 0.75 };
  put(H, R, pillow('#6f8fd0', false), { x: PILLOW.me, y: FU.h + 0.02, z: FU.z1 - 0.05, rx: -PI / 2 }).scale.setScalar(0.7);   // lying flat at the head
  put(H, R, pillow('#f2a9b6', true), { x: PILLOW.you, y: FU.h + 0.02, z: FU.z1 - 0.05, rx: -PI / 2 }).scale.setScalar(0.7);
  // the stair hut over the hatch (back left): the ladder from the attic comes up inside it and he steps out of its door
  const HUT = { x0: -2.6, x1: -0.5, z0: -2.05, z1: -0.25, h: 2.6 };   // wide enough to lift his arms to the ladder inside
  const hut = new THREE.Group(); hut.position.set((HUT.x0 + HUT.x1) / 2, 0, (HUT.z0 + HUT.z1) / 2); R.add(hut);
  const hutDoor = new THREE.Group();
  { const hw = HUT.x1 - HUT.x0, hd = HUT.z1 - HUT.z0, H0 = HUT.h, DW = 1.0, DH = 2.3;   // a doorway he fits through, arms and all
    const wallP = facadeP('#f0d9cf', { trim: '#ffffff', bands: false }), sideP = facadeP('#f0d9cf', { trim: '#ffffff', bands: false, wins: [[0, 1.35, 0.5, 0.5, true]] });
    const wall = (pts, paint, x, z, ry, holes = null) => { const m = card(H, [pts, paint], { ppu: 70, back: 'kraft', holes }); m.position.set(x, 0, z); m.rotation.y = ry; hut.add(m); return m; };
    const slope = (len, hi, lo) => [[-len / 2, 0], [len / 2, 0], [len / 2, lo], [-len / 2, hi]];   // the shed roof falls to the back
    wall(rect(hw, H0 + 0.25), wallP, 0, hd / 2, 0, [rect(DW, DH, -DW / 2, 0)]);                       // the front, the doorway cut in it
    wall(rect(hw, H0 - 0.15), wallP, 0, -hd / 2, PI);
    wall(slope(hd, H0 - 0.15, H0 + 0.25), sideP, -hw / 2, 0, -PI / 2);
    wall(slope(hd, H0 + 0.25, H0 - 0.15), sideP, hw / 2, 0, PI / 2);
    const roofC = card(H, [rect(hw + 0.36, Math.hypot(hd + 0.3, 0.4), -(hw + 0.36) / 2, 0), boardsP('#7d6a8f')], { ppu: 60, back: 'kraft' });
    roofC.rotation.x = -PI / 2 - Math.atan2(0.4, hd + 0.3); roofC.position.set(0, H0 + 0.3, hd / 2 + 0.15); hut.add(roofC);
    // the door on its hinge at the doorway's left edge: it swings out to the left, toward the rail, clear of his way
    hutDoor.position.set(-DW / 2, 0.01, hd / 2 + 0.05); hut.add(hutDoor);
    const dm = card(H, [rect(DW, DH, 0, 0), (P) => { base(P, '#5ea6a0'); P.layer((g) => { g.fillStyle = shade('#5ea6a0', -0.15); D.rect(g, 0.12, 0.25, DW - 0.24, 0.8, 0.04); D.rect(g, 0.12, 1.25, DW - 0.24, 0.85, 0.04); g.fillStyle = '#f2c45a'; D.ell(g, DW - 0.14, 1.12, 0.05, 0.05); }, shade('#5ea6a0', -0.15)); }], { ppu: 90 });
    hutDoor.add(dm);
    const lampH = put(H, hut, withGlow(P2.drawnPiece((g, ink) => { g.fillStyle = ink('#4a4560'); D.rect(g, -0.05, 0.3, 0.1, 0.12); g.fillStyle = ink('#f6d79a'); D.rect(g, -0.13, 0, 0.26, 0.32, 0.06); }, { w: 0.3, h: 0.45, name: 'hut lamp' }), (g) => D.rect(g, -0.13, 0, 0.26, 0.32, 0.06)), { x: DW / 2 + 0.17, y: DH - 0.25, z: hd / 2 + 0.04, ppu: 160 });
    lampH.userData.setGlow?.(2.0);
  }
  const setDoor = (k) => { hutDoor.rotation.y = -1.9 * k; };   // 0 shut .. 1 swung wide open (outward, to the left)
  setDoor(0);
  // the calendar, the tea, the jars of paper stars (they pile up over the nights): the front left of the deck
  const cal = new THREE.Group(); cal.position.set(-1.0, 0, 1.35); cal.scale.setScalar(0.55); R.add(cal);
  put(H, cal, [rect(0.9, 1.0), plainP('#4a4560')], { rx: -0.15 });
  const pages = [];
  for (let i = 0; i < 6; i++) {
    const day = 14 + i, p = new THREE.Group(); p.position.set(0, 0.98, 0.05 + (5 - i) * 0.012); p.rotation.x = -0.15; cal.add(p);
    const pc = P2.drawnPiece((g, ink) => { g.fillStyle = ink('#fbf7ee'); D.rect(g, -0.4, -0.9, 0.8, 0.9, 0.03); g.fillStyle = ink('#e0766a', 'print'); D.rect(g, -0.4, -0.25, 0.8, 0.25);
      printText(g, String(day), 0, -0.75, 0.42, { color: '#3c3f63', style: 'normal', weight: 'bold' }); }, { w: 0.82, h: 0.92, name: 'page' });
    const m = card(H, pc, { ppu: 120 }); p.add(m); pages.push(p);
  }
  const cup = new THREE.Group(); cup.position.set(-1.0, 0, 0.95); cup.scale.setScalar(0.55); R.add(cup);
  put(H, cup, P2.drawnPiece((g, ink) => { g.fillStyle = ink('#f3efe6'); D.ell(g, 0, 0.04, 0.4, 0.06); D.poly(g, [[-0.26, 0.06], [0.26, 0.06], [0.3, 0.42], [-0.3, 0.42]]); D.ell(g, 0.34, 0.25, 0.1, 0.1);
    g.fillStyle = ink('#7fb08a', 'print'); D.rect(g, -0.28, 0.2, 0.56, 0.06); }, { w: 0.9, h: 0.5, name: 'cup' }), {});
  const steamAt = new THREE.Object3D(); steamAt.position.set(0, 0.5, 0); cup.add(steamAt);
  const jars = [[-1.8, 1.3], [-1.25, 1.75], [-2.2, 1.65], [-0.7, 1.95], [-0.1, 1.6]].map(([x, z], i) => {
    const p = new THREE.Group(); p.position.set(x, 0, z); R.add(p);
    put(H, p, withGlow(P2.drawnPiece((g, ink) => { g.fillStyle = ink('#bfe2ee'); D.rect(g, -0.28, 0, 0.56, 0.7, 0.12); g.fillStyle = ink('#8c6d5a'); D.rect(g, -0.22, 0.68, 0.44, 0.12, 0.03);
      for (let k = 0; k < 5; k++) { g.fillStyle = ink(['#f6d36a', '#f2a9b6', '#a8e0ff', '#c6f29a', '#f6b07a'][(k + i) % 5], 'print'); starAt(g, -0.14 + (k % 3) * 0.14, 0.15 + Math.floor(k / 3) * 0.2 + (k % 2) * 0.06, 0.08); } }, { w: 0.6, h: 0.82, name: 'jar' }),
      (g) => D.rect(g, -0.28, 0, 0.56, 0.68, 0.12), 0.6), {});
    p.scale.setScalar(0.6); p.rotation.x = -PI / 2; return p;
  });
  // three pigeons, two on the back railing and one on the hut's roof (they take off when the star falls)
  const pigeons = [[0.3, 0.85, -2.3], [1.1, 0.85, -2.32], [-1.25, HUT.h + 0.24, -0.45]].map(([x, y, z], i) => { const b = bird(H, { col: ['#7a7f98', '#8a8fa6', '#6c7190'][i], s: 0.55, seed: i }); b.group.position.set(x, y, z); b.group.rotation.y = i % 2 ? 0.4 : -0.3; R.add(b.group); b.home = [x, y, z]; return b; });
  const homeH = popup(null, null, { node: house, height: ROOF_Y + 2, x: 0, z: 0, yaw: 0, level: true });
  const houseGlowCards = [...ground1.cards, ...attic.cards];

  // ---- 2. the town round it: houses of different kinds, the dollhouse row, lamps, trees ------------------------------------
  let rnd = K.rnd(41);
  const roofs = ['#d9705f', '#6f86d6', '#3fb0a6', '#c977a6', '#e0a35a', '#8a7fd0'], walls = ['#fbf3e6', '#f9e3e3', '#e3eefb', '#f3e6c6', '#f4e8f6', '#e2f3ea'];
  const houses = [];
  const KINDS = ['cottage', 'balcony', 'townhouse', 'twin', 'modern', 'cottage', 'balcony', 'townhouse', 'bakery', 'cafe', 'florist', 'books', 'twin', 'modern'];
  const PALS = [{ wall: '#fbf3e6', roof: '#d9705f', accent: '#5ea6a0', door: '#e0766a' }, { wall: '#f9e3e3', roof: '#6f86d6', accent: '#c977a6', door: '#6f86d6' },
    { wall: '#c97a62', roof: '#4a4560', accent: '#e9c46a', door: '#3c3f63' }, { wall: '#f3e6c6', roof: '#3fb0a6', accent: '#e0766a', door: '#3fb0a6', wall2: '#e3eefb', roof2: '#c977a6' },
    { wall: '#eef1f6', roof: '#9a8a7a', accent: '#5ea6a0', door: '#3c3f63' }, { wall: '#f4e8f6', roof: '#8a7fd0', accent: '#7fb08a', door: '#c977a6' },
    { wall: '#e2f3ea', roof: '#e0a35a', accent: '#e0766a', door: '#e0a35a' }, { wall: '#b98a6a', roof: '#3c3f63', accent: '#f6d36a', door: '#5ea6a0' },
    { wall: '#fbf3e6', roof: '#d9705f', accent: '#e0766a', door: '#b07a58' }, { wall: '#e3eefb', roof: '#3fb0a6', accent: '#3fb0a6', door: '#3c3f63' },
    { wall: '#f9e3e3', roof: '#c977a6', accent: '#f2a9b6', door: '#7fb08a' }, { wall: '#2f6b5e', roof: '#e0a35a', accent: '#8a5a48', door: '#e9c46a', trim: '#f3e6c6' },
    { wall: '#f3e6c6', roof: '#6f86d6', accent: '#5ea6a0', door: '#e0766a', wall2: '#f9e3e3', roof2: '#3fb0a6' }, { wall: '#f6ead8', roof: '#8a7fd0', accent: '#e0766a', door: '#3c3f63' }];
  [[13.5, -1.4], [22.3, 4.7], [31.1, -3.4], [24.3, -13.5], [-9.5, -12.2], [-18.9, -17.6], [-3.4, -21.6], [-28.4, -11.5], [-16.2, 29.7], [12.2, 31.1], [-33.8, 25.7], [28.4, 27.0], [-51.3, 2.7], [40.5, 8.1],
   [17.6, -21.6], [-37.8, -16.2]].forEach(([x, z], i) => {
    const kind = i < 14 ? KINDS[i] : 'tower', b = building(H, x, z, kind, { seed: 300 + i * 17, pal: i < 14 ? PALS[i] : [{ wall: '#f3e6c6', roof: '#d9705f' }, { wall: '#e3eefb', roof: '#6f86d6' }][i - 14] });
    const yaw = Math.atan2(-x, -z) + (((i * 7) % 5) - 2) * 0.06;            // the front toward the middle of the town
    const h = popup(null, null, { node: b.node, height: b.height, x, z, yaw, level: true }); houses.push({ h, node: b.node, x, z });
  });
  // the dollhouses: four households asleep, each a house of its own outside and in (dollhouse() below); the camera passes
  // them from the far end and each front folds down as it comes
  const sleepers = [];
  const dollhouses = DOLLS.map(([x, z], i) => {
    const b = dollhouse(H, ['couple', 'family', 'elders', 'student'][i]);
    const h = popup(null, null, { node: b.rb.node, height: b.height, x, z, yaw: DOLL_YAW, level: true });
    sleepers.push({ ...b, h, i });
    return b.rb;
  });
  // lamps along the street, the lane and the trail to the tree (the trail ones light up as the star path passes)
  const LAMPS = [], trailLamps = [];
  for (const [x, z] of [[-18, 14.2], [-8, 13.6], [8, 13.6], [18, 14.2], [-30, 14.4], [30, 14], [-8, 21.6], [9, 21.8]]) { popup(...K.lampArt({ h: 3.8 }), { x, z, cross: true, res: 1.3 }); H.lamp(x, 3.4, z + 0.2, 0.9, 10); LAMPS.push([x, z]); }
  for (const s of [9, 17, 25]) { const [x, z] = along(s), x2 = x + U[1] * 1.9, z2 = z - U[0] * 1.9; popup(...K.lampArt({ h: 3.4 }), { x: x2, z: z2, cross: true, res: 1.3 }); H.lamp(x2, 3.0, z2, 0.7, 9); trailLamps.push([x2, z2, s]); }
  for (const [x, z, yaw] of [[-4.5, 23, 0.2], [5.5, 23.2, -0.2]]) popup(...K.benchArt({ wood: '#b07a58' }), { x, z, yaw, res: 1.3 });
  // the lone tree on its hill, with a rope swing (where they met)
  for (let k = 0; k < 3; k++) popup(...K.hillArt(rnd, { w: 20 - k * 3, h: 5 - k * 1.2, col: shade('#5f8fa0', k * 0.1), crest: shade('#8fb9c2', k * 0.08), bumps: 1 }), { x: TREE[0] + 1 - k * 0.6, z: TREE[1] - 3.4 + k * 1.4, yaw: -0.35, res: 1.1 });
  popup(...K.treeArt(K.rnd(4242), { w: 10, h: 13, crown: '#5a7fa6', acc: ['#b7d9e6', '#f2dfc0'], trunk: '#5e5068', blossom: ['#fbeef2', '#f6cfd9', '#f6e0a6'], leaves: 26 }), { x: TREE[0], z: TREE[1], cross: true, sway: 0.4, res: 2 });
  popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#e8dcc6'); D.rect(g, -0.75, 0, 0.05, 5.2); D.rect(g, 0.7, 0, 0.05, 5.2); g.fillStyle = ink('#b07a58'); D.rect(g, -0.9, 0.9, 1.8, 0.18, 0.05); }, { w: 1.9, h: 5.3, name: 'swing' }), { x: TREE[0] + 1.6, z: TREE[1] + 1.2, yaw: -0.4, res: 1.6 });
  // the sky flat and three rows of far hills
  const far = [];
  far.push(popup(...K.skyArt(rnd, { w: 260, h: 80, top: '#1f2a66', low: '#4b56a6', cloud: '#5d63b0', star: '#f6e1a0', stars: 150 }), { x: 0, z: -94, yaw: 0, res: 0.3, effects: 0 }));
  for (let k = 0; k < 3; k++) for (let j = 0; j < 7; j++) { const w = 42 + rnd() * 14, x = -120 + j * 40 + (k % 2) * 16; far.push(popup(...K.hillArt(rnd, { w, h: 15 - k * 4 + rnd() * 2, col: ['#4b5fa6', '#5870b0', '#6c82bb'][k], crest: ['#6577b8', '#7a8cc4', '#8b9dcc'][k], marks: '#c8d3f0', bumps: 2 }), { x, z: -80 + k * 6, yaw: (rnd() - 0.5) * 0.08, res: 0.45 })); }
  // trees and small groups wherever the plan is free
  const tree = (x, z, s = 1, kind = 0) => { const ci = Math.floor(rnd() * 4), art = kind ? K.cypressArt(rnd, { w: 2.2 * s, h: 7 * s, col: C.crowns[ci], acc: C.leafAcc[ci][0] }) : K.treeArt(rnd, { w: 5 * s, h: 7 * s, crown: C.crowns[ci], acc: C.leafAcc[ci], trunk: C.trunk, blossom: rnd() < 0.35 ? ['#fbeef2', '#f6cfd9', '#f6e0a6'] : null }); return popup(...art, { x, z, cross: true, sway: 0.5 }); };
  const occupied = [...houses.map((h) => [h.x, h.z, 3.5]), ...LAMPS.map(([x, z]) => [x, z, 1.2]), ...trailLamps.map(([x, z]) => [x, z, 1.2])];
  rnd = K.rnd(77);
  for (let gz = -62; gz <= 50; gz += 5.2) for (let gx = -78; gx <= 78; gx += 5.2) {
    const x = gx + (rnd() - 0.5) * 2.4, z = gz + (rnd() - 0.5) * 2.4;
    if (!free(x, z, 0.4) || occupied.some(([ox, oz, r]) => Math.hypot(x - ox, z - oz) < r + 1)) continue;
    const l = 0.5 + 0.3 * Math.sin(x * 0.13 + 1.1) * Math.sin(z * 0.11 + 0.3);
    occupied.push([x, z, 1.6]);
    if (l < 0.42) continue;                                                     // open ground
    if (l > 0.6 && rnd() < 0.7) { tree(x, z, 0.9 + rnd() * 0.4, rnd() < 0.25 ? 1 : 0); continue; }
    const n = 1 + Math.floor(rnd() * 3);
    for (let k = 0; k < n; k++) {
      const kx = x + (rnd() - 0.5) * 2.2, kz = z + (rnd() - 0.5) * 2, t = rnd();
      if (!free(kx, kz, 0.1)) continue;
      const art = t < 0.35 ? K.bushArt(rnd, { w: 2.4 + rnd(), h: 1.3 + rnd() * 0.5, col: C.bush[Math.floor(rnd() * 3)], acc: ['#f6e3b0', '#f29aa6'] }) : t < 0.65 ? K.tuftArt(rnd, { w: 1.4 + rnd() * 0.8, h: 1.1 + rnd() * 0.6, col: shade(C.tuft, (rnd() - 0.5) * 0.15) })
        : t < 0.88 ? K.flowerBedArt(rnd, { w: 1.8 + rnd(), h: 0.8 + rnd() * 0.3, col: '#3f6a8a', petals: ['#f6e3b0', '#f29aa6', '#b9a2f0'] }) : K.rockArt(rnd, { w: 1.3 + rnd(), h: 0.8 + rnd() * 0.5, col: C.rock });
      popup(...art, { x: kx, z: kz, sway: t < 0.88 ? 0.5 : 0 });
    }
  }

  // ---- 3. the night sky: stars on threads, the moon that turns through its phases, constellations of their memories ---------
  rnd = K.rnd(303);
  const STARS = [];
  while (STARS.length < 24) { const x = -45 + rnd() * 95, z = -60 + rnd() * 62; if (Math.hypot(x, z) < 8 || STARS.some(([sx, , sz]) => Math.hypot(x - sx, z - sz) < 9)) continue; STARS.push([x, 12 + rnd() * 10, z, 0.8 + rnd() * 0.7]); }
  const starCols = ['#f6d36a', '#f8dc8a', '#f2c46a', '#fbe3a6'];
  const hangs = STARS.map(([x, y, z, s], i) => { const o = K.hanging(H, K.starArt(s, { col: starCols[i % 4], inner: '#fff2c8', dot: ['#e8846a', '#e07a9a', '#e89a5a'][i % 3] }), { x, z, y, seed: 40 + i, swing: 0.5, ppu: 90, glow: 1.6 }); o.L1 = o.len; o.d = Math.hypot(x, z); return o; });
  // the star steps: five stars let down to step heights from the roof's back corner toward the tree
  const steps = [1, 2, 3, 4, 5].map((k) => { const [x, z] = along(k * 1.3); const o = K.hanging(H, K.starArt(0.62, { col: '#f8dc8a', inner: '#fff2c8' }), { x, z, y: 18, seed: 90 + k, swing: 0.2, ppu: 100, glow: 2.2 }); o.L1 = 90 - (ROOF_Y - 0.3 - k * 1.15); return o; });
  // the ground path of stars to the tree (they stand up one after another)
  const pathStars = [];
  { const L = Math.hypot(TREE[0] - CORNER[0], TREE[1] - CORNER[1]) - 4.6; for (let s = 7.2, i = 0; s < L; s += 1.75, i++) { const [x, z] = along(s); pathStars.push(popup(...withGlow(K.starArt(0.55, { standing: true, col: '#f8dc8a', inner: '#fff2c8' }), (g) => { g.globalAlpha = 0.7; g.beginPath(); starPts(0.55, { standing: true }).forEach(([px, py], q) => (q ? g.lineTo(px, py) : g.moveTo(px, py))); g.closePath(); g.fill(); }), { x: x + (i % 2 ? 0.35 : -0.35), z, res: 2, level: true })); } }
  // the moon on its stick behind the hills: four phase cards on a turning holder
  const moon = new THREE.Group(); moon.position.set(12, -70, -86); H.scene.add(moon);
  { const stick = card(H, [rect(0.9, 52), plainP('#3b3f66')]); stick.position.z = -0.4; moon.add(stick); }
  const phaseHolder = new THREE.Group(); phaseHolder.position.y = 52; moon.add(phaseHolder);
  const MOON_R = 7.5, moonCol = '#f8e7a8';
  const moonPaint = (pts) => (P) => { base(P, moonCol, { k: 0.06, shadeAlpha: 0.2 }); P.layer((g) => { g.fillStyle = shade(moonCol, -0.12); for (const [x, y, s] of [[-0.3, 0.3, 0.16], [0.2, -0.35, 0.12], [-0.45, -0.3, 0.1], [0.35, 0.4, 0.08]]) D.ell(g, x * MOON_R, y * MOON_R, s * MOON_R, s * MOON_R); }, shade(moonCol, -0.12), { depth: 0.6 });
    P.glow((g) => { g.globalAlpha = 0.7; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); }); };
  const half = [...Array.from({ length: 25 }, (_, i) => { const a = -PI / 2 + i / 24 * PI; return [Math.cos(a) * MOON_R, Math.sin(a) * MOON_R]; })];
  const phasePts = [circlePts(MOON_R, 48), half, crescentPts(MOON_R, { open: 60, off: 0.38 }), crescentPts(MOON_R, { open: 60, off: 0.38 }).map(([x, y]) => [-x, y])];
  const phases = phasePts.map((pts, i) => { const p = new THREE.Group(); phaseHolder.add(p); const m = card(H, [pts, moonPaint(pts)], { ppu: 40, glow: 1.4 }); p.add(m); p.rotation.y = i ? PI / 2 : 0; p.visible = i === 0; return p; });
  const setPhase = (T) => {   // flips: 0 -> 1 at 24.7, 1 -> 2 at 25.4, 2 -> 3 at 26.1 (each a quarter turn out, a quarter turn in)
    const cuts = [24.7, 25.4, 26.1];
    phases.forEach((p, i) => {
      const tin = i ? cuts[i - 1] : -1e9, tout = i < 3 ? cuts[i] : 1e9;
      const a = T < tin ? PI / 2 : T < tin + 0.14 ? (1 - (T - tin) / 0.14) * (-PI / 2) : T < tout ? 0 : T < tout + 0.14 ? (T - tout) / 0.14 * (PI / 2) : PI / 2;
      p.rotation.y = a; p.visible = Math.abs(a) < PI / 2 - 0.01;
    });
  };
  // constellations that draw the two of them: hand in hand, a bicycle for two, a heart; and the milky way
  const consts = [['couple', -26, 21], ['bike', 4, 25], ['heart', 32, 20]].map(([kind, x, y], i) => {
    const g = new THREE.Group(); g.position.set(x, -45, -82); H.scene.add(g);
    const st = card(H, [rect(0.3, 40), plainP('#2c3570')]); st.position.y = y - 40; g.add(st);
    const c = card(H, constellationArt(kind), { ppu: 40, glow: 0 }); c.position.y = y; c.scale.setScalar(2.2); g.add(c);
    return { g, c, i, kind };
  });
  const milky = new THREE.Group(); milky.position.set(2, -45, -88); milky.scale.setScalar(1.5); H.scene.add(milky);
  for (const x of [-26, 30]) { const s = card(H, [rect(0.3, 60), plainP('#2c3570')]); s.position.set(x, 16 - 60, 0); milky.add(s); }
  const milkyCard = card(H, milkyWayArt(), { ppu: 18, glow: 0 }); milkyCard.position.y = 15; milky.add(milkyCard);

  // ---- 4. the people: him, and the gold of the memories (the two of them on the roof; her at the fair and under the tree) ------
  const PS = 0.75;                                                                  // people ~2.06 tall: two thirds of a storey
  const me = actor(H, 'dreamer', { x: -0.9, z: 0.5, yaw: -0.3, scale: PS });
  const photo = card(H, photoArt({ w: 0.3, h: 0.36 }), { ppu: 260 }); photo.position.set(0, -0.96, 0.12); photo.rotation.x = -0.3; photo.visible = false; me.doll.userData.arms[1].add(photo);
  const handStar = card(H, K.starArt(0.38, { col: '#f8dc8a', inner: '#fff2c8' }), { ppu: 150, glow: 2.4 }); handStar.position.set(0, -0.95, 0.12); handStar.visible = false; me.doll.userData.arms[1].add(handStar);
  const shawl = new THREE.Group(); shawl.position.set(0, 1.95, -0.07); me.doll.userData.body.add(shawl);
  { const m = card(H, [[[-0.62, 0], [0.62, 0], [0.5, -1.1], [-0.5, -1.1]], plaid]); m.rotation.y = PI; shawl.add(m); }
  shawl.rotation.x = -PI / 2; shawl.visible = false;
  const fairYou = actor(H, 'you', { x: 6.5, z: 15.5, yaw: 0, seed: 740, scale: PS });
  const YOU_AT = [TREE[0] - 0.6, TREE[1] + 1.7];
  const treeYou = actor(H, 'you', { x: YOU_AT[0], z: YOU_AT[1], yaw: -2.4, seed: 760, scale: PS });
  for (const a of [fairYou, treeYou]) goldify(a.doll, 0.15, 0.06);
  const moonMem = new THREE.Group(); moonMem.position.z = 0.25; phaseHolder.add(moonMem);
  { const mm = card(H, moonMemoryArt(), { ppu: 40, glow: 1.6 }); mm.scale.setScalar(1.15); mm.position.y = -4.8 * 1.15; moonMem.add(mm); }
  moonMem.rotation.y = PI / 2; moonMem.visible = false;

  // ---- 5. the fair of their first date (rises gold out of the street during the wish) ----------------------------------------
  const fair = [];
  const carousel = new THREE.Group(), spinner = new THREE.Group(); carousel.add(spinner);
  { const deck = card(H, [circlePts(3.0, 36), (P) => { base(P, '#f3e3c0'); P.layer((g) => { for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#e0766a' : '#f6d36a'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 3.0, i / 12 * PI * 2, (i + 1) / 12 * PI * 2); g.closePath(); g.fill(); } g.fillStyle = '#f3e3c0'; D.ell(g, 0, 0, 2.2, 2.2); }, '#e0766a', { depth: 0.4 }); }]);
    deck.rotation.x = -PI / 2; deck.position.y = 0.35; spinner.add(deck);
    const pole = [0, PI / 2].map((r) => { const m = card(H, [rect(0.35, 4.4), (P) => { base(P, '#f6d36a'); P.layer((g) => { g.fillStyle = '#e0766a'; for (let y = 0; y < 4.4; y += 0.5) D.poly(g, [[-0.2, y], [0.2, y + 0.25], [0.2, y + 0.4], [-0.2, y + 0.15]]); }, '#e0766a'); }]); m.rotation.y = r; spinner.add(m); return m; });
    const canopy = prismFold(P2.shape.ngon(12, 3.2), { h: 0.7, roof: 'pyramid', roofH: 1.8, center: true, paper: H.paper, seed: 950, print: H.cardOpts(0, 12, 1, null, 1.3),
      paints: { wall: withGlow([null, (P) => { base(P, '#f3e3c0'); P.layer((g) => { const { x0, x1 } = P.box; g.fillStyle = '#e0766a'; for (let x = x0; x < x1; x += 0.5) D.ell(g, x + 0.25, 0.05, 0.25, 0.3); }, '#e0766a'); }], (g) => {})[1], roof: (P) => { base(P, '#e0766a'); P.layer((g) => { const { x0, x1, y1 } = P.box; g.fillStyle = '#f6d36a'; for (let x = x0; x < x1; x += 0.8) D.poly(g, [[x, 0], [x + 0.4, 0], [x + 0.2, y1]]); }, '#f6d36a'); } } });
    canopy.position.y = 4.2; spinner.add(canopy);
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, hp = new THREE.Group(); hp.position.set(Math.cos(a) * 2.2, 0.4, Math.sin(a) * 2.2); hp.rotation.y = -a; spinner.add(hp);
      const m = card(H, horseArt(['#fbf3e6', '#f2a9b6', '#a8d8f0', '#f6d36a', '#c6e6b0', '#d9c2f0'][i]), { ppu: 70 }); hp.add(m); hp.userData.ph = i; }
  }
  fair.push({ h: popup(null, null, { node: carousel, height: 6.5, x: PLAZA[0], z: PLAZA[1], yaw: 0, level: true }), spin: (T) => { spinner.rotation.y = T * 0.9; spinner.children.forEach((c) => { if (c.userData.ph != null) c.position.y = 0.4 + 0.25 * Math.sin(T * 3 + c.userData.ph * 1.1); }); } });
  { // the cotton-candy stall
    const g = new THREE.Group();
    const counter = prismFold([[-1.4, 0], [1.4, 0], [1.4, -1.3], [-1.4, -1.3]], { h: 1.2, roof: 'flat', paper: H.paper, seed: 960, print: H.cardOpts(-7, 11, 1, null, 1.3), paints: { wall: (P) => { base(P, '#fbf3e6'); P.layer((gg) => { const { x0, x1 } = P.box; for (let x = x0; x < x1; x += 0.36) { gg.fillStyle = Math.round((x - x0) / 0.36) % 2 ? '#f2a9b6' : '#fbf3e6'; gg.fillRect(x, 0, 0.36, 1.2); } }, '#f2a9b6'); }, roof: plainP('#e9d7c0') } });
    g.add(counter);
    const back = card(H, [rect(2.8, 3.4), (P) => { base(P, '#a8d8f0'); P.layer((gg) => { gg.fillStyle = '#fbf3e6'; D.rect(gg, -1.2, 2.4, 2.4, 0.8, 0.2); }, '#fbf3e6'); P.draw((gg) => printText(gg, 'cotton candy', 0, 2.62, 0.32, { color: '#d9665a' })); }]); back.position.z = -1.3; g.add(back);
    const awn = card(H, [P2.shape.scallop ? rect(3.0, 1.0) : rect(3.0, 1.0), (P) => { base(P, '#e0766a'); P.layer((gg) => { const { x0, x1 } = P.box; gg.fillStyle = '#fbf3e6'; for (let x = x0; x < x1; x += 0.6) gg.fillRect(x, 0, 0.3, 1.0); }, '#fbf3e6'); }]); awn.position.set(0, 3.0, -1.3); awn.rotation.x = 1.0; g.add(awn);
    for (const [x, c] of [[-0.8, '#f6b7c6'], [0, '#bfe2ee'], [0.8, '#f6b7c6']]) { const m = card(H, P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#fbf3e6'); D.rect(gg, -0.04, 0, 0.08, 0.6); gg.fillStyle = ink(c); D.ell(gg, 0, 0.85, 0.32, 0.3); D.ell(gg, -0.18, 0.75, 0.2, 0.2); D.ell(gg, 0.18, 0.78, 0.2, 0.2); }, { w: 0.7, h: 1.2, name: 'candy' }), { ppu: 90 }); m.position.set(x, 1.22, -0.5); g.add(m); }
    fair.push({ h: popup(null, null, { node: g, height: 3.6, x: -10, z: 15.5, yaw: 0.45, level: true }) });
  }
  for (const [x, z, yaw, w] of [[-5, 10.5, 0.1, 7], [6, 10.8, -0.1, 7], [0, 25, 0, 10]]) fair.push({ h: popup(...lightStringArt({ w, h: 3.6, sag: 0.7, n: Math.round(w * 2) }), { x, z, yaw, res: 1.4, level: true }) });
  for (const f of fair) goldify(f.h.group, 0.25, 0.12);

  // ---- 6. life ----------------------------------------------------------------------------------------------------------
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 17, wind: [0.9, 0.3], box: { w: 20, d: 18, h: 5 } });
  life.motes({ count: 46, colors: ['#f4efc0', '#eadc9a'], size: [0.05, 0.09], speed: [0.12, 0.3], height: [0.3, 2.2], glow: 1.8, day: 0, night: 1 });
  life.mist({ count: 6, y: 0.7, alpha: 0.07, color: '#c1c8e6', day: 0.3, night: 1 });
  life.puffs({ at: [{ object: steamAt, offset: [0, 0, 0] }], perEmitter: 3, life: 2.4, rise: 0.35, size: [0.05, 0.12], colors: ['#f3f1ea'], day: 1, night: 1 });
  life.reset(H.target); H.onStep((t, dt) => life.update(dt, H.target)); H.onRestart(() => life.reset(H.target));

  // ---- 7. the timeline ----------------------------------------------------------------------------------------------------
  const { at, each } = F, cam = H.camera.position;
  // his moves (house-local = world; y = the floor he stands on), at a person's pace with planted feet (mv/doll.js walkPlan)
  const AT = ATTIC_Y, RF = ROOF_Y;
  const KNEEL = [-0.45, 0.0], FOOT = [-1.55, -1.46], LANDING = [-1.55, -0.78], SITP = [PILLOW.me, -0.35], LOOKOUT = [1.95, -1.6], NOOK = [-1.3, -0.9];
  const wishAt = [-0.35, 0.95];
  const plan = walkPlan([KNEEL[0], AT, KNEEL[1], -0.45], [
    { t0: 6.45, t1: 8.15, to: [[-1.15, -0.55], [-1.55, -1.1], FOOT], yaw: PI },                              // across the attic to the ladder
    { t0: 8.25, t1: 10.95, y: RF },                                                                           // up, rung by rung
    { t0: 10.95, t1: 11.3, yaw: 0.1 },                                                                        // turns round at the top
    { t0: 11.3, t1: 11.9, to: [LANDING] },                                                                    // off the ladder onto the hut's floor
    { t0: 12.05, t1: 14.25, to: [[-1.55, 0.3], [-0.45, 0.5], [0.05, -0.2], SITP], yaw: PI },               // out of the door, onto the futon
    { t0: 18.6, t1: 21.2, to: [[0.0, -0.5], [0.15, -1.55], LOOKOUT], yaw: 2.55 },                             // round the futon to the back corner
    { t0: 23.98, jump: [SITP[0], RF, SITP[1], PI] },                                                          // (a cut) the nights on the futon
    { t0: 27.45, t1: 28.6, to: [[0.0, 0.2], wishAt], yaw: 0, run: true },                                     // the run for the falling star
    { t0: 35.6, jump: [SITP[0], RF, SITP[1], PI] },                                                           // (a cut) lying under the constellations
    { t0: 41.75, t1: 43.45, to: [[0.15, 0.25], [-0.6, 0.5], [-1.55, 0.35], LANDING], yaw: PI },                // back into the hut
    { t0: 43.45, t1: 43.9, to: [FOOT] },                                                                      // onto the ladder
    { t0: 43.9, t1: 45.3, y: AT },                                                                            // down
    { t0: 45.3, t1: 45.75, to: [NOOK], yaw: -0.25 },                                                           // a step into the attic
  ]);
  const CLIMBS = [[8.25, 10.95, 1], [43.9, 45.3, -1]];
  // on the ladder: a hand and the other foot up a rung at a time (rungs 0.42 apart), facing the ladder
  const climbPose = (c, dir) => { const ph = PI * c / 0.42, l0 = 0.5 - 0.5 * Math.cos(ph), l1 = 1 - l0;
    return POSE({ legs: [0.25 + 1.25 * l0, 0.25 + 1.25 * l1], knees: [0.35 + 1.15 * l0, 0.35 + 1.15 * l1], arms: [0.7, 0.7], spread: [3.0 + 0.3 * l1, 3.0 + 0.3 * l0], lean: 0, head: [dir > 0 ? -0.2 : 0.25, 0] }); };
  const mixP = (a, b, w) => { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => v + (b[k][i] - v) * w) : typeof a[k] === 'number' ? a[k] + (b[k] - a[k]) * w : a[k]; return o; };
  // sitting on the futon the knees are drawn up; kneeling by the box; lying on his back
  const SITK = { sit: 1, legs: [2.2, 2.15], knees: [1.3, 1.25] }, KN = { knees: [1.65, 1.65] }, LIE = { lie: 1, knees: [0.06, 0.06] };
  // (kneeling behind the open box, facing the camera: he leans in only a little, his hands reach in over its back wall)
  const dPose = track([
    [0, POSE({ ...KN, lean: 0.12, arms: [0.55, 0.55], spread: [0.12, 0.12], head: [0.4, 0] })],                            // hands on the rim of the open box
    [2.45, POSE({ ...KN, lean: 0.15, arms: [0.6, 0.6], spread: [0.1, 0.1], head: [0.45, 0] })],
    [2.95, POSE({ ...KN, lean: 0.2, arms: [0.85, 0.9], spread: [0.05, -0.05], head: [0.5, 0] })],                         // both hands in among her things
    [3.15, POSE({ ...KN, lean: 0.2, arms: [0.6, 0.9], spread: [0.15, -0.1], head: [0.55, -0.1] })],                       // rummaging with his left hand
    [3.6, POSE({ ...KN, lean: 0.2, arms: [0.6, 0.95], spread: [0.15, -0.12], head: [0.55, -0.15] })],
    [4.0, POSE({ ...KN, lean: 0.1, arms: [0.5, 1.25], spread: [0.05, -0.2], head: [0.35, 0] })],                           // the photo, out from under the letters
    [4.4, POSE({ ...KN, lean: 0.08, arms: [1.15, 1.2], spread: [-0.38, -0.32], head: [0.45, 0.05] })],                     // in both hands, looking at it
    [5.3, POSE({ ...KN, lean: 0.1, arms: [1.12, 1.18], spread: [-0.38, -0.32], head: [0.5, -0.1] })],
    [5.75, POSE({ ...KN, lean: 0.05, arms: [0.55, 0.45], spread: [-0.45, -0.5], head: [0.2, 0] })],                         // into his pocket
    [6.05, POSE({ legs: [0.9, 0.05], knees: [0.95, 1.65], lean: 0.12, arms: [0.35, 0.3], head: [0.1, 0] })],               // one foot up
    [6.45, POSE({ arms: [0.15, 0.15], head: [0.05, 0] })],                                                                   // standing
    [8.15, POSE({ arms: [0.2, 0.2], head: [-0.25, 0] })],                                                                    // at the ladder, looking up
    [10.95, POSE({ arms: [0.3, 0.3], head: [-0.1, 0] })],
    [11.9, POSE({ arms: [0.25, 0.25], head: [0, 0] })],
    [12.15, POSE({ arms: [1.35, 0.25], head: [0, 0] })],                                                                     // pushes the door open
    [12.55, POSE({ arms: [0.3, 0.25], head: [0, 0] })],
    [14.25, POSE({ arms: [0.25, 0.25], head: [0.25, 0] })],
    [14.7, POSE({ ...SITK, arms: [0.5, 0.5], spread: [-0.15, -0.15], lean: 0.1, head: [0.1, 0] })],                         // sits down on the futon
    [15.15, POSE({ ...LIE, arms: [0.3, 0.3], spread: [0.25, 0.25] })],                                                      // lies back
    [15.4, POSE({ ...LIE, arms: [0.3, 0.3], spread: [0.25, 0.25], head: [0, -0.8] })],                                     // the empty pillow beside him
    [15.55, POSE({ ...LIE, arms: [0.3, 0.3], spread: [0.25, 0.25], head: [0, -0.7] })],
    [15.85, POSE({ ...SITK, arms: [0.5, 0.6], spread: [-0.1, -0.45], lean: 0.05, head: [0.15, 0] })],                       // sits up, the photo from his pocket
    [16.3, POSE({ ...SITK, arms: [0.5, 2.5], spread: [-0.1, 0], lean: -0.1, head: [-0.45, 0] })],                           // held up to the moon
    [17.8, POSE({ ...SITK, arms: [0.5, 2.5], spread: [-0.1, 0], lean: -0.1, head: [-0.45, 0.1] })],
    [18.1, POSE({ ...SITK, arms: [0.55, 0.45], spread: [-0.2, -0.5], lean: 0.1, head: [0.1, 0] })],                         // back into the pocket
    [18.6, POSE({ arms: [0.2, 0.2], head: [0, 0] })],                                                                        // up
    [21.2, POSE({ arms: [0.25, 0.25], head: [-0.1, 0] })],
    [21.7, POSE({ arms: [0.25, 1.55], lean: 0.1, head: [-0.1, 0] })],                                                       // points at the tree
    [23.0, POSE({ arms: [0.25, 1.6], lean: 0.12, head: [-0.05, 0.1] })], [23.97, POSE({ arms: [0.25, 1.5], lean: 0.1, head: [0, 0] })],
    [23.98, POSE({ ...SITK, arms: [1.3, 1.3], spread: [-0.3, -0.3], lean: 0.35, head: [0.25, 0] })],                        // night 1: hugging his knees
    [24.95, POSE({ ...SITK, arms: [1.3, 1.3], spread: [-0.3, -0.3], lean: 0.35, head: [0.1, 0.2] })],
    [25.2, POSE({ ...LIE, arms: [1.6, 1.7], head: [-0.2, 0] })],                                                             // night 2: on his back, the photo up
    [25.65, POSE({ ...LIE, arms: [1.7, 1.6], head: [-0.2, 0.1] })],
    [25.9, POSE({ ...SITK, arms: [0.8, 0.8], spread: [-0.2, -0.2], lean: 0.25, head: [0.5, 0] })],                          // night 3: dozing in the shawl
    [26.3, POSE({ ...SITK, arms: [0.8, 0.8], spread: [-0.2, -0.2], lean: 0.3, head: [0.7, 0.1] })],
    [26.72, POSE({ ...SITK, arms: [0.8, 0.8], spread: [-0.2, -0.2], lean: 0.32, head: [0.75, 0.1] })],
    [27.0, POSE({ ...SITK, arms: [0.4, 0.4], lean: -0.05, head: [-0.45, 0.3] })],                                           // startled
    [27.45, POSE({ arms: [0.3, 0.3], head: [-0.4, 0.3] })],                                                                  // up
    [28.6, POSE({ arms: [1.6, 1.6], spread: [0.4, 0.4], head: [-0.5, 0] })], [29.3, POSE({ arms: [2.7, 2.7], spread: [0.1, 0.1], head: [-0.6, 0], y: 0.15 })],   // arms open, the catch
    [29.8, POSE({ arms: [1.0, 1.1], spread: [-0.35, -0.35], head: [0.2, 0] })], [30.5, POSE({ arms: [0.95, 1.05], spread: [-0.42, -0.42], head: [0.45, 0] })],   // star to his chest, eyes down: the wish
    [34.2, POSE({ arms: [0.95, 1.05], spread: [-0.42, -0.42], head: [0.42, 0.05] })], [34.9, POSE({ arms: [0.6, 0.7], spread: [-0.2, -0.2], head: [0.1, 0.4] })],
    [35.59, POSE({ arms: [0.4, 0.5], head: [0.05, 0.3] })],
    [35.6, POSE({ ...LIE, arms: [0.3, 0.3], spread: [0.25, 0.25] })],                                                       // (the cut) lying on the futon
    [36.2, POSE({ ...LIE, arms: [0.3, 0.3], spread: [0.25, 0.25] })],
    [36.8, POSE({ ...LIE, arms: [0.3, 2.9], spread: [0.25, -0.1] })], [40.4, POSE({ ...LIE, arms: [0.3, 2.9], spread: [0.25, -0.1] })], [40.9, POSE({ ...LIE, arms: [0.3, 0.4], spread: [0.25, 0.25] })],
    [41.3, POSE({ ...SITK, arms: [0.4, 0.4], head: [0.1, 0] })], [41.75, POSE({ arms: [0.3, 0.3] })],
    [43.45, POSE({ arms: [0.3, 0.3] })], [43.9, POSE({ arms: [0.4, 0.4], head: [0.2, 0] })],
    [45.3, POSE({ arms: [0.3, 0.3], head: [0.1, 0] })], [45.75, POSE({ arms: [0.3, 0.3], head: [0.15, 0] })],
    [46.2, POSE({ arms: [1.2, 1.25], spread: [-0.36, -0.3], lean: 0.08, head: [0.5, 0] })],                                   // the photo in both hands, his eyes on it
    [47.6, POSE({ arms: [1.2, 1.25], spread: [-0.36, -0.3], lean: 0.1, head: [0.55, 0.05] })],
  ], 'inout');
  const tracePose = (T) => { const s = Math.sin((T - 36.8) * 0.9) * 0.28, u = sstep(38.6, 39.6, T); return { spread: [0.25, lerp(-0.1 + s, -0.25, u)] }; };
  const hide = (a) => { a.h.reset(0); a.h.group.visible = false; }, show = (a) => { a.h.group.visible = true; a.h.reset(0); H.fold(a.h, true); };
  at(0, () => { far.forEach((h) => h.reset(1)); hide(me); [fairYou, treeYou].forEach(hide); moonMem.visible = false; fair.forEach((f) => f.h.reset(0)); pathStars.forEach((h) => h.reset(0)); sleepers.forEach((s) => (s.rb.front.rotation.x = 0)); photo.visible = false; handStar.visible = false; shawl.visible = false; });
  at(2.0, () => show(me));                                       // he rises from the page kneeling by the box
  at(18.6, () => pathStars.forEach((h, i) => H.fold(h, true, 0.9 + i * 0.17)));
  at(21.4, () => { treeYou.place(YOU_AT[0], YOU_AT[1], -2.4); show(treeYou); });
  at(23.6, () => H.fold(treeYou.h, false));
  at(24.2, () => { hide(treeYou); pathStars.forEach((h, i) => H.fold(h, false, i * 0.05)); });
  at(29.3, () => { handStar.visible = true; });
  at(30.6, () => fair.forEach((f, i) => H.fold(f.h, true, i * 0.22)));
  at(31.0, () => { fairYou.place(6.5, 15.5, 0); show(fairYou); });
  at(34.2, () => { fair.slice().reverse().forEach((f, i) => H.fold(f.h, false, i * 0.18)); H.fold(fairYou.h, false); });
  at(35.4, () => { hide(fairYou); handStar.visible = false; });

  const FS = 26.9, FE = 29.25;
  const fall = new THREE.Group(); H.scene.add(fall); fall.visible = false;
  fall.add(card(H, K.starArt(1.15, { col: '#f8dc8a', inner: '#fff2c8' }), { ppu: 100, glow: 2.8 }));
  const tail = ['#f2a9b6', '#a8d8f0', '#f6d36a', '#c6e6b0', '#d9c2f0', '#f6b07a'].map((c, i) => { const m = card(H, P2.drawnPiece((g, ink) => { g.fillStyle = ink(c); for (let t = 0; t < 1; t += 0.05) seg(g, [lerp(-0.8, 0.8, t), Math.sin(t * 6 + i) * 0.12], [lerp(-0.8, 0.8, t + 0.05), Math.sin((t + 0.05) * 6 + i) * 0.12], 0.12 - t * 0.06); }, { w: 1.8, h: 0.5, name: 'ribbon' }), { ppu: 70, glow: 1.6 }); m.visible = false; H.scene.add(m); return m; });
  const fallFrom = new THREE.Vector3(-30, 18, -50), ctrl = new THREE.Vector3(-12, 18, -20), fallTo = new THREE.Vector3(1.05, RF + 1.85, 0.1);
  const fallPos = (u, out) => { const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; return out.set(a * fallFrom.x + b * ctrl.x + c * fallTo.x, a * fallFrom.y + b * ctrl.y + c * fallTo.y, a * fallFrom.z + b * ctrl.z + c * fallTo.z); };
  const _p = new THREE.Vector3();

  each((T, dt) => {
    // light: the night, gold while he wishes
    const kG = sstep(30.4, 31.8, T) * (1 - sstep(34.3, 35.6, T));
    H.mixMood('night', 'golden', kG * 0.85);
    life.setNight(1);
    // the house's windows, the town going to sleep, his attic always lit
    houseGlowCards.forEach((c) => c.userData.setGlow?.(1.5));
    atticLamp.userData.setGlow?.(2.2);
    houses.forEach((hs, i) => K.setGlow(hs.node, 1.4 * (1 - sstep(42.0 + i * 0.3, 42.2 + i * 0.3, T))));
    H.lampLights.forEach((Lt) => { Lt.intensity = 4.5 * 0.8 * (1 - 0.6 * sstep(44, 46.5, T)); });
    trailLamps.forEach(([, , s], k) => { const Lt = H.lampLights[LAMPS.length + k]; if (Lt) Lt.intensity = 4.5 * 0.7 * sstep(19.2 + s * 0.17, 19.5 + s * 0.17, T) * (1 - sstep(24.0, 24.6, T)); });
    // the dollhouses: fronts fold down as the camera passes, the sleepers' Zzz sway, lamps go out one by one
    sleepers.forEach((s, i) => {
      const t0 = 41.7 + (3 - i) * 0.95;
      s.rb.front.rotation.x = (PI / 2 - 0.02) * clamp01(lift(T, t0, 0.9)) ;
      s.zz.rotation.z = Math.sin(T * 1.6 + i) * 0.15; s.zz.position.y = s.zz.userData.y0 + Math.sin(T * 1.1 + i * 2) * 0.06;
      s.lampC.userData.setGlow?.(2.0 * (1 - sstep(t0 + 1.4, t0 + 1.6, T)));
      s.rb.cards.forEach((c) => c.userData.setGlow?.(1.3 * (1 - sstep(t0 + 1.4, t0 + 1.6, T))));
    });
    // the attic box stands open, its flaps folded right down its sides
    box.open(1, 3.05);
    // the hut's door: he pushes it open and it swings shut behind him (out at 12, back in at 43)
    setDoor(sstep(12.0, 12.4, T) * (1 - sstep(13.0, 13.6, T)) + sstep(42.6, 42.95, T) * (1 - sstep(43.65, 44.1, T)));
    // the jars pile up, calendar pages fly off
    jars.forEach((p, i) => { p.rotation.x = -PI / 2 * (1 - clamp01(lift(T, 24.4 + i * 0.45, 0.5))); });
    pages.forEach((p, i) => { const t0 = 24.3 + i * 0.42, u = clamp01((T - t0) / 0.9); if (T < t0) { p.rotation.set(-0.15, 0, 0); p.position.set(0, 0.98, 0.05 + (5 - i) * 0.012); p.visible = true; return; }
      p.rotation.set(-0.15 - u * 2.6, u * 1.5, u * 0.8); p.position.set(u * 2.2, 0.98 + u * 4.5, 0.05 + u * 1.0); p.visible = u < 1; });
    // the shawl comes round his shoulders for the third night
    shawl.visible = T > 25.75 && T < 26.95; shawl.rotation.x = -PI / 2 * (1 - sstep(25.75, 25.95, T)) + (-PI / 2) * sstep(26.75, 26.95, T);
    // the weathervane turns in the night wind
    vaneHead.rotation.y = Math.sin(T * 0.35) * 1.2 + T * 0.05;
    // the pigeons: settled, then off into the sky when the star comes
    pigeons.forEach((b, i) => { const u = clamp01((T - 27.05 - i * 0.12) / 3.5);
      if (u <= 0) { b.group.position.set(...b.home); b.update(0, 0); b.group.rotation.z = 0; }
      else { const e = u * u; b.group.position.set(b.home[0] - 6 * e - i * 1.5 * e, b.home[1] + 9 * e + Math.sin(u * 9) * 0.3, b.home[2] - 7 * e); b.update(T); b.group.rotation.z = 0.2; } });
    // the sky: stars let down on their threads one after another near him; the steps; the moon rises and turns; constellations
    hangs.forEach((o, i) => { hangIn(o, T, 11.95 + o.d * 0.05 + (i % 5) * 0.08, o.L1, { dur: 1.8, L0: 3 }); o.card.userData.setGlow?.((0.8 + 0.9 * twinkle(T, i)) * (1 + 0.8 * sstep(35.8, 38, T))); o.update(T, cam); });
    steps.forEach((o, k) => { hangIn(o, T, 18.2 + k * 0.28, o.L1, { dur: 1.2, L0: 70 }); if (T > 24.2) o.setLen(lerp(o.L1, 70, sstep(24.2, 25.2, T))); o.group.visible = T > 18.1 && T < 25.3; o.update(T, cam); });
    moon.position.y = lerp(-70, -70 + 42, EASE_OUT(clamp01((T - 15.4) / 2.2)));
    setPhase(T);
    consts.forEach((c, i) => { const t0 = 35.9 + i * 0.7; c.g.position.y = lerp(-45, 0, EASE_OUT(clamp01((T - t0) / 1.4))); c.c.userData.setGlow?.(2.4 * sstep(t0 + 0.8, t0 + 2.2, T) * (1 + (c.kind === 'heart' ? 0.4 * sstep(39, 39.6, T) : 0)) * (1 - sstep(44, 46, T))); });
    milky.position.y = lerp(-45, 0, EASE_OUT(clamp01((T - 35.7) / 1.6))); milkyCard.userData.setGlow?.(1.2 * sstep(36.2, 37.6, T) * (1 - sstep(44, 46, T)));
    // the falling star with its ribbons, into his hands
    if (T >= FS && T < FE + 0.05) { { const vx = cam.x - wishAt[0], vz = cam.z - wishAt[1], vl = Math.hypot(vx, vz) || 1; fallTo.set(wishAt[0] + vx / vl * 0.8, RF + 2.35, wishAt[1] + vz / vl * 0.8); }
      const u = clamp01((T - FS) / (FE - FS)), uu = u * u * (0.35 + 0.65 * u); fall.visible = true; fallPos(uu, fall.position); fall.rotation.set(0, Math.atan2(cam.x - fall.position.x, cam.z - fall.position.z), -T * 6);
      tail.forEach((m, i) => { fallPos(clamp01(uu - (i + 1) * 0.04), _p); m.position.copy(_p); m.lookAt(cam); m.rotation.z += Math.sin(T * 8 + i) * 0.3; m.visible = true; }); }
    else { fall.visible = false; tail.forEach((m) => (m.visible = false)); }
    // the fair: hidden until the wish, turning while it stands
    fair.forEach((f) => { f.h.group.visible = T > 30.5 && T < 35.7; f.spin?.(T); });
    // him
    const st = plan(T);
    let p = dPose(T);
    if (T > 3.15 && T < 3.65) { const w = Math.sin((T - 3.15) * 14) * sstep(3.15, 3.25, T) * (1 - sstep(3.55, 3.65, T));   // his hand moving among her things
      p = { ...p, arms: [p.arms[0], p.arms[1] + 0.12 * w], spread: [p.spread[0], p.spread[1] + 0.08 * w] }; }
    if (T > 36.6 && T < 40.9) p = { ...p, ...tracePose(T) };
    const cl = CLIMBS.find(([a, b]) => T > a - 0.3 && T < b + 0.3);
    if (cl) { const [a, b, dir] = cl; p = mixP(p, climbPose(T < a ? 0 : T > b ? 0 : st.climbed, dir), sstep(a - 0.3, a + 0.05, T) * (1 - sstep(b - 0.05, b + 0.3, T))); }
    // lying down he goes back from where he sat: his feet come forward by a thigh's length (no sliding on the futon)
    const back = 0.71 * p.lie;
    me.place(st.x + Math.sin(st.yaw) * back, st.z + Math.cos(st.yaw) * back, st.yaw, st.y); me.h.group.visible = T > 2.0;
    const walking = st.gait > 0.02 && !cl;
    if (walking) me.stride(st.walked / PS, st.gait, { ...p, legs: undefined, knees: undefined, arms: (T > 28.2 && T < 28.7) || (T > 11.95 && T < 12.55) ? p.arms : undefined });
    else me.pose({ ...p, snap: !p.lie && !(p.y > 0.001) });
    photo.visible = (T > 3.85 && T < 5.72) || (T > 15.75 && T < 18.05) || (T > 25.2 && T < 25.72) || T > 46.0;
    // the memory of the two of them on this roof: she points at the moon; the fair: she spins
    // the memory on the full moon: flips in as he holds the photo up, flips away as the line ends
    { const a = T < 15.95 ? PI / 2 : T < 16.35 ? (1 - (T - 15.95) / 0.4) * PI / 2 : T < 17.6 ? 0 : -(T - 17.6) / 0.35 * PI / 2; moonMem.rotation.y = Math.max(-PI / 2, a); moonMem.visible = T > 15.95 && T < 17.95; }
    if (fairYou.h.group.visible) { fairYou.place(6.5, 15.5, (T - 31) * 4.2); fairYou.pose(POSE({ arms: [0.4, 0.4], spread: [1.3, 1.3], head: [-0.15, 0], lean: -0.05 })); }
    if (treeYou.h.group.visible) { treeYou.place(TREE[0] - 2.4, TREE[1] + 3.4, lerp(-2.4, -0.9, sstep(22.2, 23.0, T))); treeYou.pose(POSE({ arms: [0.1, lerp(0.1, 0.5, sstep(22.6, 23.2, T))], head: [0, 0.2] })); }
  });

  // ---- 8. the camera ------------------------------------------------------------------------------------------------------
  const meAt = (dy = 1.6) => () => [me.x, (me.h.group.position.y || 0) + dy, me.z];
  const _ph = new THREE.Vector3(), photoAt = () => { photo.getWorldPosition(_ph); return [_ph.x, _ph.y, _ph.z]; };   // the photo on his knees, wherever he sits
  F.camera(cameraRig([
    // a wide lens (42 deg): room round him and depth between near and far; he stays 20-30 % of the frame where he acts
    // 1 the pencil town, the title, the push in to his attic; the box, the photo; up the ladder
    { t0: 0, t1: 4.6, a: { tgt: [0, 3, 6], az: 8, pitch: 30, dist: 54 }, b: { tgt: [-0.6, 4.5, 0.4], az: 6, pitch: 12, dist: 10 }, ease: 'inout', focus: [-0.7, 4.4, 0.4], lens: { focusBand: 0.46, ramp: 0.36, maxBlur: 12 } },
    { t0: 4.6, t1: 6.4, a: { tgt: [-0.6, 4.5, 0.4], az: 6, pitch: 12, dist: 10 }, b: { tgt: [-0.6, 4.4, 0.4], az: 12, pitch: 12, dist: 8.5 }, ease: 'sine', focus: meAt(1.0), lens: { focusBand: 0.4, ramp: 0.32, maxBlur: 13 } },
    // across the attic to the ladder at the back left and up it, seen level through the open front (he climbs into the
    // hatch); then up to the roof, to the stair hut's door he comes out of
    { t0: 6.4, t1: 10.7, a: { tgt: [-0.6, 4.4, 0.4], az: 12, pitch: 12, dist: 8.5 }, b: { tgt: [-1.2, 5.4, -0.6], az: 14, pitch: 4, dist: 8.5 }, ease: 'sine', focus: meAt(1.2), lens: { focusBand: 0.4, ramp: 0.32, maxBlur: 13 } },
    { t0: 10.7, t1: 11.88, a: { tgt: [-1.2, 5.4, -0.6], az: 14, pitch: 4, dist: 8.5 }, b: { tgt: [-1.5, 7.5, 0.3], az: 22, pitch: 16, dist: 11.5 }, ease: 'inout', focus: [-1.55, RF + 1.2, -0.3], lens: { focusBand: 0.4, ramp: 0.32, maxBlur: 13 } },
    // 2 out of the hut's door to the futon, lying down, the empty pillow; the stars let down above the town
    { t0: 11.88, t1: 15.5, a: { tgt: [-1.5, 7.5, 0.3], az: 22, pitch: 16, dist: 11.5 }, b: { tgt: [1.0, 6.9, -0.1], az: 40, pitch: 38, dist: 10 }, ease: 'sine', focus: meAt(0.6), lens: { focusBand: 0.42, ramp: 0.34, maxBlur: 12 } },
    // 3 the moon rises behind him; the photo against it; the gold memory of the two of them beside him
    { t0: 15.5, t1: 17.94, a: { tgt: [0.7, 9.6, -4], az: -10, pitch: 5, dist: 15 }, b: { tgt: [0.8, 9.7, -4.2], az: -7, pitch: 5, dist: 13 }, ease: 'sine', focus: (T) => (T > 16.0 && T < 17.75 ? [12, 24, -86] : [me.x, RF + 1.0, me.z]), lens: { focusBand: 0.48, ramp: 0.36, maxBlur: 11 } },
    // 4 to the back corner, the star steps; then back along the star path to the lone tree and her
    { t0: 17.94, t1: 21.0, a: { tgt: [1.0, 7.6, -1.0], az: -58, pitch: 16, dist: 13 }, b: { tgt: [1.8, 7.5, -2.0], az: -48, pitch: 14, dist: 14 }, ease: 'sine', focus: meAt(1.6), lens: { focusBand: 0.44, ramp: 0.34, maxBlur: 12 } },
    { t0: 21.0, t1: 23.98, a: { tgt: [6, 5, -9], az: -42, pitch: 20, dist: 26 }, b: { tgt: [21, 2.8, -31], az: -34, pitch: 18, dist: 40 }, ease: 'inout', focus: (T) => (T < 22.0 ? [me.x, RF + 1.6, me.z] : [YOU_AT[0], 2.2, YOU_AT[1]]), lens: { focusBand: 0.5, ramp: 0.38, maxBlur: 11 } },
    // 5 the nights go by: moon phases behind him, the calendar, the jars, his poses
    { t0: 23.98, t1: 26.72, a: { tgt: [0.7, 9.8, -1.2], az: -24, pitch: 12, dist: 12.5 }, b: { tgt: [0.8, 9.8, -1.3], az: -20, pitch: 12, dist: 11.5 }, ease: 'sine', focus: [SITP[0], RF + 1, SITP[1]], lens: { focusBand: 0.46, ramp: 0.36, maxBlur: 12 } },
    // 6 the falling star, the run along the roof, the catch
    { t0: 26.72, t1: 29.6, a: { tgt: [-8, 13, -16], az: -16, pitch: 4, dist: 28 }, b: { tgt: [-0.3, 7.8, 0.6], az: 26, pitch: 12, dist: 12 }, ease: 'inout', focus: () => (fall.visible ? [fall.position.x, fall.position.y, fall.position.z] : [me.x, RF + 2, me.z]), lens: { focusBand: 0.48, ramp: 0.36, maxBlur: 12 } },
    // 7 the wish (close on him), then the street turns into the fair of their first date
    { t0: 29.6, t1: 31.2, a: { tgt: [-0.45, 7.9, 0.85], az: 20, pitch: 10, dist: 10 }, b: { tgt: [-0.35, 8.1, 1.0], az: 10, pitch: 8, dist: 7.5 }, ease: 'inout', focus: meAt(1.5), lens: { focusBand: 0.4, ramp: 0.32, maxBlur: 13 } },
    { t0: 31.2, t1: 35.6, a: { tgt: [0.5, 4.5, 8], az: 6, pitch: 20, dist: 34 }, b: { tgt: [0, 4.5, 9], az: -8, pitch: 18, dist: 36 }, ease: 'sine', focus: [1.5, 5, 8], lens: { focusBand: 0.52, ramp: 0.38, maxBlur: 11 } },
    // 8 lying on the roof under the constellations of their memories
    { t0: 35.6, t1: 41.42, a: { pos: [-0.4, 8.7, 10.5], tgt: [2, 11, -40] }, b: { pos: [0.4, 8.6, 9.5], tgt: [4, 11.5, -40] }, ease: 'sine', focus: (T) => (T < 37 ? [me.x, RF + 0.6, me.z] : [4, 22, -82]), lens: { focusBand: 0.6, ramp: 0.42, maxBlur: 10 } },
    // 9 past the open dollhouses, to his lit attic, into the photo on his knees
    { t0: 41.42, t1: 45.8, a: { tgt: [-39, 1.3, -1.6], az: 14, pitch: 10, dist: 8.5 }, b: { tgt: [-12, 1.3, 3.2], az: 14, pitch: 10, dist: 8.5 }, ease: 'sine', lens: { focusBand: 0.46, ramp: 0.36, maxBlur: 12 } },
    { t0: 45.8, t1: 47.65, a: { tgt: [-4, 4.6, 2], az: 10, pitch: 16, dist: 16 }, b: { tgt: photoAt, az: -5, pitch: 20, dist: 3.0 }, ease: 'inout', focus: photoAt, lens: { focusBand: 0.34, ramp: 0.3, maxBlur: 14 } },
  ], { fov: 42 }));

  // ---- 9. the pencil page and its reveal (from his house outward) --------------------------------------------------------
  const rv = sketchReveal(H, F, sheet, { at: frontAt({ origin: [0, 0], t0: 0.7, speed: 4.8, R: 9, wobble: 1.0 }), cell: 5.0, flatOnly: pathStars, keepUp: [me.h], ignore: [fairYou.h, treeYou.h, ...fair.map((f) => f.h), ...far] });
  window.__dbg = { me, houses, sleepers, rv };
  solidWorld(H, F);
  H.start();
}

const EASE_OUT = (u) => 1 - (1 - u) ** 3;

/** a carousel horse on its pole, side view */
function horseArt(col) {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#f6d36a'); D.rect(g, -0.05, 0, 0.1, 3.8);
    g.fillStyle = ink(col); D.ell(g, 0, 1.9, 0.75, 0.35); D.poly(g, [[0.5, 2.0], [0.85, 2.7], [1.05, 2.65], [0.75, 1.9]]); D.ell(g, 1.05, 2.62, 0.25, 0.16, -0.4);
    D.poly(g, [[-0.5, 1.7], [-0.62, 1.2], [-0.5, 1.15], [-0.35, 1.65]]); D.poly(g, [[0.45, 1.7], [0.55, 1.2], [0.7, 1.2], [0.6, 1.7]]);
    g.fillStyle = ink('#e0766a'); D.poly(g, [[0.55, 2.35], [0.8, 2.85], [0.6, 2.8], [0.4, 2.3]]); D.poly(g, [[-0.7, 2.0], [-1.1, 1.6], [-0.95, 1.95]]);
    g.fillStyle = ink('#a8d8f0', 'print'); D.rect(g, -0.25, 1.98, 0.5, 0.12, 0.04);
    g.fillStyle = ink('#3a3046', 'print'); D.ell(g, 1.1, 2.68, 0.04, 0.04);
  }, { w: 2.3, h: 3.9, name: 'horse' });
}
/** a constellation: stars joined by lines (lines and stars glow; the card is the night's own navy) */
function constellationArt(kind) {
  const P = { couple: [[-3, 0], [-3, 1.6], [-3, 3], [-2.2, 2.2], [-1, 2.2], [0.2, 2.2], [1, 3], [1, 1.6], [1, 0], [-3.6, 3.7], [1.4, 3.8]],
    bike: [[-2.4, 0.8], [-1.2, 2], [0, 0.8], [1.2, 2], [2.4, 0.8], [-1.2, 0.8], [1.2, 0.8], [-0.6, 2.6], [0.6, 2.6]],
    heart: [[0, 0], [-1.8, 1.6], [-2, 2.8], [-1, 3.4], [0, 2.6], [1, 3.4], [2, 2.8], [1.8, 1.6]] }[kind];
  const E = { couple: [[0, 1], [1, 2], [2, 9], [1, 3], [3, 4], [4, 5], [5, 7], [7, 6], [6, 10], [7, 8]], bike: [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 6], [6, 2], [1, 7], [3, 8]], heart: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]] }[kind];
  const s = 1.15, pts = P.map(([x, y]) => [x * s, y * s + 0.4]);
  const piece = P2.drawnPiece((g, ink) => { g.fillStyle = ink('#2a3474'); for (const [a, b] of E) seg(g, pts[a], pts[b], 0.16); for (const [x, y] of pts) starAt(g, x, y, 0.3); }, { w: 7.6, h: 5.6, name: `const ${kind}` });
  return withGlow(piece, (g) => { for (const [a, b] of E) seg(g, pts[a], pts[b], 0.1); for (const [x, y] of pts) starAt(g, x, y, 0.26); }, 1);
}
/** the milky way: a long wavy band of pale paper with glowing speckles */
function milkyWayArt() {
  const w = 60, band = (x) => 4 + Math.sin(x * 0.09) * 2.5;
  const piece = P2.drawnPiece((g, ink) => { g.fillStyle = ink('#3a4690'); const top = [], bot = []; for (let x = -w / 2; x <= w / 2; x += 1) { top.push([x, band(x) + 2.2]); bot.push([x, band(x) - 2.2]); } D.poly(g, [...top, ...bot.reverse()]);
    g.fillStyle = ink('#5b68b8', 'print'); for (let x = -w / 2 + 1; x < w / 2; x += 2.3) D.ell(g, x, band(x) + Math.sin(x * 1.7), 1.1, 0.7); }, { w: w + 1, h: 9.5, res: 20, name: 'milky way' });
  return withGlow(piece, (g) => { for (let x = -w / 2 + 0.5; x < w / 2; x += 0.7) { const y = band(x) + Math.sin(x * 3.1) * 1.6; g.globalAlpha = 0.35 + 0.4 * ((x * 7) % 1 + 1) % 1; D.ell(g, x, y, 0.12, 0.12); } }, 1);
}
/** the memory on the full moon: the two of them on a roof ridge sharing earphones, her hand up toward the moon */
function moonMemoryArt() {
  const ink0 = '#1b2150';
  const piece = P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(ink0);
    D.poly(g, [[-5.2, 0.20], [5.2, 0.20], [5.2, 0.80], [0, 1.60], [-5.2, 0.80]]);                                   // the roof ridge
    const person = (x, you) => { D.ell(g, x, 4.2, 0.62, 0.66); if (you) D.ell(g, x - 0.18, 4.4, 0.7, 0.62);      // head (her hair)
      D.poly(g, [[x - 0.8, 1.4], [x + 0.8, 1.4], [x + 0.6, 3.6], [x - 0.6, 3.6]]); };                            // body sitting on the ridge
    person(-1.3, true); person(1.3, false);
    D.poly(g, [[-1.95, 3.20], [-2.3, 3.30], [-2.9, 6.40], [-2.55, 6.55]]);                                            // her arm up to the moon
    seg(g, [-0.9, 3.90], [0.9, 3.90], 0.12);
  }, { w: 11, h: 7.2, name: 'moon memory' });
  return withGlow(piece, (g) => { seg(g, [-0.9, 3.90], [0.9, 3.90], 0.12); starAt(g, 0, 5.4, 0.35); }, 1);
}
/** an outside wall: siding, bricks or stone; windows (lit panes glow), sills with flower boxes, an optional door */
function wallP(wall, { trim = '#ffffff', pane = '#f6d79a', siding = false, bricks = false, stone = false, wins = [], door = null, doorCol = '#6f7fb3', boxes = [], shutter = null } = {}) {
  return (P) => {
    base(P, wall, { k: 0.06 });
    const { x0, x1, y0, y1 } = P.box;
    if (siding) P.layer((g) => { g.fillStyle = shade(wall, -0.12); for (let y = y0 + 0.24; y < y1; y += 0.27) g.fillRect(x0, y, x1 - x0, 0.045); }, shade(wall, -0.12), { depth: 0.3 });
    if (bricks) P.layer((g) => { g.fillStyle = shade(wall, -0.16); for (let y = y0 + 0.2, r = 0; y < y1; y += 0.2, r++) { g.fillRect(x0, y, x1 - x0, 0.025); for (let x = x0 + (r % 2) * 0.22; x < x1; x += 0.44) g.fillRect(x, y - 0.2, 0.025, 0.2); } }, shade(wall, -0.16), { depth: 0.2 });
    if (stone) P.layer((g) => { g.fillStyle = shade(wall, 0.06); for (let y = y0 + 0.05, r = 0; y < y1; y += 0.42, r++) for (let x = x0 + (r % 2) * 0.35 - 0.3; x < x1; x += 0.7) D.rect(g, x + 0.03, y, 0.64, 0.36, 0.08); }, shade(wall, -0.2), { depth: 0.5, lip: 0.6 });
    P.layer((g) => { g.fillStyle = trim; g.fillRect(x0 - 1, 0, x1 - x0 + 2, 0.22); g.fillRect(x0 - 1, y1 - 0.18, x1 - x0 + 2, 0.18); }, trim, { lip: 0.8 });
    for (const [cx, cy, w, h, round] of wins) {
      P.layer((g) => { g.fillStyle = trim; D.rect(g, cx - w / 2 - 0.12, cy - 0.12, w + 0.24, h + 0.24, round ? w / 2 + 0.12 : 0.06); g.fillRect(cx - w / 2 - 0.2, cy - 0.16, w + 0.4, 0.1); }, trim, { lip: 0.8 });
      if (shutter) P.layer((g) => { g.fillStyle = shutter; D.rect(g, cx - w / 2 - 0.46, cy, 0.3, h, 0.04); D.rect(g, cx + w / 2 + 0.16, cy, 0.3, h, 0.04); g.fillStyle = shade(shutter, -0.2); for (const sx of [cx - w / 2 - 0.31, cx + w / 2 + 0.31]) for (let y = cy + 0.1; y < cy + h - 0.05; y += 0.14) g.fillRect(sx - 0.1, y, 0.2, 0.03); }, shutter);
      P.draw((g) => { g.fillStyle = pane; D.rect(g, cx - w / 2, cy, w, h, round ? w / 2 : 0.03); g.fillStyle = shade(pane, -0.3); g.fillRect(cx - 0.03, cy, 0.06, h); g.fillRect(cx - w / 2, cy + h * 0.5, w, 0.05); });
      P.glow((g) => { D.rect(g, cx - w / 2, cy, w, h, round ? w / 2 : 0.03); });
    }
    for (const [cx, cy, w] of boxes) P.layer((g) => {                          // flower boxes under the windows
      for (let k = 0; k < Math.round(w / 0.18); k++) { const fx = cx - w / 2 + 0.1 + k * 0.18; g.fillStyle = '#4f8a6a'; D.ell(g, fx, cy + 0.06, 0.1, 0.08); g.fillStyle = ['#f2a9b6', '#f6d36a', '#fbf3e6', '#e0766a'][k % 4]; D.ell(g, fx + 0.04, cy + 0.16, 0.07, 0.07); }
      g.fillStyle = '#8c5a48'; D.rect(g, cx - w / 2, cy - 0.22, w, 0.24, 0.04); g.fillStyle = '#a8705a'; D.rect(g, cx - w / 2 + 0.05, cy - 0.16, w - 0.1, 0.05); }, '#8c5a48');
    if (door) { const [dx, dw, dh] = door;
      P.layer((g) => { g.fillStyle = trim; D.rect(g, dx - dw / 2 - 0.12, 0.2, dw + 0.24, dh + 0.12, dw / 2 + 0.1); }, trim);
      P.layer((g) => { g.fillStyle = doorCol; D.rect(g, dx - dw / 2, 0.25, dw, dh, dw / 2); g.fillStyle = shade(doorCol, -0.15); D.rect(g, dx - dw / 2 + 0.1, 0.4, dw - 0.2, dh * 0.4, 0.04); g.fillStyle = '#f2c45a'; D.ell(g, dx + dw * 0.3, 0.25 + dh * 0.45, 0.05, 0.05); }, doorCol); }
  };
}
/** a sleeping head on a pillow (side view, facing +x): hair, closed eye, cheek */
function sleepHead(g, ink, x, y, s = 1, hair = '#5a3e30', long = false) {
  if (long) { g.fillStyle = ink(hair); D.ell(g, x - 0.12 * s, y - 0.06 * s, 0.26 * s, 0.2 * s); }
  g.fillStyle = ink('#f3d6b8'); D.ell(g, x, y, 0.2 * s, 0.19 * s);
  g.fillStyle = ink(hair); D.ell(g, x - 0.06 * s, y + 0.1 * s, 0.2 * s, 0.12 * s); if (long) D.ell(g, x - 0.17 * s, y - 0.02 * s, 0.09 * s, 0.17 * s);
  g.fillStyle = ink('#2a1810', 'print'); D.rect(g, x + 0.04 * s, y - 0.01 * s, 0.09 * s, 0.022 * s, 0.01); g.fillStyle = ink('#ec9c8a', 'print'); D.ell(g, x + 0.11 * s, y - 0.08 * s, 0.045 * s, 0.028 * s);
}
const bedArts = {
  /** a double bed: a carved headboard with a heart, the two of them under a heart quilt, his arm over her */
  couple: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#b07a58'); D.rect(g, -1.35, 0, 0.18, 1.55, 0.06); D.ell(g, -1.26, 1.55, 0.14, 0.1); D.rect(g, 1.2, 0, 0.16, 0.95, 0.05); D.rect(g, -1.35, 0.25, 2.7, 0.26);
    g.fillStyle = ink('#e46a6a', 'print'); D.ell(g, -1.3, 1.2, 0.07, 0.07); D.ell(g, -1.22, 1.2, 0.07, 0.07); D.poly(g, [[-1.36, 1.17], [-1.16, 1.17], [-1.26, 1.05]]);
    g.fillStyle = ink('#fbf6ea'); D.rect(g, -1.17, 0.5, 2.35, 0.22); D.rect(g, -1.15, 0.7, 0.62, 0.26, 0.12);
    sleepHead(g, ink, -0.82, 1.0, 1.15, '#4a3428'); sleepHead(g, ink, -0.48, 0.93, 1.15, '#8c4a2b', true);
    g.fillStyle = ink('#e9a9b2'); D.poly(g, [[-0.62, 0.66], [1.18, 0.66], [1.18, 0.95], [0.2, 1.02], [-0.45, 1.0], [-0.62, 0.9]]);
    g.fillStyle = ink('#fbf3e6', 'print'); for (let x = -0.3; x < 1.1; x += 0.36) { D.ell(g, x - 0.04, 0.86, 0.05, 0.05); D.ell(g, x + 0.04, 0.86, 0.05, 0.05); D.poly(g, [[x - 0.09, 0.85], [x + 0.09, 0.85], [x, 0.75]]); }
    g.fillStyle = ink('#f3d6b8'); D.rect(g, -0.62, 0.92, 0.42, 0.08, 0.04);
  }, { w: 2.8, h: 1.75, name: 'bed couple' }),
  /** a bunk bed: two children asleep, one up, one down, a ladder at the foot, a star sticker */
  family: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#e9c46a'); D.rect(g, -1.0, 0, 0.12, 2.25, 0.04); D.rect(g, 0.88, 0, 0.12, 2.25, 0.04); D.rect(g, -1.0, 0.25, 2.0, 0.16); D.rect(g, -1.0, 1.32, 2.0, 0.16); D.rect(g, -1.0, 2.05, 2.0, 0.1);
    g.fillStyle = ink(shade('#e9c46a', -0.2)); for (const y of [0.55, 0.85, 1.15, 1.6, 1.9]) D.rect(g, 0.62, y, 0.26, 0.05); D.rect(g, 0.6, 0.4, 0.05, 1.8); D.rect(g, 0.85, 0.4, 0.05, 1.8);
    for (const [y, q, hair] of [[0.41, '#9ccfa9', '#6a4a3a'], [1.48, '#f6d36a', '#c47a3a']]) {
      g.fillStyle = ink('#fbf6ea'); D.rect(g, -0.88, y, 1.45, 0.16); D.rect(g, -0.86, y + 0.15, 0.42, 0.18, 0.08);
      sleepHead(g, ink, -0.6, y + 0.38, 0.92, hair, y > 1);
      g.fillStyle = ink(q); D.poly(g, [[-0.42, y + 0.12], [0.56, y + 0.12], [0.56, y + 0.36], [-0.3, y + 0.42], [-0.42, y + 0.34]]);
      g.fillStyle = ink('#ffffff', 'print'); for (let x = -0.25; x < 0.5; x += 0.22) starAt(g, x, y + 0.27, 0.05);
    }
    g.fillStyle = ink('#c9a0e6'); D.ell(g, 0.2, 0.72, 0.16, 0.13); D.ell(g, 0.12, 0.84, 0.06, 0.06); D.ell(g, 0.28, 0.84, 0.06, 0.06);          // a plush bunny tucked in below
  }, { w: 2.1, h: 2.35, name: 'bunk bed' }),
  /** two single beds side by side and two old hands held across the gap */
  elders: () => P2.drawnPiece((g, ink) => {
    for (const [x0, q] of [[-1.55, '#a9bce6'], [0.12, '#d6b98a']]) {
      g.fillStyle = ink('#8c6d5a'); D.rect(g, x0, 0, 0.13, 1.2, 0.04); D.rect(g, x0 + 1.3, 0, 0.12, 0.8, 0.04); D.rect(g, x0, 0.22, 1.42, 0.22); D.ell(g, x0 + 0.06, 1.2, 0.1, 0.07);
      g.fillStyle = ink('#f2ead8'); D.rect(g, x0 + 0.13, 0.44, 1.17, 0.18); D.rect(g, x0 + 0.15, 0.6, 0.38, 0.2, 0.08);
      g.fillStyle = ink(q); D.poly(g, [[x0 + 0.48, 0.55], [x0 + 1.3, 0.55], [x0 + 1.3, 0.78], [x0 + 0.62, 0.84], [x0 + 0.48, 0.78]]);
      g.fillStyle = ink(shade(q, 0.25), 'print'); for (let x = x0 + 0.6; x < x0 + 1.25; x += 0.18) D.ell(g, x, 0.7, 0.045, 0.045);
    }
    sleepHead(g, ink, -1.2, 0.88, 1.1, '#d9d4cc'); sleepHead(g, ink, 0.47, 0.88, 1.1, '#e8e4de', true);
    g.fillStyle = ink('#f3d6b8'); D.rect(g, -0.32, 0.72, 0.62, 0.07, 0.035); D.ell(g, 0.0, 0.75, 0.07, 0.06);                               // the hands
  }, { w: 3.0, h: 1.35, name: 'twin beds' }),
  /** asleep over her books at the desk: the chair, her head on her arms, an open book, a mug, a pile of books */
  student: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#8a6f9a'); D.rect(g, -1.1, 0, 0.08, 0.62, 0.03); D.rect(g, -0.62, 0, 0.08, 0.62, 0.03); D.rect(g, -1.12, 0.58, 0.6, 0.1, 0.03); D.rect(g, -1.15, 0.6, 0.08, 0.75, 0.03);   // the chair
    g.fillStyle = ink('#c49a72'); D.rect(g, -0.25, 0, 0.1, 1.0, 0.03); D.rect(g, 1.15, 0, 0.1, 1.0, 0.03); D.rect(g, -0.32, 0.98, 1.64, 0.12, 0.03); D.rect(g, 0.6, 0.35, 0.62, 0.5, 0.03);   // the desk, a drawer unit
    g.fillStyle = ink(shade('#c49a72', 0.15), 'print'); D.rect(g, 0.66, 0.6, 0.5, 0.04); g.fillStyle = ink('#f2c45a', 'print'); D.ell(g, 0.91, 0.72, 0.035, 0.035);
    g.fillStyle = ink('#5a7fb8'); D.rect(g, -0.95, 0.66, 0.45, 0.14, 0.05); D.rect(g, -0.62, 0.25, 0.13, 0.5, 0.05); D.rect(g, -0.66, 0.0, 0.22, 0.1, 0.04);          // her legs
    g.fillStyle = ink('#f0a8b8'); D.poly(g, [[-0.98, 0.7], [-0.7, 0.7], [-0.15, 1.18], [-0.5, 1.32]]);                                       // her back, bent over
    g.fillStyle = ink('#f0a8b8'); D.rect(g, -0.3, 1.1, 0.55, 0.13, 0.06);                                                                     // her arms folded on the desk
    sleepHead(g, ink, -0.12, 1.35, 1.08, '#3a2a40', true);
    g.fillStyle = ink('#fbf6ea'); D.poly(g, [[0.25, 1.1], [0.62, 1.16], [0.98, 1.1], [0.98, 1.14], [0.62, 1.2], [0.25, 1.14]]);                // the open book
    g.fillStyle = ink('#6f8fd0'); D.rect(g, 1.0, 1.1, 0.28, 0.08); g.fillStyle = ink('#e0766a'); D.rect(g, 1.02, 1.18, 0.24, 0.08); g.fillStyle = ink('#7fb08a'); D.rect(g, 0.99, 1.26, 0.27, 0.07);
    g.fillStyle = ink('#f3efe6'); D.rect(g, 0.68, 1.1, 0.13, 0.14, 0.03);                                                                     // the mug
  }, { w: 2.5, h: 1.55, name: 'asleep at the desk' }),
};
/** the little furniture the households own (drawn here so no two houses share a piece) */
const homeArts = {
  record: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#b88a64'); D.rect(g, -0.35, 0, 0.7, 0.5, 0.04); g.fillStyle = ink('#f2c45a', 'print'); for (let x = -0.28; x < 0.3; x += 0.14) D.rect(g, x, 0.06, 0.1, 0.38);
    g.fillStyle = ink('#3c3f63'); D.rect(g, -0.32, 0.5, 0.64, 0.16, 0.03); g.fillStyle = ink('#2a2a34'); D.ell(g, -0.04, 0.68, 0.22, 0.04); g.fillStyle = ink('#e0766a', 'print'); D.ell(g, -0.04, 0.69, 0.06, 0.015); }, { w: 0.75, h: 0.78, name: 'record player' }),
  poster: (c, d) => P2.drawnPiece((g, ink) => { g.fillStyle = ink(c); D.rect(g, -0.3, 0, 0.6, 0.8, 0.02); g.fillStyle = ink(d, 'print'); D.ell(g, 0, 0.5, 0.18, 0.18); D.rect(g, -0.2, 0.12, 0.4, 0.06); D.rect(g, -0.14, 0.22, 0.28, 0.04); }, { w: 0.62, h: 0.82, name: 'poster' }),
  tent: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#f3e6c6'); D.poly(g, [[-0.65, 0], [0.65, 0], [0.05, 1.55]]); g.fillStyle = ink('#e0766a', 'print'); for (const t of [0.25, 0.55, 0.85]) D.poly(g, [[-0.65 * (1 - t) - 0.02, 1.55 * t], [0.65 * (1 - t) + 0.02, 1.55 * t], [0.6 * (1 - t), 1.55 * t + 0.08], [-0.6 * (1 - t), 1.55 * t + 0.08]]);
    g.fillStyle = ink('#3c3f63'); D.poly(g, [[-0.2, 0], [0.22, 0], [0.02, 0.6]]); g.fillStyle = ink('#8c6d5a'); D.rect(g, -0.03, 1.5, 0.05, 0.25); D.rect(g, 0.04, 1.48, 0.05, 0.27); }, { w: 1.35, h: 1.8, name: 'tent' }),
  nightlight: () => withGlow(P2.drawnPiece((g, ink) => { g.fillStyle = ink('#f6e3a3'); g.beginPath(); g.arc(0, 0.3, 0.3, 0, 7); g.arc(0.13, 0.36, 0.26, 0, 7, true); g.fill(); g.fillStyle = ink('#f6d36a'); starAt(g, 0.18, 0.12, 0.08); starAt(g, 0.26, 0.42, 0.06); }, { w: 0.65, h: 0.65, name: 'moon nightlight' }), (g) => { g.beginPath(); g.arc(0, 0.3, 0.3, 0, 7); g.arc(0.13, 0.36, 0.26, 0, 7, true); g.fill(); }),
  grandclock: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#7a5a44'); D.rect(g, -0.3, 0, 0.6, 1.6, 0.04); D.rect(g, -0.36, 1.55, 0.72, 0.65, 0.1); D.poly(g, [[-0.36, 2.15], [0.36, 2.15], [0, 2.4]]);
    g.fillStyle = ink('#fbf6ea'); D.ell(g, 0, 1.87, 0.24, 0.24); g.fillStyle = ink('#3a3046', 'print'); seg(g, [0, 1.87], [0, 2.05], 0.03); seg(g, [0, 1.87], [0.1, 1.8], 0.03);
    g.fillStyle = ink(shade('#7a5a44', -0.3)); D.rect(g, -0.18, 0.3, 0.36, 1.05, 0.03); g.fillStyle = ink('#e9c46a'); D.rect(g, -0.015, 0.55, 0.03, 0.55); D.ell(g, 0, 0.5, 0.09, 0.09); }, { w: 0.8, h: 2.45, name: 'grandfather clock' }),
  radio: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#9a6a4a'); D.rect(g, -0.06, 0, 0.12, 0.55); D.rect(g, -0.32, 0, 0.64, 0.06); g.fillStyle = ink('#b07a58'); D.rect(g, -0.32, 0.55, 0.64, 0.42, 0.1);
    g.fillStyle = ink('#e8d6b0', 'print'); D.rect(g, -0.24, 0.64, 0.3, 0.26, 0.04); g.fillStyle = ink('#3a3046', 'print'); D.ell(g, 0.16, 0.8, 0.05, 0.05); D.ell(g, 0.16, 0.66, 0.04, 0.04); }, { w: 0.7, h: 1.0, name: 'radio table' }),
  bed: (q) => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#c9b4e6'); D.rect(g, -1.0, 0, 0.12, 1.0, 0.04); D.rect(g, 0.9, 0, 0.1, 0.7, 0.04); D.rect(g, -1.0, 0.18, 2.0, 0.2);
    g.fillStyle = ink('#fbf6ea'); D.rect(g, -0.88, 0.38, 1.78, 0.16); D.rect(g, -0.85, 0.52, 0.45, 0.2, 0.08); g.fillStyle = ink(q); D.rect(g, -0.35, 0.5, 1.25, 0.12, 0.05); D.poly(g, [[-0.35, 0.5], [0.9, 0.5], [0.95, 0.25], [-0.3, 0.3]]); }, { w: 2.05, h: 1.05, name: 'made bed' }),
  cat: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#f0a45a'); D.ell(g, 0, 0.16, 0.32, 0.16); D.ell(g, 0.27, 0.2, 0.14, 0.12); D.poly(g, [[0.2, 0.28], [0.23, 0.4], [0.3, 0.3]]); D.poly(g, [[0.32, 0.28], [0.37, 0.39], [0.4, 0.26]]); D.poly(g, [[-0.3, 0.1], [-0.42, 0.24], [-0.36, 0.06]]);
    g.fillStyle = ink('#d98a40', 'print'); for (const x of [-0.12, 0.02, 0.14]) D.rect(g, x, 0.18, 0.05, 0.12); g.fillStyle = ink('#2a1810', 'print'); D.rect(g, 0.27, 0.22, 0.08, 0.015); }, { w: 0.9, h: 0.45, name: 'cat' }),
  cork: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#b88a5a'); D.rect(g, -0.45, 0, 0.9, 0.65, 0.03); g.fillStyle = ink('#d9b07a'); D.rect(g, -0.4, 0.05, 0.8, 0.55);
    for (const [x, y, c] of [[-0.25, 0.4, '#f6d36a'], [0.05, 0.42, '#a8d8f0'], [0.22, 0.2, '#f2a9b6'], [-0.15, 0.15, '#fbf6ea']]) { g.fillStyle = ink(c, 'print'); D.rect(g, x - 0.1, y - 0.08, 0.2, 0.16); g.fillStyle = ink('#e0766a', 'print'); D.ell(g, x, y + 0.06, 0.02, 0.02); } }, { w: 0.95, h: 0.7, name: 'cork board' }),
};
/** one dollhouse: a room in section on its own lot, a roof of its kind, its furniture and its sleepers; returns
 *  { rb, lampC (the light that goes out), zz, height } */
function dollhouse(H, kind) {
  const at = (In, piece, x, z, { y = 0, ry = 0, s = 1 } = {}) => { const m = put(H, In, piece, { x, y, z, ry, ppu: 90 }); m.scale.setScalar(s); return m; };
  const zzArt = P2.drawnPiece((g, ink) => { g.fillStyle = ink('#f3f0ff'); for (const [x, y, s] of [[0, 0, 0.22], [0.28, 0.32, 0.17], [0.5, 0.58, 0.13]]) D.poly(g, [[x - s, y + s], [x + s, y + s], [x - s * 0.6, y], [x + s, y], [x + s, y - 0.06], [x - s, y - 0.06], [x + s * 0.6, y + s - 0.06], [x - s, y + s - 0.06]]); }, { w: 0.9, h: 0.9, name: 'zzz' });
  let rb, lampC, zz, height;
  if (kind === 'couple') {          // a red brick cottage, coral scalloped roof, flower boxes; inside: the double bed, fairy lights, music
    const w = 4.0, d = 3.2, h = 2.9, brick = '#c46a55';
    rb = roomBox(H, { w, d, h, openFront: false, inside: wallpaperP('#f7e4e1', '#e9a9b2', { kind: 'dots' }), floor: boardsP('#c99a72'),
      outside: wallP(brick, { trim: '#f6ead8', bricks: true, wins: [[0, 1.0, 0.9, 1.0]] }),
      front: wallP(brick, { trim: '#f6ead8', bricks: true, wins: [[-1.15, 1.25, 0.75, 0.95], [1.15, 1.25, 0.75, 0.95]], boxes: [[-1.15, 1.1, 0.95], [1.15, 1.1, 0.95]], door: [0, 0.78, 1.7], doorCol: '#3fb0a6' }), roof: plainP('#e9a093') });
    gable(H, rb.node, { w: w + 0.14, d: d + 0.14, h: h + 0.08, rh: 1.5, col: '#e98a7a', tiles: 'scallop' });
    const In = rb.inside, back = -d / 2 + 0.06;
    lay(H, In, F.rug('#e0766a', '#f6d36a'), { x: 0.3, z: 0.6 });
    at(In, bedArts.couple(), -0.35, -0.65, { s: 0.95 });
    lampC = at(In, lightStringArt({ w: 3.4, h: 2.65, sag: 0.3, n: 10, posts: false }), 0, back);
    at(In, homeArts.poster('#3c3f63', '#f6d36a'), -1.25, back, { y: 1.55, s: 0.8 }); at(In, homeArts.poster('#e0766a', '#fbf3e6'), 1.05, back, { y: 1.45, s: 0.75 });
    at(In, homeArts.record(), 1.45, 0.55, { s: 0.85 }); at(In, F.guitar(), 1.7, -0.95, { ry: -0.5, s: 0.8 });
    at(In, F.plant('#4f8a6a'), -1.6, 0.85, { s: 0.7 }); at(In, F.slippers(), -0.4, 0.35); at(In, F.slippers(), 0.15, 0.4);
    zz = at(In, zzArt, -0.95, -0.55, { y: 1.45, s: 0.9 }); height = h + 1.6;
  } else if (kind === 'family') {   // a mint clapboard house, blue roof and chimney; inside: the bunk bed, a tent, toys, the dog
    const w = 4.6, d = 3.6, h = 3.2, mint = '#cfe8d8';
    rb = roomBox(H, { w, d, h, openFront: false, inside: wallpaperP('#e6f3e7', '#9ccfa9', { kind: 'stars' }), floor: boardsP('#b88a64'),
      outside: wallP(mint, { trim: '#ffffff', siding: true, wins: [[-0.9, 1.1, 0.9, 1.0], [0.9, 1.1, 0.9, 1.0]], shutter: '#6f86d6' }),
      front: wallP(mint, { trim: '#ffffff', siding: true, wins: [[-1.4, 1.3, 0.85, 1.0], [1.45, 1.3, 0.85, 1.0], [0, 2.35, 0.6, 0.6, true]], shutter: '#6f86d6', door: [0, 0.85, 1.75], doorCol: '#e0a35a' }), roof: plainP('#9fb0e6') });
    gable(H, rb.node, { w: w + 0.14, d: d + 0.14, h: h + 0.08, rh: 1.9, col: '#6f86d6', tiles: 'lines' });
    const ch = card(H, [rect(0.55, 1.6), wallP('#c97a62', { trim: '#e9dcc8', bricks: true })], { ppu: 60 }); ch.position.set(1.3, h + 0.9, -0.4); rb.node.add(ch);
    const In = rb.inside, back = -d / 2 + 0.06;
    lay(H, In, F.rug('#7fb08a', '#f6d36a'), { x: 0.2, z: 0.7 });
    at(In, bedArts.family(), -1.15, -1.05, { s: 0.98 });
    lampC = at(In, homeArts.nightlight(), 0.15, back, { y: 1.1, s: 0.8 });
    at(In, homeArts.tent(), 1.45, -0.95, { s: 0.85 }); at(In, F.drawing('#e0766a'), 0.5, back, { y: 1.95 }); at(In, F.drawing('#6f8fd0'), -0.2, back, { y: 2.15, s: 0.9 });
    at(In, F.rockinghorse(), 1.55, 0.75, { s: 0.8 }); at(In, F.toybox(), -1.75, 0.8, { s: 0.85 }); at(In, F.teddy(), 0.55, 0.95, { s: 0.6 }); at(In, F.dogbed(), -0.45, 1.05, { s: 0.75 });
    zz = at(In, zzArt, -0.95, -0.95, { y: 2.4, s: 0.85 }); height = h + 2.0;
  } else if (kind === 'elders') {   // a cream stone house with a flat roof: a rail, a chimney, pots; inside: the twin beds, the clock, the radio
    const w = 4.4, d = 3.4, h = 2.7, stone = '#efe3c8';
    rb = roomBox(H, { w, d, h, openFront: false, inside: wallpaperP('#f2ead8', '#d6b98a', { kind: 'stripes' }), floor: boardsP('#a97f5e'),
      outside: wallP(stone, { trim: '#fbf6ea', stone: true, wins: [[0, 0.9, 0.8, 1.2, true]] }),
      front: wallP(stone, { trim: '#fbf6ea', stone: true, wins: [[-1.3, 0.95, 0.8, 1.25, true], [1.3, 0.95, 0.8, 1.25, true]], door: [0, 0.9, 1.75], doorCol: '#7d6a8f' }), roof: plainP('#d9cdb6') });
    put(H, rb.top, [rect(0.6, 1.1), wallP('#a9705a', { trim: '#d9c3a8', bricks: true })], { x: 1.4, z: -0.9 });
    put(H, rb.top, K.fenceArt({ w: 4.4, h: 0.45, n: 10, wood: '#f2ede4' }), { z: 1.72 });
    for (const [x, c] of [[-1.4, '#f2a9b6'], [-0.5, '#f6d36a']]) put(H, rb.top, F.plant(c === '#f2a9b6' ? '#5a8a6a' : '#4f8a6a'), { x, z: 1.2 }).scale.setScalar(0.6);
    const In = rb.inside, back = -d / 2 + 0.06;
    lay(H, In, F.rug('#c78ad0', '#f6d36a'), { x: 0.0, z: 0.6 });
    at(In, bedArts.elders(), -0.35, -0.75, { s: 0.95 });
    at(In, homeArts.grandclock(), -1.85, -1.3, { s: 0.85 }); at(In, F.frame(2), -0.85, back, { y: 1.65, s: 0.8 }); at(In, F.frame(0), 0.15, back, { y: 1.75, s: 0.7 });
    at(In, shelfArt({ w: 1.1, h: 1.7 }), 2.1, -0.5, { ry: -PI / 2, s: 0.85 }); at(In, F.armchair('#7fb08a'), 1.35, 0.55, { ry: -0.3, s: 0.8 }); at(In, F.knitting(), 0.75, 0.95, { s: 0.75 });
    lampC = at(In, F.floorlamp(), 1.85, 0.15, { s: 0.8 }); at(In, homeArts.radio(), -1.55, 0.6, { s: 0.85 }); at(In, F.slippers(), -0.75, 0.25); at(In, F.slippers(), 0.25, 0.3);
    zz = at(In, zzArt, -0.4, -0.6, { y: 1.35, s: 0.85 }); height = h + 1.4;
  } else {                          // a tall narrow lavender house, steep orange roof; inside: asleep at her desk, an empty bed, the cat
    const w = 3.8, d = 3.2, h = 3.4, lav = '#ddd3f0';
    rb = roomBox(H, { w, d, h, openFront: false, inside: wallpaperP('#ece8fb', '#b9a8e6', { kind: 'stars' }), floor: boardsP('#c4976e'),
      outside: wallP(lav, { trim: '#ffffff', wins: [[0, 1.2, 0.8, 1.4]], shutter: '#c977a6' }),
      front: wallP(lav, { trim: '#ffffff', wins: [[-0.85, 1.0, 0.85, 1.55], [0.95, 2.45, 0.6, 0.6, true]], boxes: [[-0.85, 0.85, 1.05]], door: [0.95, 0.75, 1.75], doorCol: '#c977a6' }), roof: plainP('#efc08a') });
    gable(H, rb.node, { w: w + 0.14, d: d + 0.14, h: h + 0.08, rh: 2.2, col: '#e0a35a', tiles: 'scallop' });
    const In = rb.inside, back = -d / 2 + 0.06;
    lay(H, In, F.rug('#6f86d6', '#f2a9b6'), { x: -0.2, z: 0.55 });
    at(In, bedArts.student(), 0.55, -0.6, { s: 0.98 });
    lampC = at(In, tableLampArt({ col: '#f6d79a' }), 1.45, -0.62, { y: 1.07, s: 0.6 });
    at(In, homeArts.bed('#a9bce6'), -1.0, -1.1, { s: 0.82 });
    at(In, nightWindowArt({ w: 0.9, h: 1.0 }), 0.3, back, { y: 1.45 }); at(In, homeArts.cat(), 0.3, back + 0.12, { y: 1.33, s: 0.8 });
    at(In, homeArts.cork(), -1.0, back, { y: 1.8, s: 0.9 }); at(In, shelfArt({ w: 0.9, h: 1.5 }), 1.85, 0.4, { ry: -PI / 2, s: 0.8 }); at(In, F.plant('#4f8a6a'), -1.55, 0.95, { s: 0.65 });
    zz = at(In, zzArt, 0.25, -0.55, { y: 1.85, s: 0.85 }); height = h + 2.4;
  }
  zz.userData.y0 = zz.position.y;
  return { rb, lampC, zz, height };
}
