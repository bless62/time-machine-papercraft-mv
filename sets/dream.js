/*
 * SET: DREAM. A violet dream page: a giant pocket-watch dial printed into the floor with three paper hands raised
 * over it, the hours as tiles that stand up round the rim, cogs, cloud banks, lantern trees, clocks and stars hanging
 * from threads. Two instances: dream-clock (47.6 - 71.9 s: one chance at life, pushing the minute hand back, the hours
 * standing up, photographs raining down) and dream-trip (122.4 - 141.9 s: the bed wakes as a time machine, drives the
 * star road past memories to "you" on her hill, the dream folds away).
 *
 * PAPER SPEC
 * BRIEF    a dream at night, violet and gold; time that only runs one way; a ride back in time; must: the giant clock,
 *          the push, the bed as a machine, the meeting, the dream folding shut
 * SUBJECT  the clock is the floor itself: the dreamer is a tiny figure standing on its dial under hands as long as houses
 * STOCK    cardstock, quiet fibre; stock '#f3f1f3'
 * PALETTE  floor indigo #605f86 / washes #58567d #69678d #5f6287; dial cream #e4dfd2, rim gold #baaa8a; clouds lilac
 *          #d4cde2, periwinkle #babdd5, blush #e2cdd6; cogs brass #baaa8a; hands plum #5a445f, second hand red #b3766a;
 *          stars #d7c59a; shadow leak violet #685288
 * LIGHT    key lilac-white #efe9f8 2.3 from the upper left, pink fill 0.8, violet sky, lamps 4, panes glow 1.3
 * LENS     fov 26, pitch 24 (only with cloud banks closing the top) to 72, band 0.3, blur 16-18
 * GROUND   the indigo page printed as a star chart: dots, constellation lines, lilac cloud washes; the dial; a gold road
 * LAYOUT   the dial at the centre, cogs and clouds round it facing in; the road east of it with three memories along it
 *          (a blossom picnic, a ferris wheel, a sailboat pond) and "you"'s hill at its end
 * MOTION   hands tick with a sprung overshoot; tiles rise one per beat; cogs turn; the bed's wheels turn with distance
 * LIFE     glowing dust, chimney puffs from the bed, stars twinkling
 * TYPES    dial printed, hands paper beams (flat prisms), centre pin a prism, tiles cards, cogs cards on posts, clouds
 *          layered sails, lantern trees crosses, the bed a prism with cards, people paper models / flat extras
 */
import { createHarness, MOODS } from '../harness.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { P2, THREE, L, BAR, bar, beat, film, hangIn, lift, cameraRig, track, POSE, shade, mix, rgba, base, sstep, lerp, lerp3, clamp01, twinkle, printText } from '../mv/core.js';
import * as K from '../mv/props.js';
import { actor, pathOf } from '../mv/doll.js';
import { sketchReveal, frontAt } from '../mv/reveal.js';

