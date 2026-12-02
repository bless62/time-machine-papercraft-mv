"""Render the whole film on one machine (the Colab T4) with multi-process sharding, then cut it together with paper-style
transitions, the title and the bilingual lyrics, and the song.

Every section is rendered half a second past each of its ends (its set's timeline runs a second past them), so at each
boundary the two sections overlap for one second; the cut is an ffmpeg xfade in the shape the storyboard asks for
(the photo opening into the station, the page covering it, the rose arch and the rain curtain sweeping across, the dream
closing in on his bed, a plain dissolve where night turns into dawn in one shot).

    python tools/film_render.py render --procs 2 --tabs 2            # every section -> out/film/segs/seg_<f0>_<inst>.mp4
    python tools/film_render.py render --procs 2 --tabs 1 --limit 48 --only dawn    # a quick benchmark
    python tools/film_render.py assemble --ass out/lyrics.ass --fonts fonts         # -> out/film/time_machine_1080.mp4 (+ _720.mp4 with --also-720)
"""
import argparse, glob, json, os, shutil, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILM = json.load(open(os.path.join(ROOT, 'film.json')))
FPS = FILM['fps']
HALF = FPS // 2           # frames each side of a boundary: a one-second transition centred on it
TRANS = {'station': 'circleopen', 'album': 'coverleft', 'garden': 'smoothleft', 'dreamland': 'smoothright', 'sleepless': 'fade', 'dawn': 'fade'}
FF = shutil.which('ffmpeg')


def sections():
    out, n = [], len(FILM['instances'])
    for i, s in enumerate(FILM['instances']):
        B, E = round(s['from'] * FPS), round(s['to'] * FPS)
        out.append({'inst': s['name'], 'B': B, 'E': E, 'r0': B - HALF if i else 0, 'r1': E + HALF if i < n - 1 else E})
    return out


