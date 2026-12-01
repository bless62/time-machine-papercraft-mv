"""Deal the film's frames to cloud machines: prints the GitHub Actions job matrix as JSON.

Each machine runs one render.py process (its own Chrome) with `tabs` queues. The film is cut into pieces inside each
instance (a page build per piece), the pieces dealt longest first to jobs x tabs queues (the same scheme as
render_all.py), and each job gets the --queue spec of its tabs.

    python tools/plan.py --jobs 20 --tabs 2                      # the whole film
    python tools/plan.py --jobs 4 --frames 1320-1560             # only these global frames
    python tools/plan.py --only dream-clock,lies                 # only these instances
    python tools/plan.py --spec "town-night:480-720|dream-clock:1320-1440;dream-clock:1440-1560"   # explicit jobs
    python tools/plan.py --stills "town-night:3.2,10;lane:80"    # review stills, one job per instance
"""
import argparse, json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument('--jobs', type=int, default=20); ap.add_argument('--tabs', type=int, default=2)
ap.add_argument('--only', default=''); ap.add_argument('--frames', default='')
ap.add_argument('--spec', default=''); ap.add_argument('--stills', default='')
ap.add_argument('--piece', type=int, default=0, help='frames per piece (default: an even share per queue, min 120)')
a = ap.parse_args()
film = json.load(open(os.path.join(ROOT, 'film.json')))
fps = film['fps']

jobs = []
if a.stills:
    for k, it in enumerate(filter(None, a.stills.split(';'))):
        inst, ts = it.split(':')
        jobs.append({'id': f's{k:02d}', 'inst': inst.strip(), 'stills': ts.strip(), 'spec': ''})
elif a.spec:
    for k, spec in enumerate(filter(None, a.spec.split('|'))):
        jobs.append({'id': f'j{k:02d}', 'spec': spec.strip(), 'inst': '', 'stills': ''})
else:
    g0, g1 = (map(int, a.frames.split('-')) if a.frames else (0, 10 ** 9))
    spans = []
    for i in film['instances']:
        if a.only and i['name'] not in a.only.split(','): continue
        F0, F1 = max(round(i['from'] * fps), g0), min(round(i['to'] * fps), g1)
        if F1 > F0: spans.append((i, F0, F1))
    workers = a.jobs * a.tabs
    total = sum(F1 - F0 for _, F0, F1 in spans)
    target = a.piece or max(120, -(-total // workers))
    pieces = []
    for i, F0, F1 in spans:
        n = max(1, -(-(F1 - F0) // target))
        cuts = [F0 + round((F1 - F0) * k / n) for k in range(n + 1)]
        for k in range(n):
            # weigh a piece by its frames plus a page-build allowance (the town and the dream build slowest)
            pieces.append({'inst': i['name'], 'f0': cuts[k], 'f1': cuts[k + 1],
                           'w': cuts[k + 1] - cuts[k] + (40 if i['set'] in ('town', 'dream') else 15)})
    queues = [[] for _ in range(workers)]; load = [0] * workers
    for p in sorted(pieces, key=lambda p: -p['w']):
        k = load.index(min(load)); queues[k].append(p); load[k] += p['w']
    for j in range(a.jobs):
        qs = [q for q in queues[j * a.tabs:(j + 1) * a.tabs] if q]
        if qs:
            spec = ';'.join(','.join(f"{p['inst']}:{p['f0']}-{p['f1']}" for p in q) for q in qs)
            jobs.append({'id': f'j{len(jobs):02d}', 'spec': spec, 'inst': '', 'stills': ''})
print(json.dumps({'include': jobs}, separators=(',', ':')))
