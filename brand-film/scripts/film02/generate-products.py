#!/usr/bin/env python3
"""
Film 02 — ORIGINAL product imagery for the fictional catalogue (no stock photos,
no third-party images): natural stones, porcelain and tiles synthesised from
layered noise + domain warping (the same way stone veins form: folded layers).
Output: public/film02/products/<id>.jpg (1400 px squares) and <id>-wide.jpg.
Run:    python3 scripts/film02/generate-products.py
"""
import os
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'public/film02/products')
os.makedirs(OUT, exist_ok=True)


def rnd(seed):
    return np.random.default_rng(seed)


def resize(a, w, h):
    im = Image.fromarray(a.astype(np.float32), mode='F')
    return np.asarray(im.resize((w, h), Image.BICUBIC), dtype=np.float64)


def fbm(w, h, seed, base=4, octaves=7, gain=0.5, aspect=1.0):
    r = rnd(seed)
    out = np.zeros((h, w))
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        n = base * 2 ** o
        g = r.random((max(2, int(n * h / w * aspect)) + 3, n + 3))
        out += resize(g, w + int(w * 3 / n), h + int(h * 3 / max(2, int(n * h / w * aspect))))[:h, :w] * amp
        tot += amp
        amp *= gain
    out /= tot
    return (out - out.min()) / (out.max() - out.min() + 1e-9)


def sample(a, x, y):
    h, w = a.shape
    x = np.clip(x, 0, w - 1.001)
    y = np.clip(y, 0, h - 1.001)
    x0 = x.astype(int)
    y0 = y.astype(int)
    fx = x - x0
    fy = y - y0
    return (a[y0, x0] * (1 - fx) * (1 - fy) + a[y0, x0 + 1] * fx * (1 - fy) + a[y0 + 1, x0] * (1 - fx) * fy + a[y0 + 1, x0 + 1] * fx * fy)


def hex2(c):
    c = c.lstrip('#')
    return np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float64) / 255


def mix(a, b, t):
    return a * (1 - t[..., None]) + b * t[..., None]


def save(img, name, w=None):
    img = np.clip(img, 0, 1)
    im = Image.fromarray((img * 255).astype(np.uint8))
    im.save(os.path.join(OUT, name), quality=90, optimize=True)


def veins(w, h, seed, freq=3.0, angle=0.6, warp=0.9, sharp=18, layers=2):
    """Folded-layer veins: long flowing lines along a dominant direction, bent by
    low-frequency turbulence (sedimentary layers folded under pressure)."""
    yy, xx = np.mgrid[0:h, 0:w] / max(w, h)
    t1 = fbm(w, h, seed, base=2, octaves=5, gain=0.55)
    t2 = fbm(w, h, seed + 7, base=6, octaves=5, gain=0.5)
    acc = np.zeros((h, w))
    for k in range(layers):
        a = angle + k * 0.22
        proj = xx * np.cos(a) + yy * np.sin(a)
        t = proj * freq * (1 + 0.45 * k) + (t1 - 0.5) * warp * 1.6 + (t2 - 0.5) * warp * 0.35
        v = np.abs(np.sin(t * np.pi + k * 1.7))
        width = 0.6 + 0.8 * fbm(w, h, seed + 13 + k, base=3, octaves=3)
        line = np.exp(-(v ** 2) * sharp * (1 + k * 1.8) / width)
        acc = np.maximum(acc, line * (1 - 0.4 * k))
    return acc


