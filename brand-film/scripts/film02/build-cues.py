#!/usr/bin/env python3
"""
Film 02 — sound-design cue sheet, locked to the picture beats.
Same restrained palette as film 01 (no music, no beeps/whooshes): mechanical
ticks, soft taps and clicks, real typing, a few deep low hits, one soft message
sound per chat moment, the brand logo sound. Writes "sfx" in
src/film02/timeline.json; then render with:
  FILM_TIMELINE=src/film02/timeline.json FILM_SFX_OUT=public/film02/audio/sounddesign.wav python3 scripts/generate-audio.py
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(ROOT, 'src/film02/timeline.json')
TL = json.load(open(P))
B = TL['beats']
FPS = TL['fps']
cues = []


def cue(t, typ, gain, dur=None):
    c = {'t': round(t, 3), 'type': typ, 'gain': gain}
    if dur:
        c['dur'] = round(dur, 3)
    cues.append(c)


fr = lambda n: n / FPS  # frames → seconds

# 01–02 store: seconds ticking to 08:00, lights, sign, timelapse, closing
for t in (B['a_eight'] - 3, B['a_eight'] - 2, B['a_eight'] - 1):
    cue(t, 'tick-soft', 0.4)
cue(B['a_eight'], 'tick', 0.6)
cue(B['a_eight'], 'sub-hit', 0.28)
cue(B['a_lights'], 'light', 0.35)
cue(B['a_open'] + 0.1, 'click', 0.4)
cue(B['a_lapse'], 'clock-whirr', 0.22, B['a_six'] - B['a_lapse'])
cue(B['a_lightsOff'], 'click', 0.35)
cue(B['a_closed'] + 0.1, 'click', 0.35)

# 03 night search
cue(B['b_glow'], 'light', 0.25)
cue(B['b_type'] - 0.3, 'tap', 0.3)
cue(B['b_type'], 'typing', 0.4, fr(len('Revestimentos para cozinha') * 2.6))
cue(B['b_title'], 'sub-hit', 0.3)
# 04 tunnel: the night advances
cue(B['b_t2'], 'tick-soft', 0.35)
cue(B['b_t3'], 'tick-soft', 0.35)

# 05–07 compare / information / decide
cue(B['c_swap'], 'tap', 0.3)
cue(B['c_page'], 'tap', 0.3)
cue(B['c_scatter'] + fr(108), 'resolve', 0.28)
for i in range(5):
    cue(B['c_trust'] + fr(i * 9), 'tick-soft', 0.18)

# 08 PRESENTE
cue(B['d_search'], 'typing', 0.35, fr(40))
cue(B['d_presente'], 'impact-soft', 0.45)
cue(B['d_presente'], 'sub-hit', 0.32)
cue(B['d_build'] + 0.25, 'place', 0.3)
cue(B['d_site'], 'tap', 0.25)

# 10–14 images, categories, specs, info, one place
cue(B['e_imagens'] + 0.5, 'tap', 0.28)
cue(B['e_categorias'], 'place', 0.28)
cue(B['e_catSelect'], 'tap', 0.32)
cue(B['e_filter'] - 0.1, 'tap', 0.3)
for i in range(3):
    cue(B['e_filter'] + fr(24 + i * 12), 'click', 0.22)
cue(B['e_filter'] + fr(108), 'tap', 0.3)
cue(B['e_info'], 'tap', 0.25)
for i in range(7):
    cue(B['e_tudo'] + fr(30 + i * 14), 'place', 0.2)
cue(B['e_built'], 'sub-hit', 0.26)

# 15 WhatsApp: one soft sound per moment (no notification flood)
cue(B['f_chat'] + fr(16), 'send', 0.28)
cue(B['f_photos'], 'message', 0.22)
cue(B['f_group'], 'resolve', 0.26)
cue(B['f_link'] + fr(4), 'message', 0.22)
cue(B['f_tap'], 'tap', 0.32)
# 16 repeated questions → answers
for i in range(6):
    cue(B['f_questions'] + fr(4 + i * 16), 'tick-soft', 0.14)
for i in range(6):
    cue(B['f_transform'] + fr(i * 9 + 16), 'place', 0.16)

# 17 journey taps → send
for t in (B['g_cat'] - fr(10), B['g_filter'] - fr(8), B['g_select'] - fr(12), B['g_add'] - fr(4), B['g_add'] + fr(4), B['g_add'] + fr(68), B['g_add'] + fr(88), B['g_quote'] - fr(16), B['g_wa'] - fr(10)):
    cue(t, 'tap', 0.26)
cue(B['g_send'], 'send', 0.34)

# 18 devices
cue(B['h_laptop'], 'place', 0.28)
cue(B['h_tablet'], 'place', 0.28)

# 19 24 hours
cue(B['i_24'], 'impact-soft', 0.42)
cue(B['i_lapse'], 'clock-whirr', 0.2, 103.4 - B['i_lapse'])
cue(103.45, 'click', 0.35)
# 20 7 days
for i in range(7):
    cue(B['i_days'] + fr(i * 46 / 7), 'tick-soft', 0.2)
cue(B['i_title7'], 'sub-hit', 0.28)

# 21 signature (same relative timing as film 01)
cue(B['j_fade'] - 0.5, 'tick', 0.45)
cue(B['j_fade'] + 1.7, 'logo', 0.75)

cues.sort(key=lambda c: c['t'])
TL['sfx'] = cues
json.dump(TL, open(P, 'w'), ensure_ascii=False, indent=1)
print(len(cues), 'cues')