export default async function dream(ctx) {
  const TRIP = ctx.part === 'trip';
  const C = { floor: '#636dac', wash: ['#5964a7', '#757db2', '#666fad', '#747ab1'], dial: '#f8f5ed', rim: '#d0b67e', ink: '#4c446a', road: '#ddcc95',
    clouds: ['#eae3f7', '#c8cfed', '#f4dce7', '#d9ddf3'], brass: '#cfb682', plum: '#5a4f7d', red: '#cd847d' };
  const moods = { ...MOODS,
    dream: { key: '#f3effa', ki: 2.6, dir: [-0.7, 0.95, 0.55], fill: '#caaec7', fi: 0.98, sky: '#a7a0c6', skyG: '#594e71', si: 0.85, leak: '#685288', wrap: 0.38, glow: 1.3, lamp: 4,
      post: { exposure: 1.06, tint: [1.0, 0.99, 1.03], saturation: 0.94, contrast: 0.98, haze: '#525288', hazeStart: 75, hazeEnd: 230, hazeAmount: 0.32, vignette: 0.06, vignetteColor: '#261b46', shadowTint: '#2d2357', shadowLift: 0.08, aoTint: '#2d2357' } },
    fade: { key: '#b1acc5', ki: 1.2, dir: [-0.7, 0.95, 0.55], fill: '#8a85a2', fi: 0.73, sky: '#5c5582', skyG: '#2e2748', si: 0.7, leak: '#4c3f72', glow: 0.6, lamp: 1.5,
      post: { exposure: 0.92, saturation: 0.85, haze: '#2d2757', hazeStart: 50, hazeEnd: 180, hazeAmount: 0.8, vignette: 0.22, vignetteColor: '#1a1639', shadowTint: '#231b4b' } } };
  const H = createHarness({ bounds: { x0: -70, x1: 80, z0: -70, z1: 60 }, ground: C.floor, stock: '#fbfbfc',
    view: { pitch: 48, dist: 44, target: [0, 1.5, 0], fov: 26 }, light: { keyDir: [-0.7, 0.95, 0.55], shadowExtent: 55, distance: 110, mapSize: 4096, leak: '#685288' },
    lens: { focusBand: 0.3, ramp: 0.3, maxBlur: 17, greenDesat: 0, aoTint: '#2d2357' }, moods, mood: 'dream', autoOpen: false, roam: true, crossTurn: 40 });
  const F = film(H, ctx), { at, each } = F;
  const popup = (pts, paint, o = {}) => H.popup(pts, paint, o);
  const D = P2.draw2;
  const R = 15;                                         // the dial
  const polar = (r, deg) => { const a = deg * Math.PI / 180; return [r * Math.sin(a), -r * Math.cos(a)]; };   // clockwise from XII (-z)
  const faceIn = (x, z) => Math.atan2(-x, -z);
  const road = P2.pathLine([[21, 24], [27, 17], [34, 10], [39, 2], [40, -7], [35, -15], [27, -20], [18, -24], [11, -27]]);
  const HILL = [7.5, -29.5];

  // ---- the printed floor: star chart, cloud washes, the dial, the gold road ------------------------------------------
  const sheet = H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, drifts }) => {
    washes(C.wash);
    washes(['#838ac0', '#9097ce'], { scales: [[30, 120, 300, 0.12]] });
    // constellations: dots joined by thin dashed cream lines
    for (let k = 0; k < 26; k++) {
      let x = (rnd() - 0.5) * 140, z = (rnd() - 0.5) * 120; if (Math.hypot(x, z) < R + 3) continue;
      g.strokeStyle = 'rgba(240,228,196,0.45)'; g.lineWidth = 0.07 * ppu; g.setLineDash([0.35 * ppu, 0.25 * ppu]); g.beginPath(); g.moveTo(X(x), Z(z));
      const pts = [[x, z]]; for (let i = 0; i < 4; i++) { x += (rnd() - 0.5) * 9; z += (rnd() - 0.5) * 9; g.lineTo(X(x), Z(z)); pts.push([x, z]); } g.stroke(); g.setLineDash([]);
      for (const [px, pz] of pts) { g.fillStyle = '#e2dabf'; g.beginPath(); g.arc(X(px), Z(pz), 0.22 * ppu, 0, 7); g.fill(); }
    }
    drifts((x, y) => { g.fillStyle = rgba(rnd() < 0.7 ? '#e7e0ca' : '#d4cde2', 0.5 + rnd() * 0.4); const r = (0.4 + rnd() * 1.4); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, { n: 26000, inside: 0.5, outside: 0.08 });
    // the dial: a gold rim, the cream face, minute ticks, a printed inner ring
    const ring = (r, n = 96) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; });
    torn(ring(R + 1.1), shade(C.rim, -0.15)); torn(ring(R + 0.7), C.rim, 'rgba(255,240,200,0.6)'); torn(ring(R), C.dial, 'rgba(255,250,236,0.5)');
    g.strokeStyle = rgba(C.rim, 0.7); g.lineWidth = 0.18 * ppu; g.beginPath(); g.arc(X(0), Z(0), (R * 0.62) * ppu, 0, 7); g.stroke();
    g.strokeStyle = rgba(C.ink, 0.25); g.lineWidth = 0.06 * ppu; g.beginPath(); g.arc(X(0), Z(0), (R * 0.6) * ppu, 0, 7); g.stroke();
    for (let k = 0; k < 60; k++) { const [x0, z0] = polar(R - 0.4, k * 6), [x1, z1] = polar(R - (k % 5 ? 1.0 : 1.9), k * 6); g.strokeStyle = C.ink; g.lineWidth = (k % 5 ? 0.12 : 0.3) * ppu; g.beginPath(); g.moveTo(X(x0), Z(z0)); g.lineTo(X(x1), Z(z1)); g.stroke(); }
    // a star rose at the centre
    g.fillStyle = rgba(C.rim, 0.8); g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = (i % 2 ? 1.3 : 3.2) * ppu; i ? g.lineTo(X(0) + Math.cos(a) * r, Z(0) + Math.sin(a) * r) : g.moveTo(X(0) + Math.cos(a) * r, Z(0) + Math.sin(a) * r); } g.closePath(); g.fill();
    // the gold star road
    torn(bandOf(road.pts, 1.9), shade(C.road, -0.35), 'rgba(255,240,200,0.4)'); torn(bandOf(road.pts, 1.5), C.road, 'rgba(255,246,220,0.6)');
    for (let i = 2; i < road.pts.length - 1; i += 3) { const [x, z] = road.pts[i]; g.fillStyle = '#f4eedc'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 - Math.PI / 2, r = (k % 2 ? 0.18 : 0.42) * ppu; k ? g.lineTo(X(x) + Math.cos(a) * r, Z(z) + Math.sin(a) * r) : g.moveTo(X(x) + Math.cos(a) * r, Z(z) + Math.sin(a) * r); } g.closePath(); g.fill(); }
    // the pond of the sailboat memory and the picnic blanket
    const pond = Array.from({ length: 30 }, (_, i) => { const a = i / 30 * Math.PI * 2; return [27.5 + Math.cos(a) * 4.2, -10.5 + Math.sin(a) * 2.8]; });
    torn(pond.map(([x, z]) => [27.5 + (x - 27.5) * 1.12, -10.5 + (z + 10.5) * 1.12]), '#e4dfd2'); torn(pond, '#98a6be', 'rgba(255,250,236,0.5)');
    g.save(); g.translate(X(36.5), Z(17.5)); g.rotate(0.4); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#ece5d7' : '#c38b93'; g.fillRect((i - 2.5) * 0.8 * ppu, (j - 2) * 0.8 * ppu, 0.8 * ppu, 0.8 * ppu); } g.restore();
  });
  const freeD = (x, z, m = 0) => Math.hypot(x, z) > R + 2.5 + m && road.dist(x, z) > 3.2 + m && Math.hypot(x - HILL[0], z - HILL[1]) > 6 + m
    && Math.hypot(x - 36.5, z - 17.5) > 4.5 + m && Math.hypot(x - 46.5, z + 3) > 5 + m && Math.hypot(x - 27.5, z + 10.5) > 5.5 + m && Math.hypot(x - 17, z + 19) > 8 + m;

  // ---- pieces --------------------------------------------------------------------------------------------------
  let rnd = K.rnd(55);
  const risers = [];
  const add = (h, x, z) => { h.rx = x; h.rz = z; risers.push(h); return h; };
  // the hands: paper beams (flat prisms) on a centre pin, raised over the dial
  const beam = (Lh, w, h, col, seed) => {
    const paint = (P) => { base(P, col, { k: 0.1, shadeAlpha: 0.2 }); P.layer((gg) => { gg.fillStyle = shade(col, 0.22); gg.fillRect(P.box.x0 + P.box.w * 0.35, P.box.y0 + 0.4, P.box.w * 0.3, P.box.h - 0.8); }, col, { depth: 0.6 }); P.marks('rivet', { color: C.rim, alpha: 0.8, size: 0.4, units: true, density: 0.4 }); };
    const n = prismFold([[-w / 2, 0], [w / 2, 0], [w / 2, -Lh], [0, -Lh - w * 1.2], [-w / 2, -Lh]], { h, roof: 'flat', paper: H.paper, seed, paints: { wall: paint, roof: paint }, print: { pxPerUnit: 60 } });
    n.userData.follow(1); return n;
  };
  const hands = [[8.5, 1.15, 0.5, C.plum, 1.1], [12.6, 0.85, 0.42, C.plum, 2.2], [13.8, 0.32, 0.22, C.red, 4.4]].map(([Lh, w, h, col, y], k) => {
    const piv = new THREE.Group(); piv.position.y = y; H.scene.add(piv);
    const b = beam(Lh, w, h, col, 800 + k * 10); b.position.z = Lh * 0.1; piv.add(b); return piv;
  });
  const setHand = (k, deg) => { hands[k].rotation.y = -deg * Math.PI / 180; };
  const handY = [1.1, 2.2, 4.4];
  const liftHands = (T, t0) => hands.forEach((hd, k) => { hd.visible = T > t0 - 0.12; hd.position.y = 0.03 + (handY[k] - 0.03) * lift(T, t0 + 0.05 + k * 0.14); });
  const pin = prismFold(P2.shape.ngon(8, 0.65), { h: 5.2, roof: 'pyramid', roofH: 1.2, center: true, paper: H.paper, seed: 840, paints: { wall: (P) => { base(P, C.rim); P.marks('rivet', { color: '#887354', alpha: 0.6, size: 0.12 }); }, roof: (P) => base(P, shade(C.rim, 0.1)) }, print: { pxPerUnit: 70 } });
  add(popup(null, null, { node: pin, height: 6.4, x: 0, z: 0, level: true }), 0, 0);
  // the hour tiles round the rim, facing in
  const NUM = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  const tiles = NUM.map((t, k) => { const [x, z] = polar(R - 3.2, k * 30); return popup(...K.numeralArt(t, { w: t.length > 2 ? 4.2 : 3.4, h: 3.0 }), { x, z, yaw: faceIn(x, z), res: 1.4, level: true }); });
  // cogs on posts round the back of the dial, facing in
  const cogs = [];
  for (const [deg, r, Rg, n] of [[-62, R + 4.4, 3.2, 14], [-38, R + 6.6, 2.2, 10], [-12, R + 4.2, 3.8, 16], [18, R + 6.2, 2.6, 12], [-88, R + 5.5, 2.4, 10], [-112, R + 5.2, 2.2, 10]]) {
    const [x, z] = polar(r, deg), grp = new THREE.Group();
    const [pp, ppaint] = [K.rectPts(0.5, Rg + 0.4), (P) => base(P, '#756b8a')];
    grp.add(makeCard(pp, { paint: ppaint, paper: H.paper, seed: 850 + cogs.length, pxPerUnit: 50 }));
    const ax = new THREE.Group(); ax.position.set(0, Rg + 0.4, 0.12); grp.add(ax);
    const [gp, gpaint] = K.gearArt({ R: Rg, col: rnd() < 0.5 ? C.brass : '#c8b898', n });
    ax.add(makeCard(gp, { paint: gpaint, paper: H.paper, seed: 860 + cogs.length, pxPerUnit: 60, folds: [], back: 'mirror' }));
    cogs.push({ ax, dir: cogs.length % 2 ? 1 : -1, rate: 1.6 / Rg, h: add(popup(null, null, { node: grp, height: Rg * 2, x, z, yaw: faceIn(x, z), level: true }), x, z) });
  }
  // cloud banks and lantern trees all round, facing in (or toward the road)
  const cloudBank = (x, z, s = 1, yaw = faceIn(x, z)) => {
    const n = 3, layers = [];
    for (let k = 0; k < n; k++) layers.push({ pts: K.cloudArt(rnd, { w: (9 - k * 1.6) * s, h: (4.2 - k * 0.8) * s, col: shade(C.clouds[(k + Math.floor(rnd() * 4)) % 4], k * 0.06) })[0], paint: null, d: k * 0.9, dx: (k - 1) * 1.2 * s });
    layers.forEach((Ly, k) => { Ly.paint = K.cloudArt(K.rnd(900 + Math.floor(x * 7 + z * 13) + k), { w: (9 - k * 1.6) * s, h: (4.2 - k * 0.8) * s, col: shade(C.clouds[(k + 1) % 4], k * 0.06) })[1]; });
    for (const h of H.stack(x, z, layers, { yaw, res: 0.9, sway: 0.15 })) add(h, x, z);
  };
  for (let k = 0; k < 22; k++) { const deg = k * (360 / 22) + rnd() * 8, r = R + 9 + rnd() * 6, [x, z] = polar(r, deg); if (freeD(x, z, 0.5)) cloudBank(x, z, 0.9 + rnd() * 0.4); }
  for (let k = 0; k < 26; k++) { const deg = k * (360 / 26) + 7, r = R + 5 + rnd() * 12, [x, z] = polar(r, deg); if (!freeD(x, z, 0.5)) continue;
    add(popup(...K.cypressArt(rnd, { w: 2.0, h: 5.5 + rnd() * 2, col: ['#53677d', '#5d5d81', '#527178'][k % 3], acc: '#d7c59a', trunk: '#5a4a5a' }), { x, z, cross: true, sway: 0.3, res: 1.1 }), x, z); }
  // the dream town round the dial: violet houses with lit windows, lilac trees and cypress lanterns, little gardens,
  // star lamps along the gold road, and tall cloud banks far out that close the low shots
  rnd = K.rnd(77);
  const DW = ['#f3effa', '#e9eef8', '#f9edf3', '#f8f3ea', '#edeaf8'], DR = ['#8484c5', '#a582be', '#6a90b6', '#c989a3', '#9385c7'];
  const placedD = [], okD = (x, z, r) => placedD.every(([px, pz, pr]) => Math.hypot(x - px, z - pz) > r + pr);
  let hn = 0;
  for (let gz = -62; gz <= 54; gz += 4.4) for (let gx = -64; gx <= 74; gx += 4.4) {
    const x = gx + (rnd() - 0.5) * 3, z = gz + (rnd() - 0.5) * 3, r = Math.hypot(x, z);
    if (r < R + 12 || !freeD(x, z, 1.0)) continue;
    const t = rnd();
    if (t < 0.17 && r > 30 && okD(x, z, 3.2)) {
      const w = 3.8 + rnd(), d = 3.2 + rnd() * 0.6, wallH = 3.0 + rnd() * 1.4, roofH = 2.0 + rnd() * 0.6, yaw = Math.atan2(-x, -z) * 0.25 + (rnd() - 0.5) * 0.3;
      const node = K.makeHouse(H, x, z, { w, d, wallH, roofH, seed: 400 + hn, colors: { wall: DW[hn % 5], roof: DR[(hn * 3) % 5], shutter: '#776d95', door: '#594e71', flower: '#e4c4d2' } }); hn++;
      add(popup(null, null, { node, height: wallH + roofH, x, z, yaw, level: true }), x, z); H.glowing(node); placedD.push([x, z, 3.2]); continue;
    }
    if (t < 0.45 && okD(x, z, 2.2)) {
      placedD.push([x, z, 2.2]);
      if (rnd() < 0.5) add(popup(...K.treeArt(rnd, { w: 4.6, h: 6.4, crown: ['#9690cb', '#a884b6', '#7a86bc'][Math.floor(rnd() * 3)], acc: ['#e4def5', '#decd99'], trunk: '#594c65', blossom: rnd() < 0.5 ? ['#eee3ee', '#e4c4d2', '#d7c59a'] : null }), { x, z, cross: true, sway: 0.4 }), x, z);
      else add(popup(...K.cypressArt(rnd, { w: 2.0, h: 5.5 + rnd() * 2.5, col: ['#5e70ac', '#7971ae', '#4e8aa1'][Math.floor(rnd() * 3)], acc: '#decd99', trunk: '#594c65' }), { x, z, cross: true, sway: 0.3 }), x, z);
      continue;
    }
    if (t < 0.52 && r > 40 && okD(x, z, 4)) { placedD.push([x, z, 4]); cloudBank(x, z, 1.0 + rnd() * 0.4); continue; }
    if (t < 0.85) {
      const n = 2 + Math.floor(rnd() * 2);
      for (let k = 0; k < n; k++) {
        const kx = x + (rnd() - 0.5) * 2.6, kz = z + (rnd() - 0.5) * 2.2, kind = rnd();
        if (!freeD(kx, kz, 0.4)) continue;
        const art = kind < 0.4 ? K.bushArt(rnd, { w: 2.4 + rnd(), h: 1.3 + rnd() * 0.5, col: ['#8289be', '#947fb4', '#718fae'][Math.floor(rnd() * 3)], acc: ['#decd99', '#efccdc'] })
          : kind < 0.7 ? K.flowerBedArt(rnd, { w: 2 + rnd(), h: 0.9, col: '#6b6b8a', petals: ['#d7c59a', '#e4c4d2', '#d5cfe7'] })
          : K.rockArt(rnd, { w: 1.4 + rnd(), h: 0.8 + rnd() * 0.5, col: '#9898ac', cap: null });
        add(popup(...art, { x: kx, z: kz, sway: 0.4 }), kx, kz);
      }
    }
  }
  const RD = pathOf(road.pts);
  for (let s2 = 6; s2 < RD.total - 4; s2 += 7.5) { const [x, z] = RD.at(s2), k = Math.floor(s2 / 7.5) % 2 ? 1 : -1, nx = RD.at(s2 + 0.5)[1] - z, nz = -(RD.at(s2 + 0.5)[0] - x), nl = Math.hypot(nx, nz) || 1, lx = x + k * nx / nl * 2.6, lz = z + k * nz / nl * 2.6;
    add(popup(...K.lampArt({ h: 4.0, iron: '#594c65', pane: '#e7d9b4' }), { x: lx, z: lz, cross: true, res: 1.2 }), lx, lz); }
  for (let k = 0; k < 20; k++) { const [x, z] = polar(60 + (k % 3) * 3, k / 20 * 360 + 5); if (x > 76 || x < -66 || z > 56 || z < -66) continue; cloudBank(x, z, 1.8); }
  // the paper sky: stars, the moon, clocks on threads
  rnd = K.rnd(66);
  const hangs = [];
  for (let k = 0; k < 24; k++) { const r = 4 + rnd() * 26, a = rnd() * 360, [x, z] = polar(r, a); hangs.push(K.hanging(H, K.starArt(0.6 + rnd() * 0.6, { col: ['#d7c59a', '#dccea7', '#d4bc96'][k % 3] }), { x, z, y: 7 + rnd() * 10, seed: 70 + k, ppu: 90, glow: 1.4 })); }
  const moon = K.hanging(H, K.moonArt(2.6), { x: -9, z: -12, y: 14, seed: 9, ppu: 70, glow: 1.3 });
  const hclocks = [];
  for (const [x, y, z, Rc] of [[-11, 9.5, 6, 1.6], [9, 11, -7, 1.3], [-4, 12.5, -15, 1.8], [30, 8, 18, 1.4], [44, 9, 4, 1.5], [36, 8.5, -17, 1.4], [22, 9.5, -27, 1.3]]) {
    const o = K.hanging(H, K.clockFaceArt(Rc, { rim: '#806b8a' }), { x, z, y, seed: 120 + hclocks.length, ppu: 90, glow: 0.4, spin: 0.25 });
    const hh = [[Rc * 0.55, 0.12], [Rc * 0.8, 0.08]].map(([Lh, w], k) => { const p = new THREE.Group(); p.position.set(0, 0, 0.07 + k * 0.04); o.card.add(p); const [hp, hpaint] = K.handArt(Lh, { w }); p.add(makeCard(hp, { paint: hpaint, paper: H.paper, seed: 140 + hclocks.length * 3 + k, pxPerUnit: 120, folds: [], contact: null, thickness: 0.03 })); return p; });
    hclocks.push({ o, hh, phase: rnd() * 6 });
  }

  const L1 = new Map(); for (const o of [...hangs, moon, ...hclocks.map((c) => c.o)]) L1.set(o, o.len);
  // ---- the road's memories, "you"'s hill, the bed ------------------------------------------------------------------
  const vign = [];                                          // [{ hinges, at: [x, z] }]
  const memory = (x, z, list) => { const hs = list.map(([pts, paint, o]) => popup(pts, paint, { x: x + (o.dx || 0), z: z + (o.dz || 0), ...o })); vign.push({ hs, x, z }); return hs; };
  memory(36.5, 17.5, [[...K.treeArt(K.rnd(31), { w: 5.6, h: 7.4, crown: '#8a6b80', acc: ['#e7cfd5', '#f0e7df'], trunk: '#715a5a', blossom: ['#f1eae3', '#e4c4cb', '#d5c293'] }), { dx: -1.5, dz: -2.5, cross: true, res: 1.3 }],
    [...K.personArt('dreamer', { h: 2.0 }), { dx: -0.6, dz: 0.6, yaw: 0.5 }], [...K.personArt('you', { h: 2.0 }), { dx: 0.7, dz: 0.4, yaw: 0.3 }]]);
  const fw = K.wheelArt({ R: 3.6 });
  { const x = 46.5, z = -3, grp = new THREE.Group();
    grp.add(makeCard(fw.stand[0], { paint: fw.stand[1], paper: H.paper, seed: 700, pxPerUnit: 50 }));
    const ax = new THREE.Group(); ax.position.set(0, 3.6 * 1.12, 0.15); grp.add(ax);
    ax.add(makeCard(fw.wheel[0], { paint: fw.wheel[1], holes: fw.wheel[2], paper: H.paper, seed: 701, pxPerUnit: 60, folds: [], back: 'mirror' }));
    const h = popup(null, null, { node: grp, height: 8, x, z, yaw: faceIn(x - 30, z), level: true }); vign.push({ hs: [h], x, z }); var wheelAxle = ax; }
  memory(27.5, -10.5, [[...P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#ece5d7'); D.poly(gg, [[-1.3, 0.5], [1.3, 0.5], [0.9, 0], [-0.9, 0]]); gg.fillStyle = ink('#947563'); D.rect(gg, -0.06, 0.4, 0.12, 2.2); gg.fillStyle = ink('#f2eee4'); D.poly(gg, [[0.05, 0.7], [0.05, 2.5], [1.2, 0.75]]); gg.fillStyle = ink('#c38b93'); D.poly(gg, [[-0.05, 0.9], [-0.05, 2.3], [-0.9, 0.95]]); gg.fillStyle = ink('#b3766a', 'print'); D.rect(gg, -1.0, 0.18, 2.0, 0.08); }, { w: 2.8, h: 2.7, name: 'boat' }), { dx: 0.5, yaw: 0.2, scale: 1.3, sway: 0.4 }]]);
  // "you"'s hill: nested sails, a lamp post, a bench
  for (let k = 0; k < 3; k++) add(popup(...K.hillArt(rnd, { w: 14 - k * 2.6, h: 3.4 - k * 0.8, col: shade('#958ea9', k * 0.1), crest: shade('#bab3cc', k * 0.08), marks: '#eae3ee', bumps: 1 }), { x: HILL[0] - 1 + k * 0.4, z: HILL[1] - 3.4 + k * 1.2, yaw: 0.35, res: 1.2 }), HILL[0], HILL[1] - 3);
  const hillLamp = add(popup(...K.lampArt({ h: 4.2, iron: '#594c65' }), { x: HILL[0] - 1.6, z: HILL[1] + 0.4, cross: true, res: 1.6 }), HILL[0], HILL[1]);
  H.lamp(HILL[0] - 1.6, 3.8, HILL[1] + 0.7, 1.0, 10);
  add(popup(...K.benchArt({ wood: '#8b7781' }), { x: HILL[0] + 1.8, z: HILL[1] - 0.8, yaw: 0.5, res: 1.6 }), HILL[0], HILL[1]);
  // the bed as a time machine
  const bedNode = K.makeBed(H, { machine: true, seed: 620 });
  const ROAD = pathOf(road.pts), BED0 = 3.0;
  const [bx0, bz0, by0] = ROAD.at(BED0);
  const bed = popup(null, null, { node: bedNode, height: 4, x: bx0, z: bz0, yaw: by0, level: true });
  // the people
  const dreamer = actor(H, 'dreamer', { x: 0, z: 0, yaw: 0 });
  const you = actor(H, 'you', { x: HILL[0] + 0.2, z: HILL[1] + 1.6, yaw: 1.0 });
  // photographs that rain down at the end of the clock dream
  const photos = ['tree', 'wheel', 'sea', 'bike', 'star', 'tree', 'sea', 'wheel', 'bike', 'star', 'tree'].map((kind, i) => {
    const [pp, ppaint] = K.photoArt({ w: 1.7, h: 2.0, kind, tape: false });
    const m = makeCard(pp, { paint: ppaint, paper: H.paper, seed: 1000 + i, pxPerUnit: 110, folds: [], back: 'kraft', contact: null, thickness: 0.05 });
    const grp = new THREE.Group(); grp.add(m); m.position.y = -1.0; H.scene.add(grp); grp.visible = false; return { grp, i };
  });

  // ---- life ----------------------------------------------------------------------------------------------------
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 23, wind: [0.6, 0.4], box: { w: 16, d: 14, h: 4 } });
  life.motes({ count: 60, colors: ['#f4eedc', '#ede6f7', '#d7c59a'], size: [0.04, 0.07], speed: [0.1, 0.3], height: [0.3, 3.5], glow: 1.4 });
  if (TRIP) life.puffs({ at: [{ object: bedNode.userData.chimneyH.pivot.children[0], offset: [0, 2.1, 0] }], perEmitter: 4, life: 3.6, rise: 0.55, size: [0.07, 0.16], colors: ['#f3eef2', '#eae6ee'], day: 1, night: 1 });
  life.reset(H.target); H.onStep((t, dt) => life.update(dt, H.target)); H.onRestart(() => life.reset(H.target));

  // ---- timeline ------------------------------------------------------------------------------------------------
  const cam = H.camera.position;
  let RISE = 0, rv = null;
  const sky = (T) => { hangs.forEach((o, i) => { hangIn(o, T, rv.at(o.x, o.z) + 0.3, L1.get(o)); o.card.userData.setGlow?.(0.8 + 0.9 * twinkle(T, i)); o.update(T, cam); }); hangIn(moon, T, rv.at(moon.x, moon.z) + 0.4, L1.get(moon)); moon.update(T, cam); };
  const spinClocks = (T, rate) => hclocks.forEach((c, i) => { hangIn(c.o, T, rv.at(c.o.x, c.o.z) + 0.35, L1.get(c.o)); c.o.update(T, cam); c.hh[1].rotation.z = -(T * rate + c.phase) * Math.PI * 2; c.hh[0].rotation.z = -(T * rate / 12 + c.phase) * Math.PI * 2; });
  const hideFar = () => { bed.reset(0); bed.group.visible = false; you.h.group.visible = false; vign.forEach((v) => v.hs.forEach((h) => (h.group.visible = false))); };

  if (!TRIP) {
    // ======== the clock dream ========
    rv = sketchReveal(H, F, sheet, { at: frontAt({ origin: [0, 0], t0: 48.05, speed: 3.6, wobble: 0.8 }), cell: 4.6, flatOnly: [...tiles, ...cogs.map((c) => c.h)], ignore: [bed, ...bedNode.userData.parts, you.h, ...vign.flatMap((v) => v.hs)] });
    RISE = rv.at(0, 0) + 0.1;
    at(F.FROM, () => hideFar());
    tiles.forEach((h, k) => at(L.ooh + k * (BAR / 4), () => H.fold(h, true)));
    cogs.forEach((c, k) => at(60.6 + k * 0.33, () => H.fold(c.h, true)));
    // the minute hand: ticks each bar, the struggle back, the spring forward
    const MIN0 = -40;
    const minuteAt = (T) => {
      const ticks = Math.max(0, Math.floor((Math.min(T, 54.16) - 47.44) / BAR)), tf = (Math.min(T, 54.16) - 47.44) / BAR - ticks, kick = ticks > 0 || tf > 0 ? (tf < 0.3 ? Math.sin(tf / 0.3 * Math.PI) * 1.2 * Math.exp(-tf * 4) : 0) : 0;
      let deg = MIN0 + (ticks + sstep(0, 0.08, tf)) * 6 + kick;
      if (T > 54.3) deg -= 11 * sstep(54.4, 57.2, T) + Math.sin(T * 9) * 0.5 * sstep(54.4, 55, T) * (1 - sstep(57, 57.3, T));
      if (T > 57.3) { const u = T - 57.35; deg += (u > 0 ? 17 * (1 - Math.exp(-u * 7) * Math.cos(u * 16)) : 0); }
      return deg;
    };
    const hourAt = (T) => 110 + (T - 47.6) * 0.5;
    const secAt = (T) => (T - 47.6) * 22 + 120;
    // the dreamer: watching the sweep, walking to the minute hand, pushing, knocked down, sitting, photos fall
    const minAtPush = minuteAt(54.16);
    const dAt = (T) => {                                  // [x, z, yaw]
      if (T < 52.2) { const [x, z] = polar(3.6, 205); return [x, z, faceIn(x, z) + Math.PI + 0.2]; }
      const th = minuteAt(T) + 4.5 * (T < 57.35 ? 1 : 1), r = 6.4;
      if (T < 54.16) { const u = sstep(52.2, 54.0, T), p0 = polar(3.6, 205), p1 = polar(r, minAtPush + 4.5); const x = lerp(p0[0], p1[0], u), z = lerp(p0[1], p1[1], u); const a = minAtPush * Math.PI / 180; return [x, z, u < 0.98 ? Math.atan2(p1[0] - p0[0], p1[1] - p0[1]) : Math.atan2(-Math.cos(a), -Math.sin(a))]; }
      if (T < 57.35) { const [x, z] = polar(r, th), a = th * Math.PI / 180; return [x, z, Math.atan2(-Math.cos(a), -Math.sin(a))]; }
      const th0 = minuteAt(57.34) + 4.5, thB = th0 + 9 * sstep(57.35, 57.9, T), [x, z] = polar(r + 0.3 * sstep(57.35, 57.9, T), thB), a = th0 * Math.PI / 180; return [x, z, Math.atan2(-Math.cos(a), -Math.sin(a))];
    };
    const dPose = track([
      [47.6, POSE({ head: [-0.45, 0.1], arms: [0.05, 0.05] })], [51.8, POSE({ head: [-0.5, -0.2], arms: [0.05, 0.05] })],
      [54.0, POSE({ arms: [0.6, 0.6] })], [54.5, POSE({ lean: 0.34, arms: [1.45, 1.45], legs: [0.35, -0.4], head: [0.1, 0] })],
      [57.2, POSE({ lean: 0.4, arms: [1.5, 1.5], legs: [0.4, -0.45], head: [0.15, 0] })], [57.55, POSE({ lean: -0.35, arms: [1.0, 1.3], legs: [-0.3, 0.4], head: [-0.2, 0] })],
      [58.0, POSE({ sit: 1, legs: [1.5, 1.4], arms: [0.3, 0.3], lean: -0.15, head: [-0.2, 0] })], [59.4, POSE({ sit: 1, legs: [1.5, 1.4], arms: [0.5, 0.5], lean: 0.25, head: [0.35, 0] })],
      [63, POSE({ sit: 1, legs: [1.5, 1.4], arms: [0.5, 0.5], lean: 0.1, head: [-0.3, 0.3] })], [66.5, POSE({ sit: 1, legs: [1.5, 1.4], arms: [0.4, 0.5], lean: -0.05, head: [-0.55, -0.2] })],
      [70.2, POSE({ sit: 1, legs: [1.5, 1.4], arms: [0.4, 0.5], head: [-0.4, 0.2] })], [71.4, POSE({ sit: 1, legs: [1.5, 1.4], arms: [0.9, 1.3], lean: 0.25, head: [0.3, 0] })],
    ]);
    const fallP = photos.map(({ i }) => { const r = K.rnd(300 + i); const ang = r() * 6.283, rr = 1.6 + r() * 4.5; return { t0: 65.6 + i * 0.42, x: Math.cos(ang) * rr, z: Math.sin(ang) * rr, y0: 20 + r() * 5, yaw: r() * 6.283, ph: r() * 6 }; });
    each((T) => {
      H.mixMood('dream');
      setHand(0, hourAt(T)); setHand(1, minuteAt(T)); setHand(2, secAt(T)); liftHands(T, RISE);
      cogs.forEach((c) => { c.ax.rotation.z = c.dir * c.rate * Math.max(0, T - 60.6) * 1.2; });
      sky(T); spinClocks(T, T < 57.35 ? 0.05 : -0.8 * sstep(57.35, 60, T) + 0.05);
      const [x, z, yaw] = dAt(T); dreamer.place(x, z, yaw);
      if (T > 52.2 && T < 54.0) dreamer.stride(T * 2.4, 1); else dreamer.pose(dPose(T));
      // photographs fall like leaves round the dreamer, land face up
      const [dx, dz] = polar(6.7, minuteAt(57.34) + 13.5);
      photos.forEach(({ grp }, i) => {
        const p = fallP[i], u = (T - p.t0) / 4.6;
        if (u < 0) { grp.visible = false; return; }
        grp.visible = true; const e = clamp01(u), land = e >= 1;
        grp.position.set(dx + p.x + (land ? 0 : Math.sin(T * 1.7 + p.ph) * 1.3 * (1 - e)), lerp(p.y0, 0.06, e < 1 ? 1 - (1 - e) ** 1.4 : 1), dz + p.z + (land ? 0 : Math.cos(T * 1.3 + p.ph) * 0.9 * (1 - e)));
        grp.rotation.set(land ? -Math.PI / 2 + 0.001 : -Math.PI / 2 * e + Math.sin(T * 2.2 + p.ph) * 0.7 * (1 - e), p.yaw + (land ? 0 : T * 0.8), land ? 0 : Math.sin(T * 1.9 + p.ph) * 0.5 * (1 - e), 'YXZ');
      });
    });
    const dpos = (T, y = 1.6) => { const [x, z] = dAt(T); return [x, y, z]; };
    F.camera(cameraRig([
      // S7 the pencil dream; colour opens out from the centre of the dial, the hands rise, him a speck on the face
      { t0: 47.6, t1: 54.16, a: { tgt: [0, 1, 0], az: 20, pitch: 50, dist: 88 }, b: { tgt: [1, 1.5, -1], az: 36, pitch: 44, dist: 72 }, ease: 'sine', focus: (T) => dpos(T), lens: { focusBand: 0.42, ramp: 0.34, maxBlur: 14 } },
      // S8 pushing the minute hand back: the whole hand and half the dial in the frame
      { t0: 54.16, t1: 59.58, path: (e, T) => { const a = minAtPush * Math.PI / 180, ox = Math.sin(a) * 0.75 + Math.cos(a) * 0.66, oz = -Math.cos(a) * 0.75 + Math.sin(a) * 0.66; const [x, z] = polar(5.5, minAtPush); return { tgt: [x, 2.4, z], az: Math.atan2(ox, oz) * 180 / Math.PI + 12 * e, pitch: lerp(26, 30, e), dist: lerp(52, 56, e) }; }, ease: 'lin', focus: (T) => dpos(T, 2.0), lens: { focusBand: 0.36, ramp: 0.32, maxBlur: 16 } },
      // S9 the hours stand up, the cogs turn: round the whole dream town; photographs fall round him
      { t0: 59.58, t1: 65.6, a: { tgt: [0, 1.5, 0], az: 210, pitch: 40, dist: 78 }, b: { tgt: [0, 1.5, 0], az: 300, pitch: 50, dist: 92 }, ease: 'inout', lens: { focusBand: 0.44, ramp: 0.36, maxBlur: 13 }, focus: [0, 1.5, 0] },
      { t0: 65.6, t1: 71.94, path: (e, T) => ({ tgt: lerp3([0, 1.5, 0], dpos(T, 1.2), sstep(0, 0.8, e)), az: lerp(300, 330, e), pitch: lerp(50, 42, e), dist: lerp(92, 58, e) }), ease: 'inout', focus: (T, e) => lerp3([0, 1.5, 0], dpos(T, 1.0), sstep(0.2, 0.7, e)), lens: { focusBand: 0.38, ramp: 0.34, maxBlur: 15 } },
    ], { fov: 26 }));
  } else {
    // ======== the trip: the bed wakes as a time machine ========
    const GO0 = 128.6, GO1 = 136.1, END = ROAD.total - 3.2;
    const driven = (T) => BED0 + (END - BED0) * (T < GO0 ? 0 : T > GO1 ? 1 : (() => { const u = (T - GO0) / (GO1 - GO0); return u < 0.12 ? (u * u) / 0.24 : u > 0.88 ? 1 - ((1 - u) ** 2) / 0.24 : 0.06 + (u - 0.12) * (0.88 / 0.76); })());
    const vignS = vign.map((v) => { let best = 0, bd = 1e9; for (let s = 0; s < ROAD.total; s += 0.5) { const [x, z] = ROAD.at(s); const d = Math.hypot(x - v.x, z - v.z); if (d < bd) { bd = d; best = s; } } return best; });
    const bedAt = (T) => { const s = driven(T); const [x, z, yaw] = ROAD.at(s); return { s, x, z, yaw }; };
    const [cx0, cz0] = [bx0 - Math.sin(by0) * 2.2, bz0 - Math.cos(by0) * 2.2];   // the bed's middle at the start
    const roadS = []; for (let t = 128.6; t <= 136.1; t += 0.2) { const b = bedAt(t); roadS.push([t, b.x, b.z]); }
    rv = sketchReveal(H, F, sheet, { at: frontAt({ origin: [cx0, cz0], t0: 118.7, speed: 3.6, path: roadS, R: 13, wobble: 0.9 }), cell: 4.6, flatOnly: [dreamer.h, you.h, ...vign.flatMap((v) => v.hs)],
      unAt: (x, z) => 138.3 + Math.max(0, (60 - Math.hypot(x - HILL[0], z - HILL[1])) * 0.04) + 0.9 });
    RISE = rv.at(0, 0) + 0.1;
    at(123.25, () => H.fold(dreamer.h, true));                       // the dreamer sits up in the bed: awake in the dream
    at(126.5, () => H.fold(you.h, true));
    vign.forEach((v, i) => at(GO0 + (GO1 - GO0) * clamp01((vignS[i] - 9 - BED0) / (END - BED0)) - 0.3, () => v.hs.forEach((h, k) => H.fold(h, true, k * 0.12))));
    // the dream folds away from the far edges in, then "you", then the bed and the dreamer
    at(137.9, () => { for (const h of [...risers, ...tiles]) { const d = Math.hypot((h.rx ?? h.x) - HILL[0], (h.rz ?? h.z) - HILL[1]); H.fold(h, false, Math.max(0, (60 - d) * 0.04)); } vign.forEach((v) => v.hs.forEach((h) => H.fold(h, false, 0.6))); });
    at(140.56, () => H.fold(you.h, false));
    at(140.9, () => bedNode.userData.parts.forEach((h, k) => H.fold(h, false, k * 0.06)));
    at(141.25, () => H.fold(bed, false));
    const _v = new THREE.Vector3();
    const sitPose = POSE({ sit: 1, legs: [1.5, 1.5], arms: [0.5, 0.5], head: [-0.1, 0] });
    each((T, dt) => {
      const kF = sstep(138.5, 141.9, T);
      if (kF > 0) H.mixMood('dream', 'fade', kF); else H.mixMood('dream');
      sky(T); spinClocks(T, T < GO0 ? 0.08 : -1.6);
      setHand(0, 110 - (T - 122.4) * 40); setHand(1, 200 - (T - 122.4) * 360); setHand(2, (T - 122.4) * -900); liftHands(T, RISE);
      cogs.forEach((c) => { c.ax.rotation.z = -c.dir * c.rate * (T - 122.4) * 3; });
      wheelAxle.rotation.z = -(T - 122.4) * 0.35;
      // the bed: wheels turn with the road driven, the head clock races backward
      const b = bedAt(T); bed.group.position.set(b.x, 0.02, b.z); bed.group.rotation.y = b.yaw;
      bedNode.userData.wheels.forEach((w, i) => { w.rotation.z = (i % 2 ? 1 : -1) * b.s / 0.75; });
      const hc = bedNode.userData.hands; hc[1].rotation.z = (T - 122.4) * 2.6 * sstep(123.4, 125, T); hc[0].rotation.z = (T - 122.4) * 0.22 * sstep(123.4, 125, T);
      bedNode.userData.blanketPiv.position.y = 0.55;
      // the dreamer: sits up in the bed, rides, hops down, meets "you"
      const seat = bedNode.userData.seat; seat.updateWorldMatrix(true, false); _v.set(0, 0, 0).applyMatrix4(seat.matrixWorld);
      const hop = sstep(136.5, 137.2, T), hx = lerp(_v.x, HILL[0] + 2.4, hop), hz = lerp(_v.z, HILL[1] + 2.6, hop), hy = lerp(_v.y, 0, hop) + Math.sin(hop * Math.PI) * 1.2;
      dreamer.h.group.position.set(hx, hy, hz); dreamer.h.group.rotation.y = hop < 0.5 ? b.yaw : Math.atan2(you.x - hx, you.z - hz);
      const lying = POSE({ sit: 1, legs: [0, 0], arms: [0.1, 0.1] });   // folded flat on its back: lying in the bed, legs to the foot
      const p = T < 136.5 ? (T < 124 ? track([[123.25, lying], [123.95, sitPose]])(T) : track([[124, sitPose], [126, POSE({ ...sitPose, arms: [0.6, 2.3], head: [-0.1, 0.2] })], [127.3, POSE({ ...sitPose, arms: [0.5, 0.5] })], [129, POSE({ ...sitPose, arms: [1.2, 1.2], lean: 0.1 })]])(T))
        : track([[136.5, sitPose], [137.2, POSE({ legs: [0.3, -0.2], arms: [0.6, 0.6] })], [137.7, POSE({ arms: [0.2, 0.2] })], [138.6, POSE({ arms: [0.2, 1.25], head: [-0.05, 0] })], [140.4, POSE({ arms: [0.2, 1.3], head: [-0.05, 0] })], [141.2, POSE({ arms: [0.1, 0.6], head: [0.35, 0] })]])(T);
      dreamer.pose(p);
      you.place(HILL[0] + 0.2, HILL[1] + 1.6, T < 136 ? 0.9 : Math.atan2(hx - (HILL[0] + 0.2), hz - (HILL[1] + 1.6)));
      you.pose(track([[125.9, POSE()], [126.6, POSE({ arms: [0.1, 2.6], spread: [0, 0.2] })], [127.2, POSE({ arms: [0.1, 2.3], spread: [0, 0.4] })], [127.8, POSE({ arms: [0.1, 2.6], spread: [0, 0.2] })], [128.6, POSE()],
        [137.6, POSE()], [138.6, POSE({ arms: [1.25, 0.2], head: [-0.05, 0] })]])(T));
    });
    const bpos = (T, y = 1.8) => { const b = bedAt(T); return [b.x - Math.sin(b.yaw) * 2.2, y, b.z - Math.cos(b.yaw) * 2.2]; };
    const azSide = (T) => { const b = bedAt(T); return b.yaw * 180 / Math.PI + 75; };
    const meet = [HILL[0] + 1.4, 2.1, HILL[1] + 2.1];
    F.camera(cameraRig([
      // S18 asleep in the bed in the middle of a pencil dream; falling asleep colours the dream in round him
      { t0: 118.32, t1: 122.42, a: { tgt: [cx0, 1.2, cz0], az: 160, pitch: 54, dist: 80 }, b: { tgt: [cx0, 1.4, cz0 - 2], az: 152, pitch: 48, dist: 66 }, ease: 'sine', focus: [cx0, 1.4, cz0], lens: { focusBand: 0.4, ramp: 0.34, maxBlur: 14 } },
      // S19 he sits up; the bed wakes as a time machine; far down the gold road "you" waits on her hill
      { t0: 122.42, t1: 128.48, path: (e) => ({ tgt: lerp3([cx0, 1.4, cz0 - 2], [cx0 + 4, 1.5, cz0 - 10], sstep(0.3, 1, e)), az: lerp(152, 196, e), pitch: lerp(48, 40, e), dist: lerp(66, 62, e) }), ease: 'inout', focus: (T) => (T < 125.6 ? [cx0, 1.8, cz0] : lerp3([cx0, 1.8, cz0], [HILL[0], 2, HILL[1]], sstep(125.6, 127, T))), lens: { focusBand: 0.4, ramp: 0.34, maxBlur: 14 } },
      // S20 the bed drives the star road past the memories
      { t0: 128.48, t1: 134.34, path: (e, T) => ({ tgt: bpos(T, 1.7), az: azSide(T), pitch: lerp(40, 36, e), dist: lerp(60, 56, e) }), ease: 'lin', focus: (T) => bpos(T, 1.9), lens: { focusBand: 0.38, ramp: 0.34, maxBlur: 15 } },
      { t0: 134.34, t1: 136.8, path: (e, T) => ({ tgt: lerp3(bpos(T, 1.7), meet, sstep(0.4, 1, e)), az: lerp(azSide(134.34), 150, e), pitch: lerp(36, 34, e), dist: lerp(56, 54, e) }), ease: 'inout', focus: (T) => bpos(T, 1.9), lens: { focusBand: 0.38, ramp: 0.34, maxBlur: 15 } },
      // S21 the meeting on the hill; the dream folds away round them
      { t0: 136.8, t1: 142.0, a: { tgt: meet, az: 150, pitch: 34, dist: 54 }, b: { tgt: [meet[0], 2.3, meet[2]], az: 166, pitch: 42, dist: 74 }, ease: 'sine', focus: meet, lens: { focusBand: 0.38, ramp: 0.34, maxBlur: 15 } },
    ], { fov: 26 }));
  }
  H.start();
}
