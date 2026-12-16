"""Measure the East openings (windows, doors, shop entrances, railway arches) for the 3D street.

Each opening below is a rough box marked by hand on gridded close-ups of the cleaned strips (assets/fronts/east-*.png),
in strip pixels. Windows are snapped to their painted frame (the strongest light/dark edge near each side, as tools/snap.py
does for Central) and stop at the top of a painted sill. Output: tools/east-wins.json, one entry per opening:
[strip, building, u0, u1, v0, v1, options] with u across the building and v down the 1536 px strip.

Kinds: w = window, wa = arched window, d = door or shop entrance, da = arched doorway (a railway arch, a loading bay).
Extra flags: nb = shop window (set deeper), ns = keep the box as marked (no snapping), deep = set further back,
in=X0:X1:Y0 = the entrance door inside a big opening (left, right, top in strip px), set a further 0.4 m back.
Needs numpy and opencv-python-headless. Run from prototypes/central-street:  python tools/east_wins.py  (set CHECK_DIR to also save overlays of every box)

Since 16 Dec 2026 the snap moves an edge at most 6 px and the sill search runs only for boxes flagged 'sill': the old 18 px snap
and sill search often jumped to a stone surround or stopped at a lit candle, so the hand-marked box (checked on overlays) is trusted.
"""
from pathlib import Path
import json, os, numpy as np, cv2

HERE = Path(__file__).resolve().parent.parent
CUTS = {'a': [0, 560, 1470, 2130, 2752], 'b': [0, 740, 1412, 2125, 2752],
        'c': [0, 745, 1532, 2062, 2690], 'd': [0, 545, 1062, 1542, 1860, 2475, 3168]}
SI = {'a': 0, 'b': 1, 'c': 2, 'd': 3}
H = 1536