def render(a):
    secs = [s for s in sections() if not a.only or s['inst'] in a.only.split(',')]
    workers = a.procs * a.tabs
    total = sum((min(s['r1'], s['r0'] + a.limit) if a.limit else s['r1']) - s['r0'] for s in secs)
    target = a.piece or max(96, -(-total // workers))
    pieces = []
    for s in secs:
        r0, r1 = s['r0'], (min(s['r1'], s['r0'] + a.limit) if a.limit else s['r1'])
        n = max(1, -(-(r1 - r0) // target))
        cuts = [r0 + round((r1 - r0) * k / n) for k in range(n + 1)]
        for k in range(n): pieces.append({'inst': s['inst'], 'f0': cuts[k], 'f1': cuts[k + 1], 'w': cuts[k + 1] - cuts[k] + 40})   # + a page build
    queues = [[] for _ in range(workers)]; load = [0] * workers
    for p in sorted(pieces, key=lambda p: -p['w']):
        k = load.index(min(load)); queues[k].append(p); load[k] += p['w']
    segdir = os.path.join(ROOT, a.segdir); os.makedirs(segdir, exist_ok=True)
    if not a.keep:
        for f in glob.glob(os.path.join(segdir, '*.mp4')) + glob.glob(os.path.join(segdir, '*.mkv')): os.remove(f)
    print(f'{total} frames in {len(pieces)} pieces over {a.procs} processes x {a.tabs} tabs; loads {load}', flush=True)
    t0, procs = time.time(), []
    for pi in range(a.procs):
        qs = [q for q in queues[pi * a.tabs:(pi + 1) * a.tabs] if q]
        if not qs: continue
        spec = ';'.join(','.join(f"{p['inst']}:{p['f0']}-{p['f1']}" for p in q) for q in qs)
        cmd = [sys.executable, os.path.join(ROOT, 'tools', 'render.py'), '--queue', spec, '--out', os.path.join(a.segdir, 'seg'), '--crf', str(a.crf), '--gl', a.gl]
        if a.query: cmd += ['--query', a.query]
        if a.flags: cmd += ['--flags', a.flags]
        log = open(os.path.join(segdir, f'proc{pi}.log'), 'w')
        print(f'proc{pi}: {spec}', flush=True)
        procs.append((subprocess.Popen(cmd, cwd=ROOT, stdout=log, stderr=subprocess.STDOUT), log))
    bad = 0
    for p, log in procs: bad += p.wait() != 0; log.close()
    dt = time.time() - t0
    print(json.dumps({'frames': total, 'sec': round(dt, 1), 'fps': round(total / dt, 3), 'failed_procs': bad}), flush=True)
    return 1 if bad else 0


def frames_of(path):
    r = subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', path], capture_output=True, text=True)
    return int(r.stdout.strip() or 0)


def assemble(a):
    segdir = os.path.join(ROOT, a.segdir); outdir = os.path.join(ROOT, a.out); os.makedirs(outdir, exist_ok=True)
    secs = sections(); ins = []
    for i, s in enumerate(secs):   # each section's pieces joined losslessly, checked against the frames it should have
        segs = sorted(glob.glob(os.path.join(segdir, f"seg_*_{s['inst']}.mkv")))
        if not segs: sys.exit(f"no segments for {s['inst']}")
        lst = os.path.join(segdir, f"list_{s['inst']}.txt")
        with open(lst, 'w') as f:
            for p in segs: f.write(f"file '{os.path.abspath(p)}'\n")
        sec = os.path.join(segdir, f"sec{i}_{s['inst']}.mkv")
        subprocess.run([FF, '-nostdin', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', sec], check=True)
        n, want = frames_of(sec), s['r1'] - s['r0']
        print(f"{s['inst']}: {len(segs)} pieces, {n} frames (want {want})", flush=True)
        if n != want: sys.exit(f"{s['inst']}: frame count {n} != {want}")
        ins.append(sec)
    # the transitions: each section starts HALF frames before its boundary, so xfade's offset is that frame on the film clock
    # the frames are full-range BT.601 JPEGs: to TV-range BT.709 4:2:0 before the cut
    cs = 'scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p'
    g, last = [f'[{i}:v]{cs},settb=AVTB,setpts=PTS-STARTPTS,fps={FPS}[s{i}]' for i in range(len(ins))], 's0'
    for i in range(1, len(ins)):
        off = (secs[i]['B'] - HALF) / FPS
        g.append(f"[{last}][s{i}]xfade=transition={TRANS.get(secs[i]['inst'], 'fade')}:duration={2 * HALF / FPS}:offset={off:.6f}[x{i}]"); last = f'x{i}'
    sub = ''
    if a.ass:
        sub = f",subtitles=filename='{os.path.abspath(a.ass)}'" + (f":fontsdir='{os.path.abspath(a.fonts)}'" if a.fonts else '')
    g.append(f'[{last}]format=yuv420p{sub}[v]')
    audio = os.path.join(ROOT, FILM['audio'])
    f1080, f720 = os.path.join(outdir, 'time_machine_1080.mp4'), os.path.join(outdir, 'time_machine_720.mp4')
    cmd = [FF, '-nostdin', '-y', '-v', 'error', '-stats']
    for p in ins: cmd += ['-i', p]
    venc = (['-c:v', 'h264_nvenc', '-preset', 'p7', '-tune', 'hq', '-rc', 'vbr', '-cq', str(a.crf + 1), '-b:v', '0', '-maxrate', '40M', '-bufsize', '80M', '-profile:v', 'high']
            if a.encoder == 'nvenc' else ['-c:v', 'libx264', '-preset', a.preset, '-crf', str(a.crf)])
    cmd += ['-i', audio, '-filter_complex', ';'.join(g), '-map', '[v]', '-map', f'{len(ins)}:a', *venc,
            '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
            '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', f1080]
    t0 = time.time(); subprocess.run(cmd, check=True)
    print(f'wrote {f1080} ({frames_of(f1080)} frames, {time.time() - t0:.0f} s)', flush=True)
    if not a.also_720: return   # the film is delivered whole in 1080p; a 720p copy only on request (--also-720)
    v720 = (['-c:v', 'h264_nvenc', '-preset', 'p7', '-tune', 'hq', '-rc', 'vbr', '-cq', '27', '-b:v', '0', '-maxrate', '6M', '-bufsize', '12M', '-profile:v', 'high']
            if a.encoder == 'nvenc' else ['-c:v', 'libx264', '-preset', 'medium', '-crf', '25'])
    subprocess.run([FF, '-nostdin', '-y', '-v', 'error', '-i', f1080, '-vf', 'scale=1280:720:flags=lanczos', *v720, '-pix_fmt', 'yuv420p',
                    '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', f720], check=True)
    print(f'wrote {f720} ({os.path.getsize(f720) / 2**20:.1f} MiB)', flush=True)


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); sp = ap.add_subparsers(dest='cmd', required=True)
    r = sp.add_parser('render'); r.add_argument('--procs', type=int, default=2); r.add_argument('--tabs', type=int, default=2)
    r.add_argument('--only', default=''); r.add_argument('--limit', type=int, default=0); r.add_argument('--piece', type=int, default=0)
    r.add_argument('--segdir', default='out/film/segs'); r.add_argument('--crf', type=int, default=16); r.add_argument('--gl', default='vulkan')
    r.add_argument('--query', default=''); r.add_argument('--keep', action='store_true'); r.add_argument('--flags', default='')
    s = sp.add_parser('assemble'); s.add_argument('--segdir', default='out/film/segs'); s.add_argument('--out', default='out/film')
    s.add_argument('--ass', default=''); s.add_argument('--fonts', default=''); s.add_argument('--crf', type=int, default=17); s.add_argument('--preset', default='medium')
    s.add_argument('--encoder', default='nvenc', help="nvenc (the GPU's H.264 encoder) | x264 (CPU)"); s.add_argument('--also-720', action='store_true')
    a = ap.parse_args()
    sys.exit(render(a) if a.cmd == 'render' else assemble(a))
