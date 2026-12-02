// The two people of the film as flat paper puppets: every part ONE frontal card, the layers (face, torso, legs) stacked a
// hair apart like glued paper, so seen from the side the figure is a thin plate (no profile cards sticking out). Limbs
// hang on hip and shoulder pivots beside the body, the head on a neck pivot.
//   dreamer: the one who stays awake: coral hoodie with cream drawstrings, indigo jeans, cream sneakers, dark messy hair
//   you:     the one in the memories: butter-yellow A-line coat, round cream collar, plum tights, red shoes, long
//            chestnut hair and a coral beret
// Doll units: ~2.75 tall; place with scale 1.3 (~3.6 world units, the harness hero). Faces +z.
// pose({ legs: [l, r] (thighs, + forward), knees: [l, r] (+ shin folds back), arms, spread, lean, head: [tilt, turn], sit, lie, y, floor, snap }) / stride(walked, gait)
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

  // ---- legs: a thigh card on the hip pivot and a shin card on the knee pivot ------------------------------------------
  // a real knee: to sit the thighs swing forward and the shins fold back down; the legs never splay out sideways
  const hipY = torsoY + 0.15, KNEE = hipY * 0.5, THIGH = hipY - KNEE;   // knee height above the sole; hip to knee
  const thighArt = (i) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.legs); D.rect(gg, -0.095, 0, 0.19, THIGH + 0.08, 0.06);
    if (!you) { gg.fillStyle = ink(shade(C.legs, 0.18), 'print'); D.rect(gg, -0.06, 0.08, 0.02, THIGH - 0.04); }
  }, { w: 0.3, h: THIGH + 0.1, name: `${kind} thigh ${i}` });
  const shinArt = (i) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.legs); D.rect(gg, -0.095, 0.16, 0.19, KNEE - 0.1, 0.06);
    gg.fillStyle = ink(C.shoe); D.rect(gg, -0.12, 0, 0.24, 0.2, 0.08);
    gg.fillStyle = ink(C.shoeTrim, 'print'); D.rect(gg, -0.12, 0.06, 0.24, 0.035);
    if (!you) { gg.fillStyle = ink(shade(C.legs, 0.18), 'print'); D.rect(gg, -0.06, 0.24, 0.02, KNEE - 0.26); }
  }, { w: 0.3, h: KNEE + 0.1, name: `${kind} shin ${i}` });
  const shinPieces = [shinArt(0), shinArt(1)];
  const hipX = ext(shinPieces[0]).x1 + T / 2 + SIDE, HIPDROP = 0.12;
  const shins = [];
  const legs = [-hipX, hipX].map((x, i) => {
    const hip = new THREE.Group(); hip.position.set(x * (you ? 0.9 : 1), hipY, Z.legs); hip.rotation.order = 'YXZ'; body.add(hip);   // (YXZ: swung forward first, then turned to one side)
    card(thighArt(i), { y: -THIGH - 0.06, parent: hip, name: `thigh ${i}` });
    const knee = new THREE.Group(); knee.position.set(0, -THIGH, -0.014); hip.add(knee); shins.push(knee);   // the shin a hair behind the thigh
    card(shinPieces[i], { y: -KNEE, parent: knee, name: `shin ${i}` });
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
  // every card of the figure, for its lowest point (what rests on the floor, the seat or the mattress)
  const parts = []; body.traverse((o) => { if (o.isMesh) { o.geometry.computeBoundingBox(); parts.push(o); } });
  body.updateMatrixWorld(true);
  const _m = new THREE.Matrix4(), _p = new THREE.Vector3();
  const lowest = () => {   // in g's parent frame (the doll's scale included), with g at height 0
    g.position.y = 0; g.updateMatrix(); body.updateMatrix(); neck.updateMatrix();
    for (const n of legs) n.updateMatrix(); for (const n of shins) n.updateMatrix(); for (const n of arms) n.updateMatrix();
    let low = Infinity;
    for (const o of parts) {
      _m.copy(o.matrix); for (let q = o.parent; q && q !== g; q = q.parent) _m.premultiply(q.matrix); _m.premultiply(g.matrix);
      const b = o.geometry.boundingBox;
      for (let k = 0; k < 8; k++) { _p.set(k & 1 ? b.max.x : b.min.x, k & 2 ? b.max.y : b.min.y, k & 4 ? b.max.z : b.min.z).applyMatrix4(_m); if (_p.y < low) low = _p.y; }
    }
    return low;
  };
  const pose = ({ legs: lg = [0, 0], knees = [0, 0], lspread = [0, 0], arms: am = [0, 0], spread = [0, 0], lean = 0, head = [0, 0], sit = 0, lie = 0, y = 0, twist = 0, floor = 0, snap = false } = {}) => {
    // sitting on the floor a person draws the knees up, feet flat in front: thighs up and forward, shins folded back down
    // (a seat or a swing, floor < -0.3, keeps the legs it is given: thighs along the seat, shins hanging)
    if (sit > 0 && (floor ?? 0) > -0.3 && Math.max(lg[0], lg[1]) < 0.5 && Math.max(knees[0], knees[1]) < 0.3) { const k = Math.min(1, sit); lg = [lg[0] + (2.2 - lg[0]) * k, lg[1] + (2.15 - lg[1]) * k]; knees = [knees[0] + (1.3 - knees[0]) * k, knees[1] + (1.25 - knees[1]) * k]; }   // (in step with sit: no jump as he sits down or gets up)
    // + forward; a leg only ever opens a hair to the side (old poses that asked for a split get a natural stance)
    const aside = sit > 0 && (floor ?? 0) > -0.3 ? 0.5 * Math.min(1, sit) : 0;   // on the floor the knees lean together to one side: it reads as sitting from the front
    for (let i = 0; i < 2; i++) {
      legs[i].position.y = hipY - HIPDROP * sit;
      legs[i].rotation.set(-lg[i], aside, (i ? 1 : -1) * Math.max(-0.06, Math.min(0.12, lspread[i])));
      shins[i].rotation.x = Math.max(0, Math.min(2.4, knees[i]));
    }
    const flat = (f, s) => { const lim = 0.85, ex = Math.abs(f) - lim; return ex <= 0 ? [f, s] : [Math.sign(f) * lim, Math.max(-2.2, Math.min(2.9, s < -0.15 ? s - ex : s + ex))]; };
    const [f0, s0] = flat(am[0], spread[0]), [f1, s1] = flat(am[1], spread[1]);
    // + forward / + out to the side; an arm raised above the shoulder still leans forward (a plain tilt would swing it
    // back behind the head, where it looks cut off the body)
    arms[0].rotation.set(-f0 * Math.cos(s0), 0, -s0); arms[1].rotation.set(-f1 * Math.cos(s1), 0, s1);
    body.rotation.set(lean, twist, 0);
    neck.rotation.set(head[0], head[1], 0);
    body.position.y = y - sit * (torsoY - 0.02);   // sitting: the hem comes down onto the seat
    g.rotation.x = -lie * Math.PI / 2;
    // rest on the floor (in the doll's own units: a doll sitting on a bench passes the ground below the seat, e.g. -0.66):
    // the lowest point of the whole figure, standing, sitting, lying or on the way, never goes through it, and lying it
    // lies ON the mattress or the ground, never above it. snap (walking): the stance foot stays on the floor.
    if (floor === null) { g.position.y = 0; return; }
    const lift = floor * g.scale.y - lowest();
    g.position.y = snap || lie > 0.01 ? lift : Math.max(0, lift);
  };
  // the stride (motion.md section 8): stance legs linear in distance, the swing eased with the knee bending through it,
  // arms opposite; small steps (about 23 degrees each way) the way a real walk looks, the stance foot on the floor
  const legLen = hipY, R = 0.4, stepLen = 2 * legLen * R;
  const swingU = (ph) => (ph / Math.PI) % 2;
  const legA = (ph, gait) => { const u = swingU(ph), A = gait * R; if (u >= 1) return A * (3 - 2 * u); const e = u * u * (3 - 2 * u); return A * (2 * e - 1); };
  const kneeA = (ph, gait) => { const u = swingU(ph); return gait * (u < 1 ? 0.08 + 0.62 * Math.sin(Math.PI * u) : 0.06); };
  const stride = (walked, gait, extra = {}) => {
    const ph = walked / stepLen * Math.PI, l0 = legA(ph, gait), l1 = legA(ph + Math.PI, gait);
    const air = (extra.y || 0) > 0.001;
    pose({ ...extra, legs: [l0, l1], knees: [kneeA(ph, gait), kneeA(ph + Math.PI, gait)], arms: extra.arms || [l1 * 0.9, l0 * 0.9], snap: !air && gait > 0.05 });
  };
  g.userData = { kind, body, legs, shins, arms, neck, pose, stride, height, stepLen };
  pose();
  return g;
}

/**
 * Put a doll on the page as a pop-up (it rises with a hinge like any piece) and give it a simple actor API in FILM
 * time: actor.place(x, z, yaw), actor.walkTo path following (walk(T, path, t0, t1)), poses.
 */
export function actor(H, kind, { x = 0, z = 0, yaw = 0, scale = kind === 'you' ? 0.66 : 0.75, seed } = {}) {   // him 0.75: ~2.1 tall, two thirds of a storey; her 0.66: a head shorter, petite beside him
  const doll = makeDoll(H, kind, { seed: seed ?? (kind === 'you' ? 700 : 500) });
  const h = H.popup(null, null, { node: doll, height: doll.userData.height, x, z, yaw, scale, level: true });
  const a = { h, doll, scale, kind, x, z, yaw, walked: 0,
    place(px, pz, pyaw = a.yaw, py = 0) { a.x = px; a.z = pz; a.yaw = pyaw; h.group.position.set(px, py + 0.02, pz); h.group.rotation.y = a.profileOk ? pyaw : noProfile(pyaw, px, pz, H.camera.position); },   // never edge-on to the camera
    // while the figure's own pop-up lies folded (or is rising) its legs straighten, so a sitting figure lies flat on
    // its back with its legs along the page and bends them as it sits up
    pose: (o = {}) => { const k = Math.min(1, Math.max(0, (h.p - 0.35) / 0.55)); doll.userData.pose(k >= 1 || !o.legs ? o : { ...o, legs: o.legs.map((v) => v * k), knees: (o.knees || [0, 0]).map((v) => v * k) }); },
    stride: (w, gait, o) => doll.userData.stride(w, gait * Math.min(1, Math.max(0, (h.p - 0.35) / 0.55)), o),
  };
  h.actor = a;   // mv/solid.js: this hinge is a puppet (it rests on surfaces and is kept out of solid things)
  a.place(x, z, yaw);
  return a;
}

/**
 * walkPlan(start, moves): where a puppet is at film time T when it walks at a person's pace. start: [x, y, z, yaw];
 * moves in time order, standing still between them:
 *   { t0, t1, to: [[x, z], ...], yaw, run }   walk the polyline from where it stands: easing in and out over the first and
 *                                             last 0.3 s, facing its way (corners rounded), turning to yaw at the end
 *   { t0, t1, yaw }                           turn on the spot (small steps)
 *   { t0, t1, y }                             climb straight up or down to height y (a ladder): climb = 0..1 on the way
 *   { t0, jump: [x, y, z, yaw] }              somewhere else at once (only on a cut, while the camera is elsewhere)
 * returns (T) => { x, y, z, yaw, walked (world units walked so far: the stride's planted feet), gait (0 standing .. 1
 * walking, 1.3 running), climb (null, or how far up the ladder 0..1), climbed (world units climbed) }
 */
export function walkPlan(start, moves) {
  const ang = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  let cur = { x: start[0], y: start[1], z: start[2], yaw: start[3] }, walked = 0;
  const segs = moves.map((m) => {
    if (m.jump) { const [x, y, z, yaw] = m.jump; cur = { x, y, z, yaw }; return { t0: m.t0, t1: m.t0, L: 0, turn: 0, walked0: walked, from: { ...cur }, end: { ...cur } }; }
    const pts = [[cur.x, cur.z], ...(m.to || [])], cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = cum[cum.length - 1];
    const at = (s) => { s = Math.max(0, Math.min(L, s)); let i = 1; while (i < pts.length - 1 && cum[i] < s) i++;
      const u = (s - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]); return [lerpN(pts[i - 1][0], pts[i][0], u), lerpN(pts[i - 1][1], pts[i][1], u)]; };
    const head = (s) => { const a = at(s - 0.25), b = at(s + 0.25); return Math.atan2(b[0] - a[0], b[1] - a[1]); };
    const seg = { ...m, at, head, L, from: { ...cur }, walked0: walked, turn: m.to ? 0 : Math.abs(ang(cur.yaw, m.yaw ?? cur.yaw)) };
    const end = pts[pts.length - 1];
    const endYaw = m.yaw ?? (L > 0.05 ? head(L) : cur.yaw);
    cur = { x: end[0], y: m.y ?? cur.y, z: end[1], yaw: cur.yaw + ang(cur.yaw, endYaw) };
    walked += L + seg.turn * 0.35;
    seg.end = { ...cur };
    return seg;
  });
  const smooth = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  return (T) => {
    let s = null; for (const g of segs) if (T >= g.t0) s = g;
    if (!s) return { ...segs[0].from, walked: 0, gait: 0, climb: null, climbed: 0 };
    if (T >= s.t1) return { ...s.end, walked: s.walked0 + s.L + s.turn * 0.35, gait: 0, climb: null, climbed: 0 };
    const dur = s.t1 - s.t0, tau = T - s.t0, r = Math.min(0.3, dur / 3);
    if (s.y !== undefined && !s.to) {   // a climb: steady, a little ease at both ends
      const v = 1 / (dur - r), k = tau < r ? v * tau * tau / (2 * r) : tau < dur - r ? v * (tau - r / 2) : 1 - v * (dur - tau) ** 2 / (2 * r);
      return { x: s.from.x, y: lerpN(s.from.y, s.y, k), z: s.from.z, yaw: s.from.yaw + ang(s.from.yaw, s.yaw ?? s.from.yaw) * smooth(tau / Math.min(0.4, dur)), walked: s.walked0, gait: 0, climb: k, climbed: Math.abs(s.y - s.from.y) * k };
    }
    if (!s.to) {   // turning on the spot
      const k = smooth(tau / dur);
      return { x: s.from.x, y: s.from.y, z: s.from.z, yaw: s.from.yaw + ang(s.from.yaw, s.end.yaw) * k, walked: s.walked0 + s.turn * 0.35 * k, gait: 0.35 * Math.sin(Math.PI * k), climb: null, climbed: 0 };
    }
    const v = s.L / (dur - r), d = tau < r ? v * tau * tau / (2 * r) : tau < dur - r ? v * (tau - r / 2) : s.L - v * (dur - tau) ** 2 / (2 * r);
    const speed = tau < r ? v * tau / r : tau < dur - r ? v : v * (dur - tau) / r;
    const [x, z] = s.at(d);
    let yaw = s.head(d);
    const kin = smooth(tau / 0.35), kout = s.yaw !== undefined ? smooth((tau - (dur - 0.35)) / 0.35) : 0;
    yaw = s.from.yaw + ang(s.from.yaw, yaw) * kin; yaw = yaw + ang(yaw, s.end.yaw) * kout;
    return { x, y: lerpN(s.from.y, s.end.y, smooth(tau / dur)), z, yaw, walked: s.walked0 + d, gait: Math.min(1, speed / Math.max(0.6, v)) * (s.run ? 1.3 : 1), climb: null, climbed: 0 };
  };
}
const lerpN = (a, b, t) => a + (b - a) * t;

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
