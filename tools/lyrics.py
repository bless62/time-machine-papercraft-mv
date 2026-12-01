"""Build the title and the two-line (English / Chinese) lyric subtitles as an ASS file.

The lyric text never enters the repository: it is read from the lyrics file on this PC (English and Chinese lines
alternating) and timed by the word timestamps in analysis/words.json (both stay local). The ASS goes to out/ (ignored)
and, for the cloud finishing step, into the repository secret LYRICS_ASS (base64):

    python tools/lyrics.py --lyrics "D:/Music/time machine歌词.txt" --out out/lyrics.ass [--secret]
"""
import argparse, base64, io, json, os, re, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument('--lyrics', default=r'D:\Music\time machine歌词.txt'); ap.add_argument('--out', default='out/lyrics.ass')
ap.add_argument('--secret', action='store_true', help='also store it as the repository secret LYRICS_ASS')
a = ap.parse_args()

raw = [l.strip().rstrip('，,').strip() for l in io.open(a.lyrics, encoding='utf-8').read().split('\n') if l.strip()]
pairs, en = [], None
for l in raw:                                   # English line, then its Chinese line
    if re.search(r'[A-Za-z]', l): en = l
    elif en is not None: pairs.append((en, l)); en = None

# time each English line by its words in the transcript (in order, a few words of slack)
segs = json.load(open(os.path.join(ROOT, 'analysis', 'words.json'), encoding='utf-8'))
W = [(re.sub(r"[^a-z']", '', x['w'].lower()), x['s'], x['e']) for s in segs for x in s['words']]
W = [x for x in W if x[0]]
times, i = [], 0
for e, _ in pairs:
    ws = [w for w in (re.sub(r"[^a-z']", '', t.lower()) for t in e.split()) if w]
    hits, j = [], i
    for w in ws:
        k = j
        while k < len(W) and k < j + 12 and W[k][0] != w: k += 1
        if k < len(W) and k < j + 12 and W[k][0] == w: hits.append(k); j = k + 1
    if len(hits) >= max(1, len(ws) // 2): times.append([W[hits[0]][1], W[hits[-1]][2]]); i = hits[-1] + 1
    else: times.append(None)
for n, t in enumerate(times):                  # a line the transcript missed sits between its neighbours
    if t is None:
        prev = next((times[m][1] for m in range(n - 1, -1, -1) if times[m]), 0)
        nxt = next((times[m][0] for m in range(n + 1, len(times)) if times[m]), prev + 3)
        times[n] = [prev + 0.05, max(prev + 1.0, nxt - 0.1)]

def ts(t):
    t = max(0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f'{h}:{m:02d}:{s:05.2f}'

head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: EN,Dancing Script,66,&H00F2F7FC,&H00F2F7FC,&H00542A2C,&H64301818,-1,0,0,0,100,100,0.5,0,1,2.6,1.6,2,80,80,112,1
Style: CN,ZCOOL XiaoWei,50,&H00F2F7FC,&H00F2F7FC,&H00542A2C,&H64301818,0,0,0,0,100,100,2,0,1,2.4,1.4,2,80,80,50,1
Style: TITLE,Dancing Script,168,&H00F4FAFF,&H00F4FAFF,&H004A2630,&H78301818,-1,0,0,0,100,100,1,0,1,4,3,5,80,80,0,1
Style: ARTIST,ZCOOL XiaoWei,58,&H00F4FAFF,&H00F4FAFF,&H004A2630,&H78301818,0,0,0,0,100,100,6,0,1,2.6,2,5,80,80,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
ev = []
# the title over the opening (before the first sung line)
ev.append(f'Dialogue: 1,{ts(0.9)},{ts(9.6)},TITLE,,0,0,0,,{{\\fad(900,700)\\pos(960,470)\\blur1.2}}time machine')
ev.append(f'Dialogue: 1,{ts(1.6)},{ts(9.6)},ARTIST,,0,0,0,,{{\\fad(900,700)\\pos(960,620)\\blur0.8}}MJ Apanay  ·  feat. aren park')
for n, ((e, c), (t0, t1)) in enumerate(zip(pairs, times)):
    nxt = times[n + 1][0] if n + 1 < len(times) else t1 + 3
    s0, s1 = t0 - 0.2, min(max(t1 + 1.1, t0 + 2.2), nxt - 0.12)
    # one event, two lines: the English always above the Chinese (two events can trade places when they collide)
    ev.append(f'Dialogue: 0,{ts(s0)},{ts(s1)},CN,,0,0,0,,{{\\rEN\\fad(260,320)\\blur0.9}}{e}\\N{{\\rCN\\fad(260,320)\\blur0.9}}{c}')
ass = head + '\n'.join(ev) + '\n'
out = os.path.join(ROOT, a.out); os.makedirs(os.path.dirname(out), exist_ok=True)
io.open(out, 'w', encoding='utf-8', newline='\n').write(ass)
print(f'{len(pairs)} lines timed ({sum(1 for t in times if t)} found), wrote {os.path.relpath(out, ROOT)} ({len(ass.encode())} bytes)')
if a.secret:
    b64 = base64.b64encode(ass.encode('utf-8')).decode()
    subprocess.run(['gh', 'secret', 'set', 'LYRICS_ASS', '--body', b64], cwd=ROOT, check=True)
    print('stored as the repository secret LYRICS_ASS')
