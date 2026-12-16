"""Line up the West painterly strips for the 3D street (Runs 31-34), with small repairs.

West uses eleven strips (owner, 13 Dec 2026: 37 buildings, dropped only if culturally false, never for repeating):
  a  west-a.jpg    Portobello Road pastel houses and a Notting Hill corner pub
  b  west-b.jpg    Westbourne Grove, a lilac Notting Hill home with a bay, Kensington Church Street, King's Road
  c  west-c2.jpg   three Kensington mews houses (the white Old Brompton Road building runs off the top: not used)
  d  west-d.jpg    Hammersmith pub, Fulham Road, Earl's Court home with a bay, powder-blue Notting Hill, Shepherd's Bush pub (21:9)
  e  west-e2.jpg   King's Road corner pub, Holland Park Avenue, peach King's Road, Richmond Georgian
  f  west-f2.jpg   Eaton Square home, Brompton Road terracotta, Elizabeth Street, Motcomb Street
  g  west-g3.jpg   Holland Park villa (home), Lancaster Gate hotel, Cheyne Walk home, Kensington High Street
                   (west-g2.jpg with the hotel's restaurant ground floor from the Run 61 edit pasted in, owner 15 Dec 2026)
  h  west-h.jpg    Eaton Square terrace of homes
  i  west-i.jpg    Notting Hill pastel terrace of homes
  j  west-e.jpg    first E strip: only its Dutch-gabled Chelsea corner pub is used
  k  west-f.jpg    first F strip: only its Chester Square home is used

Each strip is shifted so the foot of its buildings sits at y = 1470, the line every street uses (the 21:9 strip D gets
sky added on top to reach 1536 px). Measured on full-size crops.

Repairs (doors must stand at pavement level, nothing may stand on the pavement):
- Steps under doors and porches are replaced by the 8 rows just above them (the door's plain bottom rail and the
  porch's side walls), repeated down to the foot line, as on South's strip D.
- Cheyne Walk (G) has short black railings along the pavement. The wall behind them is rebuilt from the house's own
  windows and brick (the 3D street adds real railings in front of this home instead, like Central's), and the villa's
  two basement grilles are filled with stucco.

Needs numpy and opencv-python-headless. Run from prototypes/central-street:  python tools/clean_west.py
"""
from pathlib import Path
import numpy as np, cv2

HERE = Path(__file__).resolve().parent.parent
SRC = HERE.parent.parent / 'docs/site-visuals/fronts/painterly'
OUT = HERE / 'assets/fronts'
H, BASE = 1536, 1470
# Source file and measured foot of the buildings (px from the top in the original).
STRIPS = {'a': ('west-a.jpg', 1419), 'b': ('west-b.jpg', 1428), 'c': ('west-c2.jpg', 1428), 'd': ('west-d.jpg', 1233),
          'e': ('west-e2.jpg', 1458), 'f': ('west-f2.jpg', 1452), 'g': ('west-g3.jpg', 1414), 'h': ('west-h.jpg', 1457),
          'i': ('west-i.jpg', 1443), 'j': ('west-e.jpg', 1430), 'k': ('west-f.jpg', 1458)}

# Steps to fill, per strip: (x0, x1, y_top_of_step, y_foot), in the original's pixels.
STEPS = {
    'b': [(905, 1055, 1380, 1428)],                                   # lilac home's door
    'f': [(540, 715, 1403, 1452)],                                    # Eaton Square porch
    'g': [(565, 748, 1350, 1414), (1580, 1730, 1360, 1414)],          # Holland Park villa porch, Cheyne Walk door
    'h': [(518, 660, 1402, 1457), (1195, 1345, 1402, 1457), (1875, 2020, 1402, 1457), (2550, 2690, 1402, 1457)],
    'i': [(462, 630, 1395, 1443), (752, 920, 1395, 1443), (1852, 2020, 1395, 1443), (2142, 2310, 1395, 1443)],
    'k': [(1772, 1898, 1427, 1458)],                                  # Chester Square porch
}


def fill_down(img, x0, x1, y0, y1, n=8):
    """Replace rows y0..y1 with the n rows just above y0, repeated (the door and porch walls carry on down)."""
    src = img[y0 - n:y0, x0:x1]
    for y in range(y0, y1):
        img[y, x0:x1] = src[(y - y0) % n]


def repair_g(img):
    """Cheyne Walk's pavement railings and the villa's basement grilles (strip G, original pixels).

    Behind the railings (y 1262-1405) are only the bottoms of two shuttered sash windows, their sills and brick, so the
    wall is rebuilt from the house itself rather than inpainted (inpainting smeared it)."""
    x0, x1 = 1730, 2168
    # 1. Window and shutter bottoms: carry on the 30 rows just above the railings' tops.
    fill_down(img, x0, x1, 1262, 1290, n=30)
    # 2. Brick below, from a clean band of the same wall under the balcony brackets (2 courses, tiled).
    brick = img[1062:1088, x0:x1].copy()
    for y in range(1290, 1414):
        img[y, x0:x1] = brick[(y - 1290) % len(brick)]
    # 3. A pale stone sill under each window (frame edges measured on the crop).
    sill = np.array(img[1004:1008, 1600:1700].reshape(-1, 3).mean(axis=0), np.uint8)  # balcony slab's pale stone
    for sx0, sx1 in ((1806, 1908), (1986, 2090)):
        img[1290:1300, sx0:sx1] = sill
        img[1300:1303, sx0:sx1] = (sill * 0.6).astype(np.uint8)  # its shadow
    # 4. The ends of the railings' handrail beside the door: brick from just above them.
    fill_down(img, 1730, 1754, 1240, 1290, n=26)
    # 5. The railing post left of the door: brick from just right of it (left of it is now the hotel's white pilaster).
    img[1248:1414, 1563:1580] = img[1248:1414, 1580:1597]
    img[1330:1414, 1562:1580] = img[1246:1330, 1562:1580]  # and the grey foot of the old post beside the hotel pilaster: the brick above it
    # Basement grilles in the villa's stucco base.
    for gx0, gx1 in ((126, 232), (362, 474)):
        fill_down(img, gx0, gx1, 1368, 1404, n=26)
    return img


def place(img, foot):
    """Return a 1536 px tall strip whose building foot sits at BASE: sky added on top, road trimmed off the bottom."""
    shift = BASE - foot
    if shift < 0:  # foot lower than BASE: trim sky from the top instead
        img, shift = img[-shift:], 0
    sky = img[8:40].reshape(-1, 3).mean(axis=0).astype(np.uint8)
    out = np.vstack([np.tile(sky, (shift, img.shape[1], 1)), img])
    if shift > 0:  # blend the seam so the added sky meets the painted sky without a line
        n = min(24, img.shape[0])
        a = np.linspace(0, 1, n)[:, None, None]
        out[shift:shift + n] = (sky * (1 - a) + img[:n] * a).astype(np.uint8)
    return out[:H] if out.shape[0] >= H else np.vstack([out, np.repeat(out[-1:], H - out.shape[0], axis=0)])


if __name__ == '__main__':
    for s, (name, foot) in STRIPS.items():
        img = cv2.imread(str(SRC / name))
        if s == 'g':
            img = repair_g(img)
        for x0, x1, y0, y1 in STEPS.get(s, []):
            fill_down(img, x0, x1, y0, y1)
        cv2.imwrite(str(OUT / f'west-{s}.png'), place(img, foot))
        print(s, 'ok')
