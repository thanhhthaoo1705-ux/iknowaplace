"""Measure the West openings (windows, doors, shopfronts) and the bays for the 3D street, and inject them into the page.

Same method as tools/south_wins.py: each opening is a rough box marked by hand on gridded close-ups of the lined-up strips
(assets/fronts/west-*.png, from tools/clean_west.py), in strip pixels read off the grid labels. Windows are snapped to their
painted frame and stop at the top of a painted sill. Output: tools/west-wins.json, one entry per opening:
[strip, building, u0, u1, v0, v1, options], and the WEST_OPENINGS line in journey-template.html (then run tools/rebuild.py).

Kinds: w = window, wa = arched window, d = door or shop entrance, da = arched doorway, bay = a bay built as a real box.
Flags: nb = shop window (set deeper), ns = keep the box as marked (no snapping), out=M = how far a bay stands proud (default BAY_OUT),
bay=F0:F1:YR:R0:R1:E0:E1:YE = the bay's front face and the outline of its painted roof (measured on full-size crops).
Bays (13 Dec 2026): the lilac Notting Hill home's ground-floor bay (B), the Earl's Court home's first-floor bay (D), and the
terracotta Brompton Road building's corner oriel (F), which is shallower (0.3 m) because its painted dome stays on the wall.
Left flat on purpose: dormers (K), balustrades, and the Cheyne Walk balcony (its windows are recessed behind it).
Needs numpy and opencv-python-headless. Run from prototypes/central-street:  python tools/west_wins.py  (set CHECK_DIR for overlays)

Since 16 Dec 2026 the snap moves an edge at most 6 px and the sill search runs only for boxes flagged 'sill': the old 18 px snap
and sill search often jumped to a stone surround or stopped at a lit candle, so the hand-marked box (checked on overlays) is trusted.
"""
from pathlib import Path
import json, os, re, numpy as np, cv2

HERE = Path(__file__).resolve().parent.parent
CUTS = {'a': [0, 702, 1338, 1950, 2700], 'b': [20, 893, 1507, 2035, 2722], 'c': [0, 612, 1290, 1976],
        'd': [52, 828, 1424, 1958, 2448, 3158], 'e': [220, 803, 1424, 2023, 2752], 'f': [0, 802, 1472, 2093, 2752],
        'g': [0, 818, 1562, 2168, 2752], 'h': [0, 714, 1382, 2054, 2752], 'i': [0, 698, 1367, 2072, 2752],
        'j': [150, 754], 'k': [1463, 2137]}
SI = {k: i for i, k in enumerate('abcdefghijk')}
H = 1536
BAY_OUT = 0.55


def row(xs, y0, y1, kind='w'):
    """A row of windows at the same height: xs = [(x0, x1), ...]."""
    return [(a, y0, b, y1, kind) for a, b in xs]


