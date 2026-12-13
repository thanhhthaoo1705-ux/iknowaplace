"""Line up the five North painterly strips for the 3D street (Runs 27-28).

The North strips came back clean (plain sky, no lettering, railings, steps or basement wells), so the only job is to
shift each strip so the foot of its buildings sits at y = 1470, the line Central's and East's strips use, and to bring
the 21:9 strip D up to the 1536 px height the street expects (extra sky on top, same pixel scale).

Strip D's corner building also shows its side wall receding in perspective. Nothing is painted out for that: the
street only uses the strip up to the corner (the last cut in FRONTS.North is x = 2908), and the code builds a real
3D side wall there.

Needs numpy and opencv-python-headless. Run from prototypes/central-street:  python tools/clean_north.py
"""
from pathlib import Path
import numpy as np, cv2

HERE = Path(__file__).resolve().parent.parent
SRC = HERE.parent.parent / 'docs/site-visuals/fronts/painterly'
OUT = HERE / 'assets/fronts'
H, BASE = 1536, 1470
# Measured foot of the buildings (px from the top) in each original strip: the row where the shopfront plinths meet the pavement.
FOOT = {'a': 1425, 'b': 1363, 'b2': 1437, 'c': 1449, 'd': 1248}


def place(img, foot):
    """Return a 1536 px tall strip whose building foot sits at BASE: sky added on top, road trimmed off the bottom."""
    shift = BASE - foot
    if shift < 0:  # foot lower than BASE: trim sky from the top instead
        img, shift = img[-shift:], 0
    sky = img[8:40].reshape(-1, 3).mean(axis=0).astype(np.uint8)
    out = np.vstack([np.tile(sky, (shift, img.shape[1], 1)), img])
    # Blend the seam so the added sky meets the painted sky without a line.
    if shift > 0:
        n = min(24, img.shape[0])
        a = np.linspace(0, 1, n)[:, None, None]
        out[shift:shift + n] = (sky * (1 - a) + img[:n] * a).astype(np.uint8)
    return out[:H] if out.shape[0] >= H else np.vstack([out, np.repeat(out[-1:], H - out.shape[0], axis=0)])


for s, foot in FOOT.items():
    img = cv2.imread(str(SRC / f'north-{s}.jpg'))
    cv2.imwrite(str(OUT / f'north-{s}.png'), place(img, foot))
    print(s, 'ok')