def marble(w, h, seed, base, cloud, vein, vein2=None, freq=2.4, angle=0.7, warp=1.0, sharp=16, density=1.0):
    cl = fbm(w, h, seed + 11, base=2, octaves=6)
    img = mix(np.broadcast_to(hex2(base), (h, w, 3)).copy(), np.broadcast_to(hex2(cloud), (h, w, 3)), cl * 0.6)
    v = veins(w, h, seed, freq, angle, warp, sharp)
    # hairline veinlets that branch off the main ones
    fine = veins(w, h, seed + 3, freq * 2.6, angle + 0.35, warp * 1.2, sharp * 6, 1) * 0.5
    mask = np.clip(fbm(w, h, seed + 21, base=2, octaves=4) * 1.6 - 0.3, 0, 1)
    soft = np.asarray(Image.fromarray((v * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(w / 140)), dtype=np.float64) / 255
    vv = np.clip(v * (0.35 + 0.8 * mask) * density + fine * mask, 0, 1)
    img = mix(img, np.broadcast_to(hex2(cloud), (h, w, 3)) * 0.92, np.clip(soft * 0.45, 0, 1))
    img = mix(img, np.broadcast_to(hex2(vein), (h, w, 3)), vv * 0.9)
    if vein2:
        g = veins(w, h, seed + 5, freq * 0.7, angle - 0.15, warp, sharp * 0.7, 1) * mask
        img = mix(img, np.broadcast_to(hex2(vein2), (h, w, 3)), np.clip(g, 0, 1) * 0.65)
    grain = fbm(w, h, seed + 41, base=96, octaves=2) - 0.5
    img += grain[..., None] * 0.03
    return img


def granite(w, h, seed, base, minerals, scale=1.0):
    img = np.broadcast_to(hex2(base), (h, w, 3)).copy()
    img = mix(img, img * 0.85, fbm(w, h, seed, base=3, octaves=5) * 0.6)
    for i, (c, thr, b) in enumerate(minerals):
        n = fbm(w, h, seed + 100 + i, base=int(b * scale), octaves=2, gain=0.35)
        m = np.clip((n - thr) * 40, 0, 1)
        img = mix(img, np.broadcast_to(hex2(c), (h, w, 3)), m)
    sp = rnd(seed).random((h, w))
    img += ((sp > 0.996) * 0.25 - (sp < 0.004) * 0.15)[..., None]
    return img


def tiles(w, h, img_fn, kind, grout='#d9d3c9', n=6, seed=0):
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float64)
    out = np.zeros((h, w, 3))
    if kind == 'subway':
        th = h / (n * 1.0)
        tw = th * 3
        row = np.floor(yy / th)
        off = (row % 2) * tw / 2
        col = np.floor((xx + off) / tw)
        lx = (xx + off) - col * tw
        ly = yy - row * th
        g = 7
        inside = (lx > g / 2) & (lx < tw - g / 2) & (ly > g / 2) & (ly < th - g / 2)
        cid = (row * 31 + col * 17) % 9
        base = img_fn
        shade = 0.94 + 0.08 * ((cid / 9) - 0.5)
        # glazed bevel highlight
        bevel = np.clip(1 - np.minimum.reduce([lx, tw - lx, ly, th - ly]) / 14, 0, 1)
        out = base * shade[..., None] * (1 - 0.12 * bevel[..., None]) + 0.12 * (np.clip(1 - ly / 18, 0, 1)[..., None])
        out = np.where(inside[..., None], out, hex2(grout))
    elif kind == 'hex':
        s = w / (n * 1.73)
        q = (xx * np.sqrt(3) / 3 - yy / 3) / s
        r = yy * 2 / 3 / s
        x3, z3 = q, r
        y3 = -x3 - z3
        rx, ry, rz = np.round(x3), np.round(y3), np.round(z3)
        dx, dy, dz = np.abs(rx - x3), np.abs(ry - y3), np.abs(rz - z3)
        cx = np.where((dx > dy) & (dx > dz), -ry - rz, rx)
        cz = np.where(~((dx > dy) & (dx > dz)) & ~(dy > dz), -rx - ry, rz)
        d = np.maximum.reduce([np.abs(cx - x3), np.abs(-cx - cz - y3), np.abs(cz - z3)])
        cid = (cx * 13 + cz * 7) % 5
        base = img_fn * (0.9 + 0.05 * cid[..., None])
        inside = d < 0.47
        out = np.where(inside[..., None], base * (1 - 0.15 * np.clip((d - 0.38) / 0.09, 0, 1))[..., None], hex2(grout))
    return out


def light(img, k=0.18):
    h, w, _ = img.shape
    yy, xx = np.mgrid[0:h, 0:w] / max(h, w)
    g = 1 + k * (0.6 - np.hypot(xx - 0.3, yy - 0.25))
    return img * g[..., None]