R = {
 'a': [
  # pink Portobello house over the navy restaurant
  *row([(147, 297), (425, 580)], 405, 612), *row([(142, 300), (420, 575)], 725, 965),
  (75, 1150, 240, 1460, 'd ns'), (292, 1100, 642, 1350, 'w nb'),
  # mint house over the bottle-green wine bar
  *row([(812, 950), (1080, 1225)], 413, 625), *row([(808, 958), (1075, 1230)], 733, 975),
  (742, 1110, 867, 1460, 'd ns'), (900, 1100, 1167, 1350, 'w nb'), (1205, 1170, 1295, 1460, 'd ns'),
  # lemon house over the teal cocktail bar
  *row([(1450, 1560), (1725, 1842)], 425, 620), *row([(1447, 1563), (1725, 1842)], 750, 958),
  (1383, 1160, 1492, 1460, 'd ns'), (1533, 1108, 1753, 1350, 'w nb'), (1800, 1160, 1892, 1460, 'd ns'),
  # cream Notting Hill corner pub
  *row([(2075, 2167), (2283, 2375), (2495, 2587)], 392, 558), *row([(2070, 2175), (2280, 2383), (2492, 2592)], 692, 925),
  (2020, 1085, 2208, 1320, 'w nb'), (2263, 1095, 2392, 1460, 'd ns'), (2455, 1085, 2642, 1320, 'w nb'),
 ],
 'b': [
  # white Westbourne Grove Italianate over the plum restaurant
  *row([(167, 275), (408, 520), (655, 767)], 450, 625), *row([(167, 275), (408, 517), (658, 767)], 775, 992),
  (133, 1133, 342, 1367, 'w nb'), (400, 1150, 542, 1460, 'd ns'), (597, 1133, 808, 1367, 'w nb'),
  # lilac Notting Hill home with its ground-floor bay
  *row([(1020, 1120), (1267, 1370)], 483, 650), *row([(1020, 1125), (1267, 1375)], 792, 983),
  (933, 1125, 1030, 1460, 'd ns'),
  (1060, 1060, 1400, 1468, 'bay ns bay=1143:1320:1030:1135:1330:1060:1400:1060'),
  # brown-brick Kensington Church Street house over the ochre wine bar
  *row([(1608, 1708), (1833, 1933)], 500, 658), *row([(1608, 1713), (1833, 1942)], 800, 1008),
  (1550, 1200, 1650, 1460, 'd ns'), (1692, 1150, 1875, 1375, 'w nb'), (1908, 1210, 1992, 1460, 'd ns'),
  # red-brick King's Road building over the navy cocktail bar
  *row([(2142, 2242), (2320, 2425), (2503, 2605)], 467, 633), *row([(2142, 2245), (2320, 2428), (2503, 2608)], 792, 983),
  (2097, 1137, 2280, 1363, 'w nb'), (2320, 1150, 2430, 1460, 'd ns'), (2472, 1137, 2658, 1363, 'w nb'),
 ],
 'c': [
  # cream mews home: hayloft door, window, ground-floor window and stable doors
  (83, 663, 208, 958, 'w ns'), (358, 667, 483, 883, 'w'), (58, 1097, 183, 1308, 'w'), (250, 1047, 567, 1460, 'd ns'),
  # pale blue mews pub
  *row([(767, 888), (1042, 1162)], 663, 883),
  (692, 1130, 797, 1460, 'd ns'), (842, 1042, 997, 1300, 'w nb'), (1033, 1042, 1237, 1300, 'w nb'),
  # sage mews home with carriage doors
  *row([(1430, 1563), (1705, 1842)], 650, 883), (1358, 1033, 1500, 1460, 'd ns'), (1567, 1042, 1942, 1460, 'd ns'),
 ],
 'd': [
  # Hammersmith riverside pub
  *row([(175, 292), (387, 500), (603, 725)], 575, 737), *row([(180, 297), (400, 513), (617, 733)], 833, 1033),
  (125, 1167, 213, 1460, 'd ns'), (258, 1158, 370, 1367, 'w nb'), (408, 1167, 508, 1460, 'd ns'), (550, 1158, 663, 1367, 'w nb'),
  (700, 1233, 783, 1460, 'd ns'),
  # Fulham Road parade over the plum cocktail bar
  *row([(913, 1003), (1087, 1175), (1258, 1350)], 583, 733), *row([(917, 1005), (1087, 1180), (1262, 1350)], 850, 1033),
  (897, 1183, 980, 1460, 'd ns'), (1020, 1167, 1380, 1375, 'w nb'),
  # Earl's Court home: second-floor sashes, the first-floor bay, the closed navy shop
  *row([(1542, 1633), (1750, 1842)], 575, 733),
  (1535, 800, 1855, 1070, 'bay ns bay=1603:1785:758:1608:1790:1530:1860:800'),
  (1583, 1150, 1800, 1400, 'w nb'), (1817, 1170, 1908, 1460, 'd ns'),
  # powder-blue Notting Hill house over the teal restaurant
  *row([(2053, 2153), (2253, 2355)], 617, 775), *row([(2058, 2153), (2258, 2353)], 867, 1058),
  (2003, 1233, 2075, 1460, 'd ns'), (2113, 1170, 2300, 1383, 'w nb'), (2333, 1233, 2408, 1460, 'd ns'),
  # Shepherd's Bush pub
  *row([(2553, 2650), (2750, 2853), (2947, 3037)], 587, 742),
  (2550, 842, 2653, 1033, 'w'), (2747, 842, 2853, 1033, 'wa'), (2942, 842, 3042, 1033, 'w'),
  (2497, 1170, 2567, 1460, 'd ns'), (2608, 1158, 2733, 1375, 'w nb'), (2767, 1170, 2883, 1460, 'd ns'), (2925, 1158, 3092, 1375, 'w nb'),
 ],
 'e': [
  # King's Road corner pub (its front face only)
  *row([(325, 400), (480, 553), (633, 708)], 297, 420), *row([(325, 400), (475, 558), (630, 708)], 525, 670),
  *row([(320, 408), (472, 558), (625, 713)], 797, 997, 'wa'),
  (292, 1133, 400, 1350, 'w nb'), (458, 1133, 575, 1460, 'd ns'), (620, 1133, 750, 1350, 'w nb'),
  # Holland Park Avenue building over the navy restaurant
  *row([(900, 975), (1072, 1153), (1255, 1333)], 492, 650), *row([(900, 975), (1072, 1155), (1255, 1333)], 797, 992),
  (867, 1217, 937, 1460, 'd ns'), (983, 1130, 1167, 1367, 'w nb'), (1192, 1130, 1383, 1367, 'w nb'),
  # peach King's Road building over the teal cocktail bar
  *row([(1503, 1583), (1680, 1758), (1863, 1942)], 500, 650), *row([(1503, 1583), (1680, 1758), (1863, 1942)], 797, 992),
  (1475, 1200, 1558, 1460, 'd ns'), (1600, 1133, 1842, 1358, 'w nb'), (1875, 1200, 1970, 1460, 'd ns'),
  # Richmond Georgian over the plum wine bar
  *row([(2120, 2230), (2337, 2445), (2550, 2655)], 442, 625), *row([(2120, 2230), (2337, 2445), (2550, 2658)], 753, 992),
  (2058, 1133, 2275, 1358, 'w nb'), (2317, 1142, 2450, 1460, 'da ns'), (2492, 1133, 2708, 1358, 'w nb'),
 ],
 'f': [
  # Eaton Square home
  *row([(125, 208), (358, 442), (592, 675)], 453, 603), *row([(125, 213), (358, 447), (592, 680)], 767, 950),
  *row([(130, 220), (353, 442)], 1120, 1342), (570, 1175, 700, 1460, 'd ns'),
  # Brompton Road terracotta building: windows, the corner oriel, the plum cocktail bar
  *row([(997, 1053), (1083, 1142)], 383, 492), *row([(905, 972), (1033, 1100), (1163, 1230)], 608, 747),
  *row([(905, 972), (1033, 1100), (1163, 1230)], 867, 1030),
  (1275, 262, 1470, 1050, 'bay ns out=0.3 bay=1322:1415:242:1290:1455:1275:1470:262'),
  (870, 1217, 947, 1460, 'd ns'), (1000, 1158, 1287, 1375, 'w nb'), (1340, 1217, 1425, 1460, 'd ns'),
  # Elizabeth Street building over the navy restaurant
  *row([(1567, 1650), (1737, 1825), (1913, 1997)], 575, 733), *row([(1567, 1650), (1742, 1825), (1917, 2000)], 863, 1033),
  (1522, 1158, 1703, 1367, 'w nb'), (1745, 1167, 1833, 1460, 'd ns'), (1863, 1158, 2042, 1367, 'w nb'),
  # Motcomb Street building over the bottle-green wine bar
  *row([(2183, 2267), (2370, 2458), (2567, 2658)], 547, 700), *row([(2183, 2270), (2370, 2462), (2563, 2658)], 800, 1025, 'wa'),
  (2137, 1155, 2325, 1367, 'w nb'), (2358, 1158, 2475, 1460, 'd ns'), (2517, 1155, 2708, 1367, 'w nb'),
 ],
 'g': [
  # Holland Park villa (home)
  *row([(130, 208), (363, 442), (603, 680)], 292, 400), *row([(130, 208), (363, 447), (600, 680)], 492, 642),
  *row([(130, 217), (358, 450), (600, 683)], 775, 975), *row([(133, 230), (370, 475)], 1117, 1333),
  (617, 1170, 733, 1460, 'd ns'),
  # Lancaster Gate hotel over its oxblood restaurant
  *row([(933, 1008), (1150, 1225), (1367, 1442)], 308, 417), *row([(933, 1008), (1150, 1225), (1367, 1442)], 520, 658),
  *row([(930, 1008), (1150, 1230), (1367, 1442)], 797, 1000),
  (879, 1140, 1072, 1378, 'w nb ns'), (1130, 1147, 1258, 1460, 'd ns'), (1300, 1137, 1500, 1375, 'w nb'),
  # Cheyne Walk home (its first-floor windows sit behind the painted iron balcony)
  *row([(1630, 1713), (1813, 1897), (1997, 2080)], 383, 483), *row([(1630, 1713), (1813, 1897), (1997, 2080)], 580, 717),
  *row([(1630, 1717), (1813, 1900), (1997, 2083)], 833, 1050, 'w nb'),
  (1608, 1150, 1717, 1460, 'da ns'), *row([(1817, 1900), (2000, 2083)], 1150, 1347),
  # Kensington High Street building over the ochre restaurant
  *row([(2267, 2350), (2420, 2503), (2575, 2658)], 525, 675), *row([(2267, 2353), (2420, 2508), (2575, 2662)], 813, 997),
  (2225, 1217, 2325, 1460, 'd ns'), (2350, 1133, 2708, 1375, 'w nb'),
 ],
 'h': [
  # Eaton Square terrace: four matching homes
  *row([(133, 217), (342, 425), (550, 633), (803, 887), (1008, 1095), (1217, 1300),
        (1467, 1553), (1675, 1758), (1883, 1970), (2137, 2220), (2347, 2430), (2553, 2637)], 417, 563),
  *row([(130, 217), (338, 425), (550, 637), (803, 892), (1008, 1097), (1217, 1303),
        (1467, 1557), (1675, 1762), (1883, 1972), (2137, 2225), (2347, 2433), (2553, 2640)], 725, 892),
  *row([(130, 225), (333, 430), (808, 903), (1005, 1100), (1475, 1567), (1670, 1763), (2142, 2233), (2342, 2433)], 1108, 1325),
  (542, 1155, 663, 1460, 'd ns'), (1213, 1155, 1333, 1460, 'd ns'), (1875, 1155, 1997, 1460, 'd ns'), (2547, 1155, 2658, 1460, 'd ns'),
 ],
 'i': [
  # Notting Hill pastel terrace: four homes
  *row([(108, 192), (308, 392), (508, 592), (792, 880), (992, 1083), (1197, 1283),
        (1475, 1563), (1675, 1767), (1880, 1970), (2163, 2258), (2362, 2453), (2567, 2658)], 375, 533),
  *row([(100, 200), (300, 400), (503, 600), (783, 883), (987, 1087), (1187, 1287),
        (1470, 1575), (1670, 1775), (1875, 1980), (2158, 2258), (2358, 2458), (2563, 2662)], 658, 883),
  *row([(153, 300), (1080, 1225), (1525, 1683), (2453, 2617)], 1042, 1317),
  (497, 1100, 625, 1460, 'd ns'), (770, 1100, 900, 1460, 'd ns'), (1858, 1100, 1992, 1460, 'd ns'), (2133, 1100, 2270, 1460, 'd ns'),
 ],
 'j': [
  # Dutch-gabled Chelsea corner pub
  *row([(350, 420), (497, 567)], 308, 442), *row([(253, 342), (417, 503), (578, 667)], 547, 703),
  *row([(253, 345), (413, 508), (578, 670)], 820, 1008),
  (220, 1120, 358, 1350, 'w nb'), (400, 1130, 508, 1460, 'd ns'), (550, 1120, 708, 1350, 'w nb'),
 ],
 'k': [
  # Chester Square home (dormers left flat)
  *row([(1563, 1642), (1767, 1842), (1970, 2047)], 463, 580), *row([(1563, 1642), (1767, 1842), (1970, 2047)], 675, 800),
  *row([(1563, 1642), (1767, 1842), (1970, 2047)], 917, 1067),
  (1567, 1192, 1650, 1375, 'w'), (1770, 1233, 1870, 1460, 'd ns'),
 ],
}


