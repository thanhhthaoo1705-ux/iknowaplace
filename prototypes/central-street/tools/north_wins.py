"""Measure the North openings (windows, doors, shop entrances, arched doorways) for the 3D street.

Same method as tools/east_wins.py: each opening is a rough box marked by hand on gridded close-ups of the lined-up strips
(assets/fronts/north-*.png, from tools/clean_north.py), in strip pixels. Windows are snapped to their painted frame and stop
at the top of a painted sill. Output: tools/north-wins.json, one entry per opening: [strip, building, u0, u1, v0, v1, options].

Kinds: w = window, wa = arched window, d = door or shop entrance, da = arched doorway.
Flags: nb = shop window (set deeper), ns = keep the box as marked (no snapping), deep = set further back,
in=X0:X1:Y0 = the entrance door inside a big opening, set a further 0.4 m back.
sp=X0:X1:D = a splayed entrance: angled glass walls from the opening's edges back to the doorway X0:X1, D m behind the wall face.
Strip B's Dutch-gabled house is skipped in the street, so it has no openings here.
Needs numpy and opencv-python-headless. Run from prototypes/central-street:  python tools/north_wins.py  (set CHECK_DIR to also save overlays)

Since 16 Dec 2026 the snap moves an edge at most 6 px and the sill search runs only for boxes flagged 'sill': the old 18 px snap
and sill search often jumped to a stone surround or stopped at a lit candle, so the hand-marked box (checked on overlays) is trusted.
"""
from pathlib import Path
import json, os, numpy as np, cv2

HERE = Path(__file__).resolve().parent.parent
CUTS = {'a': [262, 875, 1358, 2142, 2752], 'b': [0, 1080, 1717, 2292, 2752], 'b2': [0, 885, 1435, 2065, 2752],
        'c': [0, 742, 1413, 2187, 2752], 'd': [0, 738, 1405, 1825, 2467, 2908]}
SI = {'a': 0, 'b': 1, 'b2': 2, 'c': 3, 'd': 4}
H = 1536

