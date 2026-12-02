"""One render process: its own Chrome with one tab per queue. Each queue is a list of pieces (an instance of the film
and a range of GLOBAL frames); a tab renders its pieces one after another on the fixed clock (a page per piece) and
pipes JPEG frames into ffmpeg (one H.264 segment per piece, named by its first frame). Also renders review stills.

    python tools/render.py --queue "town-night:0-340,dream-clock:1142-1400;memory:1919-2145" --out out/segs/seg
    python tools/render.py --inst town-night --stills 3.2,10,20.5 --out frames/review     # PNG stills at film times
"""
import argparse, asyncio, base64, functools, http.server, json, os, shutil, sys, threading, time
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILM = json.load(open(os.path.join(ROOT, 'film.json')))


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def end_headers(self):
            self.send_header('Cache-Control', 'no-store')
            super().end_headers()
    class Srv(http.server.ThreadingHTTPServer):
        request_queue_size = 256
        daemon_threads = True
    srv = Srv(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def inst_of(name):
    i = next(x for x in FILM['instances'] if x['name'] == name)
    return round(i['from'] * FILM['fps']), round(i['to'] * FILM['fps'])


def clock0(name):
    """the global frame where an instance's page starts its clock: one second before the instance (the overlap the
    transitions are cut from), so every piece and still of an instance runs the same simulation from the same start"""
    return max(0, inst_of(name)[0] - FILM['fps'])


GRAB = """(a) => {
  const P = window.__papercraft;
  if (a.seek !== null) { P.restart(); P.step(a.seek, a.fps); }
  else P.step(1 / a.fps, a.fps);
  return document.querySelector('canvas').toDataURL(a.png ? 'image/png' : 'image/jpeg', a.q);
}"""
# which WebGL implementation the page got (SwiftShader / WARP / a real GPU): printed once per page
RENDERER = """(() => {
  const c = document.querySelector('canvas'), gl = c && (c.getContext('webgl2') || c.getContext('webgl'));
  const x = gl && gl.getExtension('WEBGL_debug_renderer_info');
  return { pieces: window.__papercraft.pieces, gl: x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : '?' };
})()"""


# a GPU page can hand back black frames for its first seconds (the GPU is still rasterising the prints): render one
# frame again and again until the picture is there, before any frame is kept
WARM = """(a) => {
  const P = window.__papercraft; P.restart(); P.step(a.seek, a.fps);
  const c = document.querySelector('canvas'), s = document.createElement('canvas'); s.width = 64; s.height = 36;
  const g = s.getContext('2d'); g.drawImage(c, 0, 0, 64, 36); const d = g.getImageData(0, 0, 64, 36).data;
  let m = 0; for (let i = 0; i < d.length; i += 4) m += (d[i] + d[i + 1] + d[i + 2]) / 3; return m / (64 * 36);
}"""


async def warm(page, seek, fps, tag, limit=180):
    t0, k = time.time(), 0
    while True:
        m = await page.evaluate(WARM, {'seek': seek, 'fps': fps}); k += 1
        if m > 2 or time.time() - t0 > limit: break
        await asyncio.sleep(0.5)
    print(f'[{tag}] warm-up: {k} grabs, {time.time() - t0:.1f}s, mean {m:.1f}', flush=True)


async def open_page(browser, url, w, h, tag):
    page = await browser.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: (m.type == 'error') and print(f'[{tag}] console.error: {m.text[:300]}', flush=True))
    t0 = time.time()
    print(f'[{tag}] loading {url.split("?", 1)[-1]}', flush=True)
    await page.goto(url)
    while True:   # report every minute while the set builds (a cloud log is the only window into a slow build)
        try:
            await page.wait_for_function('window.__papercraft && window.__papercraft.ready', timeout=60000, polling=250); break
        except Exception:
            if time.time() - t0 > 1800: raise
            print(f'[{tag}] still building after {time.time() - t0:.0f}s; errors so far: {errors[:3]}', flush=True)
    info = await page.evaluate(RENDERER)
    print(f'[{tag}] built in {time.time() - t0:.1f}s ({info["pieces"]} pieces, WebGL: {info["gl"]})', flush=True)
    if errors: print(f'[{tag}] PAGE ERRORS: {errors}', flush=True)
    return page, errors


async def piece(browser, base, a, inst, f0, f1, tag, w, h):
    F0 = clock0(inst); assert f0 >= F0, f'{inst}: piece starts before its clock ({f0} < {F0})'
    page, errors = await open_page(browser, f'{base}&inst={inst}&f0={F0}', w, h, tag)
    if a.warm: await warm(page, (sum(inst_of(inst)) / 2 - F0) / a.fps, a.fps, tag)
    out = f'{a.out}_{f0:05d}_{inst}.mp4'   # sorted by first frame; the instance in the name (sections overlap for transitions)
    vf = 'scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p'
    cmd = [shutil.which('ffmpeg'), '-y', '-v', 'error', '-f', 'image2pipe', '-framerate', str(a.fps), '-c:v', 'mjpeg', '-i', '-',
           '-vf', vf, '-c:v', 'libx264', '-preset', a.preset, '-crf', str(a.crf), '-pix_fmt', 'yuv420p', '-threads', '3',
           '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
           '-g', str(a.fps * 2), '-r', str(a.fps), out]
    ff = await asyncio.create_subprocess_exec(*cmd, stdin=asyncio.subprocess.PIPE)
    t0 = time.time(); last = t0
    for f in range(f0, f1):
        data = await page.evaluate(GRAB, {'seek': ((f - F0) / a.fps) if f == f0 else None, 'fps': a.fps, 'png': False, 'q': a.q})
        ff.stdin.write(base64.b64decode(data.split(',', 1)[1])); await ff.stdin.drain()
        n = f - f0 + 1
        if time.time() - last > 30 or f == f1 - 1:
            last = time.time(); print(f'[{tag}] {inst} {n}/{f1 - f0} frames, {n / (last - t0):.2f} fps', flush=True)
    ff.stdin.close(); await ff.wait()
    await page.close()
    return f1 - f0, time.time() - t0, len(errors)


