// time machine MV: puppets never pass through things.
//
// solidWorld(H, F, opts) runs after every other step hook of a set (call it last, right before H.start()), every frame:
//   1. PAIRS    two puppets close together stand in separate depths: the one farther from the camera steps back along
//      the view and the other forward, so arms that cross or hands that hold never cut into the other body
//      (a.h.noPair = true while a set holds two puppets in place side by side, on a swing seat or a bench).
//   2. SUPPORT  a puppet's feet rest on the real surface under it: a ray goes down from a step above its base onto every
//      other piece (floors, beds, decks, roofs, paving); a surface up to a step higher than where the set put the puppet
//      lifts it on top (it never sinks into a bed, a deck or a floor). A lying puppet is lifted from a smaller step.
//   3. SOLIDS   every other piece is solid at the puppet's knee, hip and chest heights: rays go out round the puppet to
//      its half width, and the cards they meet (walls, beds, posts, trunks, flats, furniture) push it back out, so it
//      brushes past things and never walks or stands in them. The card it stands on and pieces with `h.collide = false`
//      (a gate it walks through) and objects with `userData.noCollide` are skipped; an actor with `a.h.solid = false` is left alone.
// Deep overlaps (a path straight through something) are not hidden here: tools/clip_scan.py reports them before a render.
import * as THREE from 'three';

export function solidWorld(H, F, { step = 0.5, footR = 0.3, pairGap = 1.25, pairDepth = 0.24, heights = [0.08, 0.2, 0.32, 0.45, 0.6, 0.76] } = {}) {
  // the puppets are the hinges actor() / folkActor() made (h.actor); everything else, dolls printed into a dollhouse too, is a piece
  const actors = [], pieces = [];
  for (const h of H.hinges) { if (h.actor && h.actor.doll) actors.push({ h, d: h.actor.doll }); else pieces.push(h); }
  const rc = new THREE.Raycaster(), dir = new THREE.Vector3(), from = new THREE.Vector3(), sc = new THREE.Vector3(), cam = H.camera.position;
  const meshesOf = new Map(), boxOf = new Map();
  const meshes = (h) => { let m = meshesOf.get(h); if (!m) { m = []; h.group.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) m.push(o); }); meshesOf.set(h, m); } return m; };
  const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const passable = (o) => { for (let p = o; p; p = p.parent) if (p.userData && p.userData.noCollide) return true; return false; };
  const solidHit = (o, skip) => { if (o === skip || !shown(o) || passable(o)) return false; const m = o.material; return !m || [].concat(m).some((x) => !x.transparent || x.opacity > 0.25); };
  const first = (hs, skip) => { for (const x of hs) if (solidHit(x.object, skip)) return x; return null; };
  const ring = [...Array(12)].map((_, i) => [Math.cos(i * Math.PI / 6), Math.sin(i * Math.PI / 6)]);
  const sm = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  F.each(() => {
    H.scene.updateMatrixWorld(true);
    boxOf.clear();
    for (const h of pieces) if (shown(h.group)) { const b = new THREE.Box3().setFromObject(h.group); if (!b.isEmpty()) boxOf.set(h, b); }
    const live = actors.filter((a) => a.h.solid !== false && shown(a.h.group) && (a.h.p ?? 1) > 0.92);
    // 1. pairs
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
      if (live[i].h.noPair || live[j].h.noPair) continue;
      const A = live[i].h.group, B = live[j].h.group;
      const dx = A.position.x - B.position.x, dz = A.position.z - B.position.z, dist = Math.hypot(dx, dz);
      const w = sm((pairGap - dist) / 0.35); if (w <= 0) continue;
      const mx = (A.position.x + B.position.x) / 2 - cam.x, mz = (A.position.z + B.position.z) / 2 - cam.z, ml = Math.hypot(mx, mz) || 1, ux = mx / ml, uz = mz / ml;
      const depth = dx * ux + dz * uz;                                      // A's depth minus B's, along the view
      const need = pairDepth * w - Math.abs(depth); if (need <= 0) continue;
      const s = (depth >= 0 ? 1 : -1) * need / 2;                           // A back if it is already the farther one
      A.position.x += ux * s; A.position.z += uz * s; B.position.x -= ux * s; B.position.z -= uz * s;
    }
    for (const a of live) {
      const g = a.h.group, lying = Math.abs(a.d.rotation.x) > 0.3;
      const tall = a.d.userData.height * sc.setFromMatrixScale(a.d.matrixWorld).y;
      // 2. support
      let on = null;
      {
        const up = lying ? step / 2 : step, base = g.position.y, x = g.position.x, z = g.position.z;
        from.set(x, base + up, z); rc.set(from, dir.set(0, -1, 0)); rc.near = 0; rc.far = up + 0.05;
        let top = -Infinity;
        for (const [h, b] of boxOf) {
          if (h.collide === false || x < b.min.x || x > b.max.x || z < b.min.z || z > b.max.z || b.max.y < base - 0.05 || b.min.y > base + up) continue;
          const hit = first(rc.intersectObjects(meshes(h), false));
          if (hit && hit.point.y > top) { top = hit.point.y; on = hit.object; }
        }
        if (top > base - 0.03) g.position.y = Math.max(base, top + 0.012); else on = null;
      }
      // 3. solids
      if (lying) continue;
      for (let it = 0; it < 3; it++) {
        const px = g.position.x, pz = g.position.z, y0 = g.position.y;
        let fx = 0, fz = 0;
        for (const [h, b] of boxOf) {
          if (h.collide === false || (h.p ?? 1) < 0.9) continue;          // a piece still rising or folding is not a wall yet
          if (px < b.min.x - footR || px > b.max.x + footR || pz < b.min.z - footR || pz > b.max.z + footR || b.max.y < y0 + tall * heights[0] || b.min.y > y0 + tall * heights[heights.length - 1]) continue;
          const ms = meshes(h);
          for (const [cx, cz] of ring) {
            let d = footR;
            for (const k of heights) {
              from.set(px, y0 + tall * k, pz); rc.set(from, dir.set(cx, 0, cz)); rc.near = 0; rc.far = footR;
              const hit = first(rc.intersectObjects(ms, false), on); if (hit) d = Math.min(d, hit.distance);
            }
            if (d < footR) { fx -= cx * (footR - d); fz -= cz * (footR - d); }
          }
        }
        if (!fx && !fz) break;
        g.position.x += fx * 0.35; g.position.z += fz * 0.35;
      }
    }
  });
  return { actors, pieces };
}
