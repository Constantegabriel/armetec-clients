#!/usr/bin/env python3
"""
Places the recorded narration on the film timeline without cutting words:
each phrase (a span of the original take between pauses) starts at its cue;
only the silences between phrases are lengthened. Writes
public/audio/narration.wav (48 kHz) and syncs timeline.json -> narration.
Run:  python3 scripts/place-narration.py
"""
import json
import os
import subprocess
import wave

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cfg = json.load(open(os.path.join(ROOT, os.environ.get('FILM_NARRATION_MAP', 'src/config/narration-map.json'))))
TLP = os.path.join(ROOT, os.environ.get('FILM_TIMELINE', 'src/config/timeline.json'))
NARR_OUT = os.environ.get('FILM_NARRATION_OUT', 'public/audio/narration.wav')
tl = json.load(open(TLP))
SR = 48000
src = os.path.join(ROOT, 'public', cfg['source'])
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype='<i2').astype(np.float64) / 32768
N = int(tl['durationSeconds'] * SR)
out = np.zeros(N)
pad = cfg['pad']
placed = {}
prev_end = 0.0
for s in cfg['segments']:
    a, b = s['src']
    at = s['at']
    if isinstance(at, str) and at.startswith('after:'):
        at = prev_end + float(at.split(':')[1])
    seg = x[max(0, int((a - pad) * SR)) : int((b + pad) * SR)].copy()
    f = int(0.012 * SR)  # micro fades at the silence edges (inaudible, no clicks)
    seg[:f] *= np.linspace(0, 1, f)
    seg[-f:] *= np.linspace(1, 0, f)
    i = int((at - pad) * SR)
    j = min(N, i + len(seg))
    out[i:j] += seg[: j - i]
    placed[s['id']] = (round(at, 3), round(at + (b - a), 3))
    prev_end = at + (b - a)
# loudness: speech peak-normalised with headroom (final mix ducks the sound design)
out = out / max(1e-9, np.abs(out).max()) * 0.89
with wave.open(os.path.join(ROOT, NARR_OUT), 'wb') as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes())

# the timeline's narration list mirrors the placed blocks (script + timing)
tl['narration'] = [
    {'id': seg['id'], 'start': placed[seg['id']][0], 'end': placed[seg['id']][1], 'text': seg.get('text', '')}
    for seg in cfg['segments']
]
json.dump(tl, open(TLP, 'w'), ensure_ascii=False, indent=1)
for k, v in placed.items():
    print(k, v)
