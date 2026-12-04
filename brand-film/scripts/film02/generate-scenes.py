#!/usr/bin/env python3
"""
Film 02 — ORIGINAL "environment photographs" for the conceptual websites, built
from the film's own procedural materials (no stock photos, no AI images):
a kitchen island in Calacatta, a bathroom in Nero Marquina, a showroom with
standing slabs under spotlights, a flat lay of stone samples, a walnut kitchen
and a lime-washed living room. Perspective is done with real projective warps,
light with soft gradients, contact shadows and reflections.
Output: public/film02/scenes/<name>.jpg (1800 × 1200).
Run:    python3 scripts/film02/generate-scenes.py
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageEnhance

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PROD = os.path.join(ROOT, 'public/film02/products')
SEG = os.path.join(ROOT, 'public/film02/segments')
OUT = os.path.join(ROOT, 'public/film02/scenes')
os.makedirs(OUT, exist_ok=True)
W, H = 1800, 1200


def load(name, folder=PROD):
    return Image.open(os.path.join(folder, name)).convert('RGB')


def coeffs(src, dst):
    """Projective transform coefficients mapping dst quad → src quad (PIL convention)."""
    m = []
    for (x, y), (u, v) in zip(dst, src):
        m.append([x, y, 1, 0, 0, 0, -u * x, -u * y])
        m.append([0, 0, 0, x, y, 1, -v * x, -v * y])
    A = np.array(m, dtype=np.float64)
    B = np.array(src, dtype=np.float64).reshape(8)
    return np.linalg.solve(A, B).tolist()


def warp(img, quad, size=(W, H)):
    """Paste `img` into the quadrilateral `quad` (tl, tr, br, bl). Returns (layer, mask)."""
    w, h = img.size
    c = coeffs([(0, 0), (w, 0), (w, h), (0, h)], quad)
    layer = img.transform(size, Image.PERSPECTIVE, c, Image.BICUBIC)
    mask = Image.new('L', size, 0)
    ImageDraw.Draw(mask).polygon(quad, fill=255)
    return layer, mask.filter(ImageFilter.GaussianBlur(0.7))


def paste(canvas, img, quad):
    layer, mask = warp(img, quad, canvas.size)
    canvas.paste(layer, (0, 0), mask)


def grad(size, top, bottom, horizontal=False):
    w, h = size
    t = np.linspace(0, 1, w if horizontal else h)
    a = np.array(top, dtype=np.float64)
    b = np.array(bottom, dtype=np.float64)
    row = a[None] * (1 - t[:, None]) + b[None] * t[:, None]
    arr = np.broadcast_to(row[None] if horizontal else row[:, None], (h, w, 3))
    return Image.fromarray(arr.astype(np.uint8))


def shade(img, k):
    return ImageEnhance.Brightness(img).enhance(k)


def light_pool(canvas, cx, cy, rx, ry, strength=0.35, color=(255, 236, 205)):
    w, h = canvas.size
    yy, xx = np.mgrid[0:h, 0:w]
    d = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2
    g = np.exp(-d * 1.6)[..., None] * strength
    a = np.asarray(canvas, dtype=np.float64)
    a = a + (np.array(color) - a) * g * 0.6 + g * 40
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def vignette(canvas, k=0.45):
    w, h = canvas.size
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.hypot((xx - w / 2) / (w / 2), (yy - h / 2) / (h / 2))
    v = 1 - k * np.clip(d - 0.35, 0, None) ** 1.6
    a = np.asarray(canvas, dtype=np.float64) * v[..., None]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def shadow(canvas, poly, blur=30, opacity=0.6):
    m = Image.new('L', canvas.size, 0)
    ImageDraw.Draw(m).polygon(poly, fill=int(255 * opacity))
    m = m.filter(ImageFilter.GaussianBlur(blur))
    black = Image.new('RGB', canvas.size, (0, 0, 0))
    return Image.composite(black, canvas, m)


def grain(canvas, k=5, seed=1):
    a = np.asarray(canvas, dtype=np.float64)
    a = a + np.random.default_rng(seed).normal(0, k, a.shape[:2])[..., None]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def save(img, name):
    img.save(os.path.join(OUT, name), quality=90, optimize=True)
    print(name)


def plank_floor(size, base=(126, 92, 64), seed=3):
    w, h = size
    wood = load('walnut.jpg', SEG).resize((w, h))
    return ImageEnhance.Color(shade(wood, 1.15)).enhance(0.9)


# ───────────────────────── 1. kitchen island in Calacatta ─────────────────────────
def kitchen():
    c = grad((W, H), (214, 208, 198), (176, 168, 156))
    # back wall with a full-height slab backsplash (bookmatched calacatta)
    slab = load('calacatta-oro-wide.jpg')
    paste(c, slab.crop((200, 100, 2200, 1100)), [(250, 230), (1550, 230), (1550, 640), (250, 640)])
    # upper shelf line + window light on the wall
    c = light_pool(c, 1300, 300, 700, 420, 0.4)
    d = ImageDraw.Draw(c)
    d.rectangle([250, 222, 1550, 232], fill=(60, 54, 48))
    # back counter (dark cabinets)
    d.rectangle([250, 640, 1550, 700], fill=(232, 228, 220))
    d.rectangle([250, 700, 1550, 900], fill=(46, 44, 42))
    for x in range(250, 1550, 216):
        d.line([x, 704, x, 896], fill=(30, 29, 28), width=3)
    # floor
    floor = plank_floor((W, 520))
    paste(c, floor, [(-400, 900), (2200, 900), (3000, 1200), (-1200, 1200)])
    c = shadow(c, [(250, 896), (1550, 896), (1600, 930), (200, 930)], 18, 0.5)
    # island: top slab in perspective + waterfall side
    top = load('calacatta-oro-wide.jpg').crop((400, 300, 2000, 1000))
    c = shadow(c, [(280, 1110), (1520, 1110), (1620, 1190), (180, 1190)], 40, 0.55)
    paste(c, top, [(330, 800), (1470, 800), (1610, 900), (190, 900)])
    side = shade(load('calacatta-oro-wide.jpg').crop((600, 0, 2200, 500)), 0.86)
    paste(c, side, [(190, 900), (1610, 900), (1610, 940), (190, 940)])
    front = shade(load('calacatta-oro.jpg').crop((0, 300, 1400, 1100)), 0.8)
    paste(c, front, [(190, 940), (1610, 940), (1610, 1160), (190, 1160)])
    # pendant lights
    d = ImageDraw.Draw(c)
    for x in (560, 900, 1240):
        d.line([x, 0, x, 380], fill=(40, 38, 36), width=3)
        d.ellipse([x - 70, 380, x + 70, 450], fill=(38, 36, 34))
        d.pieslice([x - 70, 380, x + 70, 450], 0, 180, fill=(250, 226, 180))
        c = light_pool(c, x, 520, 260, 300, 0.25)
        d = ImageDraw.Draw(c)
    # objects: bowl + vase
    d.ellipse([1100, 808, 1260, 842], fill=(236, 232, 224))
    d.ellipse([1110, 792, 1250, 830], fill=(248, 246, 240))
    d.rounded_rectangle([480, 700, 530, 808], radius=20, fill=(70, 66, 60))
    d.line([505, 700, 470, 600], fill=(86, 110, 80), width=4)
    d.line([505, 700, 540, 590], fill=(86, 110, 80), width=4)
    c = vignette(grain(c.filter(ImageFilter.GaussianBlur(0.4)), 4), 0.5)
    save(c, 'kitchen-calacatta.jpg')


# ───────────────────────── 2. bathroom in Nero Marquina ─────────────────────────
def bathroom():
    nero = load('nero-marquina-wide.jpg')
    c = nero.resize((W, int(W * 0.5))).crop((0, 0, W, H // 2 + 200)).resize((W, H))
    c = shade(c, 0.9)
    d = ImageDraw.Draw(c)
    # mirror with back light
    c = light_pool(c, 900, 380, 520, 360, 0.45, (255, 228, 190))
    d = ImageDraw.Draw(c)
    d.rounded_rectangle([600, 130, 1200, 640], radius=300, fill=(54, 58, 64))
    mir = grad((600, 510), (92, 98, 108), (40, 42, 48))
    m = Image.new('L', (600, 510), 0)
    ImageDraw.Draw(m).rounded_rectangle([6, 6, 594, 504], radius=294, fill=255)
    c.paste(mir, (600, 130), m)
    # floating vanity in walnut + white counter + vessel sink
    c = shadow(c, [(420, 900), (1380, 900), (1420, 990), (380, 990)], 30, 0.6)
    wood = load('walnut.jpg', SEG).resize((960, 220))
    c.paste(wood, (420, 720))
    d = ImageDraw.Draw(c)
    d.rectangle([410, 700, 1390, 730], fill=(236, 232, 226))
    d.ellipse([760, 650, 1040, 720], fill=(246, 244, 240))
    d.ellipse([780, 660, 1020, 700], fill=(220, 216, 210))
    d.rectangle([892, 560, 906, 668], fill=(190, 160, 110))
    d.rectangle([892, 560, 960, 574], fill=(190, 160, 110))
    # floor
    floor = shade(load('cimento-urbano-wide.jpg'), 0.7)
    paste(c, floor, [(-300, 1000), (2100, 1000), (2600, 1200), (-800, 1200)])
    c = vignette(grain(c, 4), 0.55)
    save(c, 'bathroom-nero.jpg')


# ───────────────────────── 3. showroom with standing slabs ─────────────────────────
def showroom():
    c = grad((W, H), (34, 32, 30), (18, 17, 16))
    floor = shade(load('cimento-urbano-wide.jpg'), 0.55)
    paste(c, floor, [(-600, 820), (2400, 820), (3600, 1200), (-1800, 1200)])
    slabs = ['taj-mahal', 'calacatta-oro', 'nero-marquina', 'azul-macaubas', 'verde-alpi']
    xs = [150, 470, 790, 1110, 1430]
    for i, (sid, x) in enumerate(zip(slabs, xs)):
        img = load(f'{sid}.jpg').crop((0, 0, 1000, 1400))
        top = 150 + abs(i - 2) * 20
        bot = 830 + abs(i - 2) * 6
        wv = 250
        skew = (i - 2) * 18
        c = light_pool(c, x + wv / 2, top + 120, 240, 520, 0.55, (255, 232, 196))
        quad = [(x + skew, top), (x + wv + skew, top + 6), (x + wv, bot), (x, bot)]
        paste(c, img, quad)
        # reflection on the polished floor
        refl = shade(img.transpose(Image.FLIP_TOP_BOTTOM), 0.35)
        rl, rm = warp(refl, [(x, bot + 4), (x + wv, bot + 4), (x + wv + skew * 0.3, bot + 220), (x + skew * 0.3, bot + 220)], c.size)
        rm = ImageChops.multiply(rm, grad(c.size, (255, 255, 255), (0, 0, 0)).convert('L').point(lambda v: max(0, v - 120) * 1.6))
        c.paste(rl, (0, 0), rm.point(lambda v: int(v * 0.5)))
        # easel foot
        d = ImageDraw.Draw(c)
        d.rectangle([x - 10, bot, x + wv + 10, bot + 10], fill=(28, 27, 26))
    # spot fixtures on the ceiling track
    d = ImageDraw.Draw(c)
    d.rectangle([0, 40, W, 50], fill=(14, 14, 14))
    for x in xs:
        d.rounded_rectangle([x + 105, 50, x + 145, 96], radius=10, fill=(24, 24, 24))
        d.ellipse([x + 108, 86, x + 142, 102], fill=(255, 240, 210))
    c = vignette(grain(c, 5), 0.6)
    save(c, 'showroom.jpg')


# ───────────────────────── 4. flat lay of samples ─────────────────────────
def samples():
    linen = grad((W, H), (222, 214, 202), (204, 194, 180))
    a = np.asarray(linen, dtype=np.float64)
    r = np.random.default_rng(7)
    a += (r.normal(0, 1, (H, W)) * 3 + np.sin(np.arange(W) / 1.3)[None] * 1.5)[..., None]
    c = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    ids = ['calacatta-oro', 'taj-mahal', 'nero-marquina', 'branco-itaunas', 'verde-alpi', 'travertino-romano', 'azul-macaubas', 'terrazzo-bianco', 'preto-sao-gabriel']
    S = 330
    for i, sid in enumerate(ids):
        col, row = i % 3, i // 3
        cx = 470 + col * 430 + r.uniform(-20, 20)
        cy = 230 + row * 370 + r.uniform(-14, 14)
        ang = r.uniform(-7, 7)
        tile = load(f'{sid}.jpg').resize((S, S))
        m = Image.new('L', (S, S), 0)
        ImageDraw.Draw(m).rounded_rectangle([0, 0, S - 1, S - 1], radius=14, fill=255)
        t = tile.rotate(ang, expand=True, resample=Image.BICUBIC)
        mm = m.rotate(ang, expand=True, resample=Image.BICUBIC)
        sh = Image.new('L', c.size, 0)
        sh.paste(mm, (int(cx - t.width / 2 + 16), int(cy - t.height / 2 + 22)))
        c = Image.composite(Image.new('RGB', c.size, (60, 50, 40)), c, sh.filter(ImageFilter.GaussianBlur(18)).point(lambda v: int(v * 0.45)))
        c.paste(t, (int(cx - t.width / 2), int(cy - t.height / 2)), mm)
    # a pencil and a tag
    d = ImageDraw.Draw(c)
    d.rounded_rectangle([1600, 300, 1640, 900], radius=8, fill=(36, 34, 32))
    d.polygon([(1600, 900), (1640, 900), (1620, 950)], fill=(210, 190, 160))
    c = light_pool(c, 600, 300, 900, 700, 0.25)
    c = vignette(grain(c, 3), 0.4)
    save(c, 'samples.jpg')


# ───────────────────────── 5. walnut kitchen (furniture) ─────────────────────────
def walnut_kitchen():
    c = grad((W, H), (226, 220, 210), (196, 188, 176))
    c = light_pool(c, 400, 250, 800, 500, 0.4)
    wood = load('walnut.jpg', SEG)
    d = ImageDraw.Draw(c)
    # tall walnut cabinets wall
    for i in range(6):
        x0 = 120 + i * 260
        panel = wood.crop((i * 200, 0, i * 200 + 500, 1000)).resize((250, 760))
        c.paste(panel, (x0, 120))
        d = ImageDraw.Draw(c)
        d.rectangle([x0 + 112, 420, x0 + 118, 560], fill=(196, 170, 120))
    # niche with stone backsplash
    paste(c, load('taj-mahal-wide.jpg').crop((0, 300, 2400, 900)), [(380, 520), (1400, 520), (1400, 700), (380, 700)])
    d.rectangle([380, 700, 1400, 730], fill=(232, 224, 210))
    # floor + shadow
    floor = shade(load('cimento-urbano-wide.jpg'), 0.95)
    paste(c, floor, [(-500, 880), (2300, 880), (3200, 1200), (-1400, 1200)])
    c = shadow(c, [(120, 876), (1680, 876), (1760, 940), (60, 940)], 22, 0.5)
    # dining table + chairs silhouettes in front
    d = ImageDraw.Draw(c)
    d.rectangle([520, 930, 1280, 960], fill=(70, 46, 30))
    d.rectangle([560, 960, 590, 1180], fill=(60, 40, 26))
    d.rectangle([1210, 960, 1240, 1180], fill=(60, 40, 26))
    c = vignette(grain(c, 4), 0.45)
    save(c, 'kitchen-walnut.jpg')


# ───────────────────────── 6. lime-washed room (finishing services) ─────────────────────────
def room():
    lime = load('limewash.jpg', SEG).resize((W, H))
    c = lime.copy()
    left = shade(lime, 0.78)
    paste(c, left, [(0, 0), (420, 120), (420, 860), (0, 1000)])
    # window light patch on the wall
    c = light_pool(c, 1150, 420, 380, 300, 0.5, (255, 238, 210))
    d = ImageDraw.Draw(c)
    for k in range(3):
        c = light_pool(c, 1030 + k * 120, 440, 46, 190, 0.35, (255, 242, 220))
    # floor
    floor = plank_floor((W, 600))
    paste(c, shade(floor, 1.2), [(420, 860), (W, 860), (W + 600, H), (-200, H)])
    paste(c, shade(floor, 1.0), [(0, 1000), (420, 860), (-200, H), (0, H)])
    # sofa + plant
    c = shadow(c, [(760, 1000), (1500, 1000), (1540, 1050), (720, 1050)], 20, 0.5)
    d = ImageDraw.Draw(c)
    d.rounded_rectangle([760, 820, 1500, 1010], radius=40, fill=(222, 214, 200))
    d.rounded_rectangle([760, 760, 1500, 860], radius=40, fill=(210, 200, 184))
    d.rounded_rectangle([540, 880, 640, 1010], radius=16, fill=(160, 120, 92))
    for a in range(-60, 61, 20):
        d.line([590, 880, 590 + a * 2.2, 700 + abs(a)], fill=(70, 96, 68), width=6)
    c = vignette(grain(c, 4), 0.4)
    save(c, 'room-limewash.jpg')


kitchen()
bathroom()
showroom()
samples()
walnut_kitchen()
room()
