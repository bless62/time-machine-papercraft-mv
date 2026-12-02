// Pieces for section 7 (dawn and the morning town), kept out of the shared kit so the parallel sections never collide:
//   townsfolk     makeFolk / folkActor: flat paper puppets with the dolls' skeleton and pose API (pose / stride), in
//                 looks of their own (a baker, a paper boy, a dog walker, a laundry auntie, a child, a grandpa), so the
//                 crowd never shows a second "him" or "her";
//   pencilize     turns a figure into a pencil drawing on white card (the memory of her that sits beside him);
//   faceKit       eyelids that close and a smile card for a doll's head;
//   loneTree      the lone tree of their first meeting: a trunk box with a real hollow cut through it, the carved
//                 initials, a blossoming crown in layered cards;
//   makeDog, makeBike, balloon, laundry line, door / shutters / signs, the book cover.
// Generic enough to move into the shared kit later (see the section report).
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { P2, THREE, shade, base, printText, starPts, circlePts, lerp, clamp01, noProfile } from './core.js';
import { D, card, withGlow, rect, seg, starAt, plainP } from './kit.js';

const PI = Math.PI;

// ---- townsfolk ---------------------------------------------------------------------------------------------------------
export const FOLK = {
  baker: { top: '#f5f1ea', dark: '#d3cabc', trim: '#d9665a', legs: '#5a4a44', shoe: '#3a2c28', skin: '#efcaa6', hair: '#b9afa5', hairHi: '#dad2c8', cheek: '#e8a08a',
    hairStyle: 'short', hat: 'toque', hatCol: '#fbf9f4', apron: '#fffdf9', moustache: '#8f857c', build: 1.15 },
  paperboy: { top: '#4f9a8f', dark: '#356d65', trim: '#f2ead8', legs: '#8a7a62', shoe: '#efe8da', skin: '#f3d3b2', hair: '#c9773e', hairHi: '#e09a5e', cheek: '#ec9c8a',
    hairStyle: 'short', hat: 'cap', hatCol: '#3d5f95', stripes: '#f2ead8', strap: '#a8744a' },
  walker: { top: '#5b7fb8', dark: '#3f5d8e', trim: '#f4ece0', legs: '#3a3a48', shoe: '#6a4434', skin: '#f2d2b4', hair: '#2e2624', hairHi: '#4a3c38', cheek: '#e8987e',
    hairStyle: 'bob', coat: true, scarf: '#d8687a' },
  auntie: { top: '#e7a0b8', dark: '#c27a94', trim: '#fff3e6', legs: '#e9c9ae', shoe: '#7a4a3a', skin: '#eec7a4', hair: '#a59a92', hairHi: '#c4bab2', cheek: '#e8987e',
    hairStyle: 'bun', skirt: true, dots: '#fff3e6', apron: '#eef4e6', build: 1.12 },
  child: { top: '#f6efe0', dark: '#4c6eae', trim: '#f6e3a3', legs: '#6c94d8', shoe: '#e0566a', skin: '#f6d8bc', hair: '#5a3424', hairHi: '#7a4a34', cheek: '#f09a8a',
    hairStyle: 'pigtails', ribbon: '#e0566a', overalls: '#6c94d8', kid: true },
  grandpa: { top: '#efe6d4', dark: '#6a5a46', trim: '#e9e1d0', legs: '#4a4a58', shoe: '#3a2c28', skin: '#eac6a2', hair: '#e6e2da', hairHi: '#ffffff', cheek: '#e3967c',
    hairStyle: 'bald', hat: 'trilby', hatCol: '#5f6474', glasses: true, moustache: '#ece8e0', vest: '#6a8f6a' },
};

const plainBack = (c) => (P) => { P.gradient(shade(c, 0.06), shade(c, -0.1), 0.5); P.felt(0.5); P.innerShade(shade(c, -0.5), { alpha: 0.25, blurPx: 8 }); };

