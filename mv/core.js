// time machine MV: the shared timing, the camera rig and the film wiring every set uses.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';

// ---- the song's clock (analysis/beats.json, analysis/words.json): 118.06 bpm, a bar every 2.0328 s ---------------
export const BAR = 2.0328, BEAT = BAR / 4, DB0 = 0.69;
export const bar = (k) => DB0 + k * BAR;          // the k-th downbeat (film seconds)
export const beat = (k) => DB0 + k * BEAT;
// where each sung line starts (film seconds); labels are ours, the words stay in the song
export const L = {
  v1a: 11.88, v1a_moon: 15.50, v1b: 17.94, v1b_you: 22.80, v1c: 23.98, v1c_if: 26.72, v1c_falls: 28.80, v1d: 29.60, v1d_end: 34.92,
  pc1a: 35.60, pc1b: 41.42, pc1c: 47.60, pc1d: 54.16, ooh: 59.58,
  v2a: 71.94, v2b: 77.38, v2b_lost: 83.02, v2c: 83.86, v2c_above: 88.46, v2d: 89.36, v2d_end: 94.98,
  pc2a: 95.94, pc2a_lies: 100.48, pc2b: 102.08, pc2c: 107.58, pc2c_try: 112.84, pc2d: 113.40,
  ch_a: 118.32, ch_a_asleep: 121.04, ch_b: 122.42, ch_c: 128.48, ch_d: 134.34, ch_d_end: 140.56, ch_e: 142.54, ch_f: 146.16,
  ch_g: 152.40, ch_h: 158.48, br: 166.64, inst: 180.0, out: 185.64, tail: 191.5, musicEnd: 218.2, END: 225.88,
};

// ---- easing ----------------------------------------------------------------------------------------------------
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** a twinkle in 0..1 from time and a seed (stars, fireflies) */
export const twinkle = (T, s) => 0.5 + 0.3 * Math.sin(T * (1.3 + (s % 7) * 0.21) + s * 2.1) + 0.2 * Math.sin(T * (3.1 + (s % 5) * 0.3) + s);
export const sstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const sstep5 = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
export const EASE = {
  lin: (u) => u,
  inout: (u) => u * u * u * (u * (u * 6 - 15) + 10),
  sine: (u) => 0.5 - 0.5 * Math.cos(Math.PI * u),
  out: (u) => 1 - (1 - u) ** 3,
  in: (u) => u * u * u,
  outq: (u) => 1 - (1 - u) ** 2,
  inq: (u) => u * u,
};

