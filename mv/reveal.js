// time machine MV: every scene begins as a pencil drawing on plain paper and comes to life piece by piece, slowly, where
// the reveal front passes (it follows the subject: the world colours around the dreamer):
//   1. every paper piece first lies flat on the page as a pencil drawing of its own print;
//   2. the ground is cut into big tiles: pencil on the back, the coloured print on the front; each tile flips over where
//      the front reaches it and lands colour-up, a thin pale seam between neighbours (a torn-paper map);
//   3. the piece standing on it folds up, still in pencil, then colour wicks up into it from the page.
// Going back (unAt): the colour drains out of the pieces and the tiles flip back to pencil.
//
//   const rv = sketchReveal(H, F, sheet, { at, cell, flatOnly, keepUp, ignore, unAt });
//   rv.at(x, z)    the film time the tile at (x, z) lands colour-up (hanging pieces are lowered from it)
//   rv.timeOf(h)   when a hinge's piece starts to rise
import * as THREE from 'three';
import { P2 } from './core.js';

const FLIP = 0.8;          // seconds a tile takes to turn over
const RISE = 0.12;         // a piece starts to rise this long after its tile has landed
const WICK = 0.55;         // ... and the colour starts to climb this long after it started to rise
const WICK_SPEED = 4.2;    // units per second the colour climbs

// ---- the ground tiles ---------------------------------------------------------------------------------------------------
const TILE_VERT_PARS = /* glsl */`
attribute vec4 aShard;      // centre x, centre z, the time it lands colour-up, seed
attribute vec2 aUR;         // the time it turns back to pencil, its radius
attribute float aEdge;      // 0 at the tile's centre, 1 on its cut edge
uniform float uTime;
varying float vHide; varying float vEdge;
vec3 shardRot(vec3 v, vec3 ax, float a) { float c = cos(a), s = sin(a); return v * c + cross(ax, v) * s + ax * dot(ax, v) * (1.0 - c); }
`;
const TILE_NORMAL = /* glsl */`
float sIn = clamp((uTime - (aShard.z - ${FLIP.toFixed(3)})) / ${FLIP.toFixed(3)}, 0.0, 1.0);
float sOut = clamp((uTime - aUR.x) / 0.75, 0.0, 1.0);
float eIn = 1.0 - pow(1.0 - sIn, 2.2);
float eOut = sOut * sOut * (3.0 - 2.0 * sOut);
float sAng = 3.14159265 * max(1.0 - eIn, eOut);
vHide = (sIn <= 0.0 || sOut >= 1.0) ? 1.0 : 0.0; vEdge = aEdge;
float sA = fract(aShard.w * 7.13) * 6.2832;
vec3 sAx = normalize(vec3(cos(sA), 0.0, sin(sA)));
vec3 objectNormal = shardRot(vec3(normal), sAx, sAng);
`;
const TILE_BEGIN = /* glsl */`
vec3 sC = vec3(aShard.x, 0.0, aShard.y);
vec3 transformed = sC + shardRot(position - sC, sAx, sAng);
transformed.y += sin(sAng) * aUR.y * 1.08 + 0.012 + aShard.w * 0.002;
`;
const TILE_FRAG = /* glsl */`
vec4 sampledDiffuseColor = gl_FrontFacing ? texture2D(map, vMapUv) : texture2D(uSketch, vMapUv);
diffuseColor *= sampledDiffuseColor;
// the cut: a thin pale line of paper core on the coloured face, a hair of shade just inside it
float sPx = max(fwidth(vEdge), 1e-4);
float sRim = 1.0 - smoothstep(sPx * 0.7, sPx * 2.0, 1.0 - vEdge);
float sIn2 = 1.0 - smoothstep(sPx * 2.0, sPx * 4.5, 1.0 - vEdge);
if (gl_FrontFacing) { diffuseColor.rgb *= 1.0 - 0.12 * (sIn2 - sRim); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.92, 0.9), sRim * 0.85); }
`;