async def queue(browser, base, a, items, tag, w, h):
    done = 0
    for k, (inst, f0, f1) in enumerate(items):
        n, dt, e = await piece(browser, base, a, inst, f0, f1, f'{tag}.{k}', w, h)
        done += n
    return done


async def stills(browser, base, a, w, h):
    F0 = clock0(a.inst); F1 = inst_of(a.inst)[1] + FILM['fps']; fps = FILM['fps']
    page, errors = await open_page(browser, f'{base}&inst={a.inst}&f0={F0}', w, h, 'stills')
    if a.warm: await warm(page, (sum(inst_of(a.inst)) / 2 - F0) / fps, fps, 'stills')
    os.makedirs(os.path.dirname(a.out) or '.', exist_ok=True)
    for t in sorted(float(t) for t in a.stills.split(',')):
        t1 = time.time(); f = max(F0, min(F1 - 1, round(t * fps)))
        data = await page.evaluate(GRAB, {'seek': (f - F0) / fps, 'fps': a.fps, 'png': True, 'q': 1})
        p = f'{a.out}_{t:07.2f}.png'; open(p, 'wb').write(base64.b64decode(data.split(',', 1)[1]))
        print(f'still {p} ({time.time() - t1:.1f}s)', flush=True)
    if a.probe: print('probe:', json.dumps(await page.evaluate(a.probe)), flush=True)
    await page.close()


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--page', default='index.html'); ap.add_argument('--query', default=''); ap.add_argument('--inst', default='town-night')
    ap.add_argument('--fps', type=int, default=FILM['fps']); ap.add_argument('--size', default='1920x1080')
    ap.add_argument('--queue', default=None); ap.add_argument('--stills', default=None); ap.add_argument('--probe', default=None)
    ap.add_argument('--out', required=True); ap.add_argument('--crf', type=int, default=17)
    ap.add_argument('--preset', default='medium'); ap.add_argument('--q', type=float, default=0.95)
    ap.add_argument('--channel', default='chrome', help="'chrome' = installed Google Chrome; '' = Playwright's Chromium")
    ap.add_argument('--gl', default='auto', help="auto (software: WARP / SwiftShader) | vulkan | egl (a real GPU)")
    ap.add_argument('--flags', default='', help='extra Chrome switches, comma separated'); ap.add_argument('--no-warm', dest='warm', action='store_false')
    a = ap.parse_args()
    w, h = map(int, a.size.lower().split('x'))
    srv = serve()
    base = f'http://127.0.0.1:{srv.server_port}/{a.page}?capture&size={w}x{h}' + (('&' + a.query) if a.query else '')
    async with async_playwright() as p:
        args = ['--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
                '--disable-backgrounding-occluded-windows']
        if a.gl == 'vulkan': args += ['--enable-gpu', '--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface', '--disable-accelerated-2d-canvas']   # a real GPU (Colab T4); 2D canvases stay on the CPU (a GPU canvas reaches WebGL black)
        elif a.gl == 'egl': args += ['--enable-gpu', '--use-gl=angle', '--use-angle=gl-egl', '--disable-accelerated-2d-canvas']                                          # a real GPU through EGL
        elif sys.platform == 'win32': args += ['--enable-gpu', '--use-angle=d3d11']                   # this PC: WARP (no GPU)
        else: args += ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']                    # Linux CPU cloud: SwiftShader
        args += [f for f in a.flags.split(',') if f]
        browser = await p.chromium.launch(channel=a.channel or None, headless=True, args=args)
        if a.stills:
            await stills(browser, base, a, w, h)
        else:
            os.makedirs(os.path.dirname(a.out) or '.', exist_ok=True)
            qs = []
            for q in a.queue.split(';'):
                items = []
                for it in filter(None, q.split(',')):
                    inst, rng = it.split(':'); f0, f1 = map(int, rng.split('-')); items.append((inst, f0, f1))
                qs.append(items)
            t0 = time.time()
            res = await asyncio.gather(*[queue(browser, base, a, items, f'tab{k}', w, h) for k, items in enumerate(qs)])
            dt = time.time() - t0
            print(json.dumps({'frames': sum(res), 'sec': round(dt, 1), 'fps': round(sum(res) / dt, 3)}), flush=True)
        await browser.close()
    srv.shutdown()

if __name__ == '__main__':
    asyncio.run(main())
