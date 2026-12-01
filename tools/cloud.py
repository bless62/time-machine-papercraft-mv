"""Render on GitHub's free cloud machines instead of this PC (.github/workflows/render.yml), then fetch the result.

    python tools/cloud.py run --tag r1 [--jobs 20 --tabs 2] [--only ..] [--frames a-b] [--spec ..] [--stills ..]
        triggers the workflow and waits for it (prints the run's wall time)
    python tools/cloud.py fetch --tag r1 [--out out/cloud_r1.mp4] [--no-audio]
        downloads the draft release, reports each machine's measured fps, joins the segments losslessly
        (ffmpeg concat -c copy) and muxes the song in; stills land in out/cloud/<tag>/
The song never leaves this PC: only the silent picture is rendered in the cloud.
"""
import argparse, calendar, glob, json, os, re, shutil, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILM = json.load(open(os.path.join(ROOT, 'film.json')))
WF = 'render.yml'


def gh(*args, **kw):
    return subprocess.run(['gh', *args], cwd=ROOT, check=True, text=True, encoding='utf-8', errors='replace', capture_output=True, **kw).stdout


def run(a):
    since = time.time()
    fields = {'tag': a.tag, 'jobs': a.jobs, 'tabs': a.tabs, 'only': a.only, 'frames': a.frames, 'spec': a.spec,
              'stills': a.stills, 'piece': a.piece, 'query': a.query, 'size': a.size, 'finish': 'true' if a.finish or a.finish_only else 'false', 'finish_only': 'true' if a.finish_only else 'false'}
    # render the code of the branch we are on (it must be pushed): every session works on its own branch
    branch = subprocess.run(['git', 'rev-parse', '--abbrev-ref', 'HEAD'], cwd=ROOT, capture_output=True, text=True).stdout.strip() or 'main'
    ahead = subprocess.run(['git', 'status', '-sb'], cwd=ROOT, capture_output=True, text=True).stdout.splitlines()[0]
    if '[ahead' in ahead: print(f'warning: {branch} has commits that are not pushed; the cloud renders what is on GitHub', flush=True)
    args = ['workflow', 'run', WF, '--ref', branch]
    for k, v in fields.items(): args += ['-f', f'{k}={v}']
    gh(*args)
    rid = None
    for _ in range(60):                       # the new run shows up after a few seconds
        time.sleep(3)
        runs = json.loads(gh('run', 'list', '--workflow', WF, '--limit', '5', '--json', 'databaseId,createdAt,displayTitle'))
        new = [r for r in runs if calendar.timegm(time.strptime(r['createdAt'], '%Y-%m-%dT%H:%M:%SZ')) >= since - 5]
        if new: rid = new[0]['databaseId']; break
    if not rid: sys.exit('the run did not show up')
    print(f'run {rid}: https://github.com/{repo()}/actions/runs/{rid}', flush=True)
    t0 = time.time()
    p = subprocess.run(['gh', 'run', 'watch', str(rid), '--exit-status', '--interval', '30'], cwd=ROOT,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    info = json.loads(gh('run', 'view', str(rid), '--json', 'conclusion,createdAt,updatedAt'))
    print(f"run {rid} {info['conclusion']} after {(time.time() - t0) / 60:.1f} min ({info['createdAt']} -> {info['updatedAt']})", flush=True)
    sys.exit(p.returncode)


def repo():
    return json.loads(gh('repo', 'view', '--json', 'nameWithOwner'))['nameWithOwner']


def song():
    """the song lives only in the main checkout (it is not in git): find it from any worktree"""
    p = os.path.join(ROOT, FILM['audio'])
    if os.path.exists(p): return p
    common = subprocess.run(['git', 'rev-parse', '--git-common-dir'], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    main = os.path.dirname(os.path.abspath(os.path.join(ROOT, common)))
    return os.path.join(main, FILM['audio'])


def fetch(a):
    d = os.path.join(ROOT, 'out', 'cloud', a.tag); os.makedirs(d, exist_ok=True)
    gh('release', 'download', a.tag, '-D', d, '--clobber')
    # each machine's log: build times and measured fps
    total_f = 0
    for log in sorted(glob.glob(os.path.join(d, 'log_*.txt'))):
        txt = open(log, encoding='utf-8', errors='replace').read()
        builds = re.findall(r'built in ([\d.]+)s \((\d+) pieces, WebGL: ([^)]*)\)', txt)
        res = re.findall(r'\{"frames": (\d+), "sec": ([\d.]+), "fps": ([\d.]+)\}', txt)
        b = ', '.join(f'{float(s):.0f}s' for s, _, _ in builds)
        gl = builds[0][2] if builds else '?'
        if res:
            f, s, fps = res[-1]; total_f += int(f)
            print(f'{os.path.basename(log)}: {f} frames in {float(s) / 60:.1f} min = {fps} fps; builds {b}; {gl}')
        else:
            print(f'{os.path.basename(log)}: no result line; builds {b}; {gl}')
    finals = [f for f in ('final_1080.mp4', 'final_720.mp4') if os.path.exists(os.path.join(d, f))]
    if finals:   # the cloud already joined the segments and burned the title and lyrics in: only the song is added here
        start = float(open(os.path.join(d, 'final_start.txt')).read().strip() or 0)
        for f in finals:
            out = os.path.join(ROOT, 'out', f'cloud_{a.tag}_{f[6:]}')
            subprocess.run([shutil.which('ffmpeg'), '-y', '-v', 'error', '-i', os.path.join(d, f), '-ss', f'{start:.4f}', '-i', song(),
                            '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', out], check=True)
            print('wrote', out)
        return
    segs = sorted(glob.glob(os.path.join(d, 'seg_*.mp4')))
    if not segs:
        print('no segments (stills only?):', len(glob.glob(os.path.join(d, '*.png'))), 'png'); return
    lst = os.path.join(d, 'list.txt')
    with open(lst, 'w') as f:
        for s in segs: f.write(f"file '{os.path.abspath(s)}'\n")
    video = os.path.join(d, 'video.mp4')
    subprocess.run([shutil.which('ffmpeg'), '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', video], check=True)
    out = os.path.join(ROOT, a.out or f'out/cloud_{a.tag}.mp4')
    if a.no_audio:
        shutil.copy(video, out)
    else:
        start = int(re.search(r'seg_(\d+)', os.path.basename(segs[0])).group(1)) / FILM['fps']
        subprocess.run([shutil.which('ffmpeg'), '-y', '-v', 'error', '-i', video, '-ss', f'{start:.4f}', '-i', song(),
                        '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-shortest',
                        '-movflags', '+faststart', out], check=True)
    print(f'{len(segs)} segments, {total_f} frames -> {out}')


ap = argparse.ArgumentParser()
sub = ap.add_subparsers(dest='cmd', required=True)
r = sub.add_parser('run'); r.add_argument('--tag', required=True)
r.add_argument('--jobs', default='20'); r.add_argument('--tabs', default='2'); r.add_argument('--only', default='')
r.add_argument('--frames', default=''); r.add_argument('--piece', default='0'); r.add_argument('--spec', default=''); r.add_argument('--stills', default='')
r.add_argument('--query', default='taps=28&bs=8&fs=14&msaa=2'); r.add_argument('--size', default='1920x1080')
r.add_argument('--finish-only', action='store_true', help='skip rendering: rebuild the finals from the segments already in the release')
r.add_argument('--finish', action='store_true', help='join, burn the title and lyrics, encode 1080p + 720p in the cloud')
f = sub.add_parser('fetch'); f.add_argument('--tag', required=True); f.add_argument('--out', default='')
f.add_argument('--no-audio', action='store_true')
a = ap.parse_args()
run(a) if a.cmd == 'run' else fetch(a)