def best(prof, c, sign, rad=6):
    """The strongest edge of the right direction within rad px of c, if it is clear enough."""
    lo, hi = max(2, c - rad), min(len(prof) - 3, c + rad)
    v, i = max((sign * (prof[i + 2] - prof[i - 2]), i) for i in range(lo, hi))
    return i if v > 25 else c


out, moves = [], []
for k, rows in R.items():
    im = cv2.imread(str(HERE / f'assets/fronts/west-{k}.png')); L = im.astype(np.float32).mean(-1)
    ov = im.copy(); cuts = CUTS[k]
    for X0, Y0, X1, Y1, fl in rows:
        fl = fl.split(); kind = fl[0]
        cx = (X0 + X1) / 2
        if not cuts[0] <= cx < cuts[-1]:
            continue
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
        # Depths read at walking distance: shop windows and doors are set well back, upper sashes a little less.
        if kind in ('w', 'wa'): op = {'win': 1, 'depth': 0.32 if 'nb' in fl else 0.2}
        elif kind == 'bay': op = {'depth': BAY_OUT}
        else: op = {'depth': 0.32}
        if kind in ('wa', 'da'): op['arch'] = 1
        for f_ in fl:
            if f_.startswith('out='): op['depth'] = float(f_[4:])
            if f_.startswith('bay='):  # bay front face F0:F1 and its painted roof YR, R0:R1, YE, E0:E1, in strip px
                f0, f1, yr, r0, r1, e0, e1, ye = (int(n) for n in f_[4:].split(':'))
                U = lambda x: round((x - cuts[b]) / w, 4)
                op['bay'] = [U(f0), U(f1), round(yr / H, 4), U(r0), U(r1), U(e0), U(e1), round(ye / H, 4)]
        out.append([SI[k], b, round(u0, 4), round(u1, 4), round(Y0 / H, 4), round(Y1 / H, 4), op])
        col = (255, 0, 255) if kind == 'bay' else (0, 255, 0) if kind.startswith('w') else (0, 128, 255)
        cv2.rectangle(ov, (int(X0), int(Y0)), (int(X1), int(Y1)), col, 4)
    for x in cuts: cv2.line(ov, (x, 0), (x, H), (0, 0, 255), 3)
    if os.environ.get('CHECK_DIR'): cv2.imwrite(os.path.join(os.environ['CHECK_DIR'], f'check-west-{k}.jpg'), cv2.resize(ov, None, fx=0.5, fy=0.5))
