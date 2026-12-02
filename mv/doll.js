// The two people of the film as flat paper puppets: every part ONE frontal card, the layers (face, torso, legs) stacked a
// hair apart like glued paper, so seen from the side the figure is a thin plate (no profile cards sticking out). Limbs
// hang on hip and shoulder pivots beside the body, the head on a neck pivot.
//   dreamer: the one who stays awake: coral hoodie with cream drawstrings, indigo jeans, cream sneakers, dark messy hair
//   you:     the one in the memories: butter-yellow A-line coat, round cream collar, plum tights, red shoes, long
//            chestnut hair and a coral beret
// Doll units: ~2.75 tall; place with scale 1.3 (~3.6 world units, the harness hero). Faces +z.
// pose({ legs: [l, r], arms: [l, r], spread: [l, r], lean, head: [tilt, turn], sit, lie, y }) / stride(walked, gait)
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { P2, THREE, shade, noProfile } from './core.js';

const D = P2.draw2;
const LOOK = {
  dreamer: { top: '#cf5a3f', topSide: '#b84d36', topDark: '#9c3f2c', trim: '#f1e4c8', legs: '#3d4f86', legsSide: '#34437a', shoe: '#efe6d6', shoeTrim: '#cf5a3f',
    skin: '#f2d6b6', hair: '#4a3428', hairHi: '#6e5040', cheek: '#e59a84', eye: '#2a1810' },
  you: { top: '#e8b545', topSide: '#d4a03a', topDark: '#b8862c', trim: '#f6ecd6', legs: '#6a3f62', legsSide: '#5a3554', shoe: '#b8432f', shoeTrim: '#8a2f20',
    skin: '#f4dcc0', hair: '#8c4a2b', hairHi: '#a8603a', cheek: '#ec9c8a', eye: '#2a1810', beret: '#c8452d' },
};

