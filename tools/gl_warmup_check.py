"""Why are the first frames of a GPU page black? Opens one instance and renders the same film time again and again,
printing the mean brightness of each grab and the wall-clock time since the build finished.

    python tools/gl_warmup_check.py --inst garden --t 105 --gl vulkan [--n 40] [--gap 1.0]
"""
import argparse, asyncio, base64, io, sys, time
sys.path.insert(0, __import__('os').path.dirname(__file__))
from playwright.async_api import async_playwright
from render import serve, clock0, inst_of, FILM, open_page

MEAN = """(a) => {
  const P = window.__papercraft; P.restart(); P.step(a.seek, a.fps);
  const c = document.querySelector('canvas'), s = document.createElement('canvas'); s.width = 64; s.height = 36;
  const g = s.getContext('2d'); g.drawImage(c, 0, 0, 64, 36); const d = g.getImageData(0, 0, 64, 36).data;
  let m = 0; for (let i = 0; i < d.length; i += 4) m += (d[i] + d[i + 1] + d[i + 2]) / 3; return m / (64 * 36);
}"""


async def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--inst', default='garden'); ap.add_argument('--t', type=float, default=105)
    ap.add_argument('--gl', default='vulkan'); ap.add_argument('--n', type=int, default=40); ap.add_argument('--gap', type=float, default=1.0); ap.add_argument('--flags', default='')
    a = ap.parse_args()
    srv = serve(); fps = FILM['fps']
    base = f'http://127.0.0.1:{srv.server_port}/index.html?capture&size=1920x1080'
    args = ['--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows']
    if a.gl == 'vulkan': args += ['--enable-gpu', '--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface']
    elif a.gl == 'egl': args += ['--enable-gpu', '--use-gl=angle', '--use-angle=gl-egl']
    else: args += ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
    args += [f for f in a.flags.split(',') if f]
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel='chrome', headless=True, args=args)
        F0 = clock0(a.inst)
        page, errors = await open_page(browser, f'{base}&inst={a.inst}&f0={F0}', 1920, 1080, a.gl)
        t0 = time.time(); seek = (round(a.t * fps) - F0) / fps
        for k in range(a.n):
            t1 = time.time(); m = await page.evaluate(MEAN, {'seek': seek, 'fps': fps})
            print(f'{a.gl} grab {k:2d} at +{t1 - t0:5.1f}s (took {time.time() - t1:4.1f}s): mean {m:6.1f}', flush=True)
            await asyncio.sleep(a.gap)
        await browser.close()
    srv.shutdown()

asyncio.run(main())
