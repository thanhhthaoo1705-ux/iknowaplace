"""Measure the openings (windows, doors, shopfronts, arched entrances) on the strips added on 15 Dec 2026 (Runs 57 to 63: Central H to N,
East H to M, North H to L, South H to L2, West L to Q) for the 3D street, the same way tools/extra_wins.py did for E, F and G.

Colour alone could not tell dark glass from dark brick in these paintings, so every opening was marked by hand on gridded close-ups of
the lined-up strips (assets/fronts/<name>.png, from tools/clean_central_more.py and tools/clean_zones_more.py), in strip pixels. Upper
windows sit in rows and columns, so most buildings are given as a grid: column edges x and floor edges y. Each box is then snapped to the
strongest painted edge within 18 px (as in extra_wins.py), and a window's bottom to its sill.

Output: tools/more-wins.json, {painting: [[building cut start, u0, u1, v0, v1, options], ...]}, keyed by painting so it attaches the
same way in every street (Central's strips are swapped in by the test page; Anywhere reuses them).
Kinds: w = window, wa = arched window, d = door or shop entrance, da = arched doorway. Flags: nb = no sill search (shop windows),
ns = keep the box as marked, deep = set further back, pt=X = a pointed (Gothic) arch rising X times the width,
rc=X = a flat-topped arch with rounded corners of radius X (a share of the width) instead of a semicircle.
psg=X:Y:S[:L:R[:E]] = a walk-through passage built as a 7 m tunnel carrying the painted passage: X:Y its vanishing point (strip px), S how
much smaller the far end is painted than the arch, L:R where its side walls stand at the wall face, from the painted floor edges, and E the row of
its eaves, for a pitched roof up to the arch's crown (the renderer's tunnel()); pz=M sets the passage's length in metres instead of 7
(about 4.67 * (1 - S) / S keeps the painter's eye where the street camera walks). On a 'd' box the passage has a flat ceiling.
pd=M = the arch's own thickness in front of the passage (default 0.45 m; thin where the painted walls start at the opening),
pm=l|r = that wall and its half of the floor copy the other side, mirrored (a figure or counter painted against it would stretch).
pc = a plain ceiling, carried back from the painted ceiling just inside the arch (a hanging lamp would stretch over it),
pc=X:Y = a ceiling of one even colour, the painting's at X:Y (strip px),
pl=X:Y:R[:K],... = globe lamps painted hanging in the passage (centre and radius, strip px), built as real globes on cords (use with pc);
K = how far in (the painted size against the true size, under 1) for a big lamp near the arch; a fifth value l makes it a
six-sided lantern (R its half height), and < or > in it patches the painted lamp from its left or right side only, and c hangs it on the passage's centre line,
pa=L:T:R = the passage ends in a painted far opening: its left side, top row and corner radius (strip px); built as a real opening,
pe=X0:Y0:X1:Y1:S,... = boxes of the painted passage painted out (strip px), each filled from its left ('<') or right ('>') edge column,
pdr=L:R = two door leaves painted standing open into the passage, built as real doors hinged at the opening's sides; L and R are
the columns (strip px) of their painted free edges, which set how far they open (use pe= to paint them out of the passage walls),
pf=ROW = the row of the painted passage floor at the arch, when the painted building stands lower than the pavement (row ~1427).
Run from prototypes/central-street with numpy and opencv:  python tools/more_wins.py   (set CHECK_DIR for overlays)

Since 16 Dec 2026 the snap moves an edge at most 6 px and the sill search runs only for boxes flagged 'sill': the old 18 px snap
and sill search often jumped to a stone surround or stopped at a lit candle, so the hand-marked box (checked on overlays) is trusted.
"""
from pathlib import Path
import json, os, numpy as np, cv2

HERE = Path(__file__).resolve().parent.parent
H = 1536
CUTS = {
 'central-h': [90, 752, 1373, 2003, 2752], 'central-i': [0, 879, 1410, 2067, 2680], 'central-j': [245, 925, 1835, 2523],
 'central-k': [70, 995, 1745, 2655], 'central-l': [0, 1144, 1656, 2148, 2737], 'central-m2': [0, 1130, 1966, 2752],
 'central-n': [0, 712, 1375, 2065, 2752],
 'east-h': [0, 731, 1414, 1930, 2752], 'east-i': [46, 971, 1479, 2101, 2680], 'east-j2': [107, 1027, 1723, 2654],
 'east-k': [99, 1070, 1969, 2657], 'east-l': [54, 1001, 1778, 2683], 'east-m': [73, 749, 1386, 2084, 2723],
 'north-h': [0, 838, 1414, 2080, 2683], 'north-i': [23, 838, 1346, 1995, 2752], 'north-j': [0, 914, 1842, 2752],
 'north-k': [31, 951, 1784, 2691], 'north-l': [76, 986, 1700, 2676],
 'south-h': [20, 624, 1384, 2057, 2752], 'south-i': [0, 703, 1368, 2057, 2752], 'south-j': [0, 917, 1835, 2752],
 'south-k': [0, 1028, 2049, 2638], 'south-l2': [136, 884, 1774, 2676],
 'west-l': [0, 711, 1456, 2049, 2737], 'west-m': [176, 1021, 1812, 2668], 'west-n': [0, 398, 1058, 1888, 2752],
 'west-o': [0, 917, 1835, 2752], 'west-p': [8, 875, 1414, 2064, 2737], 'west-q': [0, 829, 1428, 2070, 2752],
}


def grid(cols, rows, kind='w'):
    """Every window of a regular grid: cols [(x0, x1), ...] by rows [(y0, y1), ...]."""
    return [(x0, y0, x1, y1, kind) for (y0, y1) in rows for (x0, x1) in cols]