R = {
 'a': [
  # weavers' house: dormers, two floors of sashes, front door, wine bar entrance and windows
  (148, 356, 235, 420, 'w nb'), (348, 356, 435, 420, 'w nb'),
  (75, 560, 155, 745, 'w'), (232, 558, 312, 745, 'w'), (390, 558, 470, 745, 'w'),
  (78, 855, 150, 1050, 'w'), (235, 855, 308, 1050, 'w'), (393, 855, 467, 1050, 'w'),
  (58, 1168, 140, 1440, 'd ns'), (290, 1180, 358, 1440, 'd ns'),
  (185, 1172, 255, 1380, 'w nb'), (378, 1172, 512, 1380, 'w nb'),
  # two railway arches, glazed right back
  (624, 972, 994, 1440, 'da ns deep in=728:853:1225'), (1054, 974, 1394, 1440, 'da ns deep in=1165:1288:1225'),
  # warehouse: three bays of windows, the loading doors up the middle, the restaurant front
  (1545, 378, 1675, 525, 'w'), (1925, 378, 2053, 525, 'w'),
  (1545, 620, 1675, 800, 'w'), (1925, 620, 2053, 800, 'w'),
  (1545, 895, 1675, 1075, 'w'), (1925, 895, 2053, 1075, 'w'),
  (1730, 375, 1870, 590, 'w ns'), (1730, 640, 1870, 850, 'w ns'), (1730, 905, 1870, 1120, 'w ns'),
  (1535, 1175, 1735, 1385, 'w nb'), (1865, 1175, 2070, 1385, 'w nb'), (1752, 1235, 1848, 1440, 'd ns'),
  # yellow stock-brick pub: dormers, two floors of sashes, two doors and the pub window
  (2210, 362, 2290, 445, 'w nb'), (2380, 362, 2460, 445, 'w nb'), (2550, 362, 2630, 445, 'w nb'),
  (2210, 592, 2300, 750, 'w'), (2382, 592, 2470, 750, 'w'), (2552, 592, 2640, 750, 'w'),
  (2210, 862, 2300, 1035, 'w'), (2382, 862, 2470, 1035, 'w'), (2552, 862, 2640, 1035, 'w'),
  (2172, 1210, 2282, 1440, 'd ns'), (2607, 1185, 2697, 1440, 'd ns'), (2330, 1145, 2560, 1345, 'w nb'),
 ],
 'b': [
  # green bow-front house (the bow itself projects, so only its doors are set back)
  (95, 425, 200, 592, 'w'), (315, 425, 420, 592, 'w'), (532, 425, 640, 592, 'w'),
  (95, 705, 200, 905, 'w'), (315, 705, 422, 905, 'w'), (535, 705, 642, 905, 'w'),
  (75, 1150, 175, 1440, 'd ns'), (585, 1150, 670, 1440, 'd ns'),
  # polychrome workshop
  (812, 365, 925, 500, 'w'), (990, 365, 1132, 500, 'w'), (1200, 365, 1312, 500, 'w'),
  (812, 605, 928, 770, 'w'), (990, 605, 1135, 770, 'w'), (1200, 605, 1315, 770, 'w'),
  (812, 880, 928, 1055, 'w'), (990, 880, 1135, 1055, 'w'), (1200, 880, 1315, 1055, 'w'),
  (800, 1150, 985, 1375, 'w nb'), (1155, 1150, 1335, 1375, 'w nb'), (1012, 1215, 1120, 1440, 'd ns'),
  # cast-iron showroom
  (1500, 380, 1605, 585, 'w'), (1688, 380, 1792, 585, 'w'), (1878, 380, 1982, 585, 'w'),
  (1470, 730, 2005, 1010, 'w ns'),
  (1470, 1075, 1640, 1390, 'w ns'), (1840, 1075, 2005, 1390, 'w ns'), (1660, 1195, 1815, 1440, 'd ns'),
  # terraced home (its ground-floor window sits behind the 3D railings)
  (2218, 445, 2332, 605, 'w'), (2494, 445, 2605, 605, 'w'),
  (2218, 745, 2342, 955, 'w'), (2495, 745, 2610, 955, 'w'),
  (2142, 1092, 2287, 1440, 'd ns'), (2428, 1100, 2585, 1325, 'w nb'),
 ],
 'c': [
  # Dalston parade
  (97, 358, 192, 545, 'w'), (315, 358, 415, 545, 'w'), (540, 358, 640, 545, 'w'),
  (95, 700, 198, 915, 'w'), (310, 700, 420, 915, 'w'), (535, 700, 645, 915, 'w'),
  (50, 1160, 140, 1440, 'd ns'), (345, 1170, 440, 1440, 'd ns'),
  (183, 1083, 313, 1340, 'w nb'), (480, 1080, 688, 1340, 'w nb'),
  # former chapel
  (838, 620, 935, 890, 'wa'), (1065, 600, 1195, 885, 'wa'), (1322, 625, 1418, 890, 'wa'),
  (838, 1078, 935, 1290, 'wa'), (1322, 1078, 1418, 1290, 'wa'),
  (1050, 1120, 1205, 1418, 'da ns'),
  # low cocktail bar
  (1608, 795, 1718, 980, 'w'), (1850, 795, 1960, 980, 'w'),
  (1565, 1200, 1645, 1440, 'd ns'), (1690, 1180, 2012, 1330, 'w nb'),
  # model dwellings over a closed shop
  (2160, 302, 2232, 428, 'w'), (2312, 302, 2385, 428, 'w'), (2493, 302, 2565, 428, 'w'),
  (2160, 552, 2232, 685, 'w'), (2312, 552, 2385, 685, 'w'), (2493, 552, 2565, 685, 'w'),
  (2160, 820, 2235, 960, 'w'), (2312, 820, 2387, 960, 'w'), (2493, 820, 2567, 960, 'w'),
  (2115, 1165, 2205, 1440, 'd ns'), (2255, 1160, 2600, 1362, 'w nb'),
 ],
 'd': [
  # lit arch and closed arch
  (97, 855, 502, 1450, 'da ns deep in=238:365:1132'), (600, 855, 1000, 1450, 'da ns deep in=768:858:1135'),
  # brewery
  (1150, 710, 1197, 840, 'wa'), (1270, 708, 1342, 840, 'wa'), (1418, 712, 1465, 840, 'wa'),
  (1150, 925, 1198, 1080, 'w'), (1270, 925, 1345, 1080, 'w'), (1418, 927, 1465, 1080, 'w'),
  (1125, 1250, 1183, 1355, 'w nb'), (1213, 1235, 1400, 1370, 'w nb'), (1435, 1250, 1488, 1355, 'w nb'),
  # narrow black house
  (1595, 790, 1665, 905, 'w'), (1735, 788, 1805, 905, 'w'),
  (1595, 988, 1665, 1128, 'w'), (1738, 988, 1805, 1128, 'w'),
  (1580, 1235, 1740, 1380, 'w nb'), (1765, 1255, 1825, 1450, 'd ns'),
  # corner pub
  (1910, 605, 1955, 745, 'w'), (2098, 590, 2180, 730, 'w'), (2292, 592, 2372, 730, 'w'),
  (1910, 860, 1955, 1035, 'w'), (2098, 855, 2180, 1020, 'w'), (2292, 855, 2372, 1020, 'w'),
  (2050, 1135, 2260, 1345, 'w nb'), (2310, 1200, 2425, 1460, 'd ns'), (1908, 1210, 1985, 1440, 'd ns'),
  # closed warehouse: arched windows and three loading bays
  (2570, 640, 2655, 780, 'wa'), (2750, 595, 2890, 800, 'wa'), (2988, 650, 3075, 780, 'wa'),
  (2575, 850, 2653, 1015, 'w'), (2752, 855, 2885, 1050, 'w'), (2990, 850, 3070, 1015, 'w'),
  (2540, 1110, 2680, 1450, 'da ns deep'), (2750, 1110, 2895, 1450, 'da ns deep'), (2962, 1110, 3098, 1450, 'da ns deep'),
 ],
}


def best(prof, c, sign, rad=6):
    """The strongest edge of the right direction within rad px of c, if it is clear enough."""
    lo, hi = max(2, c - rad), min(len(prof) - 3, c + rad)
    v, i = max((sign * (prof[i + 2] - prof[i - 2]), i) for i in range(lo, hi))
    return i if v > 25 else c


out, moves = [], []
for k, rows in R.items():
    im = cv2.imread(str(HERE / f'assets/fronts/east-{k}.png')); L = im.astype(np.float32).mean(-1)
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
        out.append([SI[k], b, round(u0, 4), round(u1, 4), round(Y0 / H, 4), round(Y1 / H, 4)] + ([op] if op else []))
        col = (0, 255, 0) if kind.startswith('w') else (0, 128, 255)
        cv2.rectangle(ov, (int(X0), int(Y0)), (int(X1), int(Y1)), col, 4)
    for x in cuts: cv2.line(ov, (x, 0), (x, H), (0, 0, 255), 3)
    if os.environ.get('CHECK_DIR'): cv2.imwrite(os.path.join(os.environ['CHECK_DIR'], f'check-east-{k}.jpg'), cv2.resize(ov, None, fx=0.5, fy=0.5))
json.dump(out, open(HERE / 'tools/east-wins.json', 'w'))
print(len(out), 'openings; snap moves (px, largest):', sorted(moves)[-6:], 'median', int(np.median(moves)) if moves else 0)
