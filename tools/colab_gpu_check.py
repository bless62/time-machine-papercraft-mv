"""Which WebGL renderer does headless Chrome get on this machine with each GPU flag set? Prints one line per mode, e.g.
'vulkan: ANGLE (NVIDIA Corporation, Tesla T4/PCIe/SSE2, Vulkan ...)'. Run on the Colab runtime from the project folder:
    python tools/colab_gpu_check.py
"""
import asyncio
from playwright.async_api import async_playwright

MODES = {
    'vulkan': ['--enable-gpu', '--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface'],
    'egl': ['--enable-gpu', '--use-gl=angle', '--use-angle=gl-egl'],
    'software': ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
}
JS = """() => { const c = document.createElement('canvas'), gl = c.getContext('webgl2');
  if (!gl) return 'no webgl2'; const x = gl.getExtension('WEBGL_debug_renderer_info');
  return x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); }"""


async def main():
    async with async_playwright() as p:
        for name, args in MODES.items():
            try:
                b = await p.chromium.launch(channel='chrome', headless=True, args=['--ignore-gpu-blocklist', *args])
                pg = await b.new_page(); r = await pg.evaluate(JS); await b.close()
            except Exception as e:
                r = f'failed: {str(e)[:200]}'
            print(f'{name}: {r}', flush=True)

asyncio.run(main())