/** a townsperson as a flat paper puppet: the same skeleton and pose({...}) / stride(walked, gait) as mv/doll.js */
export function makeFolk(H, L, { seed = 900, ppu = 120 } = {}) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const T = 0.035, SIDE = 0.012;
  let sn = seed;
  const mk = ([pts, paint], { x = 0, y = 0, z = 0, parent = body, back = 'mirror', name = '' } = {}) => {
    const m = makeCard(pts, { paint, paper: H.paper, thickness: T, edgeWidth: 0.035, pxPerUnit: ppu, seed: sn++, back, folds: [], contact: null });
    m.position.set(x, y, z); m.name = name; parent.add(m); return m;
  };
  const ext = ([pts]) => pts.reduce((e, [x, y]) => ({ x0: Math.min(e.x0, x), x1: Math.max(e.x1, x), y0: Math.min(e.y0, y), y1: Math.max(e.y1, y) }), { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity });
  const Z = { front: 0.08, face: 0.04, torso: 0, legs: -0.04 };
  const b = L.build || 1, long = L.skirt || L.coat;

  // ---- torso ----
  const TW = 0.38 * b, TH = long ? 1.36 : 1.2, HEM = L.skirt ? 0.6 : L.coat ? 0.48 : 0.38 * b, torsoY = long ? 0.5 : 0.8;
  const halfW = (y) => lerp(HEM, TW, Math.min(1, y / (TH - 0.18)));
  const torso = P2.drawnPiece((gg, ink) => {
    const shape = [[-HEM, 0.04], [HEM, 0.04], [TW, TH - 0.18], [TW - 0.12, TH], [-TW + 0.12, TH], [-TW, TH - 0.18]];
    gg.fillStyle = ink(L.top); D.poly(gg, shape); D.rect(gg, -HEM, 0, HEM * 2, 0.16, 0.06);
    if (L.stripes) { gg.fillStyle = ink(L.stripes, 'print'); for (let y = 0.22; y < TH - 0.25; y += 0.2) { const w = halfW(y) - 0.02; D.rect(gg, -w, y, w * 2, 0.07); } }
    if (L.dots) { gg.fillStyle = ink(L.dots, 'print'); for (let y = 0.14, r = 0; y < TH - 0.2; y += 0.17, r++) { const w = halfW(y) - 0.06; for (let x = -w + (r % 2) * 0.09; x < w; x += 0.18) D.ell(gg, x, y, 0.035, 0.035); } }
    if (L.coat) { gg.fillStyle = ink(L.dark, 'print'); D.rect(gg, -0.012, 0.05, 0.024, TH - 0.25); gg.fillStyle = ink(L.trim, 'print'); for (const y of [0.35, 0.65, 0.95]) D.ell(gg, 0.08, y, 0.035, 0.035);
      gg.fillStyle = ink(L.dark); D.rect(gg, -0.36, 0.2, 0.18, 0.16, 0.04); D.rect(gg, 0.18, 0.2, 0.18, 0.16, 0.04); }
    if (L.vest) { gg.fillStyle = ink(L.vest); D.poly(gg, [[-TW + 0.04, 0.08], [TW - 0.04, 0.08], [TW - 0.04, TH - 0.22], [0.1, TH - 0.06], [0, 0.55], [-0.1, TH - 0.06], [-TW + 0.04, TH - 0.22]]);
      gg.fillStyle = ink('#e9c46a', 'print'); for (const y of [0.3, 0.55, 0.8]) D.ell(gg, 0.05, y, 0.03, 0.03); }
    if (L.overalls) { gg.fillStyle = ink(L.overalls); D.rect(gg, -HEM, 0, HEM * 2, 0.46, 0.05); D.rect(gg, -0.22, 0.4, 0.44, 0.42, 0.06); D.rect(gg, -0.3, 0.78, 0.08, TH - 0.8); D.rect(gg, 0.22, 0.78, 0.08, TH - 0.8);
      gg.fillStyle = ink(L.trim, 'print'); D.ell(gg, -0.26, 0.82, 0.04, 0.04); D.ell(gg, 0.26, 0.82, 0.04, 0.04); D.rect(gg, -0.1, 0.5, 0.2, 0.14, 0.03); }
    if (L.apron) { gg.fillStyle = ink(L.apron); D.poly(gg, [[-HEM * 0.82, 0.02], [HEM * 0.82, 0.02], [TW * 0.66, TH * 0.62], [-TW * 0.66, TH * 0.62]]); D.rect(gg, -0.2, TH * 0.6, 0.4, 0.3, 0.05);
      gg.fillStyle = ink(shade(L.apron, -0.12), 'print'); D.rect(gg, -TW * 0.9, TH * 0.52, TW * 1.8, 0.05); D.rect(gg, -0.14, 0.2, 0.28, 0.16, 0.04); }
    if (L.strap) { gg.fillStyle = ink(L.strap); seg(gg, [-TW + 0.08, TH - 0.05], [HEM - 0.05, 0.25], 0.09); D.rect(gg, HEM - 0.3, 0.05, 0.34, 0.3, 0.06); gg.fillStyle = ink('#f4efe4', 'print'); D.rect(gg, HEM - 0.28, 0.28, 0.3, 0.08, 0.02); }
    if (L.scarf) { gg.fillStyle = ink(L.scarf); D.rect(gg, -TW + 0.05, TH - 0.22, (TW - 0.05) * 2, 0.22, 0.08); D.rect(gg, 0.06, TH - 0.68, 0.16, 0.5, 0.05); gg.fillStyle = ink(shade(L.scarf, 0.2), 'print'); D.rect(gg, 0.06, TH - 0.62, 0.16, 0.04); }
    if (L.hat === 'toque') { gg.fillStyle = ink(L.trim); D.poly(gg, [[-0.18, TH - 0.02], [0.18, TH - 0.02], [0, TH - 0.28]]); }      // the baker's red neckerchief
    if (!L.coat && !L.overalls && !L.vest) { gg.fillStyle = ink(L.trim, 'print'); D.rect(gg, -0.16, TH - 0.06, 0.32, 0.05, 0.02); }
  }, { w: Math.max(HEM, TW) * 2 + 0.1, h: TH + 0.06, name: 'folk torso' });
  const torsoTop = torsoY + ext(torso).y1;
  mk(torso, { y: torsoY, z: Z.torso, back: plainBack(L.top), name: 'torso' });

  // ---- legs: thigh and shin cards on hip and knee pivots (sitting folds the knees, the legs never splay) ----
  const hipY = torsoY + 0.15, KNEE = hipY * 0.5, THIGH = hipY - KNEE, HIPDROP = 0.12;
  const thighArt = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(L.legs); D.rect(gg, -0.095, 0, 0.19, THIGH + 0.08, 0.06); }, { w: 0.3, h: THIGH + 0.1, name: 'folk thigh' });
  const shinArt = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(L.legs); D.rect(gg, -0.095, 0.16, 0.19, KNEE - 0.1, 0.06);
    gg.fillStyle = ink(L.shoe); D.rect(gg, -0.12, 0, 0.24, 0.2, 0.08);
    gg.fillStyle = ink(shade(L.shoe, -0.25), 'print'); D.rect(gg, -0.12, 0.06, 0.24, 0.035);
  }, { w: 0.3, h: KNEE + 0.1, name: 'folk shin' });
  const hipX = ext(shinArt).x1 + T / 2 + SIDE, shins = [];
  const legs = [-hipX, hipX].map((x) => {
    const hip = new THREE.Group(); hip.position.set(x * (L.skirt ? 0.8 : 1), hipY, Z.legs); hip.rotation.order = 'YXZ'; body.add(hip);   // (YXZ: swung forward first, then turned to one side)
    mk(thighArt, { y: -THIGH - 0.06, parent: hip, name: 'thigh' });
    const knee = new THREE.Group(); knee.position.set(0, -THIGH, -0.014); hip.add(knee); shins.push(knee);
    mk(shinArt, { y: -KNEE, parent: knee, name: 'shin' });
    return hip;
  });

  // ---- head on a neck pivot ----
  const neck = new THREE.Group(); neck.position.set(0, torsoTop - 0.04, 0); body.add(neck);
  const HR = 0.4;
  const face = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(L.skin); D.ell(gg, 0, HR, HR * 0.92, HR);
    gg.fillStyle = ink(L.hair);
    const st = L.hairStyle;
    if (st === 'short') { D.ell(gg, 0, HR + 0.24, HR * 0.92, 0.2); D.rect(gg, -HR * 0.92, HR + 0.02, 0.12, 0.26, 0.05); D.rect(gg, HR * 0.92 - 0.12, HR + 0.02, 0.12, 0.26, 0.05); }
    else if (st === 'bob') { D.ell(gg, 0, HR + 0.2, HR * 1.0, 0.26); D.rect(gg, -HR * 1.02, HR - 0.26, 0.2, 0.5, 0.08); D.rect(gg, HR * 1.02 - 0.2, HR - 0.26, 0.2, 0.5, 0.08); D.poly(gg, [[-0.3, HR + 0.2], [0.34, HR + 0.24], [0.2, HR + 0.08], [-0.2, HR + 0.1]]); }
    else if (st === 'bun') { D.ell(gg, 0, HR + 0.22, HR * 0.95, 0.22); D.ell(gg, 0, HR * 2 + 0.08, 0.17, 0.15); D.rect(gg, -HR * 0.95, HR - 0.02, 0.12, 0.28, 0.05); D.rect(gg, HR * 0.95 - 0.12, HR - 0.02, 0.12, 0.28, 0.05); }
    else if (st === 'pigtails') { D.ell(gg, 0, HR + 0.2, HR * 0.95, 0.24); D.ell(gg, -HR - 0.12, HR - 0.04, 0.13, 0.2); D.ell(gg, HR + 0.12, HR - 0.04, 0.13, 0.2);
      gg.fillStyle = ink(L.ribbon || '#e0566a'); D.ell(gg, -HR - 0.02, HR + 0.12, 0.08, 0.06); D.ell(gg, HR + 0.02, HR + 0.12, 0.08, 0.06); }
    else if (st === 'bald') { D.ell(gg, -HR * 0.86, HR + 0.02, 0.09, 0.15); D.ell(gg, HR * 0.86, HR + 0.02, 0.09, 0.15); }
    if (st !== 'bald') { gg.fillStyle = ink(L.hairHi, 'print'); D.rect(gg, -0.16, HR + 0.3, 0.26, 0.035, 0.02); }
    gg.fillStyle = ink('#2a1810', 'print'); D.ell(gg, -0.13, HR - 0.04, 0.04, 0.052); D.ell(gg, 0.13, HR - 0.04, 0.04, 0.052);
    gg.fillStyle = ink('#fff6e6', 'print'); D.ell(gg, -0.118, HR - 0.025, 0.013, 0.015); D.ell(gg, 0.142, HR - 0.025, 0.013, 0.015);
    gg.fillStyle = ink(L.cheek, 'print'); D.ell(gg, -0.22, HR - 0.15, 0.06, 0.04); D.ell(gg, 0.22, HR - 0.15, 0.06, 0.04);
    if (L.moustache) { gg.fillStyle = ink(L.moustache, 'print'); D.ell(gg, -0.07, HR - 0.16, 0.08, 0.035, 0.2); D.ell(gg, 0.07, HR - 0.16, 0.08, 0.035, -0.2); }
    gg.fillStyle = ink('#8a3a28', 'print'); for (let t = -1; t < 1; t += 0.25) seg(gg, [t * 0.07, HR - 0.22 + 0.035 * t * t], [(t + 0.25) * 0.07, HR - 0.22 + 0.035 * (t + 0.25) ** 2], 0.022);   // a smile
    if (L.glasses) { gg.fillStyle = ink('#3a3046', 'print'); for (const x of [-0.13, 0.13]) { gg.beginPath(); gg.arc(x, HR - 0.04, 0.1, 0, 7); gg.arc(x, HR - 0.04, 0.075, 0, 7, true); gg.fill(); } D.rect(gg, -0.04, HR - 0.03, 0.08, 0.02); }
  }, { w: HR * 2 + 0.5, h: HR * 2 + 0.3, name: 'folk face' });
  mk(face, { y: -0.02, z: Z.face, back: plainBack(L.hair), name: 'face', parent: neck });
  if (L.hat) {
    const hat = P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(L.hatCol);
      if (L.hat === 'toque') { D.rect(gg, -0.36, 0, 0.72, 0.3, 0.04); D.ell(gg, -0.2, 0.52, 0.24, 0.26); D.ell(gg, 0.2, 0.52, 0.24, 0.26); D.ell(gg, 0, 0.66, 0.3, 0.26); gg.fillStyle = ink(shade(L.hatCol, -0.1), 'print'); for (const x of [-0.18, 0, 0.18]) D.rect(gg, x - 0.01, 0.04, 0.02, 0.22); }
      else if (L.hat === 'cap') { D.ell(gg, 0, 0.1, 0.42, 0.16); D.rect(gg, -0.42, 0, 0.84, 0.1, 0.03); D.poly(gg, [[0.2, 0.02], [0.66, 0.0], [0.62, 0.08], [0.2, 0.1]]); gg.fillStyle = ink(shade(L.hatCol, 0.25), 'print'); D.ell(gg, 0, 0.25, 0.05, 0.03); }
      else if (L.hat === 'trilby') { D.rect(gg, -0.56, 0, 1.12, 0.09, 0.04); D.poly(gg, [[-0.34, 0.06], [0.34, 0.06], [0.28, 0.4], [0.06, 0.34], [-0.06, 0.4], [-0.28, 0.4]]); gg.fillStyle = ink('#c9a66b', 'print'); D.rect(gg, -0.33, 0.08, 0.66, 0.08); }
    }, { w: 1.4, h: 0.95, name: 'folk hat' });
    mk(hat, { y: HR * 2 - 0.12, z: Z.front, back: plainBack(L.hatCol), name: 'hat', parent: neck });
  }

  // ---- arms ----
  const ARM = 0.74;
  const armArt = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(L.skirt && !L.coat ? L.skin : L.top); D.poly(gg, [[-0.1, ARM - 0.02], [0.1, ARM - 0.02], [0.088, 0.17], [-0.088, 0.17]]); D.ell(gg, 0, ARM - 0.04, 0.1, 0.06);
    if (L.skirt) { gg.fillStyle = ink(L.top); D.rect(gg, -0.11, ARM - 0.3, 0.22, 0.32, 0.08); }
    gg.fillStyle = ink(L.overalls ? L.top : shade(L.top, -0.08)); D.rect(gg, -0.095, 0.15, 0.19, 0.075, 0.03);
    gg.fillStyle = ink(L.skin); D.ell(gg, 0, 0.085, 0.072, 0.088); D.ell(gg, 0.06, 0.125, 0.032, 0.05, 0.5); gg.fillStyle = ink(shade(L.skin, -0.25), 'print'); for (const x of [-0.03, 0, 0.03]) D.rect(gg, x - 0.004, 0.012, 0.008, 0.045, 0.004); }, { w: 0.3, h: ARM + 0.06, name: 'folk arm' });
  const shoulderX = TW + ext(armArt).x1 + SIDE + 0.01, shoulderY = torsoTop - 0.12;
  const arms = [-shoulderX, shoulderX].map((x) => { const sh = new THREE.Group(); sh.position.set(x, shoulderY, Z.torso + 0.05); body.add(sh); mk(armArt, { y: -ARM, parent: sh, name: 'arm' }); return sh; });
  if (L.kid) neck.scale.setScalar(1.22);

  const height = shoulderY + 0.9;
  const parts = []; body.traverse((o) => { if (o.isMesh) { o.geometry.computeBoundingBox(); parts.push(o); } });
  body.updateMatrixWorld(true);
  const _m = new THREE.Matrix4(), _p = new THREE.Vector3();
  const lowest = () => {   // the figure's lowest point in g's parent frame, g at height 0 (as mv/doll.js)
    g.position.y = 0; g.updateMatrix(); body.updateMatrix(); neck.updateMatrix();
    for (const n of [...legs, ...shins, ...arms]) n.updateMatrix();
    let low = Infinity;
    for (const o of parts) {
      _m.copy(o.matrix); for (let q = o.parent; q && q !== g; q = q.parent) _m.premultiply(q.matrix); _m.premultiply(g.matrix);
      const b = o.geometry.boundingBox;
      for (let k = 0; k < 8; k++) { _p.set(k & 1 ? b.max.x : b.min.x, k & 2 ? b.max.y : b.min.y, k & 4 ? b.max.z : b.min.z).applyMatrix4(_m); if (_p.y < low) low = _p.y; }
    }
    return low;
  };
  const pose = ({ legs: lg = [0, 0], knees = [0, 0], lspread = [0, 0], arms: am = [0, 0], spread = [0, 0], lean = 0, head = [0, 0], sit = 0, lie = 0, y = 0, twist = 0, floor = 0, snap = false } = {}) => {
    if (sit > 0 && (floor ?? 0) > -0.3 && Math.max(lg[0], lg[1]) < 0.5 && Math.max(knees[0], knees[1]) < 0.3) { const k = Math.min(1, sit); lg = [lg[0] + (2.2 - lg[0]) * k, lg[1] + (2.15 - lg[1]) * k]; knees = [knees[0] + (1.3 - knees[0]) * k, knees[1] + (1.25 - knees[1]) * k]; }   // (in step with sit: no jump as he sits down or gets up)
    const aside = sit > 0 && (floor ?? 0) > -0.3 ? 0.5 * Math.min(1, sit) : 0;   // on the floor the knees lean together to one side: it reads as sitting from the front
    for (let i = 0; i < 2; i++) {
      legs[i].position.y = hipY - HIPDROP * sit;
      legs[i].rotation.set(-lg[i], aside, (i ? 1 : -1) * Math.max(-0.06, Math.min(0.12, lspread[i])));
      shins[i].rotation.x = Math.max(0, Math.min(2.4, knees[i]));
    }
    const flat = (f, s) => { const lim = 0.85, ex = Math.abs(f) - lim; return ex <= 0 ? [f, s] : [Math.sign(f) * lim, Math.max(-2.2, Math.min(2.9, s < -0.15 ? s - ex : s + ex))]; };
    const [f0, s0] = flat(am[0], spread[0]), [f1, s1] = flat(am[1], spread[1]);
    arms[0].rotation.set(-f0 * Math.cos(s0), 0, -s0); arms[1].rotation.set(-f1 * Math.cos(s1), 0, s1);
    body.rotation.set(lean, twist, 0); neck.rotation.set(head[0], head[1], 0);
    body.position.y = y - sit * (torsoY - 0.02);
    g.rotation.x = -lie * PI / 2;
    if (floor === null) { g.position.y = 0; return; }
    const lift = floor * g.scale.y - lowest();
    g.position.y = snap || lie > 0.01 ? lift : Math.max(0, lift);
  };
  const legLen = hipY, R = 0.4, stepLen = 2 * legLen * R;
  const swingU = (ph) => (ph / PI) % 2;
  const legA = (ph, gait) => { const u = swingU(ph), A = gait * R; if (u >= 1) return A * (3 - 2 * u); const e = u * u * (3 - 2 * u); return A * (2 * e - 1); };
  const kneeA = (ph, gait) => { const u = swingU(ph); return gait * (u < 1 ? 0.08 + 0.62 * Math.sin(PI * u) : 0.06); };
  const stride = (walked, gait, extra = {}) => {
    const ph = walked / stepLen * PI, l0 = legA(ph, gait), l1 = legA(ph + PI, gait), air = (extra.y || 0) > 0.001;
    pose({ ...extra, legs: [l0, l1], knees: [kneeA(ph, gait), kneeA(ph + PI, gait)], arms: extra.arms || [l1 * 0.9, l0 * 0.9], snap: !air && gait > 0.05 });
  };
  g.userData = { kind: 'folk', body, legs, shins, arms, neck, pose, stride, height, stepLen, ARM };
  pose();
  return g;
}

