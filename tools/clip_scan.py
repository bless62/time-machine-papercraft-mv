"""Find every place a paper puppet passes through something (穿模): plays an instance on its own clock and, every
`--step` seconds, casts each card of every puppet (body, limbs, head, and whatever it holds: a photo, a box) along its
two midlines against all other visible pieces: walls, hedges, beds, trees, the floor, other puppets. Also lists pieces
that stand right in front of the lens and fill much of the frame. Prints a summary per contact (first/last time, where).

    python tools/clip_scan.py --inst station [--step 0.25] [--gl vulkan] [--draw] > out/clips_station.txt

Nothing is drawn unless --draw: only the motion and the rays run (on any CPU, no GPU needed; SwiftShader on Windows).
"""
import argparse, asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from playwright.async_api import async_playwright
from render import serve, clock0, inst_of, FILM, open_page, warm

SCAN = r"""async (a) => {
  const THREE = await import('three');
  const P = window.__papercraft, scene = P.scene, cam = P.camera;
  const rc = new THREE.Raycaster(), A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), box = new THREE.Box3(), tb = new THREE.Box3();
  const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const top = (o) => { let p = o; while (p.parent && p.parent !== scene) p = p.parent; return p; };
  const isDoll = (o) => o.userData && typeof o.userData.pose === 'function' && o.userData.legs;
  if (a.restart) { P.restart(); P.step(a.t0, a.fps, a.draw); window.__scanPrev = new Map(); } else P.step(a.dt, a.fps, a.draw);
  scene.updateMatrixWorld(true);
  const dolls = []; scene.traverse((o) => { if (isDoll(o) && shown(o)) dolls.push(o); });
  const all = []; scene.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && shown(o) && o.geometry && o.geometry.attributes.position) all.push(o); });
  const owner = new Map(); for (const d of dolls) d.traverse((o) => { if (o.isMesh) owner.set(o, d); });
  const res = [];
  // the sweep: from where each puppet stood at the last sample to where it stands now, at knee, hip and chest height. A
  // card parallel to a wall (her front card toward a moon gate's disc) passes through it between two samples without
  // its midlines ever touching it; the way the puppet went cannot.
  const prev = window.__scanPrev || (window.__scanPrev = new Map()), now = new Map(), S = new THREE.Vector3(), E = new THREE.Vector3(), sc = new THREE.Vector3();
  const page = (m) => { tb.setFromObject(m); return tb.max.y - tb.min.y < 0.03 && tb.max.y < 0.06 && (tb.max.x - tb.min.x) > 6; };
  for (const d of dolls) {
    d.getWorldPosition(E); const lying = Math.abs(d.rotation.x) > 0.3, tall = d.userData.height * sc.setFromMatrixScale(d.matrixWorld).y;
    now.set(d, [E.x, E.y, E.z, lying]);
    const p = prev.get(d); if (!p || p[3] || lying) continue;
    const dx = E.x - p[0], dz = E.z - p[2], L = Math.hypot(dx, dz); if (L < 0.02 || L > Math.max(1, 10 * (a.dt || 0.25))) continue;   // standing still, or faster than 10 units/s: put somewhere else (a cut)
    for (const k of [0.25, 0.5, 0.75]) {
      S.set(p[0], p[1] + tall * k, p[2]); D.set(dx, (E.y - p[1]), dz); const LL = D.length(); D.normalize();
      rc.set(S, D); rc.near = 0; rc.far = LL;
      for (const hh of rc.intersectObjects(all, false)) {
        const o = hh.object; if (owner.get(o) === d || page(o)) continue;
        const t = top(o); tb.setFromObject(t); const other = owner.get(o);
        let nm = ''; for (let q = o; q && q !== scene && !nm; q = q.parent) nm = q.name || (q.userData && q.userData.name) || '';
        const mb = new THREE.Box3().setFromObject(o), mc = mb.getCenter(new THREE.Vector3());
        res.push({ doll: d.userData.kind || 'doll', part: 'walk@' + k, what: other ? 'puppet ' + (other.userData.kind || '') : (nm || t.name || 'piece'),
          mesh: [+mc.x.toFixed(1), +mc.y.toFixed(1), +mc.z.toFixed(1), +(mb.max.x - mb.min.x).toFixed(1), +(mb.max.y - mb.min.y).toFixed(1), +(mb.max.z - mb.min.z).toFixed(1)],
          at: [+hh.point.x.toFixed(2), +hh.point.y.toFixed(2), +hh.point.z.toFixed(2)], piece: [+((tb.min.x + tb.max.x) / 2).toFixed(1), +((tb.min.z + tb.max.z) / 2).toFixed(1), +(tb.max.x - tb.min.x).toFixed(1), +(tb.max.y - tb.min.y).toFixed(1)] });
        break;
      }
    }
  }
  window.__scanPrev = now;
  for (const d of dolls) {
    box.setFromObject(d); if (box.isEmpty()) continue; box.expandByScalar(0.3);
    const cands = all.filter((m) => owner.get(m) !== d && (tb.setFromObject(m), !tb.isEmpty() && tb.intersectsBox(box))
      && !(tb.max.y - tb.min.y < 0.03 && tb.max.y < 0.06 && (tb.max.x - tb.min.x) > 6));   // not the printed page itself
    if (!cands.length) continue;
    d.traverse((m) => {
      if (!m.isMesh || !shown(m)) return;
      const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const bb = g.boundingBox;
      const cx = (bb.min.x + bb.max.x) / 2, cy = (bb.min.y + bb.max.y) / 2, cz = (bb.min.z + bb.max.z) / 2, w = bb.max.x - bb.min.x, h = bb.max.y - bb.min.y;
      const segs = [[[cx, bb.min.y + h * 0.08, cz], [cx, bb.max.y - h * 0.08, cz]], [[bb.min.x + w * 0.08, cy, cz], [bb.max.x - w * 0.08, cy, cz]]];
      for (const [p, q] of segs) {
        A.set(...p).applyMatrix4(m.matrixWorld); B.set(...q).applyMatrix4(m.matrixWorld); D.subVectors(B, A); const L = D.length(); if (L < 0.05) continue;
        rc.set(A, D.normalize()); rc.near = 0; rc.far = L;
        const hits = rc.intersectObjects(cands, false);
        for (const hh of hits) {
          const o = hh.object, t = top(o); tb.setFromObject(t);
          const other = owner.get(o);
          let nm = ''; for (let q = o; q && q !== scene && !nm; q = q.parent) nm = q.name || (q.userData && q.userData.name) || '';
          const mb = new THREE.Box3().setFromObject(o), mc = mb.getCenter(new THREE.Vector3());
          res.push({ doll: d.userData.kind || 'doll', part: m.name || (m.parent && m.parent.name) || 'card', what: other ? 'puppet ' + (other.userData.kind || '') : (nm || t.name || 'piece'),
            mesh: [+mc.x.toFixed(1), +mc.y.toFixed(1), +mc.z.toFixed(1), +(mb.max.x - mb.min.x).toFixed(1), +(mb.max.y - mb.min.y).toFixed(1), +(mb.max.z - mb.min.z).toFixed(1)],
            at: [+hh.point.x.toFixed(2), +hh.point.y.toFixed(2), +hh.point.z.toFixed(2)], piece: [+((tb.min.x + tb.max.x) / 2).toFixed(1), +((tb.min.z + tb.max.z) / 2).toFixed(1), +(tb.max.x - tb.min.x).toFixed(1), +(tb.max.y - tb.min.y).toFixed(1)] });
        }
      }
    });
  }
  // pieces right in front of the lens that fill much of the frame (nearer than what the camera looks at)
  const occ = [], tgt = P.target, dT = cam.position.distanceTo(tgt), v = new THREE.Vector3(), lo = new THREE.Vector2(), hi = new THREE.Vector2();
  for (const t of scene.children) {
    if (!t.visible || t.isLight || t === cam || isDoll(t)) continue; let doll = false; t.traverse((o) => { if (isDoll(o)) doll = true; }); if (doll) continue;
    tb.setFromObject(t); if (tb.isEmpty()) continue; const c = tb.getCenter(new THREE.Vector3()); if (c.distanceTo(cam.position) > dT * 0.75) continue;
    if ((tb.max.x - tb.min.x) > 40 || (tb.max.z - tb.min.z) > 40) continue;
    lo.set(1, 1); hi.set(-1, -1); let front = 0;
    for (let k = 0; k < 8; k++) { v.set(k & 1 ? tb.max.x : tb.min.x, k & 2 ? tb.max.y : tb.min.y, k & 4 ? tb.max.z : tb.min.z).project(cam); if (v.z < 1) { front++; lo.min(v); hi.max(v); } }
    if (front < 4) continue;
    const area = Math.max(0, Math.min(1, hi.x) - Math.max(-1, lo.x)) * Math.max(0, Math.min(1, hi.y) - Math.max(-1, lo.y)) / 4;
    if (area > 0.3) occ.push({ piece: [+c.x.toFixed(1), +c.z.toFixed(1), +(tb.max.x - tb.min.x).toFixed(1), +(tb.max.y - tb.min.y).toFixed(1)], area: +area.toFixed(2) });
  }
  return { T: P.time, res, occ };
}"""


