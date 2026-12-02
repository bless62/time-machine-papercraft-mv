"""Where does a frame's time go? Opens one instance and times, frame by frame: the simulation step + render submit,
the GPU finishing (gl.finish), the JPEG grab (toDataURL), the trip to Python, and writing to an encoder (x264 medium vs
stream-copying the JPEGs). Prints averages.

    python tools/frame_profile.py --inst dawn --t 195 --n 48 --gl vulkan
"""
import argparse, asyncio, base64, os, shutil, subprocess, sys, time
sys.path.insert(0, os.path.dirname(__file__))
from playwright.async_api import async_playwright
from render import serve, clock0, FILM, open_page, warm

PROBE = """(a) => {
  const P = window.__papercraft, c = document.querySelector('canvas'), gl = c.getContext('webgl2') || c.getContext('webgl');
  const t0 = performance.now();
  if (a.seek !== null) { P.restart(); P.step(a.seek, a.fps); } else P.step(1 / a.fps, a.fps);
  const t1 = performance.now(); gl.finish(); const t2 = performance.now();
  const url = c.toDataURL('image/jpeg', a.q); const t3 = performance.now();
  return { step: t1 - t0, gpu: t2 - t1, jpeg: t3 - t2, url };
}"""


async def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--inst', default='dawn'); ap.add_argument('--t', type=float, default=195)
    ap.add_argument('--n', type=int, default=48); ap.add_argument('--gl', default='vulkan'); ap.add_argument('--q', type=float, default=0.95)
    a = ap.parse_args(); fps = FILM['fps']
    srv = serve(); base = f'http://127.0.0.1:{srv.server_port}/index.html?capture&size=1920x1080'
    args = ['--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--disable-accelerated-2d-canvas']
    args += ['--enable-gpu', '--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface'] if a.gl == 'vulkan' else ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel='chrome', headless=True, args=args)
        F0 = clock0(a.inst); page, _ = await open_page(browser, f'{base}&inst={a.inst}&f0={F0}', 1920, 1080, 'prof')
        seek = (round(a.t * fps) - F0) / fps
        await warm(page, seek, fps, 'prof')
        jpegs, rows = [], []
        for k in range(a.n):
            t0 = time.time(); r = await page.evaluate(PROBE, {'seek': seek if k == 0 else None, 'fps': fps, 'q': a.q}); t1 = time.time()
            data = base64.b64decode(r['url'].split(',', 1)[1]); t2 = time.time()
            jpegs.append(data); rows.append((r['step'], r['gpu'], r['jpeg'], (t1 - t0) * 1000 - r['step'] - r['gpu'] - r['jpeg'], (t2 - t1) * 1000))
        await browser.close()
    srv.shutdown()
    rows = rows[2:]; avg = [sum(c) / len(rows) for c in zip(*rows)]
    print(f'per frame (ms): step+submit {avg[0]:.0f} | gpu finish {avg[1]:.0f} | jpeg grab {avg[2]:.0f} | transfer {avg[3]:.0f} | b64 decode {avg[4]:.0f} | jpeg {sum(map(len, jpegs)) / len(jpegs) / 1024:.0f} KiB')
    print(f'browser side alone: {1000 / (avg[0] + avg[1] + avg[2] + avg[3]):.2f} fps')
    for name, codec in [('x264 medium', ['-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p']), ('x264 veryfast', ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-pix_fmt', 'yuv420p']), ('copy (mjpeg)', ['-c:v', 'copy'])]:
        out = f'/tmp/prof.{"mkv" if "copy" in name else "mp4"}'
        t0 = time.time()
        pr = subprocess.Popen([shutil.which('ffmpeg'), '-y', '-v', 'error', '-f', 'image2pipe', '-framerate', str(fps), '-c:v', 'mjpeg', '-i', '-', *codec, out], stdin=subprocess.PIPE)
        for j in jpegs: pr.stdin.write(j)
        pr.stdin.close(); pr.wait()
        print(f'encode {name}: {len(jpegs) / (time.time() - t0):.1f} fps alone')

asyncio.run(main())
