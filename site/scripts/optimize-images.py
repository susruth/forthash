#!/usr/bin/env python3
"""Generate responsive WebP + JPEG variants of the brand engravings into public/img/eng/.
Run from site/:  python3 scripts/optimize-images.py     (needs Pillow)
Originals in public/brand/ are never modified. Re-run whenever an engraving changes."""
from pathlib import Path
from PIL import Image

SRC = Path('public/brand/Imagery/engravings')
OUT = Path('public/img/eng')
WIDTHS = [480, 800, 1200]
OUT.mkdir(parents=True, exist_ok=True)

def save(im, path, **kw):
    im.save(path, **kw)
    print(f'{path.name:34} {path.stat().st_size/1024:6.0f} KB')

for src in sorted(SRC.glob('*-cobalt.jpg')):
    name = src.stem
    base = Image.open(src).convert('RGB')
    for w in WIDTHS:
        if w > base.width: w = base.width  # never upscale
        im = base.resize((w, round(base.height * w / base.width)), Image.LANCZOS)
        save(im, OUT / f'{name}-{w}.webp', quality=68, method=6)
        save(im, OUT / f'{name}-{w}.jpg', quality=70, optimize=True, progressive=True)

# greyscale sources for the dither canvas: it samples at glyph-cell resolution, so 800px is plenty
for src in sorted(SRC.glob('*-gray.jpg')):
    base = Image.open(src).convert('L')
    w = min(800, base.width)
    im = base.resize((w, round(base.height * w / base.width)), Image.LANCZOS)
    save(im, OUT / f'{src.stem}-{w}.webp', quality=70, method=6)