async def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--inst', required=True); ap.add_argument('--step', type=float, default=0.25)
    ap.add_argument('--gl', default='swiftshader' if os.name == 'nt' else 'vulkan'); ap.add_argument('--draw', action='store_true'); ap.add_argument('--size', default='640x360'); ap.add_argument('--query', default='bs=4&fs=6&taps=8&msaa=0'); ap.add_argument('--from', dest='t0', type=float, default=None); ap.add_argument('--to', dest='t1', type=float, default=None)
    a = ap.parse_args(); fps = FILM['fps']
    srv = serve(); W, Hh = map(int, a.size.split('x')); base = f'http://127.0.0.1:{srv.server_port}/index.html?capture&size={a.size}&{a.query}'
    args = ['--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--disable-accelerated-2d-canvas']
    args += ['--enable-gpu', '--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface'] if a.gl == 'vulkan' else ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
    F0 = clock0(a.inst); I0, I1 = inst_of(a.inst)
    T0 = a.t0 if a.t0 is not None else F0 / fps; T1 = a.t1 if a.t1 is not None else min(FILM['duration'], I1 / fps + 1)
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel='chrome', headless=True, args=args)
        page, _ = await open_page(browser, f'{base}&inst={a.inst}&f0={F0}', W, Hh, 'scan')
        if a.draw: await warm(page, (I0 + I1) / 2 / fps - F0 / fps, fps, 'scan')   # without drawing there is no picture to wait for
        contacts, occl, T = {}, {}, T0
        first = True
        while T <= T1 + 1e-6:
            r = await page.evaluate(SCAN, {'restart': first, 't0': T0 - F0 / fps, 'dt': a.step, 'fps': fps, 'draw': a.draw}); first = False
            ft = round(F0 / fps + r['T'], 2)
            for h in r['res']:
                k = (h['doll'], h['part'], h['what'], tuple(h['piece']))
                c = contacts.setdefault(k, {'t0': ft, 't1': ft, 'n': 0, 'at': h['at'], 'mesh': h.get('mesh')}); c['t1'] = ft; c['n'] += 1
            for o in r['occ']:
                k = tuple(o['piece']); c = occl.setdefault(k, {'t0': ft, 't1': ft, 'area': 0}); c['t1'] = ft; c['area'] = max(c['area'], o['area'])
            T += a.step
        await browser.close()
    srv.shutdown()
    print(f'== {a.inst}: {T0:.2f}-{T1:.2f}s, step {a.step}s')
    for (doll, part, what, piece), c in sorted(contacts.items(), key=lambda kv: kv[1]['t0']):
        print(f"CLIP {c['t0']:7.2f}-{c['t1']:7.2f}s x{c['n']:<3} {doll}/{part} through {what} piece@(x {piece[0]}, z {piece[1]}, w {piece[2]}, h {piece[3]}) first at {c['at']} card@{c['mesh']}")
    for piece, c in sorted(occl.items(), key=lambda kv: kv[1]['t0']):
        print(f"BLOCK {c['t0']:7.2f}-{c['t1']:7.2f}s piece@(x {piece[0]}, z {piece[1]}, w {piece[2]}, h {piece[3]}) covers up to {c['area'] * 100:.0f}% of the frame")

asyncio.run(main())
