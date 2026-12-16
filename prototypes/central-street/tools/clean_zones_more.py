"""Line up the newer strips for East, North, South (H to L) and West (J to N), Run 58, 15 Dec 2026, for the 3D street.

The owner removed the 40-place cap on zone streets and asked for 17 more buildings per zone (five strips), so no front
is laid out more than 6 times in a long street. Each strip is shifted so the foot of its buildings sits at y = 1470,
the line every street uses (same as clean_extra.py and clean_central_more.py). FILL paints out anything that may not
stay, such as lettering on a fascia.

Needs numpy and opencv-python-headless. Run from prototypes/central-street:  python tools/clean_zones_more.py [zone ...]
"""
from pathlib import Path
import sys
import numpy as np, cv2

HERE = Path(__file__).resolve().parent.parent
SRC = HERE.parent.parent / 'docs/site-visuals/fronts/painterly'
OUT = HERE / 'assets/fronts'
H, BASE = 1536, 1470
# Measured foot of the buildings (px from the top), from zoomed crops of each strip's base.
FOOT = {
    'east-h': 1408, 'east-i': 1395, 'east-j2': 1390, 'east-k': 1392, 'east-l': 1455,
    'north-h': 1440, 'north-i': 1450, 'north-j': 1405, 'north-k': 1457, 'north-l': 1475,
    'south-h': 1361, 'south-i': 1418, 'south-j': 1393, 'south-k': 1410, 'south-l2': 1440,
    'east-m': 1420, 'west-q': 1430,
    'west-l': 1446, 'west-m': 1438, 'west-n': 1427, 'west-o': 1441, 'west-p': 1448,
}
# Boxes to paint out (x0, x1, y0, y1 in the original strip), filled from what is around them.
FILL = {
    # West M: the shop names RESTAURANT, COCKTAIL BAR and WINE BAR painted on the fascias (places carry their own signs).
    'west-m': [(430, 765, 995, 1068), (1232, 1605, 995, 1068), (2095, 2362, 995, 1068)],
}


# East M came back painted with a white border; its top rows are replaced with the sky just below them.
SKY_TOP = {'east-m': 32}


def fill(img, boxes):
    """Paint each box row by row, blending from the colour just left of it to the colour just right of it.
    On a flat fascia this keeps the mouldings straight, where cv2.inpaint smeared darker paint in from below."""
    img = img.copy()
    for x0, x1, y0, y1 in boxes:
        left = img[y0:y1, x0 - 8:x0].astype(np.float32).mean(axis=1)
        right = img[y0:y1, x1:x1 + 8].astype(np.float32).mean(axis=1)
        a = np.linspace(0, 1, x1 - x0)[None, :, None]
        img[y0:y1, x0:x1] = (left[:, None] * (1 - a) + right[:, None] * a).astype(np.uint8)
    return img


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


zones = sys.argv[1:]
for name, foot in FOOT.items():
    if zones and name.split('-')[0] not in zones:
        continue
    img = cv2.imread(str(SRC / f'{name}.jpg'))
    if name in FILL:
        img = fill(img, FILL[name])
    if name in SKY_TOP:
        n = SKY_TOP[name]; img[:n] = img[n + 8:2 * n + 8]
    cv2.imwrite(str(OUT / f'{name}.png'), place(img, foot))
    print(name, 'ok')
