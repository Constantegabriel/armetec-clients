#!/usr/bin/env python3
"""
Builds the sound-design cue list (timeline.json -> "sfx") from the animation
beats, so every sound is tied to a visible action: typing while text is typed,
clicks on presses, alerts on notifications, ticks on the clock, etc.
No noise beds, no whoosh hiss — only specific, clean, connected sounds.

Run after changing beats:  python3 scripts/build-cues.py && npm run audio
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, 'src/config/timeline.json')
tl = json.load(open(P))
B = tl['beats']
FPS = tl['fps']
F = 1 / FPS
cues = []


def cue(t, typ, gain, dur=None):
    c = {'t': round(t, 3), 'type': typ, 'gain': gain}
    if dur:
        c['dur'] = round(dur, 3)
    cues.append(c)


# Minimal, quiet palette: clock ticks, typing, soft clicks, one phone alert,
# a few deep impacts on key words, and the brand signature. No beeps, no
# zoom/whoosh sounds, nothing high-pitched or repetitive.

# --- 01/02 · time -------------------------------------------------------------
for t in [B['s01_wQuantoVale'], B['s01_wUmaHora'], B['s01_wDoSeu']]:
    cue(t, 'tick', 0.55)
cue(B['s01_wTempo'], 'sub-hit', 0.45)
cue(B['s01_wTempo'] + 54 * F, 'tick', 0.55)
cue(B['s02_accelerate'], 'clock-whirr', 0.32, 5.4)
cue(B['s02_wPerde'], 'impact', 0.5)

# --- 03 · operational chaos -----------------------------------------------------
A = B['s03a']
cue(A + 0.05, 'typing', 0.45, B['s03a_copy'] - A - 0.15)
cue(B['s03a_copy'], 'click', 0.35)
cue(B['s03a_copy'] + 33 * F, 'click', 0.35)
cue(B['s03a_copy'] + 51 * F, 'typing', 0.4, B['s03b'] - (B['s03a_copy'] + 51 * F))
S = B['s03b_search']
cue(S, 'typing', 0.45, len('orçamento Grupo Ventura') * 2.1 * F)
cue(B['s03b_noResult'] - 3 * F, 'click', 0.35)
cue(B['s03b_folder'] + 27 * F, 'click', 0.3)
cue(B['s03b_folder'] + 42 * F, 'click', 0.35)
cue(B['s03b_pdf'] + 20 * F, 'stamp', 0.4)
cyc = [B['s03c'], B['s03c_cycle2'], B['s03c_cycle3'], B['s03c_cycle4'], B['s03d'] + 2 * F]
for k in range(4):
    c0, c1 = cyc[k], cyc[k + 1]
    D = c1 - c0
    cue(c0 + 0.08 * D, 'typing', 0.45, 0.52 * D)
    cue(c0 + 0.66 * D, 'click', 0.35)
    cue(c0 + 0.79 * D, 'click', 0.35)
cue(B['s03_wAutomaticos'], 'impact', 0.6)

# --- 04 · turn ----------------------------------------------------------------------
cue(B['s04_wProblemas'], 'sub-hit', 0.35)
cue(B['s04_wCrescimento'], 'resolve', 0.45)

# --- 05 · platform -------------------------------------------------------------------
AU = B['s05_automatizam']
for i in range(5):
    cue(AU + (24 + i * 22) * F, 'click', 0.22)

# --- 06 · daily report -------------------------------------------------------------
S6, CL, E8 = B['s06'], B['s06_clock'], B['s06_eight']
for k in range(3):
    cue(CL + (k + 0.86) * (E8 - CL) / 3, 'tick', 0.45)
cue(E8, 'sub-hit', 0.35)
cue(B['s06_notify'], 'phone-notify', 0.55)
cue(B['s06_open'], 'click', 0.3)

# --- 07 · mobility -----------------------------------------------------------------
cue(B['s07_tap'], 'click', 0.35)
cue(B['s07_sale'] - 2 * F, 'click', 0.4)
cue(B['s07_notify'], 'phone-notify', 0.45)

# --- 08 · results --------------------------------------------------------------------
cue(B['s08_menos'], 'impact', 0.45)
cue(B['s08_controle'], 'impact', 0.45)
cue(B['s08_produtividade'], 'impact', 0.45)
TM = B['s08_tempo']
for k in range(3):
    cue(TM + 0.2 + k, 'tick', 0.45)
cue(B['s08_crescer'], 'resolve', 0.5)

# --- 09 · signature -------------------------------------------------------------------
S9 = B['s09_fade']
cue(S9 + (24 + 20 + 40 + 18) * F, 'logo', 0.75)

cues.sort(key=lambda c: c['t'])
tl['sfx'] = cues
json.dump(tl, open(P, 'w'), ensure_ascii=False, indent=1)
print(len(cues), 'cues')
