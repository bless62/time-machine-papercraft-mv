"""Render the whole film with multi-process sharding (CLAUDE.md): 4 independent Chrome processes x 2 tabs. The film's
frames are cut into pieces inside each instance, the pieces dealt to 8 tab queues (longest first), each process renders
its two queues (one page per piece), then the segments are joined losslessly (ffmpeg concat -c copy) and the song is
muxed in.

    python tools/render_all.py --out out/time_machine_mv.mp4 [--procs 4 --tabs 2] [--only inst,inst] [--limit N]
"""
import argparse, json, os, subprocess, sys, time, shutil, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument('--out', default='out/time_machine_mv.mp4'); ap.add_argument('--procs', type=int, default=4); ap.add_argument('--tabs', type=int, default=2)
ap.add_argument('--only', default=''); ap.add_argument('--limit', type=int, default=0); ap.add_argument('--crf', type=int, default=17)
ap.add_argument('--segdir', default='out/segs'); ap.add_argument('--piece', type=int, default=0); ap.add_argument('--query', default='taps=28&bs=8&fs=14&msaa=2')
a = ap.parse_args()
film = json.load(open(os.path.join(ROOT, 'film.json')))
fps = film['fps']
insts = [i for i in film['instances'] if not a.only or i['name'] in a.only.split(',')]
workers = a.procs * a.tabs
total = sum(round(i['to'] * fps) - round(i['from'] * fps) for i in insts)
target = a.piece or max(120, -(-total // workers))
pieces = []
for i in insts:
    F0, F1 = round(i['from'] * fps), round(i['to'] * fps)
    if a.limit: F1 = min(F1, F0 + a.limit)
    n = max(1, -(-(F1 - F0) // target))
    cuts = [F0 + round((F1 - F0) * k / n) for k in range(n + 1)]
    for k in range(n):
        # a build costs ~10-30 s: weigh pieces by frames plus a build allowance (town builds slowest)
        pieces.append({'inst': i['name'], 'f0': cuts[k], 'f1': cuts[k + 1], 'w': (cuts[k + 1] - cuts[k]) + (40 if i['set'] == 'town' else 15)})
queues = [[] for _ in range(workers)]; load = [0] * workers
for p in sorted(pieces, key=lambda p: -p['w']):
    k = load.index(min(load)); queues[k].append(p); load[k] += p['w']
segdir = os.path.join(ROOT, a.segdir); os.makedirs(segdir, exist_ok=True)
for f in glob.glob(os.path.join(segdir, '*.mp4')): os.remove(f)
print(f'{total} frames in {len(pieces)} pieces over {workers} tabs; loads {load}', flush=True)
procs = []
t0 = time.time()
for pi in range(a.procs):
    qs = queues[pi * a.tabs:(pi + 1) * a.tabs]
    spec = ';'.join(','.join(f"{p['inst']}:{p['f0']}-{p['f1']}" for p in q) for q in qs)
    cmd = [sys.executable, os.path.join(ROOT, 'tools', 'render.py'), '--queue', spec, '--out', os.path.join(a.segdir, 'seg'), '--crf', str(a.crf), '--query', a.query]
    log = open(os.path.join(segdir, f'proc{pi}.log'), 'w')
    procs.append((subprocess.Popen(cmd, cwd=ROOT, stdout=log, stderr=subprocess.STDOUT), log))
for p, log in procs: p.wait(); log.close()
dt = time.time() - t0
segs = sorted(glob.glob(os.path.join(segdir, 'seg_*.mp4')))
print(f'rendered {len(segs)} segments in {dt / 60:.1f} min: {total / dt:.2f} fps overall', flush=True)
lst = os.path.join(segdir, 'list.txt')
with open(lst, 'w') as f:
    for s in segs: f.write(f"file '{os.path.abspath(s)}'\n")
video = os.path.join(segdir, 'video.mp4')
subprocess.run([shutil.which('ffmpeg'), '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', video], check=True)
out = os.path.join(ROOT, a.out); os.makedirs(os.path.dirname(out), exist_ok=True)
start = min(p['f0'] for p in pieces) / fps
subprocess.run([shutil.which('ffmpeg'), '-y', '-v', 'error', '-i', video, '-ss', f'{start:.4f}', '-i', os.path.join(ROOT, film['audio']), '-map', '0:v', '-map', '1:a',
                '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-shortest', '-movflags', '+faststart', out], check=True)
print('wrote', out, flush=True)