/** a townsperson on the page as a pop-up, with the actor API of mv/doll.js (place / pose / stride) */
export function folkActor(H, look, { x = 0, z = 0, yaw = 0, scale = 0.75, seed = 900 } = {}) {
  const doll = makeFolk(H, look, { seed });
  const h = H.popup(null, null, { node: doll, height: doll.userData.height, x, z, yaw, scale, level: true });
  const a = { h, doll, scale, x, z, yaw,
    place(px, pz, pyaw = a.yaw, py = 0) { a.x = px; a.z = pz; a.yaw = pyaw; h.group.position.set(px, py + 0.02, pz); h.group.rotation.y = a.profileOk ? pyaw : noProfile(pyaw, px, pz, H.camera.position); },   // never edge-on to the camera
    pose: (o = {}) => { const k = clamp01((h.p - 0.35) / 0.55); doll.userData.pose(k >= 1 || !o.legs ? o : { ...o, legs: o.legs.map((v) => v * k), knees: (o.knees || [0, 0]).map((v) => v * k) }); },
    stride: (w, gait, o) => doll.userData.stride(w, gait * clamp01((h.p - 0.35) / 0.55), o),
  };
  h.actor = a;   // mv/solid.js: this hinge is a puppet
  a.place(x, z, yaw);
  return a;
}
/** the world position of a puppet's hand (arm i), for things it holds on a string or a leash */
const _hv = new THREE.Vector3();
export function handAt(doll, i, out = new THREE.Vector3(), down = 0.7) {
  const arm = doll.userData.arms[i]; arm.updateWorldMatrix(true, false); return out.copy(_hv.set(0, -down, 0.05)).applyMatrix4(arm.matrixWorld);
}

