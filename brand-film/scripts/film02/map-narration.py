#!/usr/bin/env python3
"""
Film 02 — maps a single ElevenLabs take (the 21 sentences read in order, one
pause between each) onto the picture, sentence by sentence.

It finds the 20 longest pauses in the take (→ 21 sentences, so a short pause
inside a sentence such as "ArmeTec. Sua vitrine…" is never used as a cut),
assigns sentence i to narration cue n<i> of src/film02/timeline.json and writes
src/film02/narration-map.json. Then it places the audio:

  python3 scripts/film02/map-narration.py public/film02/audio/narracao.mp3

(needs ffmpeg + numpy). Words are never cut: only the silences move.
"""
import json
import os
import subprocess
import sys

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'public/film02/audio/narracao.mp3')
OUT_MAP = os.environ.get('MAP_OUT', os.path.join(ROOT, 'src/film02/narration-map.json'))
TL = json.load(open(os.path.join(ROOT, 'src/film02/timeline.json')))
NARR = TL['narration']
N = len(NARR)
SR = 16000

raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype='<i2').astype(np.float64) / 32768
hop = int(0.01 * SR)
rms = np.sqrt(np.convolve(x ** 2, np.ones(hop * 3) / (hop * 3), mode='same'))[::hop]
db = 20 * np.log10(rms + 1e-9)
floor = np.percentile(db, 10)
voiced = db > max(floor + 14, -48)
# voiced runs
runs = []
i = 0
while i < len(voiced):
    if voiced[i]:
        j = i
        while j < len(voiced) and voiced[j]:
            j += 1
        runs.append([i * 0.01, j * 0.01])
        i = j
    else:
        i += 1
# merge micro-gaps (< 120 ms) inside words
merged = [runs[0]]
for a, b in runs[1:]:
    if a - merged[-1][1] < 0.12:
        merged[-1][1] = b
    else:
        merged.append([a, b])
merged = [r for r in merged if r[1] - r[0] > 0.08]
gaps = [(merged[k + 1][0] - merged[k][1], k) for k in range(len(merged) - 1)]
if len(gaps) < N - 1:
    raise SystemExit(f'Found only {len(gaps) + 1} phrases; expected {N}. Check the take (one pause between sentences).')
cut = sorted(k for _, k in sorted(gaps, reverse=True)[: N - 1])
spans = []
start = 0
for k in cut + [len(merged) - 1]:
    spans.append([round(merged[start][0], 3), round(merged[k][1], 3)])
    start = k + 1

segments = []
for n, (a, b) in zip(NARR, spans):
    segments.append({'id': n['id'], 'src': [a, b], 'at': n['start'], 'text': n['text']})
    print(f"{n['id']}  {a:7.2f}–{b:7.2f}  ({b - a:4.2f}s, slot {n['end'] - n['start']:4.2f}s) → {n['start']:6.2f}s  {n['text']}")
for k in range(len(segments) - 1):
    a, b = segments[k]['src']
    if segments[k]['at'] + (b - a) > segments[k + 1]['at'] - 0.15:
        print(f"ATENÇÃO: {segments[k]['id']} termina depois do início de {segments[k + 1]['id']} — ajuste 'at' no mapa.")
rel = os.path.relpath(SRC, os.path.join(ROOT, 'public'))
json.dump({'_comment': 'Filme 02 — cada frase da narração entra no início da cena correspondente.', 'source': rel, 'pad': 0.05, 'segments': segments}, open(OUT_MAP, 'w'), ensure_ascii=False, indent=1)
print('map →', os.path.relpath(OUT_MAP, ROOT))
if os.environ.get('MAP_ONLY'):
    sys.exit(0)
env = dict(os.environ, FILM_NARRATION_MAP=os.path.relpath(OUT_MAP, ROOT), FILM_TIMELINE='src/film02/timeline.json', FILM_NARRATION_OUT='public/film02/audio/narration.wav')
subprocess.run([sys.executable, os.path.join(ROOT, 'scripts/place-narration.py')], env=env, check=True, cwd=ROOT)
