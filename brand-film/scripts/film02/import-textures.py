#!/usr/bin/env python3
"""
Film 02 — REAL stone photographs for the catalogue (replaces the procedural
product images). Sources:
  • ambientCG (https://ambientcg.com) photo-scanned materials, licence CC0 1.0
    (public domain, commercial use allowed, no attribution required);
  • scripts/film02/ref/taj-mahal.webp — reference slab photo supplied by the client.
Output: public/film02/products/<id>.jpg (1400²) and <id>-wide.jpg (2400×1200),
plus calacatta-oro-macro.jpg (the macro plate of scene 12).
Run: python3 scripts/film02/import-textures.py   (needs curl + network access to ambientcg.com)
"""
import io, os, subprocess, zipfile
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'public/film02/products')
CACHE = os.path.join(ROOT, 'out/acg-cache')
os.makedirs(CACHE, exist_ok=True)

# product id → (ambientCG asset, resolution, tweaks)
MAP = {
    'calacatta-oro': ('Marble001', '4K', {}),          # shown as "Branco Carrara"
    'nero-marquina': ('Marble017', '4K', {}),
    'verde-alpi': ('Marble009', '2K', {}),             # shown as "Verde Guatemala"
    'azul-macaubas': ('Marble012', '4K', {'sat': 0.55, 'warm': 0.04}),  # shown as "Super White"
    'branco-itaunas': ('Granite002A', '2K', {}),       # shown as "Cinza Andorinha"
    'preto-sao-gabriel': ('Granite001B', '2K', {}),    # shown as "Rosa Iracema"
    'travertino-romano': ('Travertine001', '2K', {}),
    'cimento-urbano': ('Concrete034', '2K', {}),
    'terrazzo-bianco': ('Terrazzo005', '2K', {}),
    'metro-salvia': ('Tiles032', '2K', {}),            # shown as "Metrô Verde"
}


def acg(asset, res):
    path = os.path.join(CACHE, f'{asset}_{res}.jpg')
    if not os.path.exists(path):
        z = subprocess.run(['curl', '-sfL', f'https://ambientcg.com/get?file={asset}_{res}-JPG.zip'], capture_output=True, check=True).stdout
        with zipfile.ZipFile(io.BytesIO(z)) as zf:
            name = [n for n in zf.namelist() if n.endswith('_Color.jpg')][0]
            open(path, 'wb').write(zf.read(name))
    return Image.open(path).convert('RGB')


def tweak(im, sat=1.0, warm=0.0, bright=1.0):
    if sat != 1.0:
        im = ImageEnhance.Color(im).enhance(sat)
    if warm:
        a = np.asarray(im, dtype=np.float64)
        a[..., 0] *= 1 + warm
        a[..., 2] *= 1 - warm
        im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    if bright != 1.0:
        im = ImageEnhance.Brightness(im).enhance(bright)
    return im


def wide_from_square(im):
    """2:1 plate: two tiles side by side (ambientCG textures are seamless)."""
    w, h = im.size
    big = Image.new('RGB', (w * 2, h))
    big.paste(im, (0, 0))
    big.paste(im, (w, 0))
    return big.crop((w // 2, h // 4, w // 2 + w, h // 4 + w // 2)).resize((2400, 1200), Image.LANCZOS)


def save(im, name):
    im.save(os.path.join(OUT, name), quality=92, optimize=True)
    print(name)


for pid, (asset, res, tw) in MAP.items():
    src = tweak(acg(asset, res), **tw)
    save(src.resize((1400, 1400), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 40, 2)), f'{pid}.jpg')
    if pid not in ('metro-salvia',):
        save(wide_from_square(src), f'{pid}-wide.jpg')

# Taj Mahal: the client's own slab photograph
taj = Image.open(os.path.join(ROOT, 'scripts/film02/ref/taj-mahal.webp')).convert('RGB')
w, h = taj.size
save(taj.crop(((w - h) // 2, 0, (w - h) // 2 + h, h)).resize((1400, 1400), Image.LANCZOS), 'taj-mahal.jpg')
save(taj.crop((0, (h - w // 2) // 2, w, (h - w // 2) // 2 + w // 2)).resize((2400, 1200), Image.LANCZOS), 'taj-mahal-wide.jpg')

# macro plate (scene 12): native 4K detail of the white marble, no upscaling
mac = acg('Marble001', '4K')
s = min(mac.size)
save(mac.crop((0, 0, s, s)).resize((2800, 2800), Image.LANCZOS), 'calacatta-oro-macro.jpg')