// ---- the pencil memory: any figure redrawn as graphite on white card ---------------------------------------------------
function blur3(L, W, Hh) {
  const o = new Float32Array(W * Hh);
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
    let s = 0, n = 0;
    for (let dy = -1; dy <= 1; dy++) { const yy = y + dy; if (yy < 0 || yy >= Hh) continue; for (let dx = -1; dx <= 1; dx++) { const xx = x + dx; if (xx < 0 || xx >= W) continue; s += L[yy * W + xx]; n++; } }
    o[y * W + x] = s / n;
  }
  return o;
}
function pencilCanvas(src, paperCol, { shade: sh = 0.14, k0 = 0.1, k1 = 0.3, ink = 0.85 } = {}) {
  const W = src.width, Hh = src.height, d = src.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, Hh).data;
  let L = new Float32Array(W * Hh); const A = new Float32Array(W * Hh);
  for (let i = 0, p = 0; p < W * Hh; i += 4, p++) { A[p] = d[i + 3] / 255; L[p] = ((0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255) * A[p] + (1 - A[p]); }
  L = blur3(L, W, Hh);
  const c = document.createElement('canvas'); c.width = W; c.height = Hh;
  const g = c.getContext('2d'), out = g.createImageData(W, Hh), o = out.data, [pr, pg, pb] = P2.toRGB(paperCol), gr = [70, 74, 96];
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
    const p = y * W + x, x0 = x > 0 ? x - 1 : x, x1 = x < W - 1 ? x + 1 : x, y0 = (y > 0 ? y - 1 : y) * W, y1 = (y < Hh - 1 ? y + 1 : y) * W, yc = y * W;
    const sx = (L[yc + x1] - L[yc + x0]) * 2 + (L[y0 + x1] - L[y0 + x0]) + (L[y1 + x1] - L[y1 + x0]);
    const sy = (L[y1 + x] - L[y0 + x]) * 2 + (L[y1 + x0] - L[y0 + x0]) + (L[y1 + x1] - L[y0 + x1]);
    const a = Math.min(1, Math.max(0, (Math.hypot(sx, sy) - k0) / k1)) * ink, tone = 1 - sh + sh * L[p], q = p * 4;
    o[q] = pr * tone * (1 - a) + gr[0] * a; o[q + 1] = pg * tone * (1 - a) + gr[1] * a; o[q + 2] = pb * tone * (1 - a) + gr[2] * a; o[q + 3] = A[p] > 0.02 ? 255 : 0;
  }
  g.putImageData(out, 0, 0);
  return c;
}
/** redraw every card of a group as a pencil drawing; returns { setOpacity(k) } */
export function pencilize(group, { paper = '#fbfaf6', edge = '#e9e6df' } = {}) {
  const texOf = new Map(), mats = [];
  group.traverse((o) => {
    if (!o.isMesh) return;
    const conv = (m) => {
      if (!m) return m;
      const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; if (m.customProgramCacheKey) c.customProgramCacheKey = m.customProgramCacheKey;
      c.userData = { ...m.userData };
      const map = m.map;
      if (map && map.image && map.image.getContext) {
        let t = texOf.get(map);
        if (!t) { t = new THREE.CanvasTexture(pencilCanvas(map.image, paper)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = map.anisotropy; t.repeat.copy(map.repeat); t.offset.copy(map.offset); t.center.copy(map.center); t.rotation = map.rotation; t.wrapS = map.wrapS; t.wrapT = map.wrapT; texOf.set(map, t); }
        c.map = t; if (c.color) c.color.set('#ffffff');
      } else if (c.color) c.color.set(edge);
      if (c.emissive) { c.emissive.set('#000000'); c.emissiveIntensity = 0; }
      c.emissiveMap = null; c.transparent = true; c.needsUpdate = true; mats.push(c);
      return c;
    };
    o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material);
  });
  return { setOpacity(k) { for (const m of mats) { m.opacity = k; m.depthWrite = k > 0.98; } } };
}

