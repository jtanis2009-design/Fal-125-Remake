"""Reads the colours of every hero from img/ and writes js/palettes.js. A fusion keeps the sprite of the HEAD and gets these colours from the BODY.
Run after a hero gets a new sprite: python3 tools/make_palettes.py"""
import os, re, colorsys
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
keys = re.search(r"const ORDER = \[(.*?)\]", open(os.path.join(ROOT, 'js', 'data.js')).read()).group(1).replace("'", '').replace(' ', '').split(',')
N = 7; out = {}
for k in keys:
    im = Image.open(os.path.join(ROOT, 'img', k + '.webp')).convert('RGBA'); im.thumbnail((160, 160)); bins = [[] for _ in range(N)]
    for r, g, b, a in im.get_flattened_data():
        if a > 200:
            l = (.3 * r + .59 * g + .11 * b) / 255; bins[min(N - 1, int(l * N))].append((r, g, b))
    ramp = []
    for i, px in enumerate(bins):
        if len(px) < 12: ramp.append(None); continue
        # the most colourful half decides, so grey outlines do not wash everything out
        px.sort(key=lambda c: max(c) - min(c), reverse=True); px = px[:max(6, len(px) // 2)]
        ramp.append(tuple(sum(c[j] for c in px) / len(px) for j in range(3)))
    ramp[0] = (10, 7, 14)
    if ramp[-1] is None:
        last = next(c for c in reversed(ramp) if c); ramp[-1] = tuple(min(255, c * .45 + 150) for c in last)
    for i in range(N):
        if ramp[i] is None:
            a = max(j for j in range(i) if ramp[j]); b = min(j for j in range(i + 1, N) if ramp[j]); t = (i - a) / (b - a); ramp[i] = tuple(ramp[a][j] * (1 - t) + ramp[b][j] * t for j in range(3))
    out[k] = [[round(c[j] / 255, 2) for c in ramp] for j in range(3)]
open(os.path.join(ROOT, 'js', 'palettes.js'), 'w').write('/* made by tools/make_palettes.py: from dark to light, [red, green, blue] */\nconst PALETTE = {\n' + ',\n'.join(f"  {k}:{str(v).replace(' ', '')}" for k, v in out.items()) + '\n};\n')

"""POSE_FIT: attack and knocked-out pictures were drawn in other sizes than the normal one. This makes the body as big as it was."""
import math
def body(f):
    im = Image.open(f).convert('RGBA'); a = im.getchannel('A').histogram(); return sum(a[90:]) / im.height ** 2
fit = {}
for k in keys:
    base = body(os.path.join(ROOT, 'img', k + '.webp'))
    for q in ('_atk', '_ko'):
        f = os.path.join(ROOT, 'img', k + q + '.webp')
        if os.path.exists(f):
            v = min(1.22, max(.68, math.sqrt(base / body(f))))
            if abs(v - 1) > .05: fit[k + q] = round(v, 2)
with open(os.path.join(ROOT, 'js', 'palettes.js'), 'a') as o: o.write('const POSE_FIT = ' + repr(fit).replace("'", '"') + ';\n')
print(len(fit), 'poses get another size')
