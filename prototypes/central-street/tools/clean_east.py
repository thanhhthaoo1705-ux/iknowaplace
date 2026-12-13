"""Clean the four East painterly strips for the 3D street and line up their pavements.

- Strip B: the painted railings in front of the home (right) are removed; the wall fades down into the dark of the
  basement well instead, and the 3D railings stand in front (as on Central).
- Strip D: the "COCKTAIL BAR" lettering on a window is painted out. D came back at 21:9 (3168 x 1344), so it gets
  extra sky on top to reach the 1536 px height the street expects, at the same pixel scale as the other strips.
- Every strip is shifted so the foot of its buildings sits at y = 1470, the line Central's strips use.

Needs numpy, opencv-python-headless and pillow. Run from the repo root:
  python tools/clean_east.py   (with the working directory set to prototypes/central-street)
"""
from pathlib import Path
import numpy as np, cv2

HERE = Path(__file__).resolve().parent.parent
SRC = HERE.parent.parent / 'docs/site-visuals/fronts/painterly'
OUT = HERE / 'assets/fronts'
H, BASE = 1536, 1470
# Measured foot of the buildings (px from the top) in each original strip.
FOOT = {'a': 1395, 'b': 1445, 'c': 1440, 'd': 1240}


def load(s):
    return cv2.imread(str(SRC / f'east-{s}.jpg'))


def _fill_runs(a, m):
    """Fill masked pixels of each row of a (H x W x 3) by linear interpolation between the nearest unmasked pixels."""
    out = a.astype(np.float32).copy()
    for y in range(a.shape[0]):
        row, mm = out[y], m[y]
        if not mm.any() or mm.all():
            continue
        xs = np.arange(len(mm)); good = ~mm
        for c in range(3):
            row[mm, c] = np.interp(xs[mm], xs[good], row[good, c])
    return out


def remove_bars(img, box):
    """Remove painted railing bars in box: upright bars are filled sideways from the wall each side of them,
    then the horizontal rail is filled from above and below, so the sill and brick courses stay intact."""
    x0, y0, x1, y1 = box
    img = img.copy(); roi = img[y0:y1, x0:x1]
    dark = (cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY) < 40).astype(np.uint8) * 255
    vert = cv2.morphologyEx(dark, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_RECT, (1, 30)))
    vert = cv2.dilate(vert, np.ones((1, 7), np.uint8)) > 0
    roi = _fill_runs(roi, vert).astype(np.uint8)
    dark = (cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY) < 40).astype(np.uint8) * 255
    horiz = cv2.morphologyEx(dark, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_RECT, (60, 1)))
    horiz = cv2.dilate(horiz, np.ones((5, 1), np.uint8)) > 0
    roi = _fill_runs(roi.transpose(1, 0, 2), horiz.T).transpose(1, 0, 2)
    img[y0:y1, x0:x1] = np.clip(roi, 0, 255).astype(np.uint8)
    return img


def well(img, box):
    """Fade the wall in box down into a dark basement well (top colour sampled just above the box)."""
    x0, y0, x1, y1 = box
    img = img.copy()
    top = cv2.GaussianBlur(img[y0 - 10:y0 - 2, x0:x1].astype(np.float32).mean(axis=0, keepdims=True), (0, 0), 6)
    t = np.linspace(0, 1, y1 - y0)[:, None, None]
    k = 1 - 0.85 * (t * t * (3 - 2 * t))
    fill = top * k + np.array([18, 14, 12], np.float32) * (1 - k)
    noise = cv2.GaussianBlur(np.random.default_rng(1).random((y1 - y0, x1 - x0)).astype(np.float32), (0, 0), 3)[:, :, None] * 14 - 7
    patch = np.clip(fill + noise, 0, 255)
    m = np.ones((y1 - y0, x1 - x0), np.float32)
    m[:, :12] = np.linspace(0, 1, 12)  # soft left edge against the steps
    m = cv2.GaussianBlur(m, (0, 0), 3)[:, :, None]
    img[y0:y1, x0:x1] = (patch * m + img[y0:y1, x0:x1] * (1 - m)).astype(np.uint8)
    return img


def unletter(img, box):
    """Inpaint pale, low-saturation strokes (painted lettering on warm glass) inside box."""
    x0, y0, x1, y1 = box
    hsv = cv2.cvtColor(img[y0:y1, x0:x1], cv2.COLOR_BGR2HSV)
    sel = ((hsv[:, :, 1] < 95) & (hsv[:, :, 2] > 170)).astype(np.uint8) * 255
    m = np.zeros(img.shape[:2], np.uint8)
    m[y0:y1, x0:x1] = cv2.dilate(sel, np.ones((5, 5), np.uint8), iterations=2)
    return cv2.inpaint(img, m, 9, cv2.INPAINT_TELEA)


def place(img, foot):
    """Return a 1536 px tall strip whose building foot sits at BASE: sky added on top, road trimmed off the bottom."""
    shift = BASE - foot
    sky = img[8:40].reshape(-1, 3).mean(axis=0).astype(np.uint8)
    out = np.vstack([np.tile(sky, (shift, img.shape[1], 1)), img])
    # Blend the seam so the added sky meets the painted sky without a line.
    if shift > 0:
        n = min(24, img.shape[0])
        a = np.linspace(0, 1, n)[:, None, None]
        out[shift:shift + n] = (sky * (1 - a) + img[:n] * a).astype(np.uint8)
    out = out[:H] if out.shape[0] >= H else np.vstack([out, np.repeat(out[-1:], H - out.shape[0], axis=0)])
    return out


strips = {s: load(s) for s in 'abcd'}
b = remove_bars(strips['b'], (2296, 1276, 2752, 1436))
strips['b'] = well(b, (2312, 1338, 2752, 1446))
strips['d'] = unletter(strips['d'], (1590, 1012, 1720, 1048))
for s, img in strips.items():
    cv2.imwrite(str(OUT / f'east-{s}.png'), place(img, FOOT[s]))
    print(s, 'ok')
