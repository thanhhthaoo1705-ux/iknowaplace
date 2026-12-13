"""Line up the twelve extra strips (E, F, G for Central, East, North and South; Runs 35-36) for the 3D street.

The owner asked for three more strips per street (13 Dec 2026), so each building repeats less along the walk. They came
back clean (plain navy sky, no lettering, steps or railings), so the only job is the one every strip gets: shift it so
the foot of its buildings sits at y = 1470, the line every street uses. South G's low front-garden walls stay (the
owner chose to keep them: that is how Brixton's bay-fronted terraces meet the pavement).

Needs numpy and opencv-python-headless. Run from prototypes/central-street:  python tools/clean_extra.py
"""
from pathlib import Path
import numpy as np, cv2

HERE = Path(__file__).resolve().parent.parent
SRC = HERE.parent.parent / 'docs/site-visuals/fronts/painterly'
OUT = HERE / 'assets/fronts'
H, BASE = 1536, 1470
# Measured foot of the buildings (px from the top): where the shopfront plinths, or the homes' walls, meet the pavement.
FOOT = {'central-e': 1462, 'central-f': 1449, 'central-g': 1407, 'east-e': 1443, 'east-f': 1446, 'east-g': 1418,
        'north-e': 1450, 'north-f': 1449, 'north-g': 1383, 'south-e': 1441, 'south-f': 1441, 'south-g': 1383}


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
    cv2.imwrite(str(OUT / f'{name}.png'), place(cv2.imread(str(SRC / f'{name}.jpg')), foot))
    print(name, 'ok')
