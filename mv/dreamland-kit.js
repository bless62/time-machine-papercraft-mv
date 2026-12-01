// Section 5 (the dream) helpers that are not tied to its set: a piece-by-piece fade of a paper figure into a pencil
// drawing (the reveal's pencil look, run backwards on one figure at its own pace), the dream's four edges rolling up
// toward the middle like a sheet of paper (a camera-space overlay: what lies under the sheet shows in the margins), rain
// sheets that scroll, a plain thread, and a canvas quilt print shared by the bed and the curl.
import { P2, THREE, clamp01 } from './core.js';

// ---- pencil: the luminance edges of a print drawn in graphite on pale paper (same recipe as mv/reveal.js) -------------
function blur3(L, W, Hh) {
  const o = new Float32Array(W * Hh);
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
    let s = 0, n = 0;
    for (let dy = -1; dy <= 1; dy++) { const yy = y + dy; if (yy < 0 || yy >= Hh) continue; for (let dx = -1; dx <= 1; dx++) { const xx = x + dx; if (xx < 0 || xx >= W) continue; s += L[yy * W + xx]; n++; } }
    o[y * W + x] = s / n;
  }
  return o;
}
export function pencilFrom(src, paperCol = '#fcfcfa', { shade = 0.16, k0 = 0.12, k1 = 0.36, ink = 0.72 } = {}) {
  const W = src.width, Hh = src.height, g0 = src.getContext('2d', { willReadFrequently: true });
  const d = g0.getImageData(0, 0, W, Hh).data;
  let L = new Float32Array(W * Hh); const A = new Float32Array(W * Hh);
  for (let i = 0, p = 0; p < W * Hh; i += 4, p++) { A[p] = d[i + 3] / 255; L[p] = ((0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255) * A[p] + (1 - A[p]); }
  L = blur3(L, W, Hh);
  const c = document.createElement('canvas'); c.width = W; c.height = Hh;
  const g = c.getContext('2d');
  const out = g.createImageData(W, Hh), o = out.data, [pr, pg, pb] = P2.toRGB(paperCol), gr = [62, 66, 82];
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
    const p = y * W + x, x0 = x > 0 ? x - 1 : x, x1 = x < W - 1 ? x + 1 : x, y0 = (y > 0 ? y - 1 : y) * W, y1 = (y < Hh - 1 ? y + 1 : y) * W, yc = y * W;
    const sx = (L[yc + x1] - L[yc + x0]) * 2 + (L[y0 + x1] - L[y0 + x0]) + (L[y1 + x1] - L[y1 + x0]);
    const sy = (L[y1 + x] - L[y0 + x]) * 2 + (L[y1 + x0] - L[y0 + x0]) + (L[y1 + x1] - L[y0 + x1]);
    const mag = Math.sqrt(sx * sx + sy * sy);
    const a = Math.min(1, Math.max(0, (mag - k0) / k1)) * ink, tone = 1 - shade + shade * L[p], q = p * 4;
    o[q] = pr * tone * (1 - a) + gr[0] * a; o[q + 1] = pg * tone * (1 - a) + gr[1] * a; o[q + 2] = pb * tone * (1 - a) + gr[2] * a;
    o[q + 3] = A[p] > 0.02 ? 255 : 0;
  }
  g.putImageData(out, 0, 0);
  return c;
}

/**
 * pencilFade(group): every printed card of a figure gets a pencil twin of its print; fade(k) (0..1) turns them into
 * pencil one card at a time in `order` (default: head first, then down the body), each with a quick flicker, and drains
 * the glow. Returns { fade(k, T), n }.
 */
