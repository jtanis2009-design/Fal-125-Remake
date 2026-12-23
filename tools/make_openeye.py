"""The Open Eye as a pixel sprite, made after the author's own drawing (art/drawings/openeye.webp): same arms, same colours in the same order, same web and pictures.
Writes art/openeye.png and art/openeye_2.png (the second half of the fight). Then run tools/make_sprites.py.  python3 tools/make_openeye.py"""
import os, math, random
from PIL import Image, ImageDraw
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); W, H, S = 400, 204, 2000 / 372
K = (12, 8, 14); INK = (30, 24, 36); INK2 = (52, 44, 60); WHITE = (250, 247, 240); SH = (190, 186, 200)
C = dict(p=(140, 66, 224), k=(26, 20, 32), n=(150, 98, 72), h=(226, 176, 146), g=(44, 164, 82), G=(16, 96, 58), l=(122, 206, 136), t=(24, 138, 144), c=(92, 208, 232), b=(34, 96, 206), B=(118, 166, 244), r=(214, 44, 52), s=(240, 132, 120), y=(255, 206, 64), o=(255, 158, 32))
# centre line (in the drawing's own pixels), half width, colours from the tip to the body
ARMS = [([(215, 225), (420, 268), (580, 370), (770, 560)], [54, 64, 62, 74], 'pkpkhkGt'), ([(60, 770), (250, 762), (450, 765), (640, 768), (790, 760)], [140, 136, 112, 96, 92], 'bBtknkpb'),
        ([(1560, 392), (1420, 470), (1300, 560), (1180, 690)], [34, 40, 44, 40], 'hokp'), ([(1935, 200), (1720, 222), (1510, 305), (1310, 440), (1120, 640)], [74, 78, 74, 66, 56], 'yrksnhByrs'),
        ([(1915, 545), (1720, 590), (1480, 660), (1270, 740), (1060, 850)], [78, 90, 94, 94, 84], 'pbkBckGglpko')]
