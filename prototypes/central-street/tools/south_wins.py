"""Measure the South openings (windows, doors, shopfronts, arches) and the three bay windows for the 3D street.

Same method as tools/north_wins.py: each opening is a rough box marked by hand on gridded close-ups of the lined-up strips
(assets/fronts/south-*.png, from tools/clean_south.py), in strip pixels, read off the grid labels (never off a scaled preview).
Windows are snapped to their painted frame and stop at the top of a painted sill. Output: tools/south-wins.json, one entry per
opening: [strip, building, u0, u1, v0, v1, options].

Kinds: w = window, wa = arched window, d = door or shop entrance, da = arched doorway, bay = a bay window built as a real box.
Flags: nb = shop window (set deeper), ns = keep the box as marked (no snapping), deep = set further back, tunnel = a carriage arch (0.9 m deep),
in=X0:X1:Y0 = the entrance door inside a big opening, set a further 0.4 m back, rc=X = a flat-topped arch with rounded corners,
psg=X:Y:S[:L:R[:E]] and pz=M = a walk-through passage carrying the painted passage (see tools/more_wins.py),
pq=X = the column (strip px) the far end shows where the arch's right side hides it, instead of a mirrored copy,
pe=X0:Y0:X1:Y1:S,... = boxes of the painted passage painted out (strip px), each filled from its left (S '<') or right ('>') edge column:
for a painted lamp that a real 3D lamp would otherwise stand next to (South C's far wall lantern, owner 16 Dec 2026) or a figure on a mirrored wall (South A),
bay=F0:F1:YR:R0:R1:E0:E1:YE = the bay's front face (F0..F1, where its angled sides turn) and the outline of its painted roof: top row YR,
R0..R1 wide there; eave row YE, E0..E1 wide there (measured on full-size crops, 13 Dec 2026: the 3D roof is shaped and textured from it).
A bay's box is X0..X1 at the wall, from its eave (Y0) to the underside of its base (Y1); it stands BAY_OUT metres proud of the wall.
Left flat on purpose: dormers, and the segmental fanlights over D's railway arches (only their shopfronts below are recessed).
Needs numpy and opencv-python-headless. Run from prototypes/central-street:  python tools/south_wins.py  (set CHECK_DIR to also save overlays)

Since 16 Dec 2026 the snap moves an edge at most 6 px and the sill search runs only for boxes flagged 'sill': the old 18 px snap
and sill search often jumped to a stone surround or stopped at a lit candle, so the hand-marked box (checked on overlays) is trusted.
"""
from pathlib import Path
import json, os, numpy as np, cv2

HERE = Path(__file__).resolve().parent.parent
CUTS = {'a': [326, 961, 1517, 2057, 2752], 'b': [0, 903, 1444, 2019, 2713], 'c': [0, 983, 1415, 1870, 2308, 2752],
        'd': [59, 596, 1752, 2238, 2878, 3168]}
SI = {'a': 0, 'b': 1, 'c': 2, 'd': 3}
H = 1536
BAY_OUT = 0.55

