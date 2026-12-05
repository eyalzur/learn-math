#!/usr/bin/env python3
"""Before/after sheet for the user: python3 contact-sheet.py <before_dir> <after_dir> <out.png> name1 name2 ...
Each name is a PNG in both folders (same file name). Top row before, bottom row after."""
import sys
from PIL import Image, ImageDraw
b, a, out, names = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
W, H = 360, 640
c = Image.new('RGB', (len(names) * (W + 10), H * 2 + 60), 'white'); d = ImageDraw.Draw(c)
for i, n in enumerate(names):
    c.paste(Image.open(f'{b}/{n}.png').convert('RGB').resize((W, H)), (i * (W + 10), 24))
    c.paste(Image.open(f'{a}/{n}.png').convert('RGB').resize((W, H)), (i * (W + 10), H + 56))
d.text((6, 4), 'BEFORE', fill='black'); d.text((6, H + 36), 'AFTER', fill='black')
c.save(out); print(out, c.size)