// ---- a face that closes its eyes and smiles ---------------------------------------------------------------------------
/** eyelids (k 0 open .. 1 shut) and a smile card on a doll's head (mv/doll.js geometry: HR 0.4, eyes at +-0.13) */
export function faceKit(H, doll, { skin = '#f2d6b6', lash = '#3a2418', mouth = '#8a3a28' } = {}) {
  const neck = doll.userData.neck;
  const lidArt = P2.drawnPiece((g, ink) => { g.fillStyle = ink(skin); D.ell(g, 0, 0.07, 0.066, 0.07); g.fillStyle = ink(lash, 'print'); for (let t = -1; t < 1; t += 0.25) seg(g, [t * 0.05, 0.035 + 0.018 * t * t], [(t + 0.25) * 0.05, 0.035 + 0.018 * (t + 0.25) ** 2], 0.017); }, { w: 0.16, h: 0.15, res: 500, name: 'eyelid' });
  const lids = [-0.13, 0.13].map((x) => { const piv = new THREE.Group(); piv.position.set(x, 0.405, 0.062); neck.add(piv); const m = card(H, lidArt, { ppu: 500, t: 0.012, edge: 0.006 }); m.position.y = -0.145; piv.add(m); piv.visible = false; return piv; });
  const smileArt = P2.drawnPiece((g, ink) => { g.fillStyle = ink(skin); D.ell(g, 0, 0.05, 0.085, 0.048); g.fillStyle = ink(mouth, 'print'); for (let t = -1; t < 1; t += 0.2) seg(g, [t * 0.068, 0.028 + 0.03 * t * t], [(t + 0.2) * 0.068, 0.028 + 0.03 * (t + 0.2) ** 2], 0.02); }, { w: 0.19, h: 0.11, res: 500, name: 'smile' });
  const smile = new THREE.Group(); smile.position.set(0, 0.13, 0.062); neck.add(smile); smile.add(card(H, smileArt, { ppu: 500, t: 0.012, edge: 0.006 })); smile.visible = false;
  return {
    lids: (k) => { for (const p of lids) { p.visible = k > 0.03; p.scale.y = Math.max(0.03, Math.min(1, k)); } },
    smile: (k) => { smile.visible = k > 0.02; smile.scale.set(1, Math.max(0.02, k), 1); },
  };
}

// ---- the lone tree --------------------------------------------------------------------------------------------------
/** a canopy card: a lobed crown with leaves in two greens and blossoms (no trunk) */
export function crownArt(r, { w = 8, h = 6, col = '#6f9f6a', acc = ['#9cc58a', '#d8e6a8'], blossom = ['#fbe9ee', '#f6c9d6', '#f6e0a6'], leaves = 22, flowers = 16 } = {}) {
  const rx = w / 2, ry = h / 2, cy = ry;
  const pts = P2.roughen(P2.shape.radial(r, { cx: 0, cy, rx, ry, lobes: 8, depth: 0.14 }), r);
  const Lv = []; for (let i = 0; i < leaves; i++) { const a = r() * PI * 2, d = Math.sqrt(0.2 + 0.8 * r()) * 0.84; Lv.push([Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, a + (r() - 0.5) * 1.6, r()]); }
  const B = Array.from({ length: flowers }, () => { const a = r() * PI * 2, d = Math.sqrt(r()) * 0.84; return [Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, r()]; });
  const paint = (P) => {
    base(P, col, { k: 0.1, shadeAlpha: 0 });
    P.layer((g) => { g.fillStyle = shade(col, 0.12); D.ell(g, -rx * 0.12, cy + ry * 0.2, rx * 0.66, ry * 0.6); }, shade(col, 0.12), { rim: 0.5 });
    P.layer((g) => { for (const [x, y, a, t] of Lv) { g.fillStyle = t < 0.55 ? acc[0] : t < 0.85 ? acc[1] : shade(col, -0.16); P2.fillLeaf(g, x, y, w / 7, a, 0.32); } }, acc[0]);
    if (blossom) P.layer((g) => { for (const [x, y, t] of B) P2.motif.flower(g, x, y, Math.max(0.2, w * 0.035), t < 0.5 ? blossom[0] : blossom[1], blossom[2]); }, blossom[0], { depth: 0.8 });
    P.innerShade(shade(col, -0.6), { alpha: 0.4, blurPx: 10 });
  };
  return [pts, paint];
}
/**
 * the lone tree of their first meeting, as one construction (node coords: trunk on the origin, its front face at
 * z = +FRONT toward the camera): a trunk box (front card with root flares, limbs into the crown, the carved heart with
 * their initials and a hollow CUT through it, a dark inside behind the hollow), five crown cards in depth and two turned
 * ones for volume. Returns { node, height, hollow: [x, y, z] (node coords), FRONT }.
 */
export function loneTree(H, { seed = 4242, initials = ['Z', 'S'] } = {}) {
  const r = P2.rng(seed), node = new THREE.Group(), FRONT = 0.55;
  const bark = '#8a6656', barkD = '#6a4a40', barkL = '#a8826e';
  const hollow = [0.52, 1.05], HX = 0.22, HY = 0.29;
  const outline = [[-1.55, 0], [-1.05, 0.1], [-0.92, 0.55], [-0.86, 2.4], [-0.95, 3.6], [-1.6, 4.6], [-2.6, 5.6], [-2.35, 5.9], [-1.3, 5.1], [-0.6, 4.4], [-0.35, 5.6], [-0.1, 6.6], [0.25, 6.6], [0.3, 5.3],
    [0.62, 4.5], [1.4, 5.2], [2.45, 5.9], [2.6, 5.6], [1.55, 4.55], [0.9, 3.7], [0.84, 2.4], [0.9, 0.55], [1.1, 0.12], [1.6, 0]];
  const holeO = circlePts(1, 28).map(([x, y]) => [hollow[0] + x * HX, hollow[1] + y * HY]);
  const barkPaint = (P) => {
    base(P, bark, { k: 0.1, felt: 0.3, shadeAlpha: 0.25 });
    P.layer((g) => { g.fillStyle = barkD; for (let k = 0; k < 16; k++) { const x = -0.8 + r() * 1.6, y = 0.2 + r() * 4; D.rect(g, x, y, 0.06, 0.5 + r() * 0.9, 0.03); } }, barkD, { depth: 0.4 });
    P.layer((g) => { g.fillStyle = barkL; for (let k = 0; k < 10; k++) { const x = -0.7 + r() * 1.4, y = 0.3 + r() * 3.8; D.rect(g, x, y, 0.05, 0.3 + r() * 0.5, 0.025); } D.ell(g, -0.45, 3.1, 0.14, 0.2); }, barkL, { depth: 0.3 });
    // the carved heart and their initials: pale wood where the bark was cut
    P.layer((g) => { g.fillStyle = '#e8cfa6'; const hx = -0.1, hy = 2.55, s = 0.62;
      g.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40 * PI * 2, x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); i ? g.lineTo(hx + x / 17 * s, hy + y / 17 * s) : g.moveTo(hx + x / 17 * s, hy + y / 17 * s); } g.closePath(); g.fill();
      g.fillStyle = bark; g.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40 * PI * 2, x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); i ? g.lineTo(hx + x / 17 * s * 0.82, hy + y / 17 * s * 0.82) : g.moveTo(hx + x / 17 * s * 0.82, hy + y / 17 * s * 0.82); } g.closePath(); g.fill(); }, '#e8cfa6', { depth: 0.9 });
    P.draw((g) => { printText(g, `${initials[0]} + ${initials[1]}`, -0.1, 2.42, 0.3, { color: '#f0d8b0', style: 'normal', weight: 'bold' }); seg(g, [-0.62, 2.0], [0.42, 3.05], 0.035); });
    // the lip of the hollow: a darker ring of bark round the cut
    P.layer((g) => { g.fillStyle = barkD; D.ell(g, hollow[0], hollow[1], HX + 0.09, HY + 0.1); }, barkD, { lip: 0.8 });
    P.innerShade(shade(bark, -0.6), { alpha: 0.35, blurPx: 9 });
  };
  const front = card(H, [outline, barkPaint], { ppu: 90, holes: [holeO], seed: seed + 1 }); front.position.z = FRONT; node.add(front);
  const inside = card(H, [circlePts(1, 24).map(([x, y]) => [x * 0.36, y * 0.44]), (P) => { P.gradient('#2a1a14', '#4a3026', 1.2); P.innerShade('#000000', { alpha: 0.5, blurPx: 10 }); }], { ppu: 90 });
  inside.position.set(hollow[0], hollow[1], FRONT - 0.32); node.add(inside);
  for (const sx of [-1, 1]) { const s = card(H, [rect(2 * FRONT, 4.4, -FRONT, 0), plainP(shade(bark, -0.08))], { ppu: 40 }); s.rotation.y = sx * PI / 2; s.position.x = sx * 0.88; node.add(s); }
  { const bk = card(H, [rect(1.76, 4.4), plainP(shade(bark, -0.12))], { ppu: 40 }); bk.position.z = -FRONT; bk.rotation.y = PI; node.add(bk); }
  // the crown: cards in depth, the nearest small and high so it never hangs over the two of them
  const crowns = [[0, 7.2, -1.5, 12.5, 7.6, 0], [-2.6, 6.6, -0.6, 7.6, 5.4, 0], [2.7, 6.9, -0.4, 7.2, 5.2, 0], [0.5, 9.6, -0.9, 7.4, 4.6, 0], [0.4, 6.0, 0.9, 5.2, 3.6, 0], [-3.3, 6.8, -1.6, 5.4, 4.4, 1.0], [3.4, 7.0, -1.8, 5.4, 4.4, -1.0]];
  const cols = ['#5f9466', '#6aa070', '#5c8f6c', '#74a86e', '#6c9f62', '#5a8a66', '#66996a'];
  crowns.forEach(([x, y, z, w, h, ry], i) => { const m = card(H, crownArt(P2.rng(seed + 10 + i), { w, h, col: cols[i], leaves: Math.round(w * 2.6), flowers: Math.round(w * 2) }), { ppu: 42, seed: seed + 20 + i }); m.position.set(x, y - h / 2, z); m.rotation.y = ry; node.add(m); });
  return { node, height: 12.5, hollow: [hollow[0], hollow[1], FRONT], FRONT };
}

