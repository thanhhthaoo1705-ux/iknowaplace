"""Line up Central's five newer strips (H to L; Run 57, 15 Dec 2026) for the 3D street and paint out what may not stay.

The owner removed the 40-place cap on zone streets, so Central (55 places) needed 17 more buildings to keep every front
at 6 uses or fewer. The strips came back clean apart from strip L (strip M, Run 59, was redone as M2 in Run 60 so each shopfront takes its own building's colour): three wall lanterns (they would sit beside the
hanging signs) and three pavement bollards (nothing may stand on the pavement). They are filled from the wall around
them. The hotel in strip L had a navy front on one side of its entrance and a bottle-green one on the other; one hotel
gives its restaurant one colour (owner, 15 Dec 2026), so the green paintwork is turned navy (glass and lamplight untouched). Every strip is then shifted so the foot of its buildings sits at y = 1470, the line every street uses.

Needs numpy and opencv-python-headless. Run from prototypes/central-street:  python tools/clean_central_more.py
"""
from pathlib import Path
import numpy as np, cv2

HERE = Path(__file__).resolve().parent.parent
SRC = HERE.parent.parent / 'docs/site-visuals/fronts/painterly'
OUT = HERE / 'assets/fronts'
H, BASE = 1536, 1470
# Measured foot of the buildings (px from the top), from zoomed crops of each strip's base.
FOOT = {'central-h': 1475, 'central-i': 1456, 'central-j': 1426, 'central-k': 1432, 'central-l': 1444, 'central-m2': 1458, 'central-n': 1430}
# Boxes to paint out (x0, x1, y0, y1 in the original strip).
FILL = {'central-l': [(1058, 1122, 812, 948), (1862, 1930, 858, 1000), (2153, 2223, 858, 1000),  # wall lanterns
                      (268, 306, 1355, 1500), (2278, 2316, 1355, 1500), (2604, 2642, 1355, 1500)]}  # bollards

# Paintwork recoloured to match another front: box, hue range to change (OpenCV 0-180), target hue, saturation and value gains.
RECOLOUR = {'central-l': [((760, 1140, 985, 1460), (35, 100), 111, 1.2, 1.5)]}


def recolour(img, jobs):
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).astype(np.float32)
    for (x0, x1, y0, y1), (h0, h1), hue, sg, vg in jobs:
        b = hsv[y0:y1, x0:x1]
        m = (b[..., 0] >= h0) & (b[..., 0] <= h1) & (b[..., 1] > 40)
        b[..., 0][m] = hue
        b[..., 1][m] = np.minimum(255, b[..., 1][m] * sg)
        b[..., 2][m] = np.minimum(255, b[..., 2][m] * vg)
    return cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)


def fill(img, boxes):
    mask = np.zeros(img.shape[:2], np.uint8)
    for x0, x1, y0, y1 in boxes:
        mask[y0:y1, x0:x1] = 255
    return cv2.inpaint(img, mask, 9, cv2.INPAINT_TELEA)


def place(img, foot):
    """Return a 1536 px tall strip whose building foot sits at BASE: sky added on top, road trimmed off the bottom."""
    shift = BASE - foot
    if shift < 0:
        img, shift = img[-shift:], 0
    sky = img[8:40].reshape(-1, 3).mean(axis=0).astype(np.uint8)
    out = np.vstack([np.tile(sky, (shift, img.shape[1], 1)), img])
    if shift > 0:  # blend the seam so the added sky meets the painted sky without a line
        n = min(24, img.shape[0]); a = np.linspace(0, 1, n)[:, None, None]
        out[shift:shift + n] = (sky * (1 - a) + img[:n] * a).astype(np.uint8)
    return out[:H] if out.shape[0] >= H else np.vstack([out, np.repeat(out[-1:], H - out.shape[0], axis=0)])


for name, foot in FOOT.items():
    img = cv2.imread(str(SRC / f'{name}.jpg'))
    if name in RECOLOUR:
        img = recolour(img, RECOLOUR[name])
    if name in FILL:
        img = fill(img, FILL[name])
    cv2.imwrite(str(OUT / f'{name}.png'), place(img, foot))
    print(name, 'ok')