// ---- the camera rig: shots with a committed move each, cut on the bars ------------------------------------------
// shot: { t0, t1, a: K, b: K, ease, fov, lens: { focusBand, ramp, maxBlur }, focus: [x,y,z] | (T, k) => [x,y,z],
//         drift, path: (u, T) => K (instead of a -> b) }; K = { tgt: [x, y, z], az: deg (0 = camera on +z), pitch: deg,
//         dist, roll: deg }
const lerpK = (a, b, e) => ({
  tgt: [lerp(a.tgt[0], b.tgt[0], e), lerp(a.tgt[1], b.tgt[1], e), lerp(a.tgt[2], b.tgt[2], e)],
  az: lerp(a.az, b.az, e), pitch: lerp(a.pitch, b.pitch, e), dist: lerp(a.dist, b.dist, e), roll: lerp(a.roll || 0, b.roll || 0, e),
  fov: a.fov != null || b.fov != null ? lerp(a.fov ?? b.fov, b.fov ?? a.fov, e) : null,
});
export function cameraRig(shots, { fov = 26, lens = {}, drift = 0.12 } = {}) {
  shots = shots.slice().sort((p, q) => p.t0 - q.t0);
  const find = (T) => { for (let i = shots.length - 1; i >= 0; i--) if (T >= shots[i].t0) return shots[i]; return shots[0]; };
  function evalAt(T) {
    const s = find(T), u = clamp01((T - s.t0) / Math.max(1e-6, (s.t1 ?? s.t0 + 1) - s.t0)), e = (EASE[s.ease || 'inout'] || s.ease)(u);
    const live = (K) => (K && typeof K.tgt === 'function' ? { ...K, tgt: K.tgt(T) } : K);   // a target may follow something
    const A = live(s.a), b = live(s.b || s.a), dr = s.drift ?? drift;
    let k, pos;
    if (A && A.pos) {        // a shot given as camera position + target (pans and tilts from one place)
      const L3 = (p, q) => [lerp(p[0], q[0], e), lerp(p[1], q[1], e), lerp(p[2], q[2], e)];
      k = { tgt: L3(A.tgt, b.tgt), roll: lerp(A.roll || 0, b.roll || 0, e), fov: A.fov != null ? lerp(A.fov, b.fov ?? A.fov, e) : null };
      const p0 = L3(A.pos, b.pos), dd = Math.hypot(p0[0] - k.tgt[0], p0[1] - k.tgt[1], p0[2] - k.tgt[2]);
      pos = [p0[0] + Math.sin(T * 0.62) * dr * dd / 40, p0[1] + Math.sin(T * 0.85 + 1) * dr * 0.55 * dd / 40, p0[2]];
    } else {
      k = s.path ? s.path(e, T, u) : lerpK(A, b, e);
      const p = THREE.MathUtils.degToRad(k.pitch), az = THREE.MathUtils.degToRad(k.az), horiz = k.dist * Math.cos(p);
      const bx = Math.sin(T * 0.62) * dr * k.dist / 40, by = Math.sin(T * 0.85 + 1) * dr * 0.55 * k.dist / 40;
      pos = [k.tgt[0] + Math.sin(az) * horiz + bx * Math.cos(az), k.tgt[1] + k.dist * Math.sin(p) + by, k.tgt[2] + Math.cos(az) * horiz - bx * Math.sin(az)];
    }
    const focus = typeof s.focus === 'function' ? s.focus(T, e) : (s.focus || k.tgt);
    return { pos, tgt: k.tgt, focus, roll: k.roll || 0, fov: k.fov ?? s.fov ?? fov, lens: { ...lens, ...(s.lens || {}) }, shot: s, u, e };
  }
  return { evalAt, shots, cuts: shots.map((s) => s.t0).slice(1) };
}

/**
 * film(H, ctx, opts): wires a set's timeline to the harness clock. ctx from main.js (FROM = the instance's first frame
 * in film seconds). Returns helpers in FILM time: at(T, fn) (once when the clock reaches T; at or before FROM: on the
 * first step), each(fn(T, dt)) (every step), camera(rig), mood(fn(T) -> [a, b, k]), T() (the film time now).
 */
export function film(H, ctx, { rig = null } = {}) {
  const FROM = ctx.FROM;
  let now = FROM;
  H.onStep((t) => { now = FROM + t; });
  const at = (T, fn) => H.cue(Math.max(0, T - FROM), () => fn(T));
  const each = (fn) => H.onStep((t, dt) => fn(FROM + t, dt));
  const _up = new THREE.Vector3(0, 1, 0), _f = new THREE.Vector3();
  const camera = (r) => {
    F.rig = r;
    H.setCameraController((t, dt, c) => {
      const T = FROM + t, s = r.evalAt(T);
      c.target.set(...s.tgt);
      c.camera.position.set(...s.pos);
      c.camera.up.copy(_up);
      c.camera.lookAt(c.target);
      if (s.roll) c.camera.rotateZ(THREE.MathUtils.degToRad(s.roll));
      const dd = Math.hypot(s.pos[0] - s.tgt[0], s.pos[1] - s.tgt[1], s.pos[2] - s.tgt[2]), near = Math.min(5, Math.max(0.25, dd * 0.18));
      if (Math.abs(c.camera.fov - s.fov) > 1e-4 || Math.abs(c.camera.near - near) > 1e-3) { c.camera.fov = s.fov; c.camera.near = near; c.camera.updateProjectionMatrix(); }
      c.setFocus(...s.focus);
      for (const k in s.lens) c.post.o[k] = s.lens[k];
      // the film's own fade from black at the start and to black after the song ends (the lens, not a filter)
      const fade = sstep(0, 0.8, T) * (1 - sstep(220.0, 224.8, T));
      if (fade < 1) { c.post.o.exposure *= Math.max(0.001, fade); c.post.apply(); }
      _f.set(...s.focus);
      c.fitShadow(c.lights, _f.lerp(c.target, 0.5));
    });
  };
  const F = { FROM, TO: ctx.TO, at, each, camera, T: () => now, rig: null };
  return F;
}

