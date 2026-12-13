"""Line up the four South painterly strips for the 3D street (Runs 29-30), with one small repair.

Like North's, the South strips came back clean (plain sky, no lettering or railings), so the main job is to shift each
strip so the foot of its buildings sits at y = 1470, the line every street uses, and to bring the 21:9 strip D up to
1536 px (extra sky on top, same pixel scale). Strip C is the redone C3 (Run 30); the first C is not used.

The one repair is in strip D: the brown-brick terraced home has a two-tread stone step under its front door and a
pavement grate under its window, against the rule that doors stand at pavement level. The step is replaced by the
house's own pale stone plinth, the door is carried down to the foot line (its bottom rail repeated), and the grate is
filled with plinth stone.

The three bay-window roofs (B, C, D) were painted with a stepped grey shadow on the brick beside their sloping hips.
The 3D bay roof covers the painted slate but not that shadow, which showed as ragged teeth around the roof (owner,
13 Dec 2026). clear_halo paints it back to brick: on each row, the grey just outside the hip line is replaced with the
brick next to it on the same row, so the courses carry on.

The slivers of other buildings at the edges of strips A and D are left in the image: the street's CUTS skip them.

Needs numpy and opencv-python-headless. Run from prototypes/central-street:  python tools/clean_south.py
"""
from pathlib import Path
import numpy as np, cv2

HERE = Path(__file__).resolve().parent.parent
SRC = HERE.parent.parent / 'docs/site-visuals/fronts/painterly'
OUT = HERE / 'assets/fronts'
H, BASE = 1536, 1470
# Source file and measured foot of the buildings (px from the top): the row where the shopfront plinths meet the pavement.
STRIPS = {'a': ('south-a.jpg', 1411), 'b': ('south-b.jpg', 1425), 'c': ('south-c3.jpg', 1356), 'd': ('south-d.jpg', 1213)}


def repair_d(img):
    """Paint out the terraced home's front step and the pavement grate in strip D (coordinates in the original)."""
    img = img.copy()
    # 1. Grate first (x 2030-2118, y 1200-1228), so the stone copied over the step below is clean: plinth stone from
    #    the left of it.
    img[1200:1228, 2030:2118] = img[1200:1228, 1940:2028]
    # 2. Step (x 1776-1938, y 1188-1226): copy the plinth stone from the stretch of the same house just to its right.
    y0, y1, x0, x1 = 1188, 1226, 1776, 1938
    img[y0:y1, x0:x1] = img[y0:y1, 1932:1932 + (x1 - x0)]
    # 3. Door: carry the door leaf and its white frame (x 1797-1901) down from y 1186 to the foot line by repeating
    #    28 rows of the door above it (its bottom rail and panel edge), starting just above the plinth's top edge.
    d0, d1 = 1797, 1901
    img[1186:1214, d0:d1] = img[1158:1186, d0:d1]
    return img


# Bay roofs in the placed strip: the painted roof's outline, as in tools/south_wins.py's bay= flags (top row yR, R0..R1 wide;
# eave row yE, E0..E1 wide), and the row where the bay's box starts below it (yBox).
BAYS = {'b': (711, 2357, 2460, 789, 2240, 2585, 798), 'c': (770, 2480, 2573, 843, 2385, 2683, 845), 'd': (765, 282, 370, 846, 173, 482, 846)}


def clear_halo(img, yR, r0, r1, yE, e0, e1, yBox, reach=56, soft=3):
    """Paint the grey shadow outside a bay roof's hips back to brick (img is BGR, already placed)."""
    img = img.copy()
    b, g, r = (img[..., i].astype(int) for i in range(3))
    grey = (b >= r - 14) & (np.maximum(np.maximum(b, g), r) < 175)  # slate-grey shadow, not warm brick or pale mortar
    for y in range(yR - 4, max(yE, yBox) + 9):
        t = min(max((y - yR) / (yE - yR), 0.0), 1.0)
        for side, edge in ((-1, round(r0 + (e0 - r0) * t)), (1, round(r1 + (e1 - r1) * t))):
            xs = [x for x in range(edge - reach, edge) if grey[y, x]] if side < 0 else [x for x in range(edge, edge + reach) if grey[y, x]]
            if not xs:
                continue
            # `soft` more pixels past the last grey one: the blended edge between shadow and brick
            if side < 0:
                a, e = min(xs) - soft, edge          # replace [a, edge) with the brick just left of a
                img[y, a:e] = img[y, a - (e - a):a]
            else:
                a, e = edge, max(xs) + 1 + soft      # replace [edge, e) with the brick just right of e
                img[y, a:e] = img[y, e:e + (e - a)]
    return img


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


for s, (name, foot) in STRIPS.items():
    img = cv2.imread(str(SRC / name))
    if s == 'd':
        img = repair_d(img)
    img = place(img, foot)
    if s in BAYS:
        img = clear_halo(img, *BAYS[s])
    cv2.imwrite(str(OUT / f'south-{s}.png'), img)
    print(s, 'ok')