W = 1400
P = {}
P['calacatta-oro'] = lambda w, h: marble(w, h, 11, '#f3f0ea', '#e4dfd6', '#8c8579', vein2='#c4a46a', freq=1.6, angle=0.9, warp=1.1, sharp=12)
P['nero-marquina'] = lambda w, h: marble(w, h, 23, '#141416', '#232327', '#e9e6df', freq=2.2, angle=0.5, warp=1.2, sharp=22, density=1.1)
P['verde-alpi'] = lambda w, h: marble(w, h, 37, '#16312a', '#2b5246', '#d8e3da', vein2='#0b1a16', freq=2.8, angle=1.1, warp=1.4, sharp=20)
P['taj-mahal'] = lambda w, h: marble(w, h, 41, '#eadfcd', '#d9c7a8', '#b08d5b', freq=1.3, angle=0.3, warp=0.9, sharp=8, density=0.8)
P['azul-macaubas'] = lambda w, h: marble(w, h, 53, '#2c5a86', '#4d86b5', '#e7eef4', vein2='#173a5c', freq=2.0, angle=1.3, warp=1.6, sharp=10)
P['branco-itaunas'] = lambda w, h: granite(w, h, 61, '#e8e6e1', [('#c9c4bb', 0.6, 160), ('#8f8a84', 0.7, 220), ('#3a3835', 0.76, 260), ('#1d1c1b', 0.8, 300)])
P['preto-sao-gabriel'] = lambda w, h: granite(w, h, 67, '#111113', [('#232326', 0.52, 220), ('#3e3e43', 0.7, 260), ('#77777d', 0.8, 300)])
P['cimento-urbano'] = lambda w, h: (lambda c: np.broadcast_to(hex2('#8d8b87'), (h, w, 3)) * (0.8 + 0.35 * c[..., None]))(fbm(w, h, 71, base=3, octaves=8, gain=0.58))
P['travertino-romano'] = lambda w, h: (lambda b, p: mix(np.broadcast_to(hex2('#d9c6a5'), (h, w, 3)) * (0.8 + 0.32 * b[..., None]), np.broadcast_to(hex2('#a9916c'), (h, w, 3)), np.clip((p - 0.8) * 9, 0, 1) * 0.8))(fbm(w, h, 81, base=2, octaves=6, aspect=0.12), fbm(w, h, 83, base=40, octaves=3, aspect=0.4))
P['terrazzo-bianco'] = lambda w, h: granite(w, h, 91, '#ecebe7', [('#c9c2b6', 0.64, 34), ('#7d7b77', 0.74, 40), ('#b78f6a', 0.78, 38), ('#3b3a38', 0.82, 46), ('#d7d2c8', 0.6, 90)], scale=1)

for k, fn in P.items():
    img = fn(W, W)
    if k == 'travertino-romano':  # vein-cut travertine: horizontal bedding
        img = np.ascontiguousarray(np.rot90(img))
    img = light(img)
    save(img, f'{k}.jpg')
    wide = fn(2400, 1200) if k != 'travertino-romano' else np.ascontiguousarray(np.rot90(fn(1200, 2400)))
    wide = light(wide, 0.12)
    save(wide, f'{k}-wide.jpg')
    print(k)

# glazed tiles (pattern products)
sal = np.broadcast_to(hex2('#7f9a86'), (W, W, 3)) * (0.92 + 0.1 * fbm(W, W, 101, base=6, octaves=4)[..., None])
save(light(tiles(W, W, sal, 'subway', grout='#e9e6df', n=9)), 'metro-salvia.jpg')
from PIL import ImageDraw
ter = np.broadcast_to(hex2('#b8653f'), (W, W, 3)) * (0.85 + 0.25 * fbm(W, W, 103, base=8, octaves=4)[..., None])
m = Image.new('L', (W, W), 0)
dr = ImageDraw.Draw(m)
R = W / 7.2
hw = np.sqrt(3) * R
for row in range(-1, 9):
    for col in range(-1, 9):
        cx = col * hw + (row % 2) * hw / 2
        cy = row * R * 1.5
        pts = [(cx + (R - 5) * np.cos(np.pi / 6 + i * np.pi / 3), cy + (R - 5) * np.sin(np.pi / 6 + i * np.pi / 3)) for i in range(6)]
        shade = int(200 + 55 * ((row * 7 + col * 3) % 5) / 4)
        dr.polygon(pts, fill=shade)
mm = np.asarray(m, dtype=np.float64) / 255
hexi = np.where((mm > 0)[..., None], ter * (0.75 + 0.3 * mm[..., None]), hex2('#d6cfc3') * (0.95 + 0.05 * fbm(W, W, 107, base=40, octaves=2)[..., None]))
save(light(hexi), 'hexagono-terracota.jpg')
print('tiles')

# high-resolution plate for the macro shot (scene 10): same pattern, 2× pixels
macro = light(P['calacatta-oro'](2800, 2800))
save(macro, 'calacatta-oro-macro.jpg')
print('macro')