/**
 * popOpen(H, F, opts): every scene opens as a flat printed page and folds up into 3D on its cut. At the instance's
 * first frame every hinge lies flat (except `keep`: things that stay as they are, e.g. still hidden); after `hold`
 * seconds of flat page they rise as a ripple out from `origin` [x, z] over `spread` seconds (nearest first), each with
 * the paper spring's overshoot. `skip`: hinges that rise on their own cue later. Returns the rise start time.
 */
export function popOpen(H, F, { origin = [0, 0], hold = 0.4, spread = 1.6, maxD = 30, jitter = 0.12, skip = [], keep = [] } = {}) {
  const t0 = F.FROM + hold, _w = new THREE.Vector3();
  F.at(F.FROM, () => { for (const h of H.hinges) if (!keep.includes(h)) h.reset(0); });
  F.at(t0, () => {
    for (const h of H.hinges) {
      if (skip.includes(h) || keep.includes(h)) continue;
      h.group.getWorldPosition(_w);
      const d = Math.hypot(_w.x - origin[0], _w.z - origin[1]);
      H.fold(h, true, Math.min(1, d / maxD) * spread + Math.max(0, d - maxD) * 0.02 + ((h.id * 0.618) % 1) * jitter + (h.extraDelay || 0));
    }
  });
  return t0;
}
/** a hanging ornament lowered in on its thread from above the frame (a small bounce at the end), i = its stagger slot */
export function hangIn(o, T, t0, L1, { dur = 1.6, stagger = 0.08, i = 0, L0 = 6 } = {}) {
  const u = clamp01((T - t0 - i * stagger) / dur), e = u < 1 ? 1 - (1 - u) ** 3 + Math.sin(u * Math.PI) * 0.05 : 1;
  o.setLen(lerp(L0, L1, e));
  o.group.visible = u > 0;
}
/** a sprung 0..1 for things that lift rather than hinge (clock hands): rises with a small overshoot and settles */
export const lift = (T, t0, dur = 0.7) => { const u = clamp01((T - t0) / dur); return u >= 1 ? 1 : 1 - (1 - u) ** 3 + Math.sin(u * Math.PI) * 0.1; };

/**
 * track([[T, value], ...], ease): a keyframed value in film time (numbers, arrays or objects of them), eased between
 * neighbouring keys; held before the first and after the last.
 */