// ---- the pieces: pencil until the colour wicks up ---------------------------------------------------------------------
const PIECE_VERT_PARS = 'varying vec3 vSkW;\n';
const PIECE_VERT = '\nvSkW = (modelMatrix * vec4(transformed, 1.0)).xyz;';
const PIECE_FRAG_PARS = /* glsl */`
uniform sampler2D uSkMap; uniform float uSkFill; uniform vec3 uSkO; uniform vec3 uSkCol; uniform float uSkSolid;
varying vec3 vSkW;
`;
const PIECE_MAP = /* glsl */`
#ifdef USE_MAP
  vec4 sampledDiffuseColor = texture2D(map, vMapUv);
  vec4 skPen = uSkSolid > 0.5 ? vec4(uSkCol * mix(0.9, 1.04, sampledDiffuseColor.g), sampledDiffuseColor.a) : texture2D(uSkMap, vMapUv);
#else
  vec4 sampledDiffuseColor = vec4(1.0);
  vec4 skPen = vec4(uSkCol, 1.0);
#endif
float skM = vSkW.y + 0.45 * length(vSkW.xz - uSkO.xz);
float skW = (sin(vSkW.x * 5.3 + vSkW.z * 3.1 + vSkW.y * 1.7) + sin(-vSkW.x * 2.7 + vSkW.y * 6.3 + vSkW.z * 4.9)) * 0.055 + sin(vSkW.x * 23.0 - vSkW.y * 19.0 + vSkW.z * 17.0) * 0.012;
float skX = uSkFill - skM + skW;
float skK = smoothstep(0.0, 0.06, skX);
vec3 skCol = diffuseColor.rgb * sampledDiffuseColor.rgb * (1.0 - 0.14 * (skK - smoothstep(0.06, 0.32, skX)));
diffuseColor.rgb = mix(skPen.rgb, skCol, skK);
diffuseColor.a *= sampledDiffuseColor.a;
`;

/** a soft 3x3 blur of a luminance field (prints carry paper fibre the edge filter would pick up as scribble) */
function blur3(L, W, Hh) {
  const o = new Float32Array(W * Hh);
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
    let s = 0, n = 0;
    for (let dy = -1; dy <= 1; dy++) { const yy = y + dy; if (yy < 0 || yy >= Hh) continue; for (let dx = -1; dx <= 1; dx++) { const xx = x + dx; if (xx < 0 || xx >= W) continue; s += L[yy * W + xx]; n++; } }
    o[y * W + x] = s / n;
  }
  return o;
}

/** a print turned into a pencil drawing: its edges as graphite lines on plain stock, a hint of its values as shading.
 *  keepAlpha: a card's cut silhouette stays (and its outline is drawn) */