// ---- small things of the morning -----------------------------------------------------------------------------------
/** a little wild flower (stem, two leaves, five pink petals) standing on y = 0 */
export const flowerArt = (s = 1, petal = '#f4a6bc', heart = '#f6d36a') => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#5f9a5a'); D.rect(g, -0.02 * s, 0, 0.04 * s, 0.42 * s, 0.02 * s); P2.fillLeaf(g, 0, 0.12 * s, 0.16 * s, 0.5, 0.4); P2.fillLeaf(g, 0, 0.18 * s, 0.14 * s, PI - 0.5, 0.4);
  g.fillStyle = ink(petal); for (let k = 0; k < 5; k++) { const a = PI / 2 + k / 5 * PI * 2; D.ell(g, Math.cos(a) * 0.075 * s, 0.47 * s + Math.sin(a) * 0.075 * s, 0.06 * s, 0.06 * s); }
  g.fillStyle = ink(heart); D.ell(g, 0, 0.47 * s, 0.045 * s, 0.045 * s);
}, { w: 0.4 * s, h: 0.6 * s, res: 320 / s, name: 'little flower' });
/** a grass tuft with dew drops that catch the light (the drops glow) */
export function dewTuftArt(r, { w = 1.4, h = 1.0, col = '#6fa36a' } = {}) {
  const pts = P2.shape.mound(r, { w, h, lobes: 7, depth: 0.45 });
  const drops = Array.from({ length: 5 }, () => [(r() - 0.5) * w * 0.7, h * (0.25 + 0.55 * r())]);
  const paint = (P) => { base(P, col, { k: 0.12 }); P.layer((g) => { g.fillStyle = shade(col, 0.18); for (let k = 0; k < 6; k++) P2.fillLeaf(g, (k / 5 - 0.5) * w * 0.7, 0, h * 0.85, PI / 2 + (k / 5 - 0.5) * 0.8, 0.18); }, col, { depth: 0.6 });
    P.draw((g) => { for (const [x, y] of drops) { g.fillStyle = '#eaf6ff'; D.ell(g, x, y, 0.045, 0.055); g.fillStyle = '#ffffff'; D.ell(g, x - 0.012, y + 0.018, 0.015, 0.015); } });
    P.glow((g) => { for (const [x, y] of drops) D.ell(g, x, y, 0.05, 0.06); });
    P.innerShade(shade(col, -0.7), { alpha: 0.3, blurPx: 6 }); };
  return [pts, paint];
}
/** a red balloon on y = 0 at its knot (the string is drawn separately) */
export const balloonArt = (col = '#e4566a') => withGlow(P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(col); D.ell(g, 0, 0.5, 0.36, 0.44); D.poly(g, [[-0.07, 0.03], [0.07, 0.03], [0, 0.1]]); D.rect(g, -0.05, 0, 0.1, 0.05, 0.02);
  g.fillStyle = ink(shade(col, 0.4), 'print'); D.ell(g, -0.13, 0.66, 0.07, 0.12, 0.4);
}, { w: 0.8, h: 0.98, res: 200, name: 'balloon' }), (g) => { g.globalAlpha = 0.15; D.ell(g, 0, 0.5, 0.36, 0.44); });
/** a thin line between two world points (a leash, a balloon string): { mesh, set(a, b) } */
export function strand(H, { col = '#3a3448', r = 0.012 } = {}) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 5, 1, true).translate(0, 0.5, 0).rotateX(PI / 2), new THREE.MeshLambertMaterial({ color: col }));
  mesh.castShadow = false; H.scene.add(mesh);
  return { mesh, set(a, b) { mesh.position.copy(a); mesh.lookAt(b); mesh.scale.set(1, 1, Math.max(0.01, a.distanceTo(b))); } };
}
/** a side-view paper dog (body, a wagging tail, legs on pivots): { group, update(T, walking) }; faces +x */
export function makeDog(H, { col = '#d9a56a', patch = '#fbf3e6', collar = '#e0566a', seed = 1300 } = {}) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const bodyArt = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(col); D.ell(gg, 0, 0.42, 0.42, 0.2); D.ell(gg, 0.42, 0.66, 0.18, 0.16); D.poly(gg, [[0.34, 0.76], [0.36, 0.98], [0.48, 0.8]]); D.poly(gg, [[0.46, 0.78], [0.56, 0.98], [0.6, 0.76]]);
    D.ell(gg, 0.6, 0.6, 0.1, 0.07);
    gg.fillStyle = ink(patch, 'print'); D.ell(gg, 0.05, 0.33, 0.28, 0.09); D.ell(gg, 0.56, 0.56, 0.07, 0.05);
    gg.fillStyle = ink('#2a1810', 'print'); D.ell(gg, 0.47, 0.7, 0.025, 0.03); D.ell(gg, 0.69, 0.62, 0.035, 0.03);
    gg.fillStyle = ink(collar); D.rect(gg, 0.28, 0.5, 0.09, 0.24, 0.03);
  }, { w: 1.5, h: 1.05, res: 160, name: 'dog' });
  body.add(card(H, bodyArt, { ppu: 150, seed }));
  const legArt = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(shade(col, -0.06)); D.rect(gg, -0.045, 0, 0.09, 0.3, 0.04); gg.fillStyle = ink(patch, 'print'); D.rect(gg, -0.045, 0, 0.09, 0.06, 0.03); }, { w: 0.12, h: 0.32, res: 300, name: 'dog leg' });
  const legs = [[-0.26, -0.02], [-0.16, 0.02], [0.22, -0.02], [0.32, 0.02]].map(([x, z], i) => { const p = new THREE.Group(); p.position.set(x, 0.34, z); body.add(p); const m = card(H, legArt, { ppu: 200, seed: seed + 1 + i }); m.position.y = -0.34; p.add(m); return p; });
  const tail = new THREE.Group(); tail.position.set(-0.38, 0.5, 0); body.add(tail);
  tail.add(card(H, P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(col); D.poly(gg, [[-0.03, 0], [0.04, 0], [0.0, 0.3], [-0.08, 0.28]]); }, { w: 0.2, h: 0.34, res: 300, name: 'tail' }), { ppu: 200, seed: seed + 9 }));
  return { group: g, update(T, walking = 1) { const ph = T * 9; legs.forEach((p, i) => { p.rotation.z = walking * 0.5 * Math.sin(ph + (i % 2 ? PI : 0) + (i > 1 ? PI / 2 : 0)); }); body.position.y = walking * Math.abs(Math.sin(ph)) * 0.03; tail.rotation.z = 0.35 + 0.45 * Math.sin(T * 14); } };
}
/** a side-view bicycle with turning wheels and a basket of newspapers: { group, update(dist) } (rides along +x) */
export function makeBike(H, { col = '#3d8fb8', seed = 1350 } = {}) {
  const g = new THREE.Group();
  const frame = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(col); seg(gg, [-0.55, 0.38], [-0.05, 0.38], 0.07); seg(gg, [-0.05, 0.38], [0.32, 0.86], 0.07); seg(gg, [-0.55, 0.38], [-0.2, 0.84], 0.07); seg(gg, [-0.2, 0.84], [0.32, 0.86], 0.07); seg(gg, [0.32, 0.86], [0.55, 0.38], 0.07);
    gg.fillStyle = ink('#3a3b4c'); D.rect(gg, -0.36, 0.86, 0.3, 0.07, 0.03); seg(gg, [0.32, 0.86], [0.27, 1.06], 0.05); D.rect(gg, 0.14, 1.04, 0.28, 0.05, 0.02);
    gg.fillStyle = ink('#c99a62'); D.rect(gg, 0.36, 0.74, 0.36, 0.3, 0.04); gg.fillStyle = ink('#f4efe4'); D.rect(gg, 0.4, 0.96, 0.12, 0.22, 0.02); D.rect(gg, 0.55, 0.98, 0.12, 0.2, 0.02);
    gg.fillStyle = ink('#a07a4a', 'print'); for (let x = 0.38; x < 0.72; x += 0.08) D.rect(gg, x, 0.76, 0.02, 0.26);
  }, { w: 1.5, h: 1.25, res: 160, name: 'bicycle' });
  g.add(card(H, frame, { ppu: 140, seed }));
  const wheelArt = [circlePts(0.36, 32), (P) => { P.fill('#3a3b4c'); P.layer((gg) => { gg.fillStyle = '#e9e4da'; D.ell(gg, 0, 0, 0.3, 0.3); gg.fillStyle = '#9aa0ae'; for (let k = 0; k < 8; k++) { const a = k / 8 * PI; seg(gg, [Math.cos(a) * -0.3, Math.sin(a) * -0.3], [Math.cos(a) * 0.3, Math.sin(a) * 0.3], 0.025); } gg.fillStyle = '#3a3b4c'; D.ell(gg, 0, 0, 0.05, 0.05); }, '#e9e4da'); }];
  const wheels = [-0.55, 0.55].map((x, i) => { const p = new THREE.Group(); p.position.set(x, 0.38, -0.02); g.add(p); p.add(card(H, wheelArt, { ppu: 160, seed: seed + 1 + i })); return p; });
  return { group: g, update(dist) { for (const w of wheels) w.rotation.z = -dist / 0.36; } };
}
/** a rolled newspaper */
export const paperRollArt = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#f4efe4'); D.rect(g, -0.22, 0, 0.44, 0.16, 0.06); g.fillStyle = ink('#6a6a78', 'print'); D.rect(g, -0.2, 0.05, 0.4, 0.02); D.rect(g, -0.2, 0.09, 0.3, 0.02); g.fillStyle = ink('#e0766a', 'print'); D.rect(g, -0.04, 0, 0.08, 0.16); }, { w: 0.5, h: 0.2, res: 300, name: 'newspaper' });
/** two posts and a line with pegs (the garments hang separately on their own pivots) */
export const lineArt = ({ w = 5, h = 2.1 } = {}) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#9a7a5e'); D.rect(g, -w / 2 - 0.08, 0, 0.16, h + 0.1, 0.04); D.rect(g, w / 2 - 0.08, 0, 0.16, h + 0.1, 0.04); D.rect(g, -w / 2 - 0.25, h - 0.02, 0.5, 0.1, 0.03); D.rect(g, w / 2 - 0.25, h - 0.02, 0.5, 0.1, 0.03);
  g.fillStyle = ink('#f4efe4'); for (let x = -w / 2; x < w / 2 - 0.05; x += 0.1) seg(g, [x, h - 0.12 * (1 - ((x / (w / 2)) ** 2))], [x + 0.1, h - 0.12 * (1 - (((x + 0.1) / (w / 2)) ** 2))], 0.04);
}, { w: w + 0.6, h: h + 0.15, name: 'washing line' });
/** a garment for the line, hanging from y = 0 down (drawn upside down from its pegs) */
export function garmentArt(kind, col, col2 = '#ffffff') {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(col);
    if (kind === 'shirt') { D.poly(g, [[-0.34, 0.62], [0.34, 0.62], [0.56, 0.48], [0.46, 0.32], [0.3, 0.4], [0.3, 0.0], [-0.3, 0.0], [-0.3, 0.4], [-0.46, 0.32], [-0.56, 0.48]]); g.fillStyle = ink(col2, 'print'); D.rect(g, -0.02, 0.04, 0.04, 0.5); }
    else if (kind === 'sock') { D.poly(g, [[-0.08, 0.62], [0.08, 0.62], [0.08, 0.18], [0.2, 0.06], [0.12, 0.0], [-0.08, 0.12]]); g.fillStyle = ink(col2, 'print'); D.rect(g, -0.08, 0.5, 0.16, 0.06); }
    else if (kind === 'towel') { D.rect(g, -0.32, 0.0, 0.64, 0.62, 0.03); g.fillStyle = ink(col2, 'print'); D.rect(g, -0.32, 0.1, 0.64, 0.06); D.rect(g, -0.32, 0.46, 0.64, 0.06); }
    else { D.poly(g, [[-0.3, 0.62], [0.3, 0.62], [0.42, 0.0], [-0.42, 0.0]]); g.fillStyle = ink(col2, 'print'); for (let y = 0.1; y < 0.6; y += 0.14) for (let x = -0.3; x < 0.35; x += 0.14) D.ell(g, x, y, 0.03, 0.03); }
    g.fillStyle = ink('#b07a58'); D.rect(g, -0.18, 0.58, 0.05, 0.1); D.rect(g, 0.13, 0.58, 0.05, 0.1);
  }, { w: 1.2, h: 0.72, name: `garment ${kind}` });
}
/** a door leaf hinged at its left edge (x 0 .. w) */
export const doorArt = ({ w = 1.0, h = 2.15, col = '#b4664a' } = {}) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(col); D.rect(g, 0, 0, w, h, 0.06); g.fillStyle = ink('#f6d79a', 'print'); D.rect(g, 0.18, h * 0.55, w - 0.36, h * 0.32, 0.05);
  g.fillStyle = ink(shade(col, -0.2), 'print'); D.rect(g, 0.15, 0.2, w - 0.3, h * 0.28, 0.04); g.fillStyle = ink('#e9c46a', 'print'); D.ell(g, w - 0.16, h * 0.46, 0.05, 0.05);
}, { w: w + 0.02, h: h + 0.02, name: 'door' });
/** a shutter leaf hinged at x = 0, reaching to +w (side = 1) or -w (side = -1) */
export const shutterArt = ({ w = 0.5, h = 1.1, col = '#5ea6a0', side = 1 } = {}) => P2.drawnPiece((g, ink) => {
  const x0 = side > 0 ? 0 : -w; g.fillStyle = ink(col); D.rect(g, x0, 0, w, h, 0.03);
  g.fillStyle = ink(shade(col, -0.2), 'print'); for (let y = 0.1; y < h - 0.05; y += 0.12) D.rect(g, x0 + 0.06, y, w - 0.12, 0.05);
}, { w: 2 * w + 0.04, h: h + 0.02, name: 'shutter' });
/** a two-sided hanging sign: closed on one face, open on the other (turn it half round to open the shop) */
export function openSign(H) {
  const g = new THREE.Group();
  const face = (text, bg, fg) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#6a4a3a'); seg(gg, [-0.25, 0.42], [0, 0.62], 0.03); seg(gg, [0.25, 0.42], [0, 0.62], 0.03); gg.fillStyle = ink(bg); D.rect(gg, -0.36, 0, 0.72, 0.44, 0.06); printText(gg, text, 0, 0.13, 0.17, { color: fg, style: 'normal', weight: 'bold' }); }, { w: 0.8, h: 0.66, res: 300, name: `sign ${text}` });
  const a = card(H, face('closed', '#4a4560', '#f4efe4'), { ppu: 260, back: 'kraft' }); g.add(a);
  const b = card(H, face('open', '#f6d36a', '#7a3a2a'), { ppu: 260, back: 'kraft' }); b.rotation.y = PI; b.position.z = -0.02; g.add(b);
  return g;
}
/** a little bread stand: a trestle with loaves and a chalk board */
export const breadStandArt = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#9a6a48'); D.rect(g, -0.7, 0, 0.08, 0.8); D.rect(g, 0.62, 0, 0.08, 0.8); D.rect(g, -0.8, 0.74, 1.6, 0.1, 0.03);
  g.fillStyle = ink('#c88a4a'); D.ell(g, -0.42, 0.95, 0.26, 0.13); D.ell(g, 0.02, 0.98, 0.22, 0.16); D.ell(g, 0.44, 0.93, 0.24, 0.11); D.poly(g, [[-0.62, 0.86], [-0.5, 1.4], [-0.38, 1.4], [-0.5, 0.86]]);
  g.fillStyle = ink('#f3d6a0', 'print'); for (const x of [-0.5, -0.4, -0.3]) D.rect(g, x, 0.95, 0.04, 0.08); D.rect(g, 0.4, 0.92, 0.12, 0.03);
  g.fillStyle = ink('#3e4a44'); D.rect(g, 0.82, 0, 0.5, 0.75, 0.04); g.fillStyle = ink('#f4efe4', 'print'); printText(g, 'fresh', 1.07, 0.42, 0.13, { color: '#f4efe4', style: 'italic' }); printText(g, 'bread', 1.07, 0.2, 0.13, { color: '#f4efe4', style: 'italic' });
}, { w: 2.8, h: 1.45, name: 'bread stand' });

