"""Build the cast poses from the TopTechSolutions full-stack motion kit.

    python3 -I tools/build_poses.py <kit folder that holds webp/I01.webp … W08.webp>

Every kit pose is a complete 1254 x 1254 two-person scene on a transparent background. The kit has three
camera groups: front (I, C, S01-S03, P, A), work (S04-S06, W) and handshake (H). This script:

1. Crops the front and handshake poses to the same box the old storyboard cast used (y 309 to 1254), so the
   characters sit where every caption, panel and camera move in hero.js already expects them.
2. Scales the work view (a closer three-quarter shot that starts higher) by WORK_SCALE about the bottom
   centre, so its heads fit the same box and the desk still stands on the same line.
3. Keeps edges crisp, rounds the desk's two bottom corners and bakes in the same soft navy depth shadow.
4. Writes assets/poses/<ID>.webp (large) and <ID>-m.webp (mobile), plus poses.json (size and groups).
The face boxes in hero.js (FACES) are in these output pixels (1308 x 981).
Needs Pillow and numpy.
"""
import json, pathlib, sys
import numpy as np
from PIL import Image, ImageFilter

SRC = pathlib.Path(sys.argv[1]) / 'webp'
OUT = pathlib.Path(__file__).resolve().parent.parent / 'assets' / 'poses'
OUT.mkdir(parents=True, exist_ok=True)

IDS = ['I01', 'I02', 'I03', 'I04', 'I05', 'I06', 'I07', 'C01', 'C02', 'C03', 'C04', 'C05', 'C06',
       'S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'P01', 'P02', 'P03', 'A01', 'A02', 'A03',
       'H01', 'H02', 'H03', 'H04', 'H05', 'W01', 'W02', 'W03', 'W04', 'W05', 'W06', 'W07', 'W08']
group = lambda i: 'work' if i[0] == 'W' or i in ('S04', 'S05', 'S06') else 'handshake' if i[0] == 'H' else 'front'

S = 1254
BOX_TOP = 309            # same crop as the storyboard cast
WORK_SCALE = 0.86        # work-view heads start at y = 207; this brings them inside the box with headroom
cw, ch = S, S - BOX_TOP
R = 22
yy, xx = np.mgrid[0:ch, 0:cw]

def corner_mask(x0, x1):
    m = np.ones((ch, cw), np.float32)
    for left in (True, False):
        cx = x0 + R if left else x1 - 1 - R
        zone = (yy > ch - 1 - R) & ((xx < cx) if left else (xx > cx))
        dist = np.hypot(xx - cx, yy - (ch - 1 - R))
        m[zone] = np.clip(R + 0.5 - dist[zone], 0, 1)
    return m

PAD = dict(l=10, r=44, t=0, b=36)
W2, H2 = cw + PAD['l'] + PAD['r'], ch + PAD['t'] + PAD['b']
def shadow(alpha, dx, dy, blur, strength):
    m = Image.new('L', (W2, H2), 0)
    m.paste(Image.fromarray(alpha), (PAD['l'] + dx, PAD['t'] + dy))
    return np.array(m.filter(ImageFilter.GaussianBlur(blur)), np.float32) / 255 * strength
SH = np.array([14, 30, 58], np.float32)  # deep navy, matches the site

def place(im, g):
    """The pose inside the shared box (cw x ch), before the shadow is added."""
    if g != 'work':
        return np.array(im.crop((0, BOX_TOP, S, S))), 0, cw
    w = round(S * WORK_SCALE)
    small = im.resize((w, w), Image.LANCZOS)
    box = Image.new('RGBA', (cw, ch), (0, 0, 0, 0))
    x0 = (cw - w) // 2
    box.alpha_composite(small.crop((0, w - ch, w, w)) if w > ch else small, (x0, max(0, ch - w)))
    return np.array(box), x0, x0 + w

meta = {}
for i in IDS:
    g = group(i)
    c, x0, x1 = place(Image.open(SRC / f'{i}.webp').convert('RGBA'), g)
    c[..., 3] = (c[..., 3] * corner_mask(x0, x1)).astype(np.uint8)
    a = c[..., 3]
    sa = np.clip(shadow(a, 0, 16, 16, 0.30) + shadow(a, 20, 4, 9, 0.24), 0, 0.5)
    base = np.zeros((H2, W2, 4), np.float32); base[..., :3] = SH; base[..., 3] = sa
    fg = np.zeros((H2, W2, 4), np.float32); fg[PAD['t']:PAD['t'] + ch, PAD['l']:PAD['l'] + cw] = c.astype(np.float32) / [1, 1, 1, 255]
    fa = fg[..., 3:4]; oa = fa + base[..., 3:4] * (1 - fa)
    rgb = (fg[..., :3] * fa + base[..., :3] * base[..., 3:4] * (1 - fa)) / np.maximum(oa, 1e-6)
    rgba = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), oa * 255]).astype(np.uint8))
    rgba.save(OUT / f'{i}.webp', quality=84, alpha_quality=90, method=6)
    rgba.resize((840, round(840 * H2 / W2)), Image.LANCZOS).save(OUT / f'{i}-m.webp', quality=80, alpha_quality=85, method=6)
    meta[i] = g
    print('saved', i, g, flush=True)
json.dump({'aspect': round(W2 / H2, 4), 'size': [W2, H2], 'groups': meta, 'workScale': WORK_SCALE}, open(OUT / 'poses.json', 'w'), indent=1)
print('aspect', round(W2 / H2, 4), 'size', (W2, H2))