# Per strip: boxes (x0, y0, x1, y1[, 'kind flags']) in strip px. Buildings not used in the street are left out.
R = {
 'central-h': [
  # Staple Inn-style timber house (closed): leaded windows and its two doors
  (310, 227, 482, 311), (295, 473, 538, 598), (303, 803, 545, 955),
  (190, 1160, 300, 1455, 'd ns'), (320, 1167, 576, 1333, 'w nb'), (606, 1152, 712, 1455, 'd ns'),
  # St James's dark panelled shop
  *grid([(902, 1000), (1129, 1235)], [(462, 636), (773, 970)]),
  (811, 1106, 1159, 1333, 'w nb'), (1205, 1135, 1311, 1455, 'd ns'),
  # Burlington-style arcade: upper windows and the glowing arched passage
  *grid([(1447, 1523), (1614, 1750), (1833, 1909)], [(83, 258), (417, 667)]),
  (1470, 848, 1894, 1455, 'da ns psg=1749:1240:0.4:1624:1869:930'),
  # white faience building over the oxblood restaurant
  *grid([(2106, 2220), (2318, 2439), (2538, 2659)], [(91, 265), (394, 591), (758, 970)]),
  (2068, 1098, 2273, 1348, 'w nb'), (2318, 1098, 2447, 1455, 'd ns'), (2492, 1098, 2705, 1348, 'w nb'),
 ],
 'central-i': [
  # Smithfield-style market hall: arched upper windows, two great glazed arches
  *grid([(106, 205), (371, 477), (636, 742)], [(523, 727)], 'wa'),
  (68, 909, 386, 1371, 'wa nb ns'), (455, 909, 795, 1371, 'wa nb ns'),
  # Tudor-revival pub
  (1045, 447, 1235, 545), (1030, 667, 1258, 788), (1030, 924, 1258, 1068),
  (1008, 1205, 1091, 1348, 'w nb'), (1091, 1205, 1182, 1455, 'd ns'), (1212, 1205, 1364, 1348, 'w nb'),
  # red-brick corner building with the cupola
  (2159, 258, 2227, 341), (2318, 258, 2386, 341),
  *grid([(2167, 2242), (2318, 2394), (2515, 2576)], [(447, 553), (659, 795), (909, 1068)]),
  (2114, 1195, 2212, 1455, 'd ns'), (2273, 1182, 2500, 1348, 'w nb'),
 ],
 'central-j': [
  # Fitzroy Square terrace of three stone-faced homes
  *grid([(326, 432), (553, 659), (773, 879)], [(417, 591), (735, 970)]),
  (326, 1121, 424, 1348), (553, 1121, 655, 1348), (773, 1121, 894, 1455, 'da ns'),
  *grid([(1053, 1159), (1330, 1432), (1603, 1705)], [(417, 591), (735, 970)]),
  (1053, 1121, 1167, 1348), (1330, 1121, 1439, 1348), (1591, 1121, 1720, 1455, 'da ns'),
  *grid([(1886, 1992), (2098, 2205), (2318, 2424)], [(417, 591), (735, 970)]),
  (1886, 1121, 1992, 1348), (2098, 1121, 2205, 1348), (2318, 1121, 2447, 1455, 'da ns'),
 ],
 'central-k': [
  # low Shepherd Market pub
  *grid([(1094, 1205), (1311, 1421), (1527, 1639)], [(800, 1000)]),
  (1053, 1148, 1273, 1348, 'w nb'), (1311, 1148, 1417, 1455, 'd ns'), (1467, 1148, 1682, 1348, 'w nb'),
  # rounded Marylebone corner pub
  *grid([(1876, 1970), (2070, 2164), (2268, 2364)], [(345, 477), (588, 735), (845, 1000)]),
  (1818, 1136, 1977, 1348, 'w nb'), (2048, 1136, 2167, 1455, 'd ns'), (2227, 1136, 2424, 1348, 'w nb'),
 ],
 'central-l': [
  # 1920s steel-windowed building over black tiles
  (1255, 250, 1318, 300), (1462, 250, 1530, 300),
  *grid([(1220, 1568)], [(424, 553), (667, 795), (917, 1061)], 'w ns'),
  (1212, 1190, 1295, 1455, 'd ns'), (1303, 1190, 1492, 1364, 'w nb'), (1500, 1190, 1590, 1455, 'd ns'),
  # brown-brick house
  *grid([(1750, 1833), (1947, 2030)], [(432, 545), (648, 780), (897, 1045)]),
  (1705, 1170, 1788, 1455, 'd ns'), (1811, 1165, 1997, 1364, 'w nb'), (2015, 1195, 2098, 1455, 'd ns'),
  # yellow-brick flower-trade building with arched windows
  (2258, 250, 2333, 318), (2508, 250, 2583, 318),
  *grid([(2227, 2311), (2402, 2485), (2561, 2644)], [(417, 538), (629, 765), (864, 1053)], 'wa'),
  (2192, 1170, 2360, 1364, 'wa nb ns rc=0.26'), (2394, 1195, 2492, 1455, 'd ns'), (2525, 1171, 2685, 1364, 'wa nb ns rc=0.27'),
 ],
 'central-m2': [
  # Mount Street terracotta with two ornate gables
  *grid([(227, 295), (345, 417), (750, 818), (871, 939)], [(311, 439)]),
  *grid([(167, 235), (273, 371), (406, 473), (689, 758), (791, 894), (927, 997)], [(548, 697), (830, 1023)]),
  (103, 1215, 209, 1455, 'd ns'), (250, 1144, 538, 1379, 'w nb'), (621, 1210, 742, 1455, 'd ns'), (776, 1144, 1061, 1379, 'w nb'),
  # Jermyn Street red brick and stone
  (1500, 295, 1591, 402),
  *grid([(1250, 1356), (1492, 1606), (1735, 1833)], [(500, 674), (803, 1000)]),
  (1212, 1150, 1386, 1385, 'w nb'), (1447, 1150, 1690, 1385, 'w nb'), (1755, 1150, 1868, 1455, 'd ns'),
  # soot-dark Fleet Street tavern
  *grid([(2098, 2182), (2306, 2394), (2523, 2614)], [(406, 500), (614, 757), (876, 1045)]),
  (2030, 1160, 2215, 1356, 'w nb'), (2255, 1160, 2364, 1455, 'd ns'), (2402, 1160, 2591, 1356, 'w nb'),
 ],
 'central-n': [
  # Soho Dean Street house over the brown restaurant
  *grid([(100, 195), (305, 405), (505, 612)], [(310, 432), (535, 690), (815, 1010)]),
  (85, 1155, 190, 1455, 'd ns'), (228, 1140, 500, 1365, 'w nb'), (548, 1140, 668, 1455, 'd ns'),
  # Marylebone High Street red brick with the Dutch gable
  (950, 318, 1012, 440), (1068, 318, 1130, 440),
  *grid([(806, 876), (942, 1015), (1065, 1137), (1205, 1276)], [(543, 690), (826, 1005)]),
  (765, 1135, 955, 1372, 'w nb'), (985, 1150, 1105, 1455, 'd ns'), (1150, 1135, 1320, 1372, 'w nb'),
  # Fitzrovia cream stucco
  *grid([(1455, 1553), (1655, 1758), (1862, 1962)], [(523, 675), (812, 1000)]),
  (1417, 1135, 1630, 1372, 'w nb'), (1652, 1140, 1773, 1455, 'd ns'), (1803, 1135, 2010, 1372, 'w nb'),
  # Lamb's Conduit Street house: dormers and three floors of sashes
  (2205, 212, 2295, 275), (2508, 212, 2598, 275),
  *grid([(2152, 2258), (2360, 2462), (2568, 2670)], [(356, 455), (548, 700), (818, 1008)]),
  (2120, 1160, 2228, 1455, 'd ns'), (2280, 1145, 2697, 1365, 'w nb'),
 ],
 'east-h': [
  # Spitalfields terrace over the pub
  *grid([(91, 197), (308, 409), (523, 629)], [(361, 568), (712, 924)]), (79, 1083, 227, 1364, 'w nb'), (300, 1114, 439, 1455, 'd ns'), (508, 1083, 659, 1364, 'w nb'),
  # Victorian gabled hall (landmark, once)
  (992, 397, 1167, 598, 'wa'), *grid([(815, 921), (988, 1167), (1227, 1333)], [(724, 958)], 'wa'), (795, 1124, 992, 1364, 'w nb'), (1018, 1121, 1136, 1455, 'd ns'), (1159, 1124, 1356, 1364, 'w nb'),
  # dark-brick house with the black shopfront
  (1523, 364, 1614, 462), (1727, 364, 1818, 462), *grid([(1515, 1624), (1720, 1830)], [(573, 733), (852, 1030)]), (1470, 1212, 1568, 1455, 'd ns'), (1594, 1159, 1761, 1364, 'w nb'), (1795, 1212, 1886, 1455, 'd ns'),
 ],
 'east-i': [
  # fire station (closed, once): upper windows and the two engine arches
  *grid([(205, 280), (341, 417), (606, 685), (745, 826)], [(397, 553), (705, 897)]), (167, 1030, 462, 1455, 'da ns'), (568, 1030, 856, 1455, 'da ns'),
  # pie-and-mash shop (closed, once)
  *grid([(1079, 1170), (1280, 1371)], [(583, 727), (856, 1023)]), (1035, 1212, 1121, 1455, 'd ns'), (1139, 1167, 1311, 1356, 'w nb'), (1333, 1220, 1409, 1455, 'd ns'),
  # yellow-brick terrace over the plum shopfront
  *grid([(1542, 1614), (1647, 1717), (1750, 1818), (1852, 1924), (1958, 2030)], [(406, 533), (644, 791), (909, 1056)]), (1527, 1182, 1709, 1371, 'w nb'), (1742, 1182, 1833, 1455, 'd ns'), (1868, 1182, 2058, 1371, 'w nb'),
  # soup kitchen (closed)
  *grid([(2205, 2280), (2367, 2442)], [(591, 727), (848, 1030)]), (2152, 1159, 2288, 1356, 'w nb'), (2341, 1159, 2485, 1356, 'w nb'),
 ],
 'east-j2': [
  # Boundary Estate block of flats (homes)
  (330, 371, 417, 500), (470, 371, 558, 500), *grid([(224, 321), (391, 488), (561, 659)], [(609, 770), (883, 1048), (1174, 1348)]),
  # its stair bay
  (879, 439, 970, 548), (876, 730, 962, 894, 'wa'), (876, 1008, 962, 1111, 'wa'), (856, 1205, 977, 1447, 'da ns'),
  # middle block
  (1261, 371, 1348, 500), (1397, 371, 1485, 500), *grid([(1155, 1255), (1323, 1424), (1492, 1591)], [(609, 770), (883, 1048), (1174, 1348)]),
  # stair bay and right block
  (1776, 439, 1871, 548), (1791, 730, 1876, 894, 'wa'), (1791, 1008, 1876, 1111, 'wa'), (1776, 1205, 1894, 1447, 'da ns'), (2194, 371, 2280, 500), (2333, 371, 2421, 500), *grid([(2094, 2192), (2261, 2361), (2427, 2527)], [(609, 770), (883, 1048), (1174, 1348)]),
 ],
 'east-k': [
  # Shoreditch warehouse over the navy shopfront
  *grid([(197, 402), (561, 924)], [(439, 674), (826, 1038)]), (200, 1159, 397, 1455, 'd ns'), (488, 1170, 655, 1379, 'w nb'), (667, 1182, 803, 1455, 'd ns'), (826, 1170, 992, 1379, 'w nb'),
  # red-brick chambers with the carved arch (closed, once)
  (1224, 91, 1303, 273), *grid([(1500, 1576), (1629, 1705), (1765, 1841)], [(91, 273), (412, 603), (755, 962)]), (1224, 417, 1303, 606), (1180, 1105, 1355, 1200, 'wa ns'), (1177, 1205, 1372, 1455, 'd ns psg=1288:1296:0.56 pz=2.2 pd=0.06 pf=1458 pdr=1200:1338 pe=1171:1203:1203:1452:>,1336:1203:1370:1452:<'), (1492, 1212, 1591, 1455, 'd ns'), (1606, 1133, 1894, 1379, 'w nb'),
  # Georgian house (home)
  (2155, 326, 2235, 406), (2376, 326, 2455, 406), *grid([(2076, 2179), (2268, 2371), (2458, 2561)], [(518, 692), (823, 1027)]), (2064, 1182, 2182, 1455, 'da ns'), (2298, 1189, 2382, 1455, 'd ns'), (2406, 1189, 2583, 1379, 'w nb'),
 ],
 'east-l': [
  # yellow-brick pub with arched windows
  *grid([(242, 356), (492, 606), (745, 861)], [(391, 594), (742, 967)], 'wa'), (152, 1118, 402, 1326, 'w nb'), (467, 1121, 629, 1455, 'd ns'), (689, 1118, 939, 1326, 'w nb'),
  # striped Gothic building (once)
  *grid([(1124, 1224), (1341, 1439), (1556, 1656)], [(397, 603), (742, 967)], 'wa pt=0.85'), (1068, 1114, 1197, 1455, 'd ns'), (1230, 1118, 1561, 1356, 'w nb'), (1603, 1114, 1720, 1455, 'd ns'),
  # Fournier Street-style house (closed)
  *grid([(1902, 2015), (2164, 2280), (2424, 2542)], [(295, 515), (659, 962)]), (1830, 1114, 2098, 1348, 'w nb'), (2144, 1114, 2311, 1455, 'd ns'), (2348, 1114, 2606, 1348, 'w nb'),
 ],
 'east-m': [
  # yellow-brick terrace over the timber shopfront
  *grid([(179, 268), (367, 455), (556, 644)], [(265, 394), (503, 652), (761, 942)]), (133, 1103, 303, 1341, 'w nb'), (348, 1103, 492, 1455, 'd ns'), (518, 1103, 697, 1341, 'w nb'),
  # brown-brick house over the arched-window bar
  *grid([(902, 1008), (1159, 1276)], [(412, 598), (730, 936)]), (848, 1159, 947, 1455, 'd ns'), (992, 1091, 1333, 1326, 'w nb'),
  # red-brick house over the oxblood shop
  *grid([(1482, 1576), (1685, 1780), (1894, 1988)], [(447, 614), (727, 939)]), (1439, 1159, 1561, 1455, 'd ns'), (1609, 1088, 1864, 1341, 'w nb'), (1906, 1159, 2015, 1455, 'd ns'),
  # grey-brick shop
  *grid([(2200, 2303), (2492, 2594)], [(730, 939)]), (2136, 1167, 2250, 1455, 'd ns'), (2303, 1091, 2629, 1333, 'w nb'),
 ],
 'north-h': [
  # Camden stables (closed, once): arcade windows and the door
  *grid([(159, 265), (333, 442), (508, 618), (682, 788)], [(800, 1053)], 'wa'), (674, 1224, 770, 1447, 'd ns'),
  # Almeida-style stucco (closed, once)
  *grid([(939, 1000), (1094, 1164), (1250, 1315)], [(545, 682), (818, 1038)], 'wa'), (897, 1230, 988, 1455, 'd ns'), (1018, 1164, 1242, 1364, 'w nb'), (1280, 1235, 1352, 1455, 'd ns'),
  # gabled red-brick pair over the green pub
  *grid([(1538, 1576), (1594, 1632), (1864, 1902), (1924, 1961)], [(412, 533)], 'wa'), *grid([(1492, 1558), (1606, 1674), (1814, 1882), (1935, 2003)], [(644, 776), (883, 1045)]), (1573, 1179, 1679, 1348, 'w nb'), (1700, 1245, 1795, 1455, 'd ns'), (1814, 1179, 1917, 1348, 'w nb'),
  # domed corner building (once)
  (2224, 402, 2280, 503), (2315, 402, 2371, 503), (2523, 397, 2565, 500), *grid([(2182, 2255), (2338, 2409), (2523, 2568)], [(629, 758), (886, 1042)]), (2129, 1212, 2230, 1379, 'w nb'), (2258, 1212, 2326, 1455, 'd ns'), (2356, 1212, 2527, 1379, 'w nb'),
 ],
 'north-i': [
  # gabled pub with stained glass
  *grid([(144, 239), (330, 533), (626, 724)], [(523, 685), (823, 1003)]), (139, 1220, 197, 1455, 'd ns'), (245, 1212, 364, 1371, 'w nb'), (402, 1212, 530, 1455, 'd ns'), (573, 1212, 785, 1371, 'w nb'),
  # Hampstead house (closed)
  (1033, 345, 1136, 409), *grid([(932, 1033), (1144, 1245)], [(573, 727), (867, 1053)]), (886, 1235, 982, 1455, 'd ns'), (1008, 1197, 1179, 1386, 'w nb'), (1205, 1227, 1295, 1455, 'd ns'),
  # Chapel Market pub (closed)
  *grid([(1436, 1538), (1618, 1717), (1800, 1897)], [(564, 720), (856, 1038)]), (1402, 1167, 1545, 1364, 'w nb'), (1609, 1212, 1730, 1455, 'd ns'), (1788, 1167, 1924, 1364, 'w nb'),
  # yellow-brick hall with arched windows (once)
  *grid([(2098, 2189), (2314, 2409), (2538, 2636)], [(295, 470), (564, 750), (841, 1053)], 'wa'), (2048, 1174, 2255, 1371, 'w nb'), (2303, 1182, 2417, 1455, 'd ns'), (2470, 1174, 2685, 1371, 'w nb'),
 ],
 'north-j': [
  # Highbury terrace (homes)
  *grid([(98, 215), (397, 508), (685, 800)], [(356, 530), (667, 902)]), (68, 1045, 235, 1455, 'da ns'), (391, 1058, 515, 1311), (679, 1058, 800, 1311),
  # middle house
  *grid([(1023, 1144), (1315, 1436), (1609, 1727)], [(356, 530), (667, 902)]), (992, 1045, 1155, 1455, 'da ns'), (1306, 1058, 1436, 1311), (1598, 1058, 1730, 1311),
  # right house
  *grid([(1952, 2068), (2239, 2364), (2533, 2655)], [(356, 530), (667, 902)]), (1912, 1045, 2076, 1455, 'da ns'), (2230, 1058, 2364, 1311), (2523, 1058, 2652, 1311),
 ],
 'north-k': [
  # Gothic-windowed pub (closed, once)
  (246, 646, 320, 894, 'wa ns pt=1'), (335, 645, 419, 894, 'wa ns pt=1'), (616, 646, 690, 894, 'wa ns pt=1'), (705, 645, 787, 894, 'wa ns pt=1'), (179, 1103, 412, 1341, 'w nb'), (455, 1124, 588, 1455, 'd ns'), (621, 1103, 856, 1341, 'w nb'),
  # brick house over the white shopfront
  *grid([(1076, 1194), (1311, 1432), (1545, 1664)], [(421, 609), (755, 967)]), (1018, 1197, 1261, 1348, 'w nb'), (1315, 1197, 1439, 1455, 'd ns'), (1497, 1197, 1727, 1348, 'w nb'),
  # corner pub with the lantern (once)
  *grid([(1906, 2008), (2133, 2235), (2352, 2455)], [(397, 591), (724, 958)]), (1848, 1118, 2076, 1352, 'w nb'), (2129, 1121, 2250, 1455, 'd ns'), (2311, 1118, 2523, 1352, 'w nb'),
 ],
 'north-l': [
  # dark-brick house over the green restaurant
  *grid([(224, 333), (492, 598), (758, 867)], [(470, 655), (811, 1027)]), (159, 1155, 412, 1371, 'w nb'), (447, 1155, 568, 1455, 'd ns'), (591, 1155, 791, 1371, 'w nb'), (826, 1212, 927, 1455, 'd ns'),
  # Holloway Gothic (closed, once)
  (1103, 508, 1174, 682, 'wa ns pt=0.87'), (1303, 455, 1394, 682, 'wa ns pt=0.87'), (1523, 508, 1594, 682, 'wa ns pt=0.87'), (1103, 818, 1174, 1018, 'wa ns pt=0.87'), (1303, 795, 1394, 1018, 'wa ns pt=0.87'), (1523, 818, 1594, 1018, 'wa ns pt=0.87'), (1045, 1159, 1255, 1386, 'w nb'), (1306, 1227, 1394, 1455, 'd ns'), (1436, 1159, 1652, 1386, 'w nb'),
  # stucco-trimmed house over the navy shopfront
  *grid([(1845, 1947), (2136, 2250), (2424, 2533)], [(333, 482), (568, 730), (841, 1030)]), (1936, 1164, 2088, 1371, 'w nb'), (2148, 1212, 2242, 1455, 'd ns'), (2300, 1164, 2452, 1371, 'w nb'),
 ],
 'south-h': [
  # Gothic-windowed yellow brick over the teal restaurant
  (242, 485, 311, 633, 'wa pt=0.8'), (356, 485, 427, 633, 'wa pt=0.8'), *grid([(159, 245), (300, 379), (432, 515)], [(765, 970)], 'wa pt=0.8'), (106, 1174, 194, 1455, 'd ns'), (220, 1114, 568, 1356, 'w nb'),
  # yellow-brick pair over the white and green shopfronts
  *grid([(800, 902), (1121, 1235)], [(558, 689), (811, 997)]), (667, 1136, 886, 1352, 'w nb'), (906, 1205, 985, 1455, 'd ns'), (1048, 1205, 1136, 1455, 'd ns'), (1155, 1139, 1341, 1352, 'w nb'),
  # bow-fronted stucco corner (once)
  *grid([(1477, 1545), (1667, 1765), (1894, 1970)], [(500, 655), (795, 997)]), (1424, 1205, 1500, 1455, 'd ns'), (1538, 1152, 1655, 1348, 'w nb'), (1700, 1205, 1811, 1455, 'd ns'), (1864, 1152, 2003, 1348, 'w nb'),
  # Camberwell library (closed, once)
  (2288, 470, 2330, 614, 'wa'), (2364, 424, 2452, 614, 'wa'), (2492, 470, 2530, 614, 'wa'), *grid([(2152, 2255), (2391, 2492), (2561, 2659)], [(758, 967)], 'wa'), (2136, 1124, 2280, 1455, 'da ns deep'), (2371, 1205, 2455, 1455, 'd ns'), (2492, 1124, 2712, 1364, 'w nb'),
 ],
 'south-i': [
  # brick house over the plum restaurant
  *grid([(124, 230), (326, 427), (523, 629)], [(452, 618), (765, 970)]), (114, 1106, 227, 1455, 'da ns'), (345, 1205, 424, 1356, 'w nb'), (452, 1129, 659, 1364, 'w nb'),
  # brick house over the ochre restaurant
  (856, 265, 936, 326), (1155, 265, 1235, 326), *grid([(791, 894), (988, 1091), (1189, 1288)], [(442, 621), (758, 970)]), (765, 1129, 894, 1455, 'da ns'), (982, 1205, 1061, 1364, 'w nb'), (1098, 1136, 1333, 1364, 'w nb'),
  # cottage over the green arched shopfront
  *grid([(1477, 1603), (1830, 1955)], [(758, 970)]), (1561, 1124, 1709, 1348, 'w nb'), (1742, 1205, 1841, 1455, 'd ns'), (1871, 1124, 2015, 1348, 'w nb'),
  # red-brick block over the teal arched shopfront
  *grid([(2194, 2280), (2361, 2447), (2530, 2614)], [(326, 447), (545, 689), (773, 970)]), (2121, 1121, 2326, 1356, 'w nb'), (2356, 1205, 2442, 1455, 'd ns'), (2482, 1121, 2679, 1356, 'w nb'),
 ],
 'south-j': [
  # Kennington terrace (homes)
  *grid([(129, 255), (402, 523), (670, 795)], [(402, 583), (700, 973)]), (103, 1094, 261, 1458, 'da ns'), (397, 1103, 533, 1364), (679, 1103, 815, 1364),
  # middle house
  *grid([(1042, 1167), (1311, 1436), (1583, 1709)], [(402, 583), (700, 973)]), (1018, 1094, 1179, 1458, 'da ns'), (1306, 1103, 1447, 1364), (1583, 1103, 1720, 1364),
  # right house
  *grid([(1959, 2083), (2235, 2356), (2508, 2629)], [(402, 583), (700, 973)]), (1932, 1094, 2088, 1458, 'da ns'), (2224, 1103, 2364, 1364), (2508, 1094, 2659, 1458, 'da ns'),
 ],
 'south-k': [
  # Borough archway building (once)
  *grid([(103, 230), (442, 573), (785, 912)], [(379, 558)]), (106, 705, 235, 952), (785, 705, 912, 952), (363, 815, 643, 1455, 'da ns psg=982:1310:0.7:363:643:1010 pz=2.0 pd=0.06 pf=1465 pl=547:997:25:0.85:c'), (0, 1109, 295, 1341, 'w nb'), (730, 1106, 997, 1341, 'w nb'),
  # brick terrace over the green pub
  *grid([(1159, 1270), (1391, 1497), (1621, 1735), (1852, 1955)], [(394, 558), (705, 947)]), (1352, 1103, 1508, 1348, 'w nb'), (1523, 1189, 1618, 1455, 'd ns'), (1633, 1103, 1773, 1348, 'w nb'), (1879, 1103, 1977, 1455, 'd ns'),
  # red-brick corner pub
  *grid([(2255, 2361), (2432, 2488)], [(364, 533), (705, 932)]), (2255, 1091, 2485, 1333, 'w nb'),
 ],
 'south-l2': [
  # yellow brick over the ochre pub
  *grid([(250, 352), (455, 558), (664, 765)], [(326, 508), (664, 894)], 'wa'), (205, 1144, 300, 1432, 'd ns'), (356, 1061, 659, 1318, 'w nb'), (709, 1144, 841, 1432, 'd ns'),
  # brick house over the dark restaurant
  *grid([(1008, 1133), (1265, 1391), (1520, 1644)], [(345, 523), (667, 902)]), (967, 1061, 1091, 1455, 'd ns'), (1194, 1064, 1542, 1318, 'w nb'), (1576, 1064, 1694, 1447, 'd ns'),
  # Bermondsey warehouse over the oxblood bar (once)
  *grid([(1876, 2027), (2118, 2306), (2394, 2545)], [(114, 270), (406, 583), (727, 909)]), (1894, 1076, 2129, 1326, 'w nb'), (2152, 1155, 2306, 1455, 'd ns'), (2330, 1076, 2561, 1326, 'w nb'),
 ],
 'west-l': [
  # cream stucco over the oxblood restaurant
  *grid([(114, 200), (311, 402), (512, 603)], [(421, 583), (735, 939)]), (230, 1121, 497, 1352, 'w nb'), (548, 1121, 655, 1455, 'd ns'),
  # dark-brick house over the teal arched shopfront
  *grid([(818, 917), (1030, 1133), (1245, 1348)], [(394, 553), (700, 952)], 'wa'), (770, 1118, 879, 1455, 'da ns'), (932, 1114, 1224, 1341, 'w nb'), (1285, 1118, 1391, 1455, 'da ns'),
  # yellow-brick house (closed)
  *grid([(1576, 1674), (1826, 1927)], [(497, 644), (795, 982)]), (1515, 1205, 1614, 1455, 'd ns'), (1644, 1139, 1879, 1356, 'w nb'), (1902, 1205, 2000, 1455, 'd ns'),
  # Shepherd's Bush Dutch gable over the navy shopfront
  (2288, 270, 2376, 397), (2412, 270, 2497, 397), *grid([(2133, 2227), (2291, 2376), (2409, 2497), (2564, 2652)], [(518, 674), (800, 977)]), (2106, 1197, 2200, 1455, 'd ns'), (2258, 1121, 2545, 1356, 'w nb'), (2583, 1121, 2697, 1356, 'w nb'),
 ],
 'west-m': [
  # grey stucco over the plum restaurant (its red-brick neighbour is no longer used)
  *grid([(1148, 1230), (1371, 1462), (1598, 1685)], [(439, 591), (750, 952)]), (1098, 1118, 1197, 1455, 'd ns'), (1255, 1133, 1356, 1356, 'w nb'), (1386, 1136, 1508, 1455, 'd ns'), (1542, 1133, 1755, 1356, 'w nb'),
  # sandstone palazzo over the teal shopfront
  *grid([(1927, 1962), (2003, 2038), (2182, 2227), (2273, 2318), (2455, 2488), (2527, 2561)], [(212, 321)], 'wa'), *grid([(1924, 2030), (2164, 2239), (2273, 2341), (2458, 2564)], [(439, 594)], 'wa'), *grid([(1924, 2030), (2164, 2235), (2268, 2341), (2462, 2564)], [(742, 947)]), (1879, 1114, 2118, 1356, 'w nb'), (2152, 1124, 2288, 1455, 'd ns'), (2345, 1114, 2576, 1356, 'w nb'),
 ],
 'west-n': [
  # brick house with the white bay (home)
  *grid([(139, 258)], [(462, 624), (755, 970)]), (61, 1098, 273, 1345, 'w nb'),
  # brick house over the navy restaurant
  *grid([(548, 664), (806, 921)], [(462, 624), (755, 962)]), (482, 1167, 583, 1447, 'd ns'), (624, 1103, 876, 1348, 'w nb'), (909, 1167, 1008, 1447, 'd ns'),
  # yellow brick with the white cornice over the oxblood pub
  *grid([(1182, 1288), (1421, 1527), (1664, 1770)], [(417, 591), (735, 952)]), (1118, 1167, 1227, 1455, 'd ns'), (1270, 1164, 1424, 1333, 'w nb'), (1462, 1103, 1583, 1455, 'da ns'), (1624, 1164, 1821, 1333, 'w nb'),
  # pink brick with the pediment over the ochre pub
  *grid([(2018, 2129), (2261, 2376), (2508, 2621)], [(402, 583), (724, 932)]), (1955, 1103, 2197, 1348, 'w nb'), (2250, 1189, 2371, 1455, 'd ns'), (2424, 1103, 2674, 1348, 'w nb'),
 ],
 'west-o': [
  # gabled cottages (homes)
  (336, 361, 432, 527, 'w ns'), (477, 361, 573, 527, 'w ns'), *grid([(136, 270), (397, 530), (652, 785)], [(697, 917)]), (139, 1088, 276, 1336), (397, 1088, 530, 1336), (648, 1094, 795, 1447, 'd ns'),
  # middle cottage
  (1255, 361, 1348, 527, 'w ns'), (1397, 361, 1455, 527, 'w ns'), *grid([(1053, 1185), (1306, 1439), (1564, 1697)], [(697, 917)]), (1048, 1094, 1197, 1447, 'd ns'), (1306, 1088, 1447, 1336), (1564, 1094, 1712, 1447, 'd ns'),
  # right cottage
  (2174, 361, 2270, 527, 'w ns'), (2315, 361, 2412, 527, 'w ns'), *grid([(1970, 2103), (2224, 2356), (2477, 2614)], [(697, 917)]), (1970, 1091, 2109, 1336), (2224, 1091, 2361, 1336), (2473, 1094, 2621, 1447, 'd ns'),
 ],
 'west-p': [
  # stone-quoined yellow brick over the green pub
  *grid([(155, 280), (397, 512), (633, 755)], [(348, 533)]), *grid([(155, 280), (397, 512), (633, 755)], [(689, 909)], 'w ns'), (109, 1114, 235, 1455, 'd ns'), (295, 1079, 621, 1318, 'w nb'), (674, 1114, 795, 1455, 'd ns'),
  # dark-brick house over the navy restaurant
  *grid([(967, 1083), (1200, 1306)], [(470, 648), (773, 992)]), (924, 1134, 1038, 1455, 'd ns'), (1073, 1129, 1371, 1341, 'w nb'),
  # cream-brick cottage over the teal shopfront
  *grid([(1542, 1667), (1811, 1932)], [(765, 985)]), (1455, 1121, 1583, 1455, 'd ns'), (1644, 1129, 1750, 1455, 'd ns'), (1770, 1121, 2015, 1356, 'w nb'),
  # red brick over the plum restaurant
  *grid([(2174, 2265), (2356, 2447), (2533, 2624)], [(265, 386), (512, 664), (800, 977)]), (2114, 1121, 2295, 1348, 'w nb'), (2333, 1121, 2442, 1447, 'd ns'), (2485, 1121, 2689, 1348, 'w nb'),
 ],
 'west-q': [
  # white stucco over the slate restaurant
  *grid([(114, 209), (361, 458), (603, 700)], [(295, 417), (500, 667), (770, 970)]), (53, 1098, 295, 1345, 'w nb'), (361, 1114, 500, 1455, 'd ns'), (545, 1098, 776, 1345, 'w nb'),
  # brown-brick house over the dark restaurant
  (947, 333, 1045, 397), (1205, 333, 1303, 397), *grid([(879, 977), (1064, 1164), (1250, 1348)], [(508, 659), (776, 970)]), (891, 1114, 988, 1455, 'd ns'), (1008, 1103, 1235, 1345, 'w nb'), (1270, 1114, 1364, 1455, 'd ns'),
  # red-brick house over the oxblood bar
  *grid([(1515, 1606), (1694, 1788), (1876, 1967)], [(508, 655), (788, 970)]), (1477, 1106, 1644, 1348, 'w nb'), (1685, 1114, 1806, 1455, 'd ns'), (1861, 1106, 2015, 1348, 'w nb'),
  # yellow-brick house over the ochre pub
  *grid([(2159, 2258), (2356, 2455), (2558, 2655)], [(503, 655), (776, 967)]), (2109, 1114, 2235, 1455, 'd ns'), (2265, 1103, 2561, 1348, 'w nb'), (2588, 1114, 2682, 1455, 'd ns'),
 ],
}