/** the book's cover, printed with the title (lies face up when closed; W across x, Dp across z, centred) */
export function coverArt({ W = 140, Dp = 150, title = 'time machine', by = 'MJ Apanay · feat. Aren Park' } = {}) {
  const pts = rect(W, Dp, -W / 2, -Dp / 2);
  const paint = (P) => {
    P.gradient('#f2c1b4', '#e9a2a8', 0.7); P.felt(0.5);
    P.layer((g) => { g.fillStyle = '#f7dcc2'; D.rect(g, -W / 2 + 5, -Dp / 2 + 5, W - 10, Dp - 10, 3); }, '#f7dcc2', { lip: 0.6 });
    P.layer((g) => { g.fillStyle = '#ef9f8f'; D.rect(g, -W / 2 + 8, -Dp / 2 + 8, W - 16, Dp - 16, 2.5); }, '#ef9f8f', { lip: 0.6 });
    // the vignette: far hills, the rising sun, the lone tree, one star (y up = the top of the cover)
    P.layer((g) => { g.fillStyle = '#f9d48a'; D.ell(g, 18, 4, 16, 16); }, '#f9d48a', { rim: 0.6 });
    P.layer((g) => { g.fillStyle = '#b98ab8'; g.beginPath(); g.moveTo(-W / 2 + 8, -24); for (let x = -W / 2 + 8; x <= W / 2 - 8; x += 2) g.lineTo(x, -6 + 5 * Math.sin(x * 0.09) + 3 * Math.sin(x * 0.21 + 1)); g.lineTo(W / 2 - 8, -24); g.closePath(); g.fill(); }, '#b98ab8');
    P.layer((g) => { g.fillStyle = '#7fae7a'; g.beginPath(); g.moveTo(-W / 2 + 8, -26); for (let x = -W / 2 + 8; x <= W / 2 - 8; x += 2) g.lineTo(x, -14 + 7 * Math.exp(-(((x + 8) / 22) ** 2)) + 1.5 * Math.sin(x * 0.17)); g.lineTo(W / 2 - 8, -26); g.closePath(); g.fill(); }, '#7fae7a');
    P.layer((g) => { g.fillStyle = '#6a4a40'; D.rect(g, -9.4, -9, 2.6, 14, 0.8); g.fillStyle = '#5f9466'; D.ell(g, -8, 10, 12, 8.5); D.ell(g, -14, 7, 6, 5); D.ell(g, -2, 7, 6, 5); g.fillStyle = '#fbe0e8'; for (const [x, y] of [[-12, 12], [-6, 14], [-2, 9], [-14, 6], [-9, 6], [-4, 12]]) D.ell(g, x, y, 1.1, 1.1); }, '#5f9466', { rim: 0.5 });
    P.layer((g) => { g.fillStyle = '#fff2c8'; starAt(g, 30, 30, 3.2); }, '#fff2c8');
    P.draw((g) => { printText(g, title, 0, -48, 15, { color: '#5a2f3a', style: 'italic', weight: 'bold' }); printText(g, by, 0, -60, 5.2, { color: '#6a3f48', style: 'normal' }); });
    P.innerShade('#6a3a40', { alpha: 0.3, blurPx: 14 });
  };
  return [pts, paint];
}