export function makeDoll(H, kind = 'dreamer', { seed = 500, ppu = 120 } = {}) {
  const C = LOOK[kind], you = kind === 'you';
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const PROFILE = -Math.PI / 2, T = 0.035, GAP = 0.03, SIDE = 0.012;
  let sn = seed;
  const card = ([pts, paint], { x = 0, y = 0, z = 0, ry = 0, parent = body, back = 'mirror', name = '', cut = null } = {}) => {
    const m = makeCard(pts, { paint, paper: H.paper, thickness: T, edgeWidth: 0.035, pxPerUnit: ppu, seed: sn++, back, folds: [], geomPts: cut, contact: null });
    m.position.set(x, y, z); m.rotation.y = ry; m.name = name; parent.add(m); return m;
  };
  const ext = ([pts]) => pts.reduce((e, [x, y]) => ({ x0: Math.min(e.x0, x), x1: Math.max(e.x1, x), y0: Math.min(e.y0, y), y1: Math.max(e.y1, y) }), { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity });
  const behind = (piece, z0) => z0 - T / 2 - GAP - ext(piece).x1;
  const band = (pts, lo, hi, k = 1) => [[lo, 1], [hi, -1]].reduce((poly, [v, s]) => {
    const out = [], ok = (p) => s * (p[k] - v) >= 0;
    poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; if (ok(a)) out.push(a); if (ok(a) !== ok(b)) { const t = (v - a[k]) / (b[k] - a[k]); out.push(k ? [a[0] + (b[0] - a[0]) * t, v] : [v, a[1] + (b[1] - a[1]) * t]); } });
    return out;
  }, pts);
  const plainBack = (c) => (P) => { P.gradient(shade(c, 0.06), shade(c, -0.1), 0.5); P.felt(0.5); P.innerShade(shade(c, -0.5), { alpha: 0.25, blurPx: 8 }); };
  const Z = { front: 0.08, face: 0.04, torso: 0, legs: -0.04 };   // paper layers, one card thickness apart

  // ---- torso ----------------------------------------------------------------------------------------------------
  const TW = you ? 0.4 : 0.38, TH = you ? 1.34 : 1.2, HEM = you ? 0.5 : 0.38;   // half widths: shoulders / hem
  const torsoY = you ? 0.5 : 0.8;
  const torsoFront = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.top);
    D.poly(gg, [[-HEM, 0.04], [HEM, 0.04], [TW, TH - 0.18], [TW - 0.12, TH], [-TW + 0.12, TH], [-TW, TH - 0.18]]);
    D.rect(gg, -HEM, 0, HEM * 2, 0.16, 0.06);
    if (you) {
      gg.fillStyle = ink(C.trim); D.ell(gg, -0.13, TH - 0.06, 0.16, 0.1); D.ell(gg, 0.13, TH - 0.06, 0.16, 0.1);   // round collar
      gg.fillStyle = ink(C.topDark, 'print'); D.rect(gg, -0.012, 0.05, 0.024, TH - 0.2);                          // the opening
      gg.fillStyle = ink('#7a4a22', 'print'); for (const y of [0.32, 0.62, 0.92]) { D.ell(gg, -0.09, y, 0.035, 0.035); D.ell(gg, 0.09, y, 0.035, 0.035); }
      gg.fillStyle = ink(C.topDark); D.rect(gg, -0.3, 0.12, 0.17, 0.16, 0.04); D.rect(gg, 0.13, 0.12, 0.17, 0.16, 0.04);   // pockets
    } else {
      gg.fillStyle = ink(C.topDark); D.rect(gg, -0.26, 0.16, 0.52, 0.34, 0.08);                                   // the pocket
      gg.fillStyle = ink(C.topSide, 'print'); D.rect(gg, -HEM, 0.02, HEM * 2, 0.1);                                // rib hem
      gg.fillStyle = ink(C.topDark); D.poly(gg, [[-0.24, TH], [0.24, TH], [0.13, TH - 0.2], [-0.13, TH - 0.2]]);    // hood edge
      gg.fillStyle = ink(C.trim, 'print'); D.rect(gg, -0.1, TH - 0.52, 0.035, 0.34, 0.015); D.rect(gg, 0.065, TH - 0.5, 0.035, 0.32, 0.015);
      gg.fillStyle = ink(C.trim); D.ell(gg, -0.083, TH - 0.53, 0.04, 0.04); D.ell(gg, 0.083, TH - 0.51, 0.04, 0.04);
    }
  }, { w: HEM * 2 + 0.1, h: TH + 0.06, name: `${kind} torso` });
  const tx = ext(torsoFront), torsoTop = torsoY + tx.y1;
  const torsoBackPaint = (P) => {
    plainBack(C.topSide)(P);
    if (!you) P.layer((gg) => { gg.fillStyle = C.topDark; D.ell(gg, 0, TH - 0.1, 0.26, 0.24); }, C.topDark, { lip: 0.7 });   // the hood on the back
  };
  card(torsoFront, { y: torsoY, z: Z.torso, back: torsoBackPaint, name: 'torso' });
  const torsoSide = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.topSide); D.poly(gg, [[-0.22, 0.02], [you ? 0.3 : 0.22, 0.02], [0.2, TH - 0.1], [-0.2, TH - 0.06]]);
    gg.fillStyle = ink(C.topDark, 'print'); D.rect(gg, -0.015, 0.06, 0.03, TH - 0.2);
    if (!you) { gg.fillStyle = ink(C.topDark); D.ell(gg, -0.14, TH - 0.12, 0.14, 0.16); }
  }, { w: 0.6, h: TH + 0.05, name: `${kind} torso side` });
  const TORSO = 0.3, torsoSideZ = behind(torsoSide, Z.torso), torsoBack = Z.torso - T / 2 - GAP - TORSO;

  // ---- legs: frontal + profile on hip pivots set apart --------------------------------------------------------------
  const LEG = you ? 0.62 : 0.9;
  const legFront = (i) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.legs); D.rect(gg, -0.095, 0.16, 0.19, LEG - 0.14, 0.05);
    gg.fillStyle = ink(C.shoe); D.rect(gg, -0.12, 0, 0.24, 0.2, 0.08);
    gg.fillStyle = ink(C.shoeTrim, 'print'); D.rect(gg, -0.12, 0.06, 0.24, 0.035);
    if (!you) { gg.fillStyle = ink(shade(C.legs, 0.18), 'print'); D.rect(gg, -0.06, 0.24, 0.02, LEG - 0.32); }
  }, { w: 0.3, h: LEG + 0.04, name: `${kind} leg ${i}` });
  const legSide = (i) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.legsSide); D.rect(gg, -0.095, 0.16, 0.19, LEG - 0.14, 0.05);
    gg.fillStyle = ink(C.shoe); D.rect(gg, -0.1, 0, 0.32, 0.2, 0.09);
    gg.fillStyle = ink(C.shoeTrim, 'print'); D.rect(gg, -0.1, 0.06, 0.32, 0.035);
  }, { w: 0.45, h: LEG + 0.04, name: `${kind} leg ${i} side` });
  const hipY = torsoY + 0.15, hipX = ext(legFront(0)).x1 + T / 2 + SIDE;
  const legs = [-hipX, hipX].map((x, i) => {
    const hip = new THREE.Group(); hip.position.set(x * (you ? 0.9 : 1), hipY, Z.legs); body.add(hip);
    const side = legSide(i);
    card(legFront(i), { y: -hipY, parent: hip, name: `leg ${i}` });
    return hip;
  });

  // ---- head on a neck pivot ------------------------------------------------------------------------------------
  const neck = new THREE.Group(); neck.position.set(0, torsoTop - 0.04, 0); body.add(neck);
  const HR = 0.4;
  const face = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.skin); D.ell(gg, 0, HR, HR * 0.92, HR);
    gg.fillStyle = ink(C.hair);                                                     // the hair framing the face
    if (you) { D.ell(gg, 0, HR + 0.2, HR * 0.95, 0.24); D.rect(gg, -HR * 0.95, HR - 0.3, 0.16, 0.6, 0.07); D.rect(gg, HR * 0.95 - 0.16, HR - 0.3, 0.16, 0.6, 0.07); }
    else { D.ell(gg, 0, HR + 0.22, HR * 0.94, 0.22); D.poly(gg, [[-0.3, HR + 0.08], [-0.12, HR + 0.2], [-0.02, HR + 0.04], [0.12, HR + 0.2], [0.3, HR + 0.1], [0.34, HR + 0.3], [-0.34, HR + 0.3]]); }
    gg.fillStyle = ink(C.hairHi, 'print'); if (you) D.rect(gg, -0.2, HR + 0.3, 0.4, 0.04, 0.02); else D.rect(gg, -0.16, HR + 0.32, 0.26, 0.035, 0.02);
    gg.fillStyle = ink(C.eye, 'print'); D.ell(gg, -0.13, HR - 0.04, 0.042, 0.055); D.ell(gg, 0.13, HR - 0.04, 0.042, 0.055);
    gg.fillStyle = ink('#fff6e6', 'print'); D.ell(gg, -0.118, HR - 0.025, 0.014, 0.016); D.ell(gg, 0.142, HR - 0.025, 0.014, 0.016);
    gg.fillStyle = ink(C.cheek, 'print'); D.ell(gg, -0.22, HR - 0.15, 0.06, 0.04); D.ell(gg, 0.22, HR - 0.15, 0.06, 0.04);
    gg.fillStyle = ink('#8a3a28', 'print'); D.ell(gg, 0, HR - 0.2, 0.05, 0.022);
  }, { w: HR * 2 + 0.1, h: HR * 2 + 0.25, name: `${kind} face` });
  const fx = ext(face);
  card(face, { y: -0.02, z: Z.face, back: plainBack(C.hair), name: 'face', parent: neck });
  const headSide = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(shade(C.skin, -0.03)); D.ell(gg, 0.02, HR, HR * 0.86, HR);
    gg.fillStyle = ink(C.hair); D.ell(gg, -0.2, HR + 0.14, HR * 0.62, HR * 0.74); gg.fillStyle = ink(C.hairHi, 'print'); D.ell(gg, -0.12, HR + 0.3, HR * 0.3, HR * 0.12);
    gg.fillStyle = ink(shade(C.skin, -0.12), 'print'); D.ell(gg, 0.02, HR - 0.02, 0.06, 0.08);
    gg.fillStyle = ink(C.eye, 'print'); D.ell(gg, 0.26, HR - 0.04, 0.03, 0.045);
  }, { w: HR * 2, h: HR * 2 + 0.1, name: `${kind} head side` });
  const headSideZ = behind(headSide, Z.face);
  // a hair cap in front (the dreamer's messy crown) or the beret (you), each with its own profile behind the face
  const capY = HR * 2 - 0.12;
  const capPiece = (c) => P2.drawnPiece((gg, ink) => {
    if (you) { gg.fillStyle = ink(C.beret); D.ell(gg, 0.06, 0.12, 0.36, 0.13); gg.fillStyle = ink(shade(C.beret, -0.25)); D.rect(gg, -0.22, 0, 0.5, 0.07, 0.03); gg.fillStyle = ink(C.beret); D.ell(gg, 0.08, 0.26, 0.04, 0.05); }
    else { gg.fillStyle = ink(c); D.ell(gg, 0, 0.1, 0.4, 0.15); D.poly(gg, [[-0.42, 0.04], [-0.34, 0.24], [-0.18, 0.18], [-0.08, 0.3], [0.06, 0.2], [0.2, 0.3], [0.32, 0.16], [0.44, 0.06], [0, 0]]);
      gg.fillStyle = ink(C.hairHi, 'print'); D.rect(gg, -0.18, 0.12, 0.2, 0.035, 0.015); }
  }, { w: 0.95, h: 0.4, name: `${kind} cap` });
  card(capPiece(C.hair), { y: capY, z: Z.front, name: 'cap', parent: neck, back: plainBack(you ? C.beret : C.hair) });
  const capSide = capPiece(shade(C.hair, -0.05));
  if (you) {   // long hair down the back, a plane behind the torso's side card
    const hair = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(C.hair); D.ell(gg, 0, 0.78, 0.36, 0.26); D.rect(gg, -0.34, 0.1, 0.68, 0.72, 0.22);
      gg.fillStyle = ink(C.hairHi, 'print'); for (const x of [-0.2, -0.04, 0.12, 0.24]) D.rect(gg, x, 0.22, 0.03, 0.6, 0.015);
      gg.fillStyle = ink(C.beret); D.rect(gg, -0.12, 0.55, 0.24, 0.1, 0.04); }, { w: 0.8, h: 1.1, name: 'you hair' });
    card(hair, { y: torsoTop - 0.86, z: Z.torso - T - 0.01, name: 'long hair', back: plainBack(C.hair) });
  }

  // ---- arms on shoulder pivots just outside the torso ------------------------------------------------------------
  const ARM = you ? 0.72 : 0.74;
  const handDraw = (gg, ink, skin, inner) => { gg.fillStyle = ink(skin); D.ell(gg, 0, 0.085, 0.072, 0.088); D.ell(gg, inner * 0.06, 0.125, 0.032, 0.05, inner * 0.5); gg.fillStyle = ink(shade(skin, -0.25), 'print'); for (const x of [-0.03, 0, 0.03]) D.rect(gg, x - 0.004, 0.012, 0.008, 0.045, 0.004); };
  const armArt = (c, name, inner = 1) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(c); D.poly(gg, [[-0.1, ARM - 0.02], [0.1, ARM - 0.02], [0.088, 0.17], [-0.088, 0.17]]); D.ell(gg, 0, ARM - 0.04, 0.1, 0.06);
    gg.fillStyle = ink(C.trim); D.rect(gg, -0.095, 0.15, 0.19, 0.075, 0.03); handDraw(gg, ink, C.skin, inner); }, { w: 0.3, h: ARM + 0.06, name });
  const shoulderX = TW + ext(armArt(C.top, 'arm')).x1 + SIDE + 0.01;
  const shoulderY = torsoTop - 0.12;
  const arms = [-shoulderX, shoulderX].map((x, i) => {
    const sh = new THREE.Group(); sh.position.set(x, shoulderY, Z.torso + 0.05); body.add(sh);   // a layer in front of the torso: a hand can cross the chest
    const side = armArt(C.topSide, `arm ${i} side`);
    card(armArt(C.top, `arm ${i}`, i ? -1 : 1), { y: -ARM, parent: sh, name: `arm ${i}` });
    return sh;
  });

  // ---- poses ---------------------------------------------------------------------------------------------------
  const height = shoulderY + 0.9;
  const _lv = new THREE.Vector3(), _lm = new THREE.Matrix4(), LW = 0.1;
  const pose = ({ legs: lg = [0, 0], lspread = [0, 0], arms: am = [0, 0], spread = [0, 0], lean = 0, head = [0, 0], sit = 0, lie = 0, y = 0, twist = 0, floor = 0 } = {}) => {
    // sitting on the floor with the legs left straight down would bury them: they swing out sideways IN the card's plane
    // (only on the floor: on a seat or a swing, floor < -0.3, the legs hang down in front of it, even while he gets up)
    if (sit > 0.5 && (floor ?? 0) > -0.3 && Math.max(lg[0], lg[1]) < 0.5 && Math.max(lspread[0], lspread[1]) < 0.3) lspread = [1.3 * sit, 1.25 * sit];
    // + forward; lspread swings a leg out sideways IN the card's plane (a flat puppet sitting cross-legged still shows its legs)
    legs[0].rotation.set(-lg[0], 0, -lspread[0]); legs[1].rotation.set(-lg[1], 0, lspread[1]);
    const flat = (f, s) => { const lim = 0.85, ex = Math.abs(f) - lim; return ex <= 0 ? [f, s] : [Math.sign(f) * lim, Math.max(-2.2, Math.min(2.9, s < -0.15 ? s - ex : s + ex))]; };
    const [f0, s0] = flat(am[0], spread[0]), [f1, s1] = flat(am[1], spread[1]);
    arms[0].rotation.set(-f0, 0, -s0); arms[1].rotation.set(-f1, 0, s1);   // + forward / + out to the side
    body.rotation.set(lean, twist, 0);
    neck.rotation.set(head[0], head[1], 0);
    let by = y - sit * (hipY - 0.1);
    // never through the floor: lift the body until the lowest corner of either foot rests on it (floor: the surface under
    // the doll's base, in its own units; a doll sitting on a bench passes the ground below the seat, e.g. floor: -0.66)
    if (floor !== null && lie < 0.01) {
      body.position.y = 0; body.updateMatrix(); let low = Infinity;
      for (const hip of legs) { hip.updateMatrix(); for (const fx of [-LW, LW]) { _lv.set(fx, -hipY, 0).applyMatrix4(hip.matrix).applyMatrix4(body.matrix); low = Math.min(low, _lv.y); } }
      by = Math.max(by, floor - low);
    }
    body.position.y = by;
    g.rotation.x = -lie * Math.PI / 2;
    g.position.y = lie * 0.62;
    // lying down or getting up the whole puppet turns about its feet: keep both feet above the floor on the way
    if (floor !== null && lie >= 0.01) {
      body.updateMatrix(); _lm.makeRotationX(g.rotation.x); let low = Infinity;
      for (const hip of legs) { hip.updateMatrix(); for (const fx of [-LW, LW]) { _lv.set(fx, -hipY, 0).applyMatrix4(hip.matrix).applyMatrix4(body.matrix).applyMatrix4(_lm); low = Math.min(low, _lv.y); } }
      g.position.y = Math.max(g.position.y, floor - low);
    }
  };
  // the stride (motion.md section 8): stance legs linear in distance, the swing eased, arms opposite, a double bob
  const legLen = hipY, stepLen = 0.95, R = stepLen / (2 * legLen);
  const legA = (ph, gait) => { const u = (ph / Math.PI) % 2, A = gait * R; if (u >= 1) return A * (3 - 2 * u); const e = u * u * (3 - 2 * u); return A * (2 * e - 1); };
  const stride = (walked, gait, extra = {}) => {
    const ph = walked / stepLen * Math.PI, l0 = legA(ph, gait), l1 = legA(ph + Math.PI, gait);
    pose({ ...extra, legs: [l0, l1], arms: extra.arms || [l1 * 0.8, l0 * 0.8], y: (extra.y || 0) + Math.abs(Math.sin(ph)) * 0.04 * gait });
  };
  g.userData = { kind, body, legs, arms, neck, pose, stride, height, stepLen };
  pose();
  return g;
}