export function pencilFade(group, { order = null } = {}) {
  const items = [];
  const _w = new THREE.Vector3();
  group.updateMatrixWorld(true);
  group.traverse((o) => {
    if (!o.isMesh) return;
    const mats = [].concat(o.material);
    const swap = mats.map((m) => {
      if (!m || !m.map || !m.map.image || !m.map.image.getContext) return null;
      const c = m.clone(); c.userData = { ...m.userData };
      const cv = pencilFrom(m.map.image);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = m.map.anisotropy;
      t.repeat.copy(m.map.repeat); t.offset.copy(m.map.offset); t.center.copy(m.map.center); t.rotation = m.map.rotation; t.wrapS = m.map.wrapS; t.wrapT = m.map.wrapT; t.flipY = m.map.flipY;
      const p = m.clone(); p.userData = { ...m.userData }; p.map = t; if (p.emissive) p.emissiveIntensity = 0;
      return { col: c, pen: p };
    });
    if (!swap.some(Boolean)) return;
    o.getWorldPosition(_w);
    items.push({ o, swap, y: _w.y, state: -1 });
  });
  if (order) items.sort(order); else items.sort((a, b) => b.y - a.y);
  const set = (it, pencil) => { const s = it.state === 1; if (s === pencil && it.state !== -1) return; it.state = pencil ? 1 : 0;
    const ms = it.swap.map((sw, i) => (sw ? (pencil ? sw.pen : sw.col) : [].concat(it.o.material)[i]));
    it.o.material = Array.isArray(it.o.material) ? ms : ms[0]; };
  return {
    n: items.length,
    fade(k, T = 0) {
      const n = items.length;
      items.forEach((it, i) => {
        const t0 = i / n, u = (k - t0) * n;               // this card's own 0..1
        const flick = u > 0 && u < 1 ? Math.sin(T * 60 + i * 2.3) > 0.1 - u : u >= 1;
        set(it, k >= 1 || flick);
      });
    },
  };
}

// ---- the dream's edges rolling up ---------------------------------------------------------------------------------
/**
 * edgeCurl(H, { under }): four rolls of paper in front of the lens, one at each edge of the frame. update(u) with u
 * 0..1 moves them in from the edges toward the middle (u = 1 meets): between the frame edge and each roll the margin
 * shows `under` (a canvas: what lies under the dream's sheet), the rolls show the sheet's plain back. They draw over
 * the scene (no depth test) at `dist` in front of the camera (keep it near the focus: sharp). hide with update(0).
 */
export function edgeCurl(H, { under, back = '#efe5d2', edge = '#c9b89a', tile = 0.5 } = {}) {
  const cam = H.camera;
  if (!cam.parent) H.scene.add(cam);
  const g = new THREE.Group(); g.visible = false; cam.add(g);
  const tex = new THREE.CanvasTexture(under); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1 / tile, 1 / tile);
  const frameMat = new THREE.MeshBasicMaterial({ map: tex, depthTest: false, depthWrite: false, toneMapped: false, color: new THREE.Color('#d8d4e6') });
  const frame = new THREE.Mesh(new THREE.BufferGeometry(), frameMat); frame.renderOrder = 998; frame.frustumCulled = false; g.add(frame);
  // a roll: a lit cylinder of the sheet's back, a darker rim where the sheet leaves it
  const rollMat = new THREE.MeshLambertMaterial({ color: back, depthTest: false, depthWrite: false, emissive: new THREE.Color(edge), emissiveIntensity: 0.45 });
  const rolls = [0, 1, 2, 3].map((i) => {
    const r = new THREE.Group(); g.add(r);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 28, 1, true), rollMat); cyl.renderOrder = 999; cyl.frustumCulled = false; r.add(cyl);
    return { r, cyl, i };
  });
  let lastKey = '';
  return {
    group: g,
    update(u, dist = 6) {
      if (u <= 0.0005) { g.visible = false; return; }
      g.visible = true;
      const hh = 1, hw = cam.aspect, s = dist * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
      g.position.set(0, 0, -dist); g.scale.setScalar(s);
      const py = hh * u, px = hw * u;                       // how far each roll has come in from its edge
      const key = `${u.toFixed(4)}|${hw.toFixed(3)}`;
      if (key !== lastKey) {
        lastKey = key;
        const sh = new THREE.Shape([new THREE.Vector2(-hw - 0.05, -hh - 0.05), new THREE.Vector2(hw + 0.05, -hh - 0.05), new THREE.Vector2(hw + 0.05, hh + 0.05), new THREE.Vector2(-hw - 0.05, hh + 0.05)]);
        const ix = Math.max(0.0005, hw - px), iy = Math.max(0.0005, hh - py);
        sh.holes.push(new THREE.Path([new THREE.Vector2(-ix, -iy), new THREE.Vector2(-ix, iy), new THREE.Vector2(ix, iy), new THREE.Vector2(ix, -iy)]));
        frame.geometry.dispose(); frame.geometry = new THREE.ShapeGeometry(sh);
      }
      const R = 0.025 + 0.11 * Math.sqrt(u);                 // the roll thickens as it takes up more sheet
      rolls.forEach(({ r, cyl, i }) => {
        const horiz = i < 2, sgn = i % 2 ? -1 : 1;           // 0 top, 1 bottom, 2 right, 3 left
        const len = horiz ? 2 * (hw - px) + 2 * R : 2 * (hh - py) + 2 * R;
        cyl.scale.set(R, Math.max(0.001, len), R);
        if (horiz) { r.position.set(0, sgn * (hh - py), 0); r.rotation.set(0, 0, Math.PI / 2); }
        else { r.position.set(sgn * (hw - px), 0, 0); r.rotation.set(0, 0, 0); }
        r.visible = len > 0.002;
      });
    },
  };
}