export function track(keys, ease = 'inout') {
  const E = EASE[ease] || ease;
  const mixV = (a, b, t) => {
    if (typeof a === 'number') return a + (b - a) * t;
    if (Array.isArray(a)) return a.map((v, i) => mixV(v, b[i], t));
    const o = {}; for (const k in a) o[k] = k in b ? mixV(a[k], b[k], t) : a[k]; for (const k in b) if (!(k in a)) o[k] = b[k]; return o;
  };
  return (T) => {
    if (T <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (T < keys[i][0]) { const [t0, a] = keys[i - 1], [t1, b] = keys[i]; return mixV(a, b, E((T - t0) / (t1 - t0))); }
    return keys[keys.length - 1][1];
  };
}
/** a pose record with every field the dolls take (so tracks can blend any two) */
export const POSE = (o = {}) => ({ legs: [0, 0], knees: [0, 0], lspread: [0, 0], arms: [0, 0], spread: [0, 0], lean: 0, head: [0, 0], sit: 0, lie: 0, y: 0, twist: 0, ...o });

// ---- small print helpers (paint functions take the kit's P) -----------------------------------------------------
export const { shade, mix, rgba } = P2;
/** a two-tone base with felt and a soft inner shade: the base sheet of most prints */
export const base = (P, c, { k = 0.09, angle = 0.5, felt = 0.18, shadeAlpha = 0.3 } = {}) => {
  P.gradient(shade(c, k), shade(c, -k), angle); if (felt) P.felt(felt);
  if (shadeAlpha) P.innerShade(shade(c, -0.6), { alpha: shadeAlpha, blurPx: 9 });
};
export const plain = (c, o = {}) => (P) => base(P, c, o);
/** text printed in a card (shape units, y up): size = cap height in shape units */
export function printText(g, text, x, y, size, { font = 'Georgia, "Times New Roman", serif', weight = 'normal', style = 'italic', color = '#3a2412', align = 'center', alpha = 1, spacing = 0 } = {}) {
  g.save(); g.translate(x, y); g.scale(size / 100, -size / 100);
  g.font = `${style} ${weight} 140px ${font}`; g.textAlign = align; g.textBaseline = 'alphabetic';
  if (spacing && 'letterSpacing' in g) g.letterSpacing = `${spacing}px`;
  g.globalAlpha = alpha; g.fillStyle = color; g.fillText(text, 0, 0); g.restore();
}
/** a five-point star outline (rounded tips), base on y = 0 when `standing` */
export function starPts(R = 1, { inner = 0.48, n = 5, round = 0.18, standing = false, rot = 0 } = {}) {
  const pts = [], k = 6;
  for (let i = 0; i < n * 2; i++) {
    const a0 = rot + Math.PI / 2 + (i * Math.PI) / n, r0 = i % 2 ? R * inner : R;
    if (i % 2 === 0 && round > 0) {               // a rounded tip: a few points on a small arc
      for (let j = -k; j <= k; j++) { const a = a0 + (j / k) * round; const rr = r0 * (1 - 0.06 * (j / k) ** 2); pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
    } else pts.push([Math.cos(a0) * r0, Math.sin(a0) * r0]);
  }
  if (standing) { const y0 = Math.min(...pts.map((p) => p[1])); return pts.map(([x, y]) => [x, y - y0]); }
  return pts;
}
/** a crescent opening to the right: the outer circle's left side, an inner arc back (thickest at the middle) */
export function crescentPts(R = 1, { open = 55, off = 0.35, n = 36 } = {}) {
  const t0 = (open * Math.PI) / 180, cx = off * R, ex = R * Math.cos(t0), ey = R * Math.sin(t0), r = Math.hypot(ex - cx, ey), pts = [];
  for (let i = 0; i <= n; i++) { const t = t0 + (i / n) * (Math.PI * 2 - 2 * t0); pts.push([Math.cos(t) * R, Math.sin(t) * R]); }
  const p0 = Math.atan2(-ey, ex - cx), p1 = Math.atan2(ey, ex - cx) - Math.PI * 2;
  for (let i = 1; i < n; i++) { const t = p0 + (i / n) * (p1 - p0); pts.push([cx + Math.cos(t) * r, Math.sin(t) * r]); }
  return pts;
}
export const circlePts = (r, n = 32, cx = 0, cy = 0) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
export const rectPts = (w, h, x0 = -w / 2, y0 = 0) => [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]];
/** a rounded rectangle, base on y = 0 */
export const rrectPts = (w, h, r = 0.2, n = 5) => {
  const pts = [], c = [[w / 2 - r, r, -Math.PI / 2], [w / 2 - r, h - r, 0], [-w / 2 + r, h - r, Math.PI / 2], [-w / 2 + r, r, Math.PI]];
  for (const [cx, cy, a0] of c) for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * (Math.PI / 2); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  return pts;
};
/** a cog outline (centred): teeth n, outer R, root r */
export function gearPts(R = 1, { n = 10, root = 0.8, tooth = 0.45 } = {}) {
  const pts = [], r = R * root, step = (Math.PI * 2) / n;
  for (let i = 0; i < n; i++) {
    const a = i * step, w = step * tooth / 2;
    pts.push([Math.cos(a - step / 2 + 0.02) * r, Math.sin(a - step / 2 + 0.02) * r]);
    pts.push([Math.cos(a - w * 1.15) * r, Math.sin(a - w * 1.15) * r]);
    pts.push([Math.cos(a - w * 0.8) * R, Math.sin(a - w * 0.8) * R]);
    pts.push([Math.cos(a + w * 0.8) * R, Math.sin(a + w * 0.8) * R]);
    pts.push([Math.cos(a + w * 1.15) * r, Math.sin(a + w * 1.15) * r]);
  }
  return pts;
}
export const shiftPts = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
export const scalePts = (pts, sx, sy = sx) => pts.map(([x, y]) => [x * sx, y * sy]);
/** a puffy cloud, base on y = 0 */
export const cloudPts = (r, w, h, puffs = 5) => P2.shape.cloud(r, { w, h, puffs });
export { P2, THREE };

/** a flat puppet seen edge-on is a line: keep its yaw out of the profile zone (60-120 deg between its front and the
 *  camera), turning it to the nearer edge of that zone (3/4 front or 3/4 back) */
export function noProfile(yaw, x, z, cam) {
  const toCam = Math.atan2(cam.x - x, cam.z - z), d = Math.atan2(Math.sin(yaw - toCam), Math.cos(yaw - toCam)), ad = Math.abs(d), lim = Math.PI / 3;
  if (ad <= lim || ad >= Math.PI - lim) return yaw;
  return toCam + Math.sign(d) * (ad < Math.PI / 2 ? lim : Math.PI - lim);
}

/**
 * clearView(H, F, opts): a standing piece that would come between the camera and what it looks at (a tree, a lamp, a
 * house in front of the subject, or one right beside the lens) lies down flat the way a pop-up page folds, a moment
 * before it would block the view, and stands up again once the camera has passed. Call it after F.camera(rig) and
 * sketchReveal. Puppets (anything with a pose) and pieces wider than `maxR` (platforms, sky, hills) are never touched,
 * nor a piece the subject stands inside (a room the camera looks into). `until`: stop (the book closing takes over).
 */
export function clearView(H, F, { keep = [], ahead = 0.7, margin = 0.3, near = 1.4, minHeight = 1.0, maxR = 6, until = 1e9 } = {}) {
  const rig = F.rig; if (!rig) throw new Error('clearView: call F.camera(rig) first');
  const skip = new Set(keep), items = [], box = new THREE.Box3(), _q = new THREE.Vector3();
  const isPuppet = (h) => { let y = false; h.group.traverse((o) => { if (o.userData && typeof o.userData.pose === 'function') y = true; }); return y; };
  const p0 = H.hinges.map((h) => h.p ?? 0);
  for (const h of H.hinges) h.reset(1);
  H.scene.updateMatrixWorld(true);
  for (const h of H.hinges) {
    if (skip.has(h) || !h.group.visible && !h.group.parent || isPuppet(h)) continue;
    box.setFromObject(h.group); if (box.isEmpty()) continue;
    const size = box.getSize(new THREE.Vector3()), r = Math.max(size.x, size.z) * 0.5;
    if (size.y < minHeight || r > maxR) continue;
    items.push({ h, c: box.getCenter(new THREE.Vector3()), r, hh: size.y * 0.5, box: box.clone().expandByScalar(0.2), down: false, since: -1e9, lastP: 0 });
  }
  H.hinges.forEach((h, i) => h.reset(p0[i]));
  const blocks = (it, s) => {
    const C = s.pos, Q = s.focus || s.tgt;
    if (it.box.containsPoint(_q.set(Q[0], Q[1], Q[2]))) return false;            // the subject is inside it
    if (it.box.distanceToPoint(_q.set(C[0], C[1], C[2])) < near) return true;     // right beside the lens
    const dx = Q[0] - C[0], dy = Q[1] - C[1], dz = Q[2] - C[2], L2 = dx * dx + dy * dy + dz * dz || 1;
    const px = it.c.x - C[0], py = it.c.y - C[1], pz = it.c.z - C[2], t = (px * dx + py * dy + pz * dz) / L2;
    if (t <= 0 || t >= 0.9) return false;                                         // behind the lens or behind the subject
    const d = Math.hypot(px, py, pz);                                                 // looming: big, close, inside the view
    if (Math.max(it.r, it.hh) / d > 0.3 && (px * dx + py * dy + pz * dz) / (d * Math.sqrt(L2)) > 0.72) return true;
    const ex = C[0] + dx * t - it.c.x, ey = C[1] + dy * t - it.c.y, ez = C[2] + dz * t - it.c.z;
    return Math.hypot(ex, ez) < it.r + margin && Math.abs(ey) < it.hh + margin;
  };
  const rearm = () => { for (const it of items) { it.down = false; it.since = -1e9; it.lastP = 0; } };
  H.onRestart(rearm);
  F.each((T) => {
    if (T > until) return;
    const now = rig.evalAt(T), next = rig.evalAt(T + ahead);
    for (const it of items) {
      const p = it.h.p ?? 0, block = blocks(it, now) || blocks(it, next);
      if (block) {
        if (p > 0.05 && (!it.down || p > it.lastP + 0.02)) { H.fold(it.h, false); it.down = true; it.since = T; }
      } else if (it.down && T - it.since > 1.0) { H.fold(it.h, true); it.down = false; }
      it.lastP = p;
    }
  });
  return items.length;
}
