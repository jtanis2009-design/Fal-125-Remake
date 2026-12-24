"""Makes the game's pictures (img/) out of the big originals (art/). The originals are never changed.
Enemies are turned into real pixel art, so they match the heroes. Run: python3 tools/make_sprites.py
A new enemy: put its picture in art/ and add its key and its height in big pixels to SIZE. A new hero or pose: art/ and HERO."""
import os
from PIL import Image, ImageEnhance, ImageFilter
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'img')
SIZE = dict(drone=84, husk=84, medic=84, riot=92, hound=84, spotter=88, brute=98, worker=88, door=96, bomber=84,
            leaker=92, crawler=94, mirror=90, kennel=120, matron=126, choir=128, foreman=124, warden=138,
            gutterrat=78, sludge=80, leech=84, angler=98, bloat=86, eel=88, drowned=92, mold=94, ratking=124, sludgemother=130, eelqueen=136, mothermold=132, drownedking=128,
            houndpup=80, signalcrow=84, strayround=86, floodlight=94, fencewraith=94, nullsoldier=94, razorhusk=90, checkpoint=90, deadtree=106,
            houndmaster=126, sharded=126, warden2=136, foreman2=130, gatekeeper=144,
            neighbor=90, volunteer=90, counselor=98, songbird=78, wagon=86, returned=88, nicelamp=94, greeter=130, cook=134, nightnurse=134, gardener=136, thehost=146,
            agent=92, tracker=80, siren=88, handler=92, restrainer=98, vanguard=98, cullbeast=96, recoverychief=132, protozero=136, announcer=132, accountant=132, fal125=160,
            parishioner=90, usher=96, singer=86, mannequin=98, wanderer=102, watchers=88, dreamdoll=90, glitchling=86, deaconhale=134, marigold=132, hallwalker=144, thedreamer=138, shepherd=154,
            scribe=90, hollowed=94, echoer=90, eyelet=78, glassmoth=84, sandhound=88, kneeler=86, lidless=96, welcomer=134, eldersill=134, hallwaything=146, thirdsleeper=136, eldermarrow=136, reflection=136, thetongue=142, eldercandle=138, theschism=148,
            tposer=94, misstex=84, loadicon=80, stucknpc=92, nullptr=84, savecorrupt=90, invwall=100, loadingbar=92, checkerking=126, clipper=124, console=124, amalgam=190, amalgam_2=196, amalgam_3=196,
            sporebat=80, capling=80, puffer=82, glowcap=98, threadling=94, grandcap=128, weaver=124, stag=160, fairyring=118, specimen=148, rootchoir=152)
HERO = ['fuja', 'bearer', 'bearer_atk', 'bearer_ko', 'radiant', 'radiant_atk', 'radiant_ko', 'eyianix', 'eyianix_atk', 'eyianix_ko', 'snavo', 'snavo_atk', 'snavo_ko', 'sna', 'sna_atk', 'sna_ko', 'fuja_h', 'radiant_h', 'gutter', 'eyeofsin', 'clownx2', 'smileywires', 'ghost', 'mushroom', 'sunshine', 'nukasaurus', 'sleepy', 'nero', 'kasugu', 'nanenane'] + [
    k + p for k in ('vor', 'tulu', 'hush', 'redwalker', 'lovesick', 'caspic', 'soundemon', 'stitchheart', 'demure', 'punchline', 'wugang', 'chaser', 'sevalio', 'claire', 'cloak', 'renku', 'goodbye', 'weepingangel', 'ano', 'dollion', 'copyright', 'marrowline', 'glitch', 'serpentine', 'toon', 'limit', 'gloom', 'lycion', 'lycion_rage', 'rainbowripper', 'xainbow', 'ronin', 'painter', 'flick', 'envival', 'devic', 'seam', 'blackbird', 'mothermushroom', 'parda', 'tomb', 'iris', 'hounddog', 'doghunter', 'reflux', 'izumi', 'dethtech', 'anhero', 'void') for p in ('', '_atk', '_ko')]

def load(k):
    p = os.path.join(ROOT, 'art', k + '.webp')
    if not os.path.exists(p): p = p[:-4] + 'png'
    im = Image.open(p).convert('RGBA')
    return im.crop(im.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox())

def pixel(im, h):
    w = max(1, round(im.width * h / im.height))
    # shrink with transparency taken into account, then a hard edge, not too many colours and one dark outline
    pre = im.convert('RGBa').resize((w, h), Image.BOX).convert('RGBA')
    a = pre.getchannel('A').point(lambda v: 255 if v > 110 else 0)
    rgb = ImageEnhance.Color(pre.convert("RGB")).enhance(1.3).filter(ImageFilter.UnsharpMask(1, 70, 0)).quantize(110, dither=0).convert('RGB')
    big = Image.new('RGBA', (w + 2, h + 2)); mask = Image.new('L', big.size); mask.paste(a, (1, 1))
    line = mask.filter(ImageFilter.MaxFilter(3))
    big.paste((14, 10, 18, 255), (0, 0), line); big.paste(rgb, (1, 1), a)
    return big

for k, h in SIZE.items():
    im = pixel(load(k), h)
    im.resize((im.width * 4, im.height * 4), Image.NEAREST).save(os.path.join(OUT, k + '.webp'), lossless=True, method=6)
# already pixel art, made by tools/make_openeye.py: only bigger
for k in ('openeye', 'openeye_2'):
    im = load(k); im.resize((im.width * 4, im.height * 4), Image.NEAREST).save(os.path.join(OUT, k + '.webp'), lossless=True, method=6)
for k in HERO:
    load(k).save(os.path.join(OUT, k + '.webp'), lossless=True, method=6)