R = {
 'a': [
  # Upper Street house (from x = 262: its narrow stucco wing on the left, with no door, is left out): two floors of sashes, the navy wine bar's door and window
  (375, 310, 497, 538, 'w'), (630, 310, 752, 538, 'w'),
  (375, 665, 500, 940, 'w'), (630, 665, 752, 940, 'w'),
  (352, 1160, 463, 1460, 'd ns'), (515, 1070, 812, 1340, 'w nb'),
  # lower brick house over the oxblood restaurant
  (962, 530, 1060, 680, 'w'), (1178, 530, 1277, 680, 'w'),
  (960, 785, 1060, 1005, 'w'), (1176, 785, 1278, 1005, 'w'),
  (922, 1180, 1040, 1460, 'd ns'), (1068, 1115, 1320, 1350, 'w nb'),
  # cream stucco pub: two floors of sashes between pilasters, two doors and the arched bar window
  (1466, 400, 1556, 565, 'w'), (1704, 400, 1794, 565, 'w'), (1938, 400, 2028, 565, 'w'),
  (1466, 705, 1558, 945, 'w'), (1701, 705, 1796, 945, 'w'), (1934, 705, 2028, 945, 'w'),
  (1424, 1160, 1541, 1455, 'd ns'), (1601, 1080, 1901, 1330, 'w nb'), (1956, 1165, 2068, 1455, 'd ns'),
  # brick house over the ochre cocktail bar
  (2264, 430, 2378, 605, 'w'), (2526, 430, 2644, 605, 'w'),
  (2264, 740, 2378, 965, 'w'), (2526, 740, 2644, 965, 'w'),
  (2178, 1185, 2288, 1455, 'd ns'), (2336, 1105, 2571, 1345, 'w nb'), (2604, 1180, 2714, 1455, 'd ns'),
 ],
 'b': [
  # King's Cross goods yard: four tall arched windows, the last one the entrance
  (8, 835, 172, 1340, 'wa nb'), (272, 830, 445, 1342, 'wa'), (540, 830, 712, 1342, 'wa'),
  (808, 830, 980, 1455, 'da ns deep in=815:975:1215'),
  # pale stucco Camden house over the teal bar
  (1160, 445, 1248, 620, 'w'), (1351, 440, 1446, 620, 'w'), (1538, 440, 1634, 620, 'w'),
  (1160, 770, 1248, 1010, 'w'), (1351, 770, 1446, 1010, 'w'), (1538, 770, 1634, 1010, 'w'),
  (1148, 1200, 1262, 1455, 'd ns'), (1318, 1135, 1660, 1350, 'w nb'),
  # (Dutch-gabled house skipped) brick house over the bottle-green front
  (2374, 600, 2478, 755, 'w'), (2574, 600, 2678, 755, 'w'),
  (2374, 860, 2478, 1045, 'w'), (2574, 860, 2678, 1045, 'w'),
  (2344, 1220, 2434, 1460, 'd ns'), (2466, 1170, 2745, 1370, 'w nb'),
 ],
 'b2': [
  # goods yard over the navy wine bar: two floors of arched windows
  (98, 400, 235, 610, 'wa'), (365, 400, 505, 610, 'wa'), (640, 400, 780, 610, 'wa'),
  (98, 738, 235, 962, 'wa'), (365, 738, 507, 962, 'wa'), (638, 738, 782, 962, 'wa'),
  (45, 1105, 325, 1370, 'w nb'), (375, 1190, 505, 1450, 'd ns'), (545, 1105, 830, 1370, 'w nb'),
  # Hampstead tile-hung gable: the gable casement, two floors of casements, the green front
  (1075, 340, 1242, 448, 'w'),
  (998, 558, 1105, 702, 'w'), (1218, 558, 1328, 702, 'w'),
  (998, 825, 1106, 990, 'w'), (1220, 825, 1330, 990, 'w'),
  (950, 1195, 1030, 1455, 'd ns'), (1075, 1115, 1370, 1345, 'w nb'),
  # coal-yard building: two floors of sashes; at street level glazing between cast-iron columns and a deep entrance
  (1511, 520, 1601, 670, 'w'), (1701, 520, 1791, 670, 'w'), (1886, 520, 1976, 670, 'w'),
  (1511, 780, 1603, 970, 'w'), (1701, 780, 1791, 970, 'w'), (1886, 780, 1976, 970, 'w'),
  # (16 Dec 2026: the left door is a door, the glass beside it a window; the entrance is a splayed bay, its angled glass walls in 3D)
  (1467, 1107, 1567, 1452, 'd ns'), (1585, 1105, 1624, 1375, 'w ns nb'), (1657, 1107, 1832, 1455, 'd ns sp=1693:1801:0.5'), (1861, 1105, 2016, 1440, 'w nb'),
  # Islington stucco house: sashes, the front door in its doorcase, the oxblood restaurant
  (2151, 400, 2246, 575, 'w'), (2361, 400, 2451, 575, 'w'), (2569, 400, 2661, 575, 'w'),
  (2151, 725, 2246, 960, 'w'), (2361, 725, 2453, 960, 'w'), (2569, 725, 2661, 960, 'w'),
  (2131, 1170, 2241, 1450, 'd ns'), (2321, 1195, 2421, 1450, 'd ns'), (2461, 1115, 2701, 1360, 'w nb'),
 ],
 'c': [
  # Stoke Newington parade over the navy front: two doors and the window between
  (125, 400, 235, 582, 'w'), (325, 400, 432, 582, 'w'), (522, 400, 630, 582, 'w'),
  (125, 715, 235, 950, 'w'), (322, 715, 435, 950, 'w'), (520, 715, 632, 950, 'w'),
  (65, 1190, 185, 1455, 'd ns'), (222, 1112, 518, 1385, 'w nb'), (558, 1190, 685, 1455, 'd ns'),
  # grey stucco Georgian house: fanlit front door, and the small ochre shop
  (828, 400, 930, 590, 'w'), (1020, 400, 1125, 590, 'w'), (1215, 400, 1315, 590, 'w'),
  (828, 748, 932, 978, 'w'), (1025, 748, 1128, 978, 'w'), (1218, 748, 1322, 978, 'w'),
  (805, 1100, 955, 1452, 'da ns'), (1035, 1200, 1120, 1455, 'd ns'), (1155, 1135, 1368, 1355, 'w nb'),
  # Highbury corner pub
  (1476, 445, 1546, 615, 'w'), (1741, 425, 1841, 595, 'w'), (1946, 425, 2046, 595, 'w'),
  (1476, 745, 1548, 990, 'w'), (1741, 740, 1841, 980, 'w'), (1946, 740, 2046, 980, 'w'),
  (1496, 1195, 1586, 1450, 'd ns'), (1666, 1115, 1971, 1350, 'w nb'), (2021, 1195, 2111, 1450, 'd ns'),
  # tall Newington Green house: three floors of small sashes over the oxblood bar
  (2264, 348, 2346, 455, 'w'), (2428, 348, 2512, 455, 'w'), (2596, 348, 2678, 455, 'w'),
  (2264, 565, 2346, 718, 'w'), (2428, 565, 2512, 718, 'w'), (2596, 565, 2678, 718, 'w'),
  (2264, 830, 2346, 1005, 'w'), (2428, 830, 2512, 1005, 'w'), (2596, 830, 2678, 1005, 'w'),
  (2244, 1205, 2324, 1455, 'd ns'), (2378, 1135, 2701, 1350, 'w nb'),
 ],
 'd': [
  # sage stucco house over the teal restaurant
  (118, 518, 205, 668, 'w'), (332, 518, 420, 668, 'w'), (545, 518, 632, 668, 'w'),
  (118, 805, 205, 998, 'w'), (332, 805, 420, 998, 'w'), (548, 805, 635, 998, 'w'),
  (65, 1205, 160, 1450, 'd ns'), (212, 1140, 278, 1355, 'w nb'), (312, 1205, 418, 1450, 'd ns'), (455, 1140, 690, 1355, 'w nb'),
  # red-brick building: two floors of round-headed windows, three arched bar windows and an arched doorway
  (805, 550, 880, 700, 'wa'), (955, 550, 1030, 700, 'wa'), (1105, 550, 1180, 700, 'wa'), (1255, 550, 1330, 700, 'wa'),
  (805, 820, 880, 1000, 'wa'), (955, 820, 1030, 1000, 'wa'), (1105, 820, 1180, 1000, 'wa'), (1255, 820, 1332, 1000, 'wa'),
  (778, 1148, 898, 1355, 'wa nb'), (935, 1148, 1052, 1355, 'wa nb'), (1097, 1148, 1205, 1355, 'wa nb'), (1255, 1148, 1370, 1455, 'da ns'),
  # narrow house with the closed shop
  (1478, 635, 1568, 785, 'w'), (1656, 635, 1752, 785, 'w'),
  (1478, 900, 1568, 1070, 'w'), (1656, 900, 1752, 1070, 'w'),
  (1440, 1170, 1680, 1385, 'w nb'), (1702, 1215, 1792, 1450, 'd ns'),
  # pub with the oxblood front
  (1904, 538, 2016, 730, 'w'), (2086, 538, 2199, 730, 'w'), (2269, 538, 2384, 730, 'w'),
  (1904, 818, 2021, 1038, 'w'), (2086, 818, 2199, 1038, 'w'), (2269, 818, 2386, 1038, 'w'),
  (1876, 1210, 1984, 1455, 'd ns'), (2024, 1150, 2266, 1350, 'w nb'), (2309, 1220, 2404, 1455, 'd ns'),
  # yellow-brick corner building (front face only) with its closed shop
  (2554, 555, 2644, 722, 'w'), (2729, 555, 2824, 722, 'w'),
  (2554, 825, 2646, 1030, 'w'), (2729, 825, 2824, 1030, 'w'),
  (2504, 1160, 2724, 1390, 'w nb'), (2764, 1210, 2864, 1455, 'd ns'),
 ],
}


