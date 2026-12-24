"""World 9. 1) The Carrier: a sprite made out of the author's own little creature (Story-Oc, drawings/mushroom-sheet.webp, saved here as art/drawings/carrier.webp: never delete it).
2) The Taken: people from other worlds with mushrooms growing out of them. 3) Mother Mushroom, second half (mother_2): the thing that comes out of the shell. 4) cap.webp and cap_big.webp: the mushroom that grows on YOUR team.
python3 tools/make_taken.py   (writes img/)"""
import os, math, random
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); IMG = os.path.join(ROOT, 'img'); K = (14, 8, 12, 255)
def out(im, k): im = im.crop(im.getchannel('A').getbbox()); im.resize((im.width * 4, im.height * 4), Image.NEAREST).save(os.path.join(IMG, k + '.webp'), lossless=True, method=6)
def small(k):   # back to one pixel per pixel
    im = Image.open(os.path.join(IMG, k + '.webp')).convert('RGBA'); return im.resize((im.width // 4, im.height // 4), Image.NEAREST)
def cap(d, x, y, r, lean=0, pal=((150, 62, 30), (196, 92, 44), (110, 40, 22)), eye=0):   # one mushroom, its foot at x, y
    h = r * 1.7; tx = x + lean * r; w = max(1, r * .34)
    d.polygon([(x - w - 1, y + 1), (x + w + 1, y + 1), (tx + w + 1, y - h), (tx - w - 1, y - h)], fill=K); d.polygon([(x - w, y), (x + w, y), (tx + w, y - h), (tx - w, y - h)], fill=(226, 206, 180, 255))
    d.pieslice((tx - r - 1, y - h - r - 1, tx + r + 1, y - h + r + 1), 180, 360, fill=K); d.rectangle((tx - r - 1, y - h - 1, tx + r + 1, y - h + 1), fill=K); d.pieslice((tx - r, y - h - r, tx + r, y - h + r), 180, 360, fill=pal[0] + (255,)); d.arc((tx - r + 1, y - h - r + 1, tx + r - 1, y - h + r - 1), 190, 300, fill=pal[1] + (255,), width=max(1, round(r / 5)))
    for i in range(3 if r > 4 else 1):
        a = math.pi * (1.22 + i * .28); q = r * .6; sx, sy, s = tx + math.cos(a) * q, y - h + math.sin(a) * q, max(1, r / 6); d.ellipse((sx - s, sy - s, sx + s, sy + s), fill=(255, 60, 50, 255) if eye else (240, 214, 190, 255))
        if eye and r > 9: d.ellipse((sx - s * .4, sy - s * .4, sx + s * .4, sy + s * .4), fill=K)
def taken(src, key, seed, n, tint=(120, 92, 74)):
    im = small(src); pad = 14; b = Image.new('RGBA', (im.width + pad * 2, im.height + pad), (0, 0, 0, 0)); b.paste(im, (pad, pad), im); a = b.getchannel('A'); g = ImageEnhance.Color(b.convert('RGB')).enhance(.45); g = Image.blend(g, Image.new('RGB', g.size, tint), .2); b = Image.merge('RGBA', (*g.split(), a)); d = ImageDraw.Draw(b); r = random.Random(seed); px = a.load()
    for i in range(n):
        x = r.randint(pad + 6, b.width - pad - 7); ys = [y for y in range(b.height) if px[x, y] > 100]
        if not ys: continue
        top = i < n * .62; y = ys[0] + r.randint(2, 6) if top else r.choice(ys[len(ys) // 4:]); cap(d, x, y, r.choice([3, 4, 5, 6, 8]) if top else r.choice([2, 3, 4]), (x - b.width / 2) / b.width * 1.5, eye=1 if r.random() < .5 else 0)
    # white threads that go down into the ground
    for i in range(5): x = r.randint(b.width // 4, b.width * 3 // 4); d.line((x, b.height - r.randint(10, 24), x + r.randint(-5, 5), b.height), fill=(236, 226, 214, 255), width=1)
    out(b, key)
for a in (('neighbor', 't_hiker', 3, 13), ('worker', 't_ranger', 5, 13), ('hound', 't_hound', 8, 14), ('riot', 't_guard', 11, 15), ('medic' if 0 else 'volunteer', 't_medic', 14, 13)): taken(*a)
# the Carrier, from the drawing
im = Image.open(os.path.join(ROOT, 'art', 'drawings', 'carrier.webp')).convert('RGB'); w, h = im.size; bg = Image.new('L', (w + 2, h + 2), 0); wh = im.convert('L').point(lambda v: 255 if v > 236 else 0); bg.paste(wh, (1, 1)); q = Image.new('L', (w + 2, h + 2), 255); q.paste(bg.crop((1, 1, w + 1, h + 1)), (1, 1)); ImageDraw.floodfill(q, (0, 0), 128); mask = q.crop((1, 1, w + 1, h + 1)).point(lambda v: 0 if v == 128 else 255).filter(ImageFilter.MinFilter(3)); im = im.filter(ImageFilter.MaxFilter(5)); im = ImageEnhance.Brightness(im).enhance(1.25); im.putalpha(mask); im = im.crop(mask.getbbox()); H = 74; W = round(im.width * H / im.height)
pre = im.convert('RGBa').resize((W, H), Image.BOX).convert('RGBA'); a = pre.getchannel('A').point(lambda v: 255 if v > 105 else 0); rgb = ImageEnhance.Color(pre.convert('RGB')).enhance(1.5).quantize(28, dither=0).convert('RGB'); b = Image.new('RGBA', (W + 2, H + 2)); m = Image.new('L', b.size); m.paste(a, (1, 1)); b.paste(K, (0, 0), m.filter(ImageFilter.MaxFilter(3))); b.paste(rgb, (1, 1), a); d = ImageDraw.Draw(b); out(b, 'carrier')
# caps for your own team
for k, r in (('cap', 9), ('cap_big', 26)): b = Image.new('RGBA', (r * 2 + 6, r * 3 + 4)); cap(ImageDraw.Draw(b), r + 3, r * 3, r, eye=1); out(b, k)
# Mother Mushroom, second half: the shell hangs under it like a coat
def mother2():
    W, H = 236, 200; b = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(b); r = random.Random(140); cx = W // 2
    for i in range(16):   # legs like roots
        x = cx + (i - 7.5) * 11; pts = [(cx + (i - 7.5) * 9, 92), (x, 112)]
        for j in range(6): x += (i - 7.5) * .9 + r.randint(-5, 5); pts.append((x, 118 + j * 16))
        d.line(pts, fill=K, width=8 - i % 3, joint='curve'); d.line(pts, fill=(92, 40, 26, 255) if i % 2 else (206, 186, 166, 255), width=5 - i % 3, joint='curve')
    d.polygon([(cx - 44, 196), (cx - 30, 84), (cx + 30, 84), (cx + 44, 196)], fill=K); d.polygon([(cx - 40, 196), (cx - 27, 84), (cx + 27, 84), (cx + 40, 196)], fill=(222, 202, 178, 255))
    for i in range(9): x = cx - 32 + i * 8; d.line((x, 196, cx + (x - cx) * .7, 90), fill=(176, 146, 124, 255), width=1)
    M = (W - 236) // 2; d.pieslice((M + 4, 2, W - M - 5, 166), 180, 360, fill=K); d.ellipse((M + 4, 68, W - M - 5, 106), fill=K); d.pieslice((M + 8, 6, W - M - 9, 162), 180, 360, fill=(122, 48, 24, 255)); d.ellipse((M + 8, 72, W - M - 9, 102), fill=(68, 22, 18, 255))
    for i in range(34): a = math.pi * i / 33; d.line((cx + math.cos(a) * 108, 87 + math.sin(a) * 13, cx + math.cos(a) * 30, 88), fill=(196, 150, 126, 255), width=1)
    d.arc((M + 14, 11, W - M - 15, 158), 195, 300, fill=(190, 88, 42, 255), width=5)
    for i in range(70):   # shaggy, like her hair
        a = math.pi * (1.02 + .96 * r.random()); q = .5 + r.random() * .5; x, y = cx + math.cos(a) * 109 * q, 84 + math.sin(a) * 76 * q; d.line((x, y, x + r.randint(-4, 4), y + r.randint(5, 11)), fill=(84, 30, 18, 255) if i % 2 else (160, 70, 34, 255), width=2)
    for x, y, s in ((60 + M, 52, 13), (cx, 30, 15), (176 + M, 50, 13), (92 + M, 66, 8), (146 + M, 64, 9), (34 + M, 74, 7), (204 + M, 72, 7), (88 + M, 28, 7), (150 + M, 26, 7)):
        d.ellipse((x - s - 2, y - s * .72 - 2, x + s + 2, y + s * .72 + 2), fill=K); d.ellipse((x - s, y - s * .72, x + s, y + s * .72), fill=(255, 214, 60, 255) if s > 12 else (255, 70, 56, 255))
        for q in range(3): d.arc((x - s + q * s * .3, y - s * .72 + q * s * .22, x + s - q * s * .3, y + s * .72 - q * s * .22), 30 + q * 90, 300 + q * 90, fill=(150, 60, 10, 255) if s > 12 else (110, 10, 16, 255), width=1)
        d.ellipse((x - 2, y - 2, x + 2, y + 2), fill=K)
    sh = Image.open(os.path.join(ROOT, 'art', 'mothermushroom_ko.webp')).convert('RGBA'); sh = sh.crop(sh.getchannel('A').getbbox()); h = 66; sh = sh.resize((round(sh.width * h / sh.height), h), Image.BOX); a = sh.getchannel('A').point(lambda v: 255 if v > 120 else 0); sh = ImageEnhance.Brightness(sh.convert('RGB')).enhance(.86); sh.putalpha(a); b.alpha_composite(sh, (cx - sh.width // 2, 128)); d = ImageDraw.Draw(b)
    for i in range(5): x = cx - 26 + i * 13; d.line((x, 92, cx - 14 + i * 7, 140), fill=(246, 238, 226, 255), width=1)
    # two burning wings behind it, lifted up (the author's idea: a fire bird is in her). A big arm, long feathers, short ones over them, flames at the ends
    BW, BH = 484, 268; big = Image.new('RGBA', (BW, BH)); g = ImageDraw.Draw(big); C = BW // 2
    def feather(ox, oy, a, L, w, side, cols):   # bent, like a real feather
        for k, (q, col) in enumerate(cols):
            pts, back = [], []
            for n in range(13):
                t = n / 12; b2 = a + t * t * .55; x, y = ox + side * math.cos(b2) * L * t * (1 - k * .035), oy + math.sin(b2) * L * t * (1 - k * .035); wd = w * q * math.sin(math.pi * min(1, .12 + t * .86)) ** .7; nx, ny = -math.sin(b2) * side, math.cos(b2) ; pts.append((x + nx * wd, y + ny * wd)); back.append((x - nx * wd, y - ny * wd))
            g.polygon(pts + back[::-1], fill=col)
    fire = [(1.22, K), (1, (132, 22, 12, 255)), (.74, (214, 62, 16, 255)), (.46, (255, 138, 30, 255)), (.2, (255, 222, 112, 255))]
    for side in (-1, 1):
        ox, oy = C + side * 46, 168
        arm = [(ox, oy + 16), (ox + side * 44, oy - 66), (ox + side * 92, oy - 122), (ox + side * 112, oy - 112), (ox + side * 78, oy - 44), (ox + side * 30, oy + 24)]
        for i in range(9): t = i / 8; feather(ox + side * (26 + 76 * t), oy - 10 - 100 * t, math.radians(58 - 88 * t), 64 + 34 * math.sin(t * 3.1) + 26 * t, 12, side, fire)
        g.polygon(arm, fill=K); g.polygon([(x * .97 + (ox + side * 58) * .03, y * .95 + (oy - 52) * .05) for x, y in arm], fill=(110, 40, 22, 255))
        for i in range(8): t = i / 7; feather(ox + side * (14 + 82 * t), oy - 4 - 104 * t, math.radians(66 - 78 * t), 38 + 8 * t, 9, side, fire[:1] + [(1, (170, 40, 14, 255)), (.6, (255, 150, 40, 255))])
        for t in (.25, .55, .88): x, y = ox + side * (20 + 78 * t), oy - 16 - 98 * t; s2 = 8 + t * 2; g.ellipse((x - s2 - 2, y - s2 - 1, x + s2 + 2, y + s2 + 1), fill=K); g.ellipse((x - s2, y - s2 + 1, x + s2, y + s2 - 1), fill=(255, 218, 74, 255)); g.arc((x - s2 * .6, y - s2 * .6, x + s2 * .6, y + s2 * .6), 40, 330, fill=(150, 60, 10, 255), width=1); g.ellipse((x - 2, y - 2, x + 2, y + 2), fill=K)
        for i in range(12): x, y, s2 = ox + side * r.randint(70, 158), oy - r.randint(-10, 150), r.randint(2, 4); g.polygon([(x - s2, y), (x, y - s2 * 2.6), (x + s2, y), (x, y + s2)], fill=(255, 226, 110, 255) if i % 3 else (255, 120, 26, 255))
    big.alpha_composite(b, (C - W // 2, BH - H)); out(big, 'mother_2')
mother2()
