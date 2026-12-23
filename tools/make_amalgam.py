"""The Amalgam: the last boss of World 8, sewn together out of the real sprites of the entities (the author: "fused from every fighter you can play").
Writes art/amalgam.png, amalgam_2.png (it opens) and amalgam_3.png (the end). Then run tools/make_sprites.py.   python3 tools/make_amalgam.py"""
import os, math, random
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); W, H = 1240, 900
def spr(k):
    im = Image.open(os.path.join(ROOT, 'img', k + '.webp')).convert('RGBA'); return im.crop(im.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox())
def head(k, h, cut=.6, rot=0, flip=0):   # the top part of somebody, with an edge like torn cloth
    im = spr(k); im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS); c = round(h * cut); im = im.crop((0, 0, im.width, c)); d = ImageDraw.Draw(im); r = random.Random(k)
    x = 0
    while x < im.width: w = r.randint(8, 18); d.polygon([(x, c), (x + w, c), (x + w // 2, c - r.randint(10, 30))], fill=(0, 0, 0, 0)); x += w
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    return im.rotate(rot, expand=True, resample=Image.BICUBIC)
def make(stage):
    rnd = random.Random(8); im = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(im); K, M = (12, 8, 16, 255), (44, 26, 48, 255)
    # arms made of black string, with eyes that open in the last two parts
    arms = [((360, 560), (150, 640), (60, 420)), ((380, 640), (170, 800), (40, 700)), ((880, 560), (1090, 640), (1180, 400)), ((860, 640), (1070, 800), (1200, 690)), ((470, 380), (300, 240), (190, 90)), ((770, 380), (940, 240), (1060, 80))]
    for n, (a, b, c) in enumerate(arms[:4 if not stage else 6]):
        P = [((1-t)**2*a[0]+2*t*(1-t)*b[0]+t*t*c[0], (1-t)**2*a[1]+2*t*(1-t)*b[1]+t*t*c[1], 46*(1-t)+15) for t in [i/40 for i in range(41)]]
        for x, y, r in P: d.ellipse((x-r-7, y-r-7, x+r+7, y+r+7), fill=K)
        for x, y, r in P: d.ellipse((x-r, y-r, x+r, y+r), fill=M)
        for i, (x, y, r) in enumerate(P):
            if i % 5 == 2: d.line((x-r*.7, y-9, x+r*.7, y+9), fill=(200, 60, 80, 255), width=5)
            if stage and i % 9 == 5: d.ellipse((x-r*.62, y-r*.62, x+r*.62, y+r*.62), fill=(255, 246, 230, 255), outline=K, width=5); d.ellipse((x-r*.25, y-r*.25, x+r*.25, y+r*.25), fill=(210, 20, 50, 255))
        x, y, r = P[-1]
        for a2 in (-.9, -.2, .5): q = math.atan2(c[1]-b[1], c[0]-b[0]) + a2; d.polygon([(x-13*math.sin(q), y+13*math.cos(q)), (x+13*math.sin(q), y-13*math.cos(q)), (x+74*math.cos(q), y+74*math.sin(q))], fill=(232, 224, 214, 255), outline=K)
    # the body: a heavy black mass that drips
    pts = [(240, 880), (270, 640), (330, 430), (450, 300), (620, 250), (790, 300), (910, 430), (970, 640), (1000, 880)]
    d.polygon([(x + (x-620)*.03, y-10) for x, y in pts], fill=K); d.polygon(pts, fill=M)
    for i in range(26): x = 250 + i*29; h = rnd.randint(10, 60); d.ellipse((x, 850-h//3, x+38, 880), fill=M)
    for i in range(34): x, y = rnd.randint(290, 950), rnd.randint(380, 860); d.line((x, y, x+rnd.randint(-50, 50), y+rnd.randint(-30, 30)), fill=(150, 50, 72, 255), width=6)
    put = lambda s, x, y: im.alpha_composite(s, (max(0, min(W-s.width, round(x-s.width/2))), max(0, min(H-s.height, round(y-s.height/2)))))
    # everybody it is made of: back row first
    back = [('lycion', 250, 380, 330, 16, 0), ('goodbye', 250, 860, 330, -16, 0), ('soundemon', 240, 470, 250, 10, 0), ('toon', 240, 770, 250, -10, 1), ('glitch', 270, 620, 196, 0, 0)]
    mid = [('gloom', 260, 330, 480, 18, 0), ('snavo', 310, 910, 480, -14, 1), ('claire', 250, 470, 430, 9, 0), ('punchline', 260, 770, 430, -8, 1), ('hush', 240, 350, 640, 22, 0), ('ronin', 260, 900, 640, -18, 1)]
    front = [('eyianix', 330, 420, 640, 8, 0), ('radiant', 330, 815, 640, -8, 1), ('stitchheart', 230, 330, 770, 12, 0), ('dollion', 230, 910, 775, -14, 0), ('weepingangel', 230, 500, 790, 5, 0), ('gutter', 230, 745, 790, -6, 1)]
    for l, dark in ((back, .55), (mid, .75), (front, .92)):
        for k, h, x, y, rot, fl in l:
            s = head(k, h, .62, rot, fl); a = s.getchannel('A'); b = ImageEnhance.Brightness(s).enhance(min(1, dark + stage*.06)); b.putalpha(a); edge = Image.new('RGBA', s.size, K); edge.putalpha(a.filter(ImageFilter.MaxFilter(11))); put(edge, x, y); put(b, x, y)
    # the first two, in the middle: Bearer over Fuja, both with a mouth that is not theirs
    for k, h, x, y in (('bearer', 400, 620, 360), ('fuja', 470, 620, 560)):
        s = head(k, h, .56); edge = Image.new('RGBA', s.size, K); edge.putalpha(s.getchannel('A').filter(ImageFilter.MaxFilter(13))); put(edge, x, y); put(s, x, y)
    d = ImageDraw.Draw(im)
    # a halo, a cannon, a book of names, and a smile that was never its own
    d.ellipse((500, 96, 740, 156), outline=K, width=30); d.ellipse((508, 102, 732, 150), outline=(255, 214, 90, 255), width=16)
    can = spr('marrowline'); can = can.resize((round(can.width*300/can.height), 300), Image.LANCZOS).rotate(-24, expand=True); put(can, 1070, 500)
    d.polygon([(120, 500), (200, 470), (280, 500), (280, 610), (200, 582), (120, 610)], fill=K); d.polygon([(130, 508), (198, 484), (198, 572), (130, 596)], fill=(236, 220, 184, 255)); d.polygon([(204, 484), (270, 508), (270, 596), (204, 572)], fill=(224, 204, 160, 255))
    for i in range(5): d.line((142, 522+i*14, 188, 506+i*14), fill=(90, 60, 50, 255), width=4); d.line((214, 506+i*14, 258, 522+i*14), fill=(90, 60, 50, 255), width=4)
    if stage:   # it opens: one big mouth right through all of them
        o = 74 if stage == 1 else 96; top = [(310, 640), (470, 700-o*.3), (620, 716-o*.4), (770, 700-o*.3), (930, 640)]; low = [(770, 700+o), (620, 734+o*1.25), (470, 700+o)]
        d.polygon(top + low, fill=(20, 2, 10, 255)); d.line(top + low + top[:1], fill=K, width=14)
        for i in range(17): x = 344+i*34; y = 640 + 60*math.sin((x-310)/620*3.14159) - o*.22; d.polygon([(x-15, y), (x+15, y), (x, y+48)], fill=(246, 238, 220, 255), outline=K); yb = 660 + (90+o)*math.sin((x-310)/620*3.14159); d.polygon([(x-14, yb), (x+14, yb), (x, yb-44)], fill=(236, 224, 200, 255), outline=K)
        for i in range(5 + 3*stage): x, y = 480+i*280/(5+3*stage), 712+14*math.sin(i); d.ellipse((x-13, y-9, x+13, y+17), fill=(255, 70, 90, 255)); d.ellipse((x-4, y-1, x+4, y+8), fill=K)
    if stage == 2:   # it cannot hold itself together any more
        src = im.copy(); r2 = random.Random(125)
        for i in range(17): y = r2.randint(60, 860); h = r2.randint(10, 44); dx = r2.randint(-80, 80); band = src.crop((0, y, W, min(H, y+h))); d.rectangle((0, y, W, y+h), fill=(0, 0, 0, 0)); im.paste((0, 0, 0, 0), (0, y, W, min(H, y+h))); im.paste(band, (dx, y), band)
        for i in range(42):
            x, y, s = r2.randint(200, 1030), r2.randint(150, 840), 22
            if im.getpixel((x, y))[3] > 40:
                for a in range(3):
                    for b in range(2): ImageDraw.Draw(im).rectangle((x+a*s, y+b*s, x+a*s+s-1, y+b*s+s-1), fill=(255, 40, 210, 255) if (a+b) % 2 else (10, 6, 14, 255))
    return im
for n, k in enumerate(('amalgam', 'amalgam_2', 'amalgam_3')): make(n).save(os.path.join(ROOT, 'art', k + '.png'))