/**
 * Put a doll on the page as a pop-up (it rises with a hinge like any piece) and give it a simple actor API in FILM
 * time: actor.place(x, z, yaw), actor.walkTo path following (walk(T, path, t0, t1)), poses.
 */
export function actor(H, kind, { x = 0, z = 0, yaw = 0, scale = 0.75, seed } = {}) {   // 0.75: ~2.06 tall, two thirds of a storey (real proportions)
  const doll = makeDoll(H, kind, { seed: seed ?? (kind === 'you' ? 700 : 500) });
  const h = H.popup(null, null, { node: doll, height: doll.userData.height, x, z, yaw, scale, level: true });
  const a = { h, doll, scale, kind, x, z, yaw, walked: 0,
    place(px, pz, pyaw = a.yaw, py = 0) { a.x = px; a.z = pz; a.yaw = pyaw; h.group.position.set(px, py + 0.02, pz); h.group.rotation.y = a.profileOk ? pyaw : noProfile(pyaw, px, pz, H.camera.position); },   // never edge-on to the camera
    // while the figure's own pop-up lies folded (or is rising) its legs straighten, so a sitting figure lies flat on
    // its back with its legs along the page and bends them as it sits up
    pose: (o = {}) => { const k = Math.min(1, Math.max(0, (h.p - 0.35) / 0.55)); doll.userData.pose(k >= 1 || !o.legs ? o : { ...o, legs: o.legs.map((v) => v * k) }); },
    stride: (w, gait, o) => doll.userData.stride(w, gait * Math.min(1, Math.max(0, (h.p - 0.35) / 0.55)), o),
  };
  h.actor = a;   // mv/solid.js: this hinge is a puppet (it rests on surfaces and is kept out of solid things)
  a.place(x, z, yaw);
  return a;
}

/** a polyline path in (x, z) with arc length; at(s) -> [x, z, heading] */
export function pathOf(pts) {
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = L[L.length - 1];
  const at = (s) => {
    s = Math.max(0, Math.min(total, s));
    let i = 1; while (i < L.length - 1 && L[i] < s) i++;
    const t = (s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]), [x0, z0] = pts[i - 1], [x1, z1] = pts[i];
    return [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, Math.atan2(x1 - x0, z1 - z0)];
  };
  return { at, total, pts };
}
