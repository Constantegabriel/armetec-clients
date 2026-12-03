#!/usr/bin/env python3
"""
Film 02 — ORIGINAL hero imagery for the conceptual segment sites (scene 09):
walnut wood (furniture), brushed steel (industry), an aluminium window frame at
dusk (window frames), lime-wash plaster (finishing services). Pure numpy/PIL —
no stock photos. Output: public/film02/segments/<name>.jpg (1600 x 1000).
Run:    python3 scripts/film02/generate-segments.py
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'public/film02/segments')
os.makedirs(OUT, exist_ok=True)
W, H = 1600, 1000


def resize(a, w, h):
    im = Image.fromarray(a.astype(np.float32), mode='F')
    return np.asarray(im.resize((w, h), Image.BICUBIC), dtype=np.float64)


def fbm(w, h, seed, bx=4, by=4, octaves=6, gain=0.5):
    r = np.random.default_rng(seed)
    out = np.zeros((h, w))
    amp = tot = 0.0
    amp = 1.0
    for o in range(octaves):
        g = r.random((by * 2 ** o + 3, bx * 2 ** o + 3))
        out += resize(g, w + w * 3 // (bx * 2 ** o), h + h * 3 // (by * 2 ** o))[:h, :w] * amp
        tot += amp
        amp *= gain
    out /= tot
    return (out - out.min()) / (out.max() - out.min() + 1e-9)


def hexc(c):
    c = c.lstrip('#')
    return np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float64) / 255


def ramp(t, stops):
    t = np.clip(t, 0, 1)
    xs = np.array([s[0] for s in stops])
    cs = np.array([hexc(s[1]) for s in stops])
    return np.stack([np.interp(t, xs, cs[:, i]) for i in range(3)], -1)


def save(img, name):
    Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)).save(os.path.join(OUT, name), quality=90, optimize=True)


def light(img, cx=0.3, cy=0.25, k=0.22):
    yy, xx = np.mgrid[0:img.shape[0], 0:img.shape[1]]
    d = np.hypot(xx / img.shape[1] - cx, yy / img.shape[0] - cy)
    return img * (1 + k * (0.6 - d))[..., None]


# 1 — walnut planks (furniture)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float64)
img = np.zeros((H, W, 3))
plank_h = 200
for p in range(H // plank_h + 1):
    y0 = p * plank_h
    rows = slice(y0, min(H, y0 + plank_h))
    seed = 40 + p
    warp = fbm(W, H, seed, bx=1, by=3, octaves=4, gain=0.45)[rows]
    fine = fbm(W, H, seed + 100, bx=3, by=160, octaves=3)[rows]
    freq = 0.6 + fbm(W, H, seed + 50, bx=2, by=2, octaves=2)[rows]
    ys = yy[rows] / H
    rings = np.sin((ys * 22 * freq + warp * 2.2 + p * 0.7) * np.pi * 2)
    t = 0.48 + 0.11 * rings + 0.45 * (fine - 0.5) + 0.2 * (warp - 0.5)
    img[rows] = ramp(t, [(0, '#2a1710'), (0.35, '#4a2c1c'), (0.6, '#6e4329'), (0.85, '#8d5a37'), (1, '#a06a43')])
    img[y0:y0 + 3] *= 0.45  # plank seam
save(light(img, 0.65, 0.3, 0.35), 'walnut.jpg')

# 2 — brushed steel (industry)
streak = fbm(W, H, 7, bx=2, by=240, octaves=3)
cloud = fbm(W, H, 8, bx=3, by=2, octaves=4)
t = 0.5 + 0.18 * (streak - 0.5) + 0.25 * (cloud - 0.5) + 0.25 * np.sin(xx / W * np.pi * 1.2 + 0.4)
img = ramp(t, [(0, '#3b4045'), (0.4, '#7c848b'), (0.7, '#b8bfc4'), (1, '#e4e8ea')])
# bolt holes along the edge for an industrial plate
im = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8))
d = ImageDraw.Draw(im)
for x in range(120, W, 260):
    for y in (80, H - 80):
        d.ellipse([x - 22, y - 22, x + 22, y + 22], fill=(48, 52, 56))
        d.ellipse([x - 14, y - 14, x + 14, y + 14], fill=(150, 156, 160))
save(light(np.asarray(im) / 255, 0.25, 0.2, 0.3), 'steel.jpg')

# 3 — aluminium window frames at dusk (window frames)
sky = ramp(yy / H, [(0, '#1f2b4a'), (0.45, '#5d6b8f'), (0.75, '#d99a6c'), (1, '#f0c48e')])
clouds = fbm(W, H, 21, bx=3, by=8, octaves=5)
sky = sky * (0.9 + 0.2 * clouds[..., None])
# distant skyline silhouette
sil = np.zeros((H, W))
r = np.random.default_rng(3)
x = 0
while x < W:
    bw = r.integers(60, 160)
    bh = r.integers(120, 360)
    sil[H - bh:, x:x + bw] = 1
    x += bw + r.integers(0, 30)
sky = sky * (1 - 0.82 * sil[..., None]) + np.array([0.09, 0.09, 0.12]) * 0.82 * sil[..., None]
# reflections on the glass: diagonal soft streak
refl = np.clip(1 - np.abs((xx / W * 0.8 + yy / H * 0.5) - 0.75) * 6, 0, 1) ** 2
sky = sky + 0.16 * refl[..., None]
im = Image.fromarray((np.clip(sky, 0, 1) * 255).astype(np.uint8))
d = ImageDraw.Draw(im)
frame = (34, 36, 40)
hi = (92, 96, 104)
for x0, x1 in ((0, 70), (W - 70, W), (W // 2 - 30, W // 2 + 30), (W // 4 - 16, W // 4 + 16), (3 * W // 4 - 16, 3 * W // 4 + 16)):
    d.rectangle([x0, 0, x1, H], fill=frame)
    d.line([x0 + 4, 0, x0 + 4, H], fill=hi, width=3)
for y0, y1 in ((0, 60), (H - 90, H), (H // 2 - 14, H // 2 + 14)):
    d.rectangle([0, y0, W, y1], fill=frame)
    d.line([0, y0 + 4, W, y0 + 4], fill=hi, width=3)
# handle
d.rounded_rectangle([W // 2 - 70, H // 2 - 90, W // 2 - 48, H // 2 + 10], radius=8, fill=(160, 164, 170))
save(np.asarray(im.filter(ImageFilter.GaussianBlur(0.6))) / 255, 'window.jpg')

# 4 — lime-wash plaster (finishing services)
c1 = fbm(W, H, 31, bx=3, by=2, octaves=6, gain=0.55)
c2 = fbm(W, H, 32, bx=12, by=8, octaves=4)
t = 0.5 + 0.55 * (c1 - 0.5) + 0.2 * (c2 - 0.5)
img = ramp(t, [(0, '#a5745a'), (0.4, '#c29072'), (0.7, '#d8b08f'), (1, '#ead0b4')])
save(light(img, 0.7, 0.2, 0.3), 'limewash.jpg')
print('ok')
