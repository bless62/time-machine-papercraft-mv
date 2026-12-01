"""Tempo, beat grid and an energy profile of the song (numpy only) -> analysis/beats.json.
Usage: python tools/beats.py <wav 22k mono> <out.json>"""
import json, sys, wave
import numpy as np

wav, out = sys.argv[1], sys.argv[2]
with wave.open(wav) as w:
    sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
hop, n = 512, 2048
win = np.hanning(n).astype(np.float32)
frames = np.lib.stride_tricks.sliding_window_view(x, n)[::hop] * win
S = np.abs(np.fft.rfft(frames, axis=1))
fr = sr / hop
logS = np.log1p(100 * S)
flux = np.maximum(0, np.diff(logS, axis=0)).sum(axis=1)
flux = np.concatenate([[0], flux])
# low band (kick) flux too
freqs = np.fft.rfftfreq(n, 1 / sr)
low = logS[:, freqs < 150]
lflux = np.concatenate([[0], np.maximum(0, np.diff(low, axis=0)).sum(axis=1)])
def norm(a):
    a = a - np.convolve(a, np.ones(int(fr)) / int(fr), mode='same')
    a = np.maximum(a, 0)
    return a / (a.std() + 1e-9)
onset = norm(flux)
# tempo by autocorrelation in 70..180 bpm
ac = np.correlate(onset, onset, mode='full')[len(onset) - 1:]
lags = np.arange(len(ac)) / fr
bpms = 60 / np.maximum(lags, 1e-9)
mask = (bpms > 70) & (bpms < 180)
cand = np.argsort(ac * mask)[::-1][:8]
best_lag = cand[0]
# refine: parabolic
l = best_lag
if 1 <= l < len(ac) - 1:
    a, b, c = ac[l - 1], ac[l], ac[l + 1]
    l = l + 0.5 * (a - c) / (a - 2 * b + c + 1e-12)
period = l / fr
bpm = 60 / period
# phase: comb over the whole song
t = np.arange(len(onset)) / fr
best = (-1, 0)
for ph in np.linspace(0, period, 200, endpoint=False):
    beats = np.arange(ph, t[-1], period)
    idx = np.clip(np.round(beats * fr).astype(int), 0, len(onset) - 1)
    sc = onset[idx].sum()
    if sc > best[0]: best = (sc, ph)
phase = best[1]
beats = np.arange(phase, len(x) / sr, period)
# downbeat: which of 4 offsets has the most low-band onset
lo = norm(lflux)
scores = []
for k in range(4):
    bb = beats[k::4]; idx = np.clip(np.round(bb * fr).astype(int), 0, len(lo) - 1); scores.append(float(lo[idx].mean()))
down = int(np.argmax(scores))
# energy per beat (rms) and spectral centroid
rms = np.sqrt((frames ** 2).mean(axis=1))
cent = (S * freqs).sum(axis=1) / (S.sum(axis=1) + 1e-9)
def at(arr, t0, t1):
    i0, i1 = int(t0 * fr), max(int(t0 * fr) + 1, int(t1 * fr)); return float(arr[i0:i1].mean())
bars = []
bb = beats[down::4]
for i in range(len(bb) - 1):
    bars.append({'t': round(float(bb[i]), 3), 'rms': round(at(rms, bb[i], bb[i + 1]), 4), 'cent': round(at(cent, bb[i], bb[i + 1]), 0), 'on': round(at(onset, bb[i], bb[i + 1]), 3)})
json.dump({'bpm': round(float(bpm), 3), 'period': float(period), 'phase': float(phase), 'downbeatOffset': down, 'downScores': scores,
           'candidates': [round(float(60 / (c / fr)), 2) for c in cand], 'beats': [round(float(b), 3) for b in beats], 'bars': bars}, open(out, 'w'), indent=1)
print('bpm %.2f period %.4f phase %.3f down %d' % (bpm, period, phase, down), 'cands', [round(float(60 / (c / fr)), 1) for c in cand])
for b in bars:
    print(f"{b['t']:7.2f}  rms {b['rms']:.3f}  cent {b['cent']:5.0f}  on {b['on']:.2f}  " + '#' * int(b['rms'] * 200))