def best(prof, c, sign, rad=6):
    """The strongest edge of the right direction within rad px of c, if it is clear enough."""
    lo, hi = max(2, c - rad), min(len(prof) - 3, c + rad)
    v, i = max((sign * (prof[i + 2] - prof[i - 2]), i) for i in range(lo, hi))
    return i if v > 25 else c


if __name__ == '__main__':
    out, moves = {}, []
    for name, rows in R.items():
        im = cv2.imread(str(HERE / f'assets/fronts/{name}.png')); L = im.astype(np.float32).mean(-1)
        ov = im.copy(); cuts = CUTS[name]; key = f'assets/fronts/{name}.png'
        for row in rows:
            X0, Y0, X1, Y1 = row[:4]; fl = (row[4] if len(row) > 4 else 'w').split(); kind = fl[0]
            if 'ns' not in fl:
                ys = slice(Y0 + (Y1 - Y0) // 5, Y1 - (Y1 - Y0) // 5); colp = L[ys, :].mean(0)
                nX0, nX1 = best(colp, X0, +1), best(colp, X1, -1)
                xs = slice(nX0 + (nX1 - nX0) // 4, nX1 - (nX1 - nX0) // 4); rowp = L[:, xs].mean(1)
                nY0 = Y0 if kind == 'wa' else best(rowp, Y0, +1)
                moves.append(max(abs(nX0 - X0), abs(nX1 - X1), abs(nY0 - Y0))); X0, X1, Y0 = nX0, nX1, nY0
            if kind in ('w', 'wa') and 'sill' in fl:  # opt-in: the search often stopped at a stone surround or a lit candle (16 Dec)
                ref = L[Y0 + (Y1 - Y0) // 3: Y1 - (Y1 - Y0) // 3, X0 - 14:X0 - 4].mean()
                for y in range(Y1 - 45, min(Y1 + 12, H - 1)):
                    if (L[y, X0 - 14:X0 - 4].mean() + L[y, X1 + 4:X1 + 14].mean()) / 2 > ref + 45:
                        if y > Y0 + (Y1 - Y0) * 0.6: Y1 = y
                        break
            cx = (X0 + X1) / 2
            if not (cuts[0] <= cx < cuts[-1]): continue
            b = max(i for i in range(len(cuts) - 1) if cuts[i] <= cx); w = cuts[b + 1] - cuts[b]
            u0, u1 = max(0.005, (X0 - cuts[b]) / w), min(0.995, (X1 - cuts[b]) / w)
            if kind in ('w', 'wa'): op = {'win': 1, 'depth': 0.32 if 'nb' in fl else 0.2}
            elif 'deep' in fl: op = {'depth': 0.34}
            else: op = {'depth': 0.32}
            if kind in ('wa', 'da'): op['arch'] = 1
            rc = next((f[3:] for f in fl if f.startswith('rc=')), None)
            if rc: op['corner'] = float(rc)
            ps = next((f[4:] for f in fl if f.startswith('psg=')), None)
            if ps:
                vx, vy, sc, *lr = map(float, ps.split(':'))
                op.update({'depth': 0.45, 'passage': [round((vx - cuts[b]) / w, 4), round(vy / H, 4), sc] + [round((x - cuts[b]) / w, 4) for x in lr[:2]] + [round(y / H, 4) for y in lr[2:]]})
                pz = next((float(f[3:]) for f in fl if f.startswith('pz=')), None)
                if pz: op['passage'] = (op['passage'] + [None] * 6)[:6] + [pz]
                pd = next((float(f[3:]) for f in fl if f.startswith('pd=')), None)
                if pd: op['depth'] = pd  # the arch's own thickness in front of the passage (default 0.45 m)
                pm = next((f[3:] for f in fl if f.startswith('pm=')), None)
                if pm: op['pmirror'] = pm
                if 'pc' in fl: op['pplain'] = 1  # a plain ceiling (no hanging lamp stretched over it)
                pcx = next((f[3:] for f in fl if f.startswith('pc=')), None)
                if pcx: op['pplain'] = [round((float(pcx.split(':')[0]) - cuts[b]) / w, 4), round(float(pcx.split(':')[1]) / H, 4)]  # one even colour, from that point (px)
                pl = next((f[3:] for f in fl if f.startswith('pl=')), None)
                if pl: op['plamps'] = [[round((float(q.split(':')[0]) - cuts[b]) / w, 4), round(float(q.split(':')[1]) / H, 4), round(float(q.split(':')[2]) / w, 5)] + [float(v) for v in q.split(':')[3:4]] + q.split(':')[4:5] for q in pl.split(',')]  # globe lamps X:Y:R (px)
                pa = next((f[3:] for f in fl if f.startswith('pa=')), None)
                if pa: aL, aC, aR = map(float, pa.split(':')); op['parch'] = [round((aL - cuts[b]) / w, 4), round(aC / H, 4), round(aR / w, 4)]  # far opening: left side, top row, corner radius (px)
                pe = next((f[3:] for f in fl if f.startswith('pe=')), None)
                if pe: op['perase'] = [[round((float(x0) - cuts[b]) / w, 4), round((float(x1) - cuts[b]) / w, 4), round(float(y0) / H, 4), round(float(y1) / H, 4), sd] for x0, y0, x1, y1, sd in (q.split(':') for q in pe.split(','))]  # painted out (px box, patched from side sd)
                pdr = next((f[4:] for f in fl if f.startswith('pdr=')), None)
                if pdr: op['pdoors'] = [round((float(x) - cuts[b]) / w, 4) for x in pdr.split(':')]  # open door leaves: their painted free edges (px)
                pf = next((float(f[3:]) for f in fl if f.startswith('pf=')), None)
                if pf: op['passage'] = (op['passage'] + [None] * 7)[:7] + [round(pf / H, 4)]  # the painted floor's row at the arch
            pt = next((f[3:] for f in fl if f.startswith('pt=')), None)
            if pt: op['pointed'] = float(pt)
            out.setdefault(key, []).append([cuts[b], round(u0, 4), round(u1, 4), round(Y0 / H, 4), round(Y1 / H, 4), op])
            cv2.rectangle(ov, (int(X0), int(Y0)), (int(X1), int(Y1)), (0, 255, 0) if kind.startswith('w') else (0, 128, 255), 4)
        for x in cuts: cv2.line(ov, (x, 0), (x, H), (0, 0, 255), 3)
        if os.environ.get('CHECK_DIR'): cv2.imwrite(os.path.join(os.environ['CHECK_DIR'], f'check-{name}.jpg'), cv2.resize(ov, None, fx=0.5, fy=0.5))
    json.dump(out, open(HERE / 'tools/more-wins.json', 'w'))
    print({k.split('/')[-1]: len(v) for k, v in out.items()}, 'snap moves (px, largest):', sorted(moves)[-6:], 'median', int(np.median(moves)) if moves else 0)