json.dump(out, open(HERE / 'tools/west-wins.json', 'w'))
print(len(out), 'openings; snap moves (px, largest):', sorted(moves)[-6:], 'median', int(np.median(moves)) if moves else 0)

# Inject into the page: one WEST_OPENINGS line plus the line that hands each opening to its strip (as South's).
tpl = HERE / 'journey-template.html'; t = tpl.read_text()
line = ('// West openings and bays, measured by tools/west_wins.py (same format as South\'s; bays are built by bayBox).\n'
        'const WEST_OPENINGS = ' + json.dumps(out) + ';\n'
        "WEST_OPENINGS.forEach(([si, b, ...r]) => { const st = FRONTS.West.strips[si]; while (st.length < 6) st.push(null); if (!st[5]) st[5] = []; (st[5][b] = st[5][b] || []).push(r); });\n")
if 'const WEST_OPENINGS = ' in t:
    t = re.sub(r"// West openings and bays.*?\nconst WEST_OPENINGS = .*?\nWEST_OPENINGS\.forEach.*?\n", lambda m: line, t, flags=re.S)
else:
    anchor = next(l for l in t.split('\n') if l.startswith('SOUTH_OPENINGS.forEach')) + '\n'
    t = t.replace(anchor, anchor + line)
tpl.write_text(t)
print('WEST_OPENINGS written to journey-template.html')
