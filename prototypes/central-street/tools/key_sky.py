"""Remove the flat green key sky from a start or end painting, so the street's own 3D sky shows behind the landmark.

Why (owner, 14 Dec 2026): each painting's painted sky never quite matched its street's sky. Seven paintings were
repainted with the sky as one flat pure green (#00FF00); this turns that green into transparency.

How: a pixel's "greenness" is how far its green channel rises above the larger of its red and blue. Clear sky is very
green (about 255), buildings are not (about 0), and soft edges fall in between, so they become partly transparent.
Despill: within a few pixels of the sky, any green left is pulled down to the red/blue average, so no green fringe shows. Writes
assets/paintings/<name>.webp (with alpha) and, with --sheet, a check sheet of all of them over bright magenta.

Needs numpy and Pillow (use a throwaway venv). Run from prototypes/central-street:
  python tools/key_sky.py <keyed image> <out name> [<keyed image> <out name> ...] [--sheet /path/sheet.jpg] [--lo 60]

A landmark that is itself painted green needs --lo raised above its paint's greenness (Hammersmith Bridge: --lo 60).
"""
import sys

import numpy as np
from PIL import Image, ImageFilter

LO, HI = 20, 120   # greenness at or below LO stays solid; at or above HI is fully clear sky


def key(path):
    rgb = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    rb = np.maximum(r, b)
    greenness = g - rb
    alpha = 1 - np.clip((greenness - LO) / (HI - LO), 0, 1)
    out = rgb.copy()
    # despill, only in a thin band along the sky's edge (real green paint elsewhere, e.g. a green bridge, stays)
    sky = Image.fromarray(((alpha < 0.98) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))
    edge = np.asarray(sky) > 0
    # with a raised --lo, leave genuinely green paint (greenness below LO) alone even on the edge
    if LO > 20:
        edge &= greenness > 38   # above the paint (~34), below glow-over-key halos
    out[..., 1] = np.where(edge, np.minimum(g, (r + b) / 2 + 6), g)
    rgba = np.dstack([out, alpha * 255]).round().clip(0, 255).astype(np.uint8)
    return Image.fromarray(rgba)


def main(args):
    global LO, HI
    sheet = None
    if '--lo' in args:
        # for a landmark painted green itself (Hammersmith Bridge's sage paint reaches greenness ~34): raise LO, e.g. --lo 60
        i = args.index('--lo'); LO = int(args[i + 1]); HI = max(HI, LO + 100); del args[i:i + 2]
    if '--sheet' in args:
        i = args.index('--sheet'); sheet = args[i + 1]; del args[i:i + 2]
    outs = []
    for src, name in zip(args[::2], args[1::2]):
        im = key(src)
        dst = f'assets/paintings/{name}.webp'
        im.save(dst, quality=90, method=6)
        a = np.asarray(im)[..., 3]
        print(f'{dst}: {100 * (a < 128).mean():.1f}% sky removed')
        outs.append(im)
    if sheet and outs:
        W, H = 640, 360
        s = Image.new('RGB', (W * 2, H * ((len(outs) + 1) // 2)), (255, 0, 255))
        for i, im in enumerate(outs):
            s.paste(im.resize((W, H)), ((i % 2) * W, (i // 2) * H), im.resize((W, H)))
        s.save(sheet, quality=85)


if __name__ == '__main__':
    main(sys.argv[1:])