def make(mad):
    rnd = random.Random(125); im = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(im); q = lambda x, y: (x / S + 18, y / S + 6)
    dark = (lambda c: tuple(int(v * f) for v, f in zip(c, (.62, .3, .36)))) if mad else (lambda c: c)
    def curve(P, n=60):
        out = []; m = len(P) - 1
        for i in range(n + 1):
            u = i / n * m; k = min(int(u), m - 1); f = u - k; a, b, c, e = P[max(k - 1, 0)], P[k], P[k + 1], P[min(k + 2, m)]
            out.append(tuple(.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * f ** 3) for j in range(len(b))))
        return out
    def strand(a, b, bend):
        (x, y), (u, v) = q(*a), q(*b); mx, my = (x + u) / 2 + bend, (y + v) / 2 + abs(bend) * .5; pts = [((1 - t) ** 2 * x + 2 * t * (1 - t) * mx + t * t * u, (1 - t) ** 2 * y + 2 * t * (1 - t) * my + t * t * v) for t in [i / 14 for i in range(15)]]
        d.line(pts, fill=K, width=rnd.choice([1, 2, 2]))
        if rnd.random() < .6: d.line([(p[0] + 1, p[1]) for p in pts], fill=INK2 if not mad else (70, 10, 22), width=1)
    # the web
    for a, b, k in [((210, 300), (40, 640), -6), ((235, 310), (105, 640), 5), ((330, 380), (235, 420), 3), ((400, 420), (330, 630), -9), ((470, 460), (560, 680), 9), ((520, 470), (410, 670), -8), ((600, 540), (540, 680), -6), ((610, 560), (640, 690), 7), ((480, 250), (700, 180), 4), ((520, 300), (710, 230), 4), ((560, 350), (720, 280), 4), ((620, 400), (745, 330), 4), ((420, 200), (520, 210), 3), ((620, 155), (715, 190), 3),
                    ((1260, 190), (1340, 180), -3), ((1270, 240), (1440, 300), -4), ((1270, 300), (1400, 350), 5), ((1250, 370), (1290, 440), 3), ((1200, 440), (1210, 540), 4), ((1500, 90), (1690, 160), 2), ((1510, 130), (1620, 210), 3), ((1500, 220), (1580, 220), 2), ((1700, 300), (1690, 440), 4), ((1790, 300), (1810, 440), 5), ((1860, 290), (1870, 460), -8), ((1925, 280), (1880, 450), -7), ((1960, 290), (1985, 420), 7), ((1650, 350), (1560, 560), 8), ((1560, 420), (1480, 560), -8), ((1700, 430), (1800, 410), 0), ((1380, 540), (1360, 640), -5),
                    ((400, 890), (520, 960), -5), ((430, 900), (600, 890), 4), ((560, 890), (700, 900), 4), ((1070, 940), (1200, 960), -4), ((1080, 900), (1230, 900), 6), ((1100, 1000), (1190, 990), 3), ((1400, 800), (1340, 880), 5), ((1490, 760), (1390, 930), 8), ((1590, 730), (1410, 960), 9), ((1560, 790), (1450, 900), 3), ((1200, 1050), (1130, 1062), 0), ((1250, 1050), (1180, 1062), 0)]: strand(a, b, k)
    def eye(x, y, r, look=None):
        r = max(2, r); d.ellipse((x - r - 1, y - r - 1, x + r + 1, y + r + 1), fill=K); d.ellipse((x - r, y - r, x + r, y + r), fill=WHITE); a = rnd.uniform(0, 6.28) if look is None else look; p = max(1, round(r * .52)); u, v = x + math.cos(a) * (r - p) * .85, y + math.sin(a) * (r - p) * .85
        d.ellipse((u - p, v - p, u + p, v + p), fill=(200, 16, 30) if mad else K)
        if mad and r > 2: d.point((u, v), fill=K)
        elif r > 3: d.point((u - 1, v - 1), fill=WHITE)
    toyou = lambda x, y: math.atan2(150 - y, -60 - x)
    def tube(P, R, cols):
        pts = curve([(*p, r) for p, r in zip(P, R)], 90); L = [q(x, y) + (r / S,) for x, y, r in pts]
        for x, y, r in L: d.ellipse((x - r - 2, y - r - 2, x + r + 2, y + r + 2), fill=K)
        n = len(cols)
        for i, (x, y, r) in enumerate(L):
            c = C[cols[min(n - 1, int(i / len(L) * n))]]; d.ellipse((x - r, y - r, x + r, y + r), fill=dark(c))
        for i, (x, y, r) in enumerate(L):   # shade below, seams between the patches
            a = L[max(i - 1, 0)]; b = L[min(i + 1, len(L) - 1)]; t = math.atan2(b[1] - a[1], b[0] - a[0]); s = 1 if math.cos(t) > 0 else -1; nx, ny = -math.sin(t) * s, math.cos(t) * s
            x0, y0 = x + nx * r * .72, y + ny * r * .72; px = im.getpixel((int(max(0, min(W - 1, x0))), int(max(0, min(H - 1, y0)))))
            if px[3] and px[:3] != K: d.line((x + nx * r * .66, y + ny * r * .66, x + nx * r, y + ny * r), fill=tuple(int(v * .68) for v in px[:3]))
            if i and int(i / len(L) * n) != int((i - 1) / len(L) * n): d.line((x - nx * r, y - ny * r, x + nx * r, y + ny * r), fill=K, width=2)
        used = []
        for _ in range(900):
            i = rnd.randrange(3, len(L) - 6); x, y, r = L[i]; er = rnd.choice([2, 2, 3, 3, 4]) if r > 12 else 2; a, k = rnd.uniform(0, 6.28), rnd.random() * max(0, r - er - 1); u, v = round(x + math.cos(a) * k), round(y + math.sin(a) * k)
            if all((u - e[0]) ** 2 + (v - e[1]) ** 2 > (er + e[2] + 1.6) ** 2 for e in used): used.append((u, v, er))
            if len(used) > sum(x[2] for x in L) / len(L) * 2.9: break
        for u, v, er in used: eye(u, v, er, toyou(u, v) if mad else None)
    def picture(cx, cy, w, h, rot, fn):
        t = Image.new('RGBA', (w, h), K); fn(ImageDraw.Draw(t), w, h); td = ImageDraw.Draw(t); td.rectangle((0, 0, w - 1, h - 1), outline=K, width=2); t = t.rotate(rot, Image.NEAREST, expand=True); x, y = q(cx, cy); im.paste(t, (round(x - t.width / 2), round(y - t.height / 2)), t)
    night = lambda t, w, h: (t.rectangle((0, 0, w, h), fill=(16, 8, 14)), [t.ellipse((x, y, x + 4, y + 4), fill=WHITE) or t.point((x + 1, y + 2), fill=(200, 16, 30)) for x, y in [(4, 4), (12, 3), (20, 6), (7, 11), (16, 12), (12, 20), (22, 20), (4, 22)] if x < w - 5 and y < h - 5])
    def rainbow(t, w, h):
        t.rectangle((0, 0, w, h), fill=C['c'])
        for i, c in enumerate('royGbp'): t.arc((3 + i, 3 + i, 40 - i, 44 - i), 170, 300, fill=C[c] if c != 'G' else C['g'])
        t.ellipse((-6, h - 9, w + 6, h + 14), fill=C['l']); t.rectangle((w - 11, h - 16, w - 5, h - 5), fill=K); t.line((w - 8, h - 13, w - 8, h - 8), fill=C['r'])
    def hill(t, w, h):
        t.rectangle((0, 0, w, h), fill=(18, 12, 20)); [t.ellipse((x, y, x + 4, y + 4), fill=WHITE) or t.point((x + 2, y + 2), fill=K) or t.point((x + 3, y + 2), fill=K) for x, y in [(4, 4), (13, 3), (22, 5), (28, 3), (8, 11), (18, 11), (4, 18)]]; t.ellipse((-4, h - 17, w + 12, h + 18), fill=C['g'])
    def houses(t, w, h):
        t.rectangle((0, 0, w, h), fill=(150, 226, 244))
        for x in (4, 14): t.rectangle((x, 13, x + 7, 22), fill=C['n']); t.polygon([(x - 2, 13), (x + 4, 6), (x + 10, 13)], fill=K); t.rectangle((x + 2, 16, x + 4, 18), fill=C['y'])
        t.ellipse((-6, 20, w - 2, h + 8), fill=C['l']); [t.line((x, h - 9, x, h), fill=C['o']) for x in range(1, w, 3)]; t.line((0, h - 6, w, h - 6), fill=(190, 120, 20))
    def figure(t, w, h): t.rectangle((0, 0, w, h), fill=(74, 72, 80)); t.ellipse((6, 3, 21, 18), fill=K); t.rectangle((8, 15, 19, h), fill=K); t.ellipse((13, 8, 18, 12), fill=WHITE); t.rectangle((15, 9, 16, 11), fill=K); [t.line((6, y, 1, y - 4), fill=K) or t.line((20, y, 26, y - 4), fill=K) for y in (8, 13, 18)]
    def dream(t, w, h): t.rectangle((0, 0, w, h), fill=(200, 92, 255)); t.rectangle((0, h - 9, w, h), fill=(140, 176, 150)); t.rectangle((4, 7, 22, 16), fill=(150, 60, 210)); [t.line((6, y, 6 + n, y), fill=(40, 30, 190)) for y, n in ((9, 9), (11, 5), (13, 11))]; t.ellipse((18, 10, 23, 15), fill=C['y']); t.line((13, 16, 13, h - 4), fill=K)
    pic = (lambda f: night) if mad else (lambda f: f)
    picture(580, 165, 24, 32, 28, pic(rainbow)); picture(1412, 125, 33, 34, 12, pic(hill)); picture(268, 505, 27, 34, -26, pic(houses)); picture(608, 965, 27, 31, 36, pic(figure)); picture(1295, 945, 29, 33, -38, pic(dream))
    for a in ARMS[:2]: tube(*a)
    for a in ARMS[2:]: tube(*a)
    # the body
    top, bot = q(0, 440)[1], H; rows = ['lkc', 'kck', 'ckh', 'kbk', 'oky', 'rkk', 'lgt']; n = len(rows); L_ = lambda y: q(780 - (y - top) / (bot - top) * 70, 0)[0]; R_ = lambda y: q(1140 - (y - top) / (bot - top) * 74, 0)[0]
    d.polygon([(L_(top) - 2, top), (R_(top) + 2, top), (R_(bot) + 2, bot), (L_(bot) - 2, bot)], fill=K)
    for i, row in enumerate(rows):
        y0, y1 = top + (bot - top) * i / n, top + (bot - top) * (i + 1) / n
        for j, c in enumerate(row):
            f = lambda y, k: L_(y) + (R_(y) - L_(y)) * k / 3 + (rnd.uniform(-1.5, 1.5) if 0 < k < 3 else 0); d.polygon([(f(y0, j), y0 + 1), (f(y0, j + 1) - 1, y0 + 1), (f(y1, j + 1) - 1, y1 - 1), (f(y1, j), y1 - 1)], fill=dark(C[c]))
    used = []
    for _ in range(1500):
        v = rnd.uniform(top + 16, bot - 4); u = rnd.uniform(L_(v) + 5, R_(v) - 5); er = rnd.choice([2, 2, 3, 3, 4])
        if all((u - e[0]) ** 2 + (v - e[1]) ** 2 > (er + e[2] + 1.8) ** 2 for e in used): used.append((round(u), round(v), er))
    for u, v, er in used: eye(u, v, er, toyou(u, v) if mad else None)
    # the head: black, scratched, one big white eye
    x0, y0 = q(705, 22); x1, y1 = q(1270, 508); d.ellipse((x0 - 1, y0 - 1, x1 + 1, y1 + 1), fill=K); cx, cy, rx, ry = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2
    for _ in range(120):
        a, k = rnd.uniform(0, 6.28), math.sqrt(rnd.random()) * .92; x, y, l = cx + math.cos(a) * rx * k, cy + math.sin(a) * ry * k, rnd.randint(2, 7)
        if ((x + l * .55 - cx) / rx) ** 2 + ((y - l - cy) / ry) ** 2 < .9: d.line((x, y, x + l * .55, y - l), fill=(74, 12, 26) if mad else rnd.choice([INK, INK, INK2]))
    for i in range(16): a = 3.5 + i * .1; d.point((cx + math.cos(a) * rx * .93, cy + math.sin(a) * ry * .93), fill=(112, 104, 124))
    if mad:
        for u, v, er in [(-.55, -.3, 5), (-.28, -.62, 4), (-.7, .12, 4), (-.35, .1, 6), (-.02, .55, 5), (-.42, .55, 4), (.3, .66, 4), (.05, -.76, 3), (.45, -.7, 4), (-.12, -.25, 3), (.62, .42, 3)]: eye(round(cx + u * rx), round(cy + v * ry), er, toyou(cx, cy))
    ex, ey = q(1128, 245); w, h = 24, 12 if not mad else 15; P = lambda s, o=0: [(ex - w - o, ey + 1)] + [(ex - w + i * 2 * w / 16, ey - s * math.sin(i / 16 * math.pi) ** .8) for i in range(17)] + [(ex + w + o, ey + 1)] + [(ex + w - i * 2 * w / 16, ey + s * math.sin(i / 16 * math.pi) ** .8) for i in range(17)]
    d.polygon(P(h + 2, 2), fill=(60, 8, 20) if mad else INK); d.polygon(P(h), fill=WHITE); 
    for i in range(9): d.point((ex - w + 6 + i, ey - h * .55 + i * -.35), fill=SH)
    if mad:
        for a in range(0, 360, 24): d.line((ex + math.cos(math.radians(a)) * 21, ey + math.sin(math.radians(a)) * 11, ex + math.cos(math.radians(a + 9)) * 11, ey + math.sin(math.radians(a + 9)) * 8), fill=(214, 40, 50))
    pw, ph = (9, h) if not mad else (10, h - 1); ox = -4 if mad else 0; d.ellipse((ex + ox - pw, ey - ph, ex + ox + pw, ey + ph), fill=(190, 14, 28) if mad else K)
    if mad: d.ellipse((ex + ox - 6, ey - 9, ex + ox + 6, ey + 9), fill=K)
    d.ellipse((ex + ox - 4, ey - 4, ex + ox + 4, ey + 4), fill=WHITE); d.line((ex + ox - 4, ey, ex + ox + 4, ey), fill=K); d.line((ex + ox, ey - 4, ex + ox, ey + 4), fill=K)
    if mad:
        for x, l in ((-14, 26), (-5, 40), (6, 31), (15, 18)):
            y = ey + h * math.sin(max(0, min(1, (x + w) / (2 * w))) * math.pi) ** .8; d.line((ex + x, y, ex + x, y + l), fill=(170, 10, 26), width=2); d.ellipse((ex + x - 1, y + l - 1, ex + x + 2, y + l + 2), fill=(214, 30, 44))
    # hard edges only
    a = im.getchannel('A').point(lambda v: 255 if v > 110 else 0); im.putalpha(a); return im.crop(im.getbbox())
for name, mad in (('openeye', 0), ('openeye_2', 1)): make(mad).save(os.path.join(ROOT, 'art', name + '.png'))