R = {
 'a': [
  # Brixton gabled parade over the teal restaurant: the round-headed gable window, two floors of sashes, two shop windows and the door
  (604, 288, 658, 400, 'wa'),
  (472, 498, 538, 655, 'w'), (584, 498, 678, 655, 'w'), (724, 498, 792, 655, 'w'),
  (464, 795, 532, 990, 'w'), (578, 798, 680, 990, 'w'), (720, 798, 790, 990, 'w'),
  (378, 1128, 554, 1380, 'w nb'), (598, 1192, 678, 1465, 'd ns'), (712, 1125, 878, 1380, 'w nb'),
  # market arcade: the tall glazing behind the green iron frame, the side windows and the glowing arched passage
  (973, 635, 1093, 995, 'w nb ns'), (1116, 635, 1333, 995, 'w nb ns'), (1359, 635, 1481, 995, 'w nb ns'),
  (973, 1058, 1093, 1365, 'w nb ns'), (1359, 1058, 1481, 1365, 'w nb ns'), (1117, 1055, 1333, 1470, 'da ns rc=0.2 psg=1383:1250:0.38 pq=1284 pz=7.6 pd=0.06 pm=r pf=1465 pc=1250:1175 pl=1279:1111:12.4:0:c,1298:1148:9:0:c,1311:1170:7.6:0:c pe=1287:1198:1334:1452:<'),
  # pale stone house over the plum cocktail bar (dormers left flat)
  (1627, 505, 1715, 660, 'w'), (1835, 505, 1925, 660, 'w'),
  (1627, 805, 1717, 998, 'w'), (1835, 805, 1927, 998, 'w'),
  (1579, 1210, 1677, 1460, 'd ns'), (1705, 1132, 1973, 1368, 'w nb'),
  # Clapham pub: sashes, the arched first-floor windows, the arched bar windows and the fanlit central door
  (2147, 435, 2237, 590, 'w'), (2350, 435, 2439, 590, 'w'), (2554, 435, 2643, 590, 'w'),
  (2145, 720, 2237, 968, 'wa'), (2349, 720, 2439, 968, 'wa'), (2553, 720, 2643, 968, 'wa'),
  (2090, 1196, 2208, 1460, 'd ns'), (2257, 1115, 2357, 1352, 'wa nb'), (2387, 1115, 2499, 1460, 'da ns'), (2527, 1118, 2623, 1352, 'wa nb'),
 ],
 'b': [
  # Peckham factory: two floors of wide iron-framed windows, the long restaurant window and its open door
  (105, 405, 270, 605, 'w'), (375, 405, 543, 605, 'w'), (643, 405, 806, 605, 'w'),
  (105, 750, 270, 965, 'w'), (375, 750, 543, 965, 'w'), (643, 750, 806, 965, 'w'),
  (88, 1140, 700, 1398, 'w nb'), (712, 1140, 818, 1460, 'd ns'),
  # Rye Lane parade over the ochre wine bar
  (1148, 362, 1203, 455, 'w'),
  (1048, 565, 1138, 720, 'w'), (1213, 565, 1303, 720, 'w'),
  (1048, 865, 1140, 1040, 'w'), (1213, 865, 1308, 1040, 'w'),
  (963, 1235, 1058, 1455, 'd ns'), (1083, 1175, 1391, 1375, 'w nb'),
  # low gabled shop, closed
  (1689, 678, 1749, 802, 'w'),
  (1574, 905, 1666, 1072, 'w'), (1777, 905, 1871, 1072, 'w'),
  (1499, 1235, 1594, 1455, 'd ns'), (1614, 1190, 1854, 1375, 'w nb'), (1874, 1235, 1969, 1455, 'd ns'),
  # Battersea parade: gable window, second-floor sashes, the bay, the first-floor sash and the closed shop
  (2349, 290, 2397, 402, 'wa'),
  (2101, 518, 2181, 690, 'w'), (2364, 518, 2441, 690, 'w'),
  (2104, 838, 2181, 1030, 'w'),
  (2261, 798, 2571, 1045, 'bay ns bay=2354:2507:711:2357:2460:2240:2585:789'),
  (2057, 1225, 2147, 1450, 'd ns'), (2199, 1190, 2304, 1400, 'w nb'), (2324, 1235, 2429, 1455, 'd ns'), (2449, 1190, 2649, 1400, 'w nb'),
 ],
 'c': [
  # Borough building: four bays of sashes on two floors, the oxblood wine bar, and the carriage arch to the inn yard
  (95, 518, 193, 642, 'w'), (318, 518, 415, 642, 'w'), (540, 518, 640, 642, 'w'), (762, 518, 862, 642, 'w'),
  (98, 780, 195, 990, 'w'), (318, 780, 418, 990, 'w'), (543, 780, 642, 990, 'w'), (765, 780, 865, 990, 'w'),
  (62, 1205, 160, 1460, 'd ns'), (203, 1145, 528, 1360, 'w nb'), (700, 1100, 945, 1460, 'da ns psg=1130:1290:0.74:700:945 pz=1.64 pd=0.06 pf=1475 pc=800:1132 pa=822:1172:50 pl=860:1188:26:0.9:l> pe=903:1204:944:1251:<'),
  # hop merchant's building (dormers left flat)
  (1071, 635, 1148, 778, 'w'), (1238, 635, 1318, 778, 'w'),
  (1071, 895, 1151, 1075, 'w'), (1238, 895, 1321, 1075, 'w'),
  (1043, 1250, 1118, 1460, 'd ns'), (1148, 1190, 1368, 1392, 'w nb'),
  # Bermondsey Street warehouse: side windows, the stack of loading doors (recessed like windows), the navy cocktail bar
  (1503, 502, 1573, 595, 'w'), (1503, 715, 1573, 825, 'w'), (1505, 950, 1575, 1065, 'w'),
  (1655, 500, 1785, 670, 'w nb ns'), (1660, 730, 1780, 895, 'w nb ns'), (1660, 955, 1787, 1125, 'w nb ns'),
  (1460, 1250, 1545, 1455, 'd ns'), (1575, 1205, 1720, 1390, 'w nb'), (1750, 1255, 1830, 1455, 'd ns'),
  # yellow-brick house over the ochre front with arched glazing (dormer left flat)
  (1950, 650, 2030, 800, 'w'), (2135, 650, 2212, 800, 'w'),
  (1950, 918, 2032, 1080, 'w'), (2132, 915, 2212, 1080, 'w'),
  (1900, 1260, 1980, 1460, 'd ns'), (2012, 1205, 2260, 1392, 'w nb'),
  # yellow-brick house with the bay, over a closed green shop
  (2400, 595, 2478, 745, 'w'), (2578, 595, 2658, 745, 'w'),
  (2400, 845, 2666, 1112, 'bay ns bay=2466:2608:770:2480:2573:2385:2683:843'),
  (2353, 1250, 2438, 1455, 'd ns'), (2463, 1200, 2728, 1395, 'w nb'),
 ],
 'd': [
  # gabled parade with the bay, over a closed oxblood shop
  (229, 608, 299, 742, 'w'), (351, 608, 421, 742, 'w'),
  (189, 840, 467, 1095, 'bay ns bay=274:381:765:282:370:173:482:846'),
  (119, 1200, 269, 1390, 'w nb'), (284, 1200, 379, 1455, 'd ns'), (389, 1200, 534, 1390, 'w nb'),
  # Brixton railway arches: each shopfront below its fanlight, with its double door set further back
  (661, 1198, 1121, 1455, 'd ns deep in=828:954:1248'), (1221, 1198, 1676, 1455, 'd ns deep in=1386:1508:1250'),
  # brown-brick terraced home
  (1852, 670, 1940, 800, 'w'), (2064, 670, 2150, 800, 'w'),
  (1854, 915, 1942, 1080, 'w'), (2066, 915, 2154, 1080, 'w'),
  (1802, 1185, 1904, 1450, 'd ns'), (2017, 1190, 2127, 1370, 'w'),
  # Camberwell building over the plum restaurant
  (2333, 575, 2408, 710, 'w'), (2520, 575, 2593, 710, 'w'), (2703, 575, 2778, 710, 'w'),
  (2333, 865, 2408, 1040, 'w'), (2521, 865, 2593, 1040, 'w'), (2705, 865, 2778, 1040, 'w'),
  (2306, 1250, 2396, 1455, 'd ns'), (2470, 1178, 2823, 1390, 'w nb'),
  # pale stone house with a closed navy shop
  (2983, 655, 3073, 780, 'w'), (2983, 895, 3073, 1065, 'w'),
  (2908, 1235, 3003, 1455, 'd ns'), (3023, 1195, 3160, 1400, 'w nb'),
 ],
}


