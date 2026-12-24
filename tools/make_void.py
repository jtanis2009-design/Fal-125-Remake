"""World 10: what is left of old enemies. Takes finished pictures from img/, takes the colour out, and lets parts of them fall apart into squares.
Run AFTER make_sprites.py and make_taken.py:  python3 tools/make_void.py"""
import os, random, re
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); IMG = os.path.join(ROOT, 'img')
def load(k): return Image.open(os.path.join(IMG, k + '.webp')).convert('RGBA')
def white(im):   # nearly white, dark edges stay as thin grey lines
    px = im.load(); o = Image.new('RGBA', im.size); q = o.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a > 90: l = (r * 3 + g * 5 + b * 2) / 2550; v = round((74 if l < .13 else 188 + 66 * min(1, l * 1.35)) / 6) * 6; q[x, y] = (v, v, min(255, v + 4), 255)
    return o
def eat(im, seed, B, hole=True, much=.5):
    r = random.Random(seed); w, h = im.size; px = im.load(); cx, cy = w * r.uniform(.42, .6), h * r.uniform(.24, .4); R = min(w, h) * .17; side = r.choice([-1, 1])
    for by in range(0, h, B):
        for bx in range(0, w, B):
            u, v = bx / w - .5, by / h; gone = max(0, v - (1 - much * .62)) * 2.6 + max(0, u * side - .16) * 2.1; d = (((bx - cx) / 1.0) ** 2 + ((by - cy) / 1.15) ** 2) ** .5
            hol = hole and d < R + r.uniform(-B, B)
            if hol or r.random() < gone:
                for y in range(by, min(h, by + B)):
                    for x in range(bx, min(w, bx + B)): px[x, y] = (0, 0, 0, 0)
    bits = []   # crumbs that fly away
    out = Image.new('RGBA', (w + 14 * B, h + 6 * B)); out.paste(im, (7 * B, 6 * B)); p = out.load()
    for _ in range(26):
        x, y = 7 * B + int(w * (.5 + side * r.uniform(.3, .62)) // B * B), int((h * r.uniform(.05, 1)) // B * B) + 2 * B
        for yy in range(y, min(out.height, y + B)):
            for xx in range(x, min(out.width, x + B)):
                if xx >= 0 and p[xx, yy][3] == 0: p[xx, yy] = (232, 232, 238, 255)
    return out.crop(out.getbbox())
def save(im, k): im.save(os.path.join(IMG, k + '.webp'), lossless=True); print(k, im.size)
for i, (k, src, much) in enumerate([('v_guard', 'riot', .5), ('v_hound', 'hound', .45), ('v_neighbor', 'neighbor', .5), ('v_singer', 'singer', .55), ('v_scribe', 'scribe', .5), ('v_hiker', 't_hiker', .5), ('v_warden', 'warden', .3), ('v_host', 'thehost', .3), ('v_fal', 'fal125', .3)]):
    im = load(src); save(eat(white(im), 100 + i, max(4, im.height // 46), True, much), k)
# Nobody: only a chalk line where somebody stood. Taken from Snavo, who was the first one they ever contained.
im = load('snavo'); a = im.getchannel('A').point(lambda v: 255 if v > 90 else 0); from PIL import ImageFilter, ImageChops
B = max(3, im.height // 70); big = a.filter(ImageFilter.MaxFilter(B * 2 + 1)); line = ImageChops.subtract(big, a); o = Image.new('RGBA', im.size); o.paste((236, 236, 242, 255), (0, 0), line); fill = Image.new('RGBA', im.size, (0, 0, 0, 0)); fill.paste((236, 236, 242, 26), (0, 0), a); save(Image.alpha_composite(fill, o), 'nobody')
Image.new('RGBA', (120, 160)).save(os.path.join(IMG, 'noone.webp'), lossless=True)
# The Forgotten: a wall of everybody whose name nobody says any more
keys = [k for k in re.findall(r"'(\w+)'", re.search(r'const ORDER = \[(.*?)\]', open(os.path.join(ROOT, 'js', 'data.js')).read()).group(1)) if k not in ('fuja', 'radiant', 'void')]
r = random.Random(54); W, H = 1000, 620; c = Image.new('RGBA', (W, H)); pick = r.sample(keys, 26)
for i, k in enumerate(pick):
    m = white(load(k)); s = r.uniform(170, 215) + (i / 26) * 60; m = m.resize((max(1, round(m.width * s / m.height)), round(s)), Image.NEAREST); row = i / 26; x = round(W * (.08 + .84 * ((i * 7) % 13) / 12) - m.width / 2); y = round(H * (.16 + row * .52)); lay = Image.new('RGBA', c.size); lay.paste(m, (x, y), m); c = Image.alpha_composite(c, lay)
save(eat(c, 9, 9, False, .42), 'v_all')