function pencilFrom(src, paperCol, { sheetPattern = null, keepAlpha = false, shade = 0.06, k0 = 0.1, k1 = 0.32, ink = 0.62, smooth = false } = {}) {
  const W = src.width, Hh = src.height, g0 = src.getContext('2d', { willReadFrequently: true });
  const d = g0.getImageData(0, 0, W, Hh).data;
  let L = new Float32Array(W * Hh), A = keepAlpha ? new Float32Array(W * Hh) : null;
  for (let i = 0, p = 0; p < W * Hh; i += 4, p++) { L[p] = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255; if (A) { A[p] = d[i + 3] / 255; L[p] = L[p] * A[p] + (1 - A[p]); } }
  if (smooth) L = blur3(L, W, Hh);
  const c = document.createElement('canvas'); c.width = W; c.height = Hh;
  const g = c.getContext('2d', { willReadFrequently: true });
  const out = g.createImageData(W, Hh), o = out.data, [pr, pg, pb] = P2.toRGB(paperCol), gr = [62, 66, 82];
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
    const p = y * W + x, x0 = x > 0 ? x - 1 : x, x1 = x < W - 1 ? x + 1 : x, y0 = (y > 0 ? y - 1 : y) * W, y1 = (y < Hh - 1 ? y + 1 : y) * W, yc = y * W;
    const sx = (L[yc + x1] - L[yc + x0]) * 2 + (L[y0 + x1] - L[y0 + x0]) + (L[y1 + x1] - L[y1 + x0]);
    const sy = (L[y1 + x] - L[y0 + x]) * 2 + (L[y1 + x0] - L[y0 + x0]) + (L[y1 + x1] - L[y0 + x1]);
    const mag = Math.sqrt(sx * sx + sy * sy);
    const a = Math.min(1, Math.max(0, (mag - k0) / k1)) * ink, tone = 1 - shade + shade * L[p], q = p * 4;
    o[q] = pr * tone * (1 - a) + gr[0] * a; o[q + 1] = pg * tone * (1 - a) + gr[1] * a; o[q + 2] = pb * tone * (1 - a) + gr[2] * a;
    o[q + 3] = A ? (A[p] > 0.02 ? 255 : 0) : 255;
  }
  g.putImageData(out, 0, 0);
  if (sheetPattern) { g.globalCompositeOperation = keepAlpha ? 'source-atop' : 'multiply'; if (keepAlpha) g.globalAlpha = 0.5; g.fillStyle = g.createPattern(sheetPattern, 'repeat'); g.fillRect(0, 0, W, Hh); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  return c;
}

/** Voronoi cells on a jittered grid over [x0, x1] x [z0, z1]: [{ cx, cz, pts }], each inset by `gap` (world units) */
function voronoi(x0, x1, z0, z1, s, r, gap) {
  const nx = Math.ceil((x1 - x0) / s), nz = Math.ceil((z1 - z0) / s), sites = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) sites.push([x0 + (i + 0.5 + (r() - 0.5) * 0.85) * s, z0 + (j + 0.5 + (r() - 0.5) * 0.85) * s]);
  const at = (i, j) => (i < 0 || j < 0 || i >= nx || j >= nz ? null : sites[j * nx + i]);
  const cells = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const [px, pz] = sites[j * nx + i];
    let poly = [[px - 2 * s, pz - 2 * s], [px + 2 * s, pz - 2 * s], [px + 2 * s, pz + 2 * s], [px - 2 * s, pz + 2 * s]];
    for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
      if (!di && !dj) continue; const q = at(i + di, j + dj); if (!q) continue;
      const mx = (px + q[0]) / 2, mz = (pz + q[1]) / 2, dx = q[0] - px, dz = q[1] - pz, out = [];
      for (let k = 0; k < poly.length; k++) {
        const a = poly[k], b = poly[(k + 1) % poly.length], sa = (a[0] - mx) * dx + (a[1] - mz) * dz, sb = (b[0] - mx) * dx + (b[1] - mz) * dz;
        if (sa <= 0) out.push(a);
        if ((sa <= 0) !== (sb <= 0)) { const t = sa / (sa - sb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
      }
      poly = out; if (poly.length < 3) break;
    }
    poly = poly.map(([x, z]) => [Math.min(x1, Math.max(x0, x)), Math.min(z1, Math.max(z0, z))]);
    if (poly.length < 3) continue;
    let cx = 0, cz = 0; for (const [x, z] of poly) { cx += x / poly.length; cz += z / poly.length; }
    const pts = poly.map(([x, z]) => { const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz) || 1, k = Math.max(0, d - gap) / d; return [cx + dx * k, cz + dz * k]; });
    cells.push({ cx, cz, pts, rad: Math.max(...pts.map(([x, z]) => Math.hypot(x - cx, z - cz))) });
  }
  return cells;
}

