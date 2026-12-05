#!/usr/bin/env python3
"""Gemini sprite on white -> trimmed transparent WebP for public/art (Kitchen Drift's icon.py method).
usage: python3 scripts/cutout.py in.jpg out.webp [max_px=384]
Difference from white: under 10 transparent, over 40 opaque, a ramp between; 3 px median on alpha; trim; pad 4%.
Only white connected to the border is removed, so white details inside the object stay.
Only the biggest object (plus bits within 6 px of it, CUTOUT_GAP=px to widen) is kept, so slivers of a neighbouring sheet cell drop out."""
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter
src, out = sys.argv[1], sys.argv[2]
mx = int(sys.argv[3]) if len(sys.argv) > 3 else 384
im = Image.open(src).convert('RGB')
diff = ImageChops.difference(im, Image.new('RGB', im.size, 'white')).convert('L')
alpha = diff.point(lambda d: 0 if d < 10 else 255 if d > 40 else int((d - 10) * 255 / 30)).filter(ImageFilter.MedianFilter(3))
# only white connected to the border is background: white petals and highlights inside the object stay opaque
bg = diff.point(lambda d: 255 if d < 40 else 0)
W, H = bg.size
for seed in [(0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1), (W // 2, 0), (W // 2, H - 1), (0, H // 2), (W - 1, H // 2)]:
    if bg.getpixel(seed) == 255: ImageDraw.floodfill(bg, seed, 128)
inside = bg.point(lambda v: 0 if v == 128 else 255).filter(ImageFilter.MinFilter(3))  # shrink so the soft edge ramp stays
alpha = ImageChops.lighter(alpha, inside)
rgba = im.convert('RGBA'); rgba.putalpha(alpha)
solid = alpha.point(lambda a: 255 if a > 24 else 0)
try:  # sheet cells can catch slivers of the neighbouring sprite: keep only blobs near the biggest one
    import numpy as np
    from scipy import ndimage
    m = np.array(solid) > 0
    lab, n = ndimage.label(ndimage.binary_dilation(m, iterations=int(__import__("os").environ.get("CUTOUT_GAP", "6"))))
    if n > 1:
        sizes = ndimage.sum(m, lab, range(1, n + 1))
        keep = lab == (int(np.argmax(sizes)) + 1)
        a = np.array(alpha); a[~keep] = 0
        alpha = Image.fromarray(a); rgba.putalpha(alpha)
        solid = alpha.point(lambda v: 255 if v > 24 else 0)
except ImportError:
    pass
box = solid.getbbox()
rgba = rgba.crop(box)
w, h = rgba.size; pad = int(max(w, h) * 0.04)
canvas = Image.new('RGBA', (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0)); canvas.paste(rgba, (pad, pad))
canvas.thumbnail((mx, mx), Image.LANCZOS)
canvas.save(out, 'WEBP', quality=88, method=6)
print(out, canvas.size)