def best(prof, c, sign, rad=6):
    """The strongest edge of the right direction within rad px of c, if it is clear enough."""
    lo, hi = max(2, c - rad), min(len(prof) - 3, c + rad)
    v, i = max((sign * (prof[i + 2] - prof[i - 2]), i) for i in range(lo, hi))
    return i if v > 25 else c


out, moves = [], []
for k, rows in R.items():
    im = cv2.imread(str(HERE / f'assets/fronts/south-{k}.png')); L = im.astype(np.float32).mean(-1)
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
        elif kind == 'bay': op = {'depth': BAY_OUT}
        elif 'tunnel' in fl: op = {'depth': 0.9}
        elif 'deep' in fl: op = {'depth': 0.34}
        else: op = {'depth': 0.32}
        if kind in ('wa', 'da'): op['arch'] = 1
        for f_ in fl:
            if f_.startswith('bay='):  # bay front face F0:F1 and its painted roof YR, R0:R1, in strip px
                f0, f1, yr, r0, r1, e0, e1, ye = (int(n) for n in f_[4:].split(':'))
                U = lambda x: round((x - cuts[b]) / w, 4)
                op['bay'] = [U(f0), U(f1), round(yr / H, 4), U(r0), U(r1), U(e0), U(e1), round(ye / H, 4)]
            if f_.startswith('in='):  # the entrance door inside a big opening, set further back: in=X0:X1:Y0 in strip px
                a, c, y = (int(n) for n in f_[3:].split(':')); op['inner'] = [round((a - cuts[b]) / w, 4), round((c - cuts[b]) / w, 4), round(y / H, 4)]
            if f_.startswith('rc='): op['corner'] = float(f_[3:])  # flat-topped arch with rounded corners (radius as a share of the width)
            if f_.startswith('psg='):  # a walk-through passage, as in tools/more_wins.py: psg=X:Y:S[:L:R[:E]] in strip px, pz=M its length
                vx, vy, sc, *lr = map(float, f_[4:].split(':'))
                op.update({'depth': 0.45, 'passage': [round((vx - cuts[b]) / w, 4), round(vy / H, 4), sc] + [round((x - cuts[b]) / w, 4) for x in lr[:2]] + [round(y / H, 4) for y in lr[2:]]})
                pz = next((float(g[3:]) for g in fl if g.startswith('pz=')), None)
                if pz: op['passage'] = (op['passage'] + [None] * 6)[:6] + [pz]
                pd = next((float(g[3:]) for g in fl if g.startswith('pd=')), None)
                if pd: op['depth'] = pd  # the arch's own thickness in front of the passage (default 0.45 m)
                pm = next((g[3:] for g in fl if g.startswith('pm=')), None)
                if pm: op['pmirror'] = pm
                if 'pc' in fl: op['pplain'] = 1  # a plain ceiling (no hanging lamp stretched over it)
                pcx = next((g[3:] for g in fl if g.startswith('pc=')), None)
                if pcx: op['pplain'] = [round((float(pcx.split(':')[0]) - cuts[b]) / w, 4), round(float(pcx.split(':')[1]) / H, 4)]  # one even colour, from that point (px)
                pl = next((g[3:] for g in fl if g.startswith('pl=')), None)
                if pl: op['plamps'] = [[round((float(q.split(':')[0]) - cuts[b]) / w, 4), round(float(q.split(':')[1]) / H, 4), round(float(q.split(':')[2]) / w, 5)] + [float(v) for v in q.split(':')[3:4]] + q.split(':')[4:5] for q in pl.split(',')]  # globe lamps X:Y:R (px)
                pa = next((g[3:] for g in fl if g.startswith('pa=')), None)
                if pa: aL, aC, aR = map(float, pa.split(':')); op['parch'] = [round((aL - cuts[b]) / w, 4), round(aC / H, 4), round(aR / w, 4)]  # far opening: left side, top row, corner radius (px)
                pq = next((float(g[3:]) for g in fl if g.startswith('pq=')), None)
                if pq: op['pfar'] = round((pq - cuts[b]) / w, 4)  # far end: the column shown where the arch's right side hides it (px)
                pe = next((g[3:] for g in fl if g.startswith('pe=')), None)
                if pe: op['perase'] = [[round((float(x0) - cuts[b]) / w, 4), round((float(x1) - cuts[b]) / w, 4), round(float(y0) / H, 4), round(float(y1) / H, 4), sd] for x0, y0, x1, y1, sd in (q.split(':') for q in pe.split(','))]  # painted out (px box, patched from side sd)
                pf = next((float(g[3:]) for g in fl if g.startswith('pf=')), None)
                if pf: op['passage'] = (op['passage'] + [None] * 7)[:7] + [round(pf / H, 4)]  # the painted floor's row at the arch
        out.append([SI[k], b, round(u0, 4), round(u1, 4), round(Y0 / H, 4), round(Y1 / H, 4)] + ([op] if op else []))
        col = (255, 0, 255) if kind == 'bay' else (0, 255, 0) if kind.startswith('w') else (0, 128, 255)
        cv2.rectangle(ov, (int(X0), int(Y0)), (int(X1), int(Y1)), col, 4)
    for x in cuts: cv2.line(ov, (x, 0), (x, H), (0, 0, 255), 3)
    if os.environ.get('CHECK_DIR'): cv2.imwrite(os.path.join(os.environ['CHECK_DIR'], f'check-south-{k}.jpg'), cv2.resize(ov, None, fx=0.5, fy=0.5))
json.dump(out, open(HERE / 'tools/south-wins.json', 'w'))
print(len(out), 'openings; snap moves (px, largest):', sorted(moves)[-6:], 'median', int(np.median(moves)) if moves else 0)