def best(prof, c, sign, rad=6):
    """The strongest edge of the right direction within rad px of c, if it is clear enough."""
    lo, hi = max(2, c - rad), min(len(prof) - 3, c + rad)
    v, i = max((sign * (prof[i + 2] - prof[i - 2]), i) for i in range(lo, hi))
    return i if v > 25 else c


out, moves = [], []
for k, rows in R.items():
    im = cv2.imread(str(HERE / f'assets/fronts/north-{k}.png')); L = im.astype(np.float32).mean(-1)
    ov = im.copy(); cuts = CUTS[k]
    for X0, Y0, X1, Y1, fl in rows:
        fl = fl.split(); kind = fl[0]
        if 'ns' not in fl:
            ys = slice(Y0 + (Y1 - Y0) // 5, Y1 - (Y1 - Y0) // 5); colp = L[ys, :].mean(0)
            nX0, nX1 = best(colp, X0, +1), best(colp, X1, -1)
            xs = slice(nX0 + (nX1 - nX0) // 4, nX1 - (nX1 - nX0) // 4); rowp = L[:, xs].mean(1)
            nY0 = Y0 if kind == 'wa' else best(rowp, Y0, +1)
            moves.append(max(abs(nX0 - X0), abs(nX1 - X1), abs(nY0 - Y0))); X0, X1, Y0 = nX0, nX1, nY0
        if kind in ('w', 'wa') and 'sill' in fl:  # opt-in: the search often stopped at a stone surround or a lit candle (16 Dec)
            # Sill: the first row near the bottom where pale paint spreads beyond the frame's sides.
            ref = L[Y0 + (Y1 - Y0) // 3: Y1 - (Y1 - Y0) // 3, X0 - 14:X0 - 4].mean()
            for y in range(Y1 - 45, min(Y1 + 12, H - 1)):
                if (L[y, X0 - 14:X0 - 4].mean() + L[y, X1 + 4:X1 + 14].mean()) / 2 > ref + 45:
                    if y > Y0 + (Y1 - Y0) * 0.6: Y1 = y
                    break
        cx = (X0 + X1) / 2; b = max(i for i in range(len(cuts) - 1) if cuts[i] <= cx); w = cuts[b + 1] - cuts[b]
        u0, u1 = max(0.005, (X0 - cuts[b]) / w), min(0.995, (X1 - cuts[b]) / w)
        op = {}
        # Depths read at walking distance: shop windows and doors are set well back (as real shopfronts are), upper sashes a little less.
        if kind in ('w', 'wa'): op = {'win': 1, 'depth': 0.32 if 'nb' in fl else 0.2}
        elif 'deep' in fl: op = {'depth': 0.34}
        else: op = {'depth': 0.32}
        if kind in ('wa', 'da'): op['arch'] = 1
        for f_ in fl:
            if f_.startswith('in='):  # the entrance door inside a big opening, set further back: in=X0:X1:Y0 in strip px
                a, c, y = (int(n) for n in f_[3:].split(':')); op['inner'] = [round((a - cuts[b]) / w, 4), round((c - cuts[b]) / w, 4), round(y / H, 4)]
            if f_.startswith('sp='):  # a splayed entrance: the doorway X0:X1 at the back, D m behind a thin frame at the wall face
                a, c, dd = f_[3:].split(':'); op = {'depth': 0.06, 'inner': [round((int(a) - cuts[b]) / w, 4), round((int(c) - cuts[b]) / w, 4)], 'splay': float(dd)}
        out.append([SI[k], b, round(u0, 4), round(u1, 4), round(Y0 / H, 4), round(Y1 / H, 4)] + ([op] if op else []))
        col = (0, 255, 0) if kind.startswith('w') else (0, 128, 255)
        cv2.rectangle(ov, (int(X0), int(Y0)), (int(X1), int(Y1)), col, 4)
    for x in cuts: cv2.line(ov, (x, 0), (x, H), (0, 0, 255), 3)
    if os.environ.get('CHECK_DIR'): cv2.imwrite(os.path.join(os.environ['CHECK_DIR'], f'check-north-{k}.jpg'), cv2.resize(ov, None, fx=0.5, fy=0.5))
json.dump(out, open(HERE / 'tools/north-wins.json', 'w'))
print(len(out), 'openings; snap moves (px, largest):', sorted(moves)[-6:], 'median', int(np.median(moves)) if moves else 0)