export function sketchReveal(H, F, sheet, { at, cell = 4.2, gap = 0.02, flatOnly = [], keepUp = [], ignore = [], unAt = null, paper = '#f6f6f3', piecePaper = '#fcfcfa', seed = 5 } = {}) {
  const r = P2.rng(seed), G = H.bounds;
  const tex = sheet.material.map, src = tex.image;
  // ---- the pencil page under everything ---------------------------------------------------------------------------------
  const sketch = pencilFrom(src, paper, { sheetPattern: H.paper.sheet });
  const sTex = new THREE.CanvasTexture(sketch); sTex.colorSpace = THREE.SRGBColorSpace; sTex.anisotropy = tex.anisotropy;
  const sMat = sheet.material.clone(); sMat.onBeforeCompile = sheet.material.onBeforeCompile; sMat.customProgramCacheKey = sheet.material.customProgramCacheKey;
  sMat.map = sTex;
  const sMesh = new THREE.Mesh(sheet.geometry, sMat); sMesh.position.copy(sheet.position); sMesh.rotation.copy(sheet.rotation); sMesh.position.y -= 0.004; sMesh.receiveShadow = true;
  H.scene.add(sMesh);
  H.scene.traverse((o) => { if (o.isMesh && o !== sheet && o.geometry?.parameters?.width === 800) o.material.color.set(paper); });
  // ---- the tiles: pencil on the back, the coloured print on the front -------------------------------------------------------
  const cells = voronoi(G.x0, G.x1, G.z0, G.z1, cell, r, gap);
  let nv = 0, ni = 0; for (const c of cells) { nv += c.pts.length + 1; ni += c.pts.length * 3; }
  const pos = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), nrm = new Float32Array(nv * 3), sh = new Float32Array(nv * 4), ur = new Float32Array(nv * 2), ed = new Float32Array(nv), idx = new Uint32Array(ni);
  let vi = 0, ii = 0;
  const put = (x, z, c, e, T, U, s) => { pos.set([x, 0, z], vi * 3); uv.set([(x - G.x0) / (G.x1 - G.x0), 1 - (z - G.z0) / (G.z1 - G.z0)], vi * 2); nrm.set([0, 1, 0], vi * 3); sh.set([c.cx, c.cz, T, s], vi * 4); ur.set([U, c.rad], vi * 2); ed[vi] = e; return vi++; };
  const tileAt = [];
  for (const c of cells) {
    const s = r(), T = at(c.cx, c.cz) + (s - 0.5) * 0.4, U = unAt ? unAt(c.cx, c.cz) + (s - 0.5) * 0.4 : 1e6;
    tileAt.push([c, T]);
    const o = put(c.cx, c.cz, c, 0, T, U, s), base = vi;
    for (const [x, z] of c.pts) put(x, z, c, 1, T, U, s);
    for (let k = 0; k < c.pts.length; k++) { idx[ii++] = o; idx[ii++] = base + (k + 1) % c.pts.length; idx[ii++] = base + k; }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  geo.setAttribute('aShard', new THREE.BufferAttribute(sh, 4)); geo.setAttribute('aUR', new THREE.BufferAttribute(ur, 2)); geo.setAttribute('aEdge', new THREE.BufferAttribute(ed, 1));
  geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeBoundingSphere();
  const cMat = sheet.material.clone(); const prev = sheet.material.onBeforeCompile, uTime = { value: 0 }, uSketch = { value: sTex };
  cMat.map = tex;
  cMat.onBeforeCompile = (shader, rr) => {
    prev(shader, rr);
    shader.uniforms.uTime = uTime; shader.uniforms.uSketch = uSketch;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\n' + TILE_VERT_PARS)
      .replace('#include <beginnormal_vertex>', TILE_NORMAL).replace('#include <begin_vertex>', TILE_BEGIN);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uSketch; varying float vHide; varying float vEdge;')
      .replace('#include <clipping_planes_fragment>', 'if (vHide > 0.5) discard;\n#include <clipping_planes_fragment>')
      .replace('#include <map_fragment>', TILE_FRAG);
  };
  cMat.customProgramCacheKey = () => 'tm-tiles';
  cMat.side = THREE.DoubleSide;
  const tiles = new THREE.Mesh(geo, cMat); tiles.receiveShadow = true; tiles.frustumCulled = false; H.scene.add(tiles);
  sheet.visible = false;
  // the time the tile under (x, z) lands (pieces follow their own tile, not the smooth front)
  const tileTime = (x, z) => { let best = null, bd = 1e9; for (const [c, T] of tileAt) { const d = (x - c.cx) ** 2 + (z - c.cz) ** 2; if (d < bd) { bd = d; best = T; } } return best ?? at(x, z); };

  // ---- the pieces: a pencil twin of every print, the colour wicking up from the page -----------------------------------
  const flat = new Set(flatOnly), up = new Set(keepUp), skip = new Set(ignore), when = new Map(), _w = new THREE.Vector3();
  const pencilCanvas = new Map(), pencils = new Map(), pencilTex = (map) => {   // one drawing per print, one texture per mapping
    let t = pencils.get(map);
    if (!t) {
      let cv = pencilCanvas.get(map.image);
      if (!cv) { cv = pencilFrom(map.image, piecePaper, { keepAlpha: true, shade: 0.16, k0: 0.12, k1: 0.36, ink: 0.72, smooth: true }); pencilCanvas.set(map.image, cv); }
      t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = map.anisotropy;
      t.repeat.copy(map.repeat); t.offset.copy(map.offset); t.center.copy(map.center); t.rotation = map.rotation; t.wrapS = map.wrapS; t.wrapT = map.wrapT;
      pencils.set(map, t);
    }
    return t;
  };
  const graphite = new THREE.Color('#6c7286'), paperC = new THREE.Color(piecePaper);
  const pieces = [];   // { h, fill: { value }, origin: { value }, tc, mMax }
  const owners = new Map();   // material -> how many pieces print with it (a unique one is patched in place: its setGlow keeps working)
  const patch = (m, P) => {
    if (!m || !m.isMeshLambertMaterial || !m.onBeforeCompile || m.userData.tmPencil) return m;
    const c = owners.get(m) > 1 ? m.clone() : m; const prev2 = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : 'paper';
    c.userData = { ...c.userData, tmPencil: true }; c.needsUpdate = true;
    const print = m.map && m.map !== H.paper.map && m.map.image && m.map.image.getContext;
    const skMap = { value: print ? pencilTex(m.map) : sTex }, solid = { value: print ? 0 : 1 };
    const col = { value: (m.map === H.paper.map ? graphite : paperC).clone() };
    c.onBeforeCompile = (shader, rr) => {
      prev2(shader, rr);
      Object.assign(shader.uniforms, { uSkMap: skMap, uSkFill: P.fill, uSkO: P.origin, uSkCol: col, uSkSolid: solid });
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\n' + PIECE_VERT_PARS).replace('#include <project_vertex>', '#include <project_vertex>' + PIECE_VERT);
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\n' + PIECE_FRAG_PARS)
        .replace('#include <map_fragment>', PIECE_MAP).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= skK;');
    };
    c.customProgramCacheKey = () => key + '-tm-pencil';
    return c;
  };
  // measure each piece standing (how high the colour has to climb), then lay everything flat again
  const p0 = H.hinges.map((h) => h.p ?? 0);
  for (const h of H.hinges) h.reset(1);
  H.scene.updateMatrixWorld(true);
  const box = new THREE.Box3(), corner = new THREE.Vector3();
  for (const h of H.hinges) {
    if (skip.has(h)) continue;
    h.group.getWorldPosition(_w);
    const T = tileTime(_w.x, _w.z) + RISE + (h.extraDelay || 0) + ((h.id * 0.618) % 1) * 0.12;
    box.setFromObject(h.group);
    let dmax = 0; for (let k = 0; k < 8; k++) { corner.set(k & 1 ? box.max.x : box.min.x, 0, k & 2 ? box.max.z : box.min.z); dmax = Math.max(dmax, Math.hypot(corner.x - _w.x, corner.z - _w.z)); }
    const P = { h, fill: { value: up.has(h) ? 1e4 : -50 }, origin: { value: _w.clone() }, T, tc: T + (flat.has(h) ? 0.15 : WICK), mMax: Math.max(0.5, box.max.y) + 0.45 * dmax + 0.4, up: up.has(h) };
    when.set(h, T); pieces.push(P);
  }
  H.hinges.forEach((h, i) => h.reset(p0[i]));
  // swap in the pencil materials, one set per piece (a print stamped on many pieces gets one copy each: own uniforms)
  // (a piece standing on another, a lamp on a nightstand, is its own piece: stop at its hinge)
  const hingeGroups = new Set(H.hinges.map((h) => h.group));
  const own = (o, root, fn) => {
    if (o !== root && hingeGroups.has(o)) return;
    if (o.isMesh) fn(o);
    for (const ch of o.children) own(ch, root, fn);
  };
  const seen = new Map();   // material -> the pieces using it (every hinge counts: an ignored piece keeps the original)
  for (const h of H.hinges) own(h.group, h.group, (o) => { for (const m of [].concat(o.material)) { if (!seen.has(m)) seen.set(m, new Set()); seen.get(m).add(h); } });
  for (const [m, s] of seen) owners.set(m, s.size + (s.size === 1 && skip.has([...s][0]) ? 1 : 0));
  for (const P of pieces) own(P.h.group, P.h.group, (o) => { o.material = Array.isArray(o.material) ? o.material.map((m) => patch(m, P)) : patch(o.material, P); });
  H.scene.updateMatrixWorld(true);
  // a piece the scene places or moves (a doll, the bed on its road) is timed where it IS, not where it was built
  for (const P of pieces) P.o0 = P.origin.value.clone();
  const rearm = () => { for (const P of pieces) { P.started = false; P.mover = false; } };
  rearm(); H.onRestart(rearm);
  F.at(F.FROM, () => { rearm(); for (const P of pieces) { if (!P.up) P.h.reset(0); P.h.group.visible = true; } });
  const unT = new Map(); if (unAt) for (const P of pieces) unT.set(P, unAt(P.origin.value.x, P.origin.value.z));
  F.each((T) => {
    uTime.value = T;
    for (const P of pieces) {
      P.h.group.getWorldPosition(P.origin.value);
      if (P.up) { P.fill.value = 1e4; continue; }
      if (!P.started) {
        if (!P.mover && P.origin.value.distanceTo(P.o0) > 0.4) P.mover = true;
        const due = P.mover ? at(P.origin.value.x, P.origin.value.z) + 0.25 + RISE : P.T;
        if (T >= due) {
          P.started = true; P.tc = T + (flat.has(P.h) ? 0.15 : WICK); P.h.group.visible = true;
          if (!flat.has(P.h)) H.fold(P.h, true);
          if (P.mover) when.set(P.h, T);
        }
      }
      let f = P.started ? (T - P.tc) * WICK_SPEED : -50;
      if (unAt) f = Math.min(f, P.mMax + (unT.get(P) - 0.6 - T) * WICK_SPEED * 1.4);
      P.fill.value = f;
    }
  });
  return { at: tileTime, front: at, timeOf: (h) => when.get(h), tiles, sketch: sMesh };
}

/** a front that starts at `origin` at time t0 and spreads at `speed`, plus (optional) one that follows a subject:
 *  samples [[t, x, z], ...] reveal everything within `R` of where the subject is at t (a little ahead of it) */
export function frontAt({ origin, t0, speed = 9, path = null, R = 12, ahead = 0.8, wobble = 0.35 }) {
  const n = (x, z) => Math.sin(x * 0.37 + z * 0.21) * 0.5 + Math.sin(x * 0.13 - z * 0.41 + 1.7) * 0.5;
  return (x, z) => {
    let T = t0 + Math.hypot(x - origin[0], z - origin[1]) / speed;
    if (path) for (const [t, px, pz] of path) { const d = Math.hypot(x - px, z - pz); if (d < R) { T = Math.min(T, t - ahead + d / (speed * 1.5)); break; } }
    return T + n(x, z) * wobble;
  };
}