// ---- rain sheets: tall planes of thin streaks scrolling down ------------------------------------------------------------
export function rainTexture({ w = 256, h = 512, n = 260, col = [205, 220, 255], seed = 3 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), r = P2.rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, L = 14 + r() * 26, a = 0.25 + r() * 0.5;
    g.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},${a})`; g.lineWidth = 0.8 + r() * 0.9; g.beginPath(); g.moveTo(x, y); g.lineTo(x - L * 0.08, y + L); g.stroke();
    if (y + L > h) { g.beginPath(); g.moveTo(x, y - h); g.lineTo(x - L * 0.08, y - h + L); g.stroke(); }
  }
  return c;
}
export function rainSheet(H, { w = 8, h = 7, x = 0, y = 0, z = 0, ry = 0, rep = [1.5, 1.4], speed = 1.6, opacity = 0.75, seed = 3 } = {}) {
  const t = new THREE.CanvasTexture(rainTexture({ seed })); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0] * w / 8, rep[1] * h / 7);
  const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity, toneMapped: false, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); mesh.position.set(x, y + h / 2, z); mesh.rotation.y = ry; mesh.renderOrder = 5; H.scene.add(mesh);
  return { mesh, update(T, k = 1) { t.offset.y = T * speed * (rep[1] / 1.4); m.opacity = opacity * k; mesh.visible = k > 0.01; } };
}

// ---- a plain dark thread from far above (for hanging constructions) ------------------------------------------------------
const threadGeo = new THREE.CylinderGeometry(0.03, 0.03, 1, 5); threadGeo.translate(0, 0.5, 0);
let threadMat = null;
export function thread(len = 80, col = '#2a2c3c') {
  if (!threadMat) threadMat = new THREE.MeshLambertMaterial({ color: col });
  const m = new THREE.Mesh(threadGeo, threadMat); m.scale.set(1, len, 1); m.castShadow = false; return m;
}

// ---- the quilt print: periwinkle patchwork with butter stars (the bed, and what the dream's sheet lies on) ---------------
export function quiltCanvas({ px = 512, a = '#5f6fb8', b = '#7684c8', star = '#f3cf6a', seam = '#e9e2f6' } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d'), n = 4, s = px / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, j * s, s, s); }
  g.strokeStyle = seam; g.globalAlpha = 0.55; g.lineWidth = px / 160; g.setLineDash([px / 60, px / 90]);
  for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, px); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(px, i * s); g.stroke(); }
  g.setLineDash([]); g.globalAlpha = 1; g.fillStyle = star;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i + j) % 2 === 0) {
    const cx = (i + 0.5) * s, cy = (j + 0.5) * s, R = s * 0.22; g.beginPath();
    for (let k = 0; k < 10; k++) { const ang = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? R * 0.45 : R; k ? g.lineTo(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr) : g.moveTo(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr); }
    g.closePath(); g.fill();
  }
  return c;
}
export { clamp01 };
