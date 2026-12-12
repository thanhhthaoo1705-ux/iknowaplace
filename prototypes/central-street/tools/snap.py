# Rough window boxes (display coords of the gridded close-ups) -> snapped strip pixels -> per-house u/v window entries.
import json, numpy as np
from PIL import Image, ImageDraw
CUTS = {'a': [0,550,1397,2050,2752], 'b': [52,748,1385,2026,2704], 'c': [0,822,1414,2138,2752], 'd': [0,662,1261,1777,2245,2752]}
# (half, x0, y0, x1, y1, flags)  half 0: x as is; half 1: x + 1352.  y + 100 for all.
R = {
 'a': [(0,100,345,210,512,''),(0,347,345,462,512,''),(0,95,645,215,880,''),(0,343,640,470,880,''),(0,330,1000,480,1195,'nb'),
       (0,612,390,668,530,''),(0,943,390,997,540,''),(0,612,685,668,890,''),(0,943,690,997,890,''),(0,790,175,848,250,''),
       (0,1195,358,1265,470,''),(0,1197,565,1273,695,''),(0,1200,800,1277,945,''),
       (1,118,383,232,640,'arch'),(1,315,383,420,640,'arch'),(1,510,383,615,640,'arch'),
       (1,120,745,230,930,''),(1,318,745,420,930,''),(1,513,745,617,930,''),
       (1,980,335,1075,497,''),(1,1200,345,1290,500,''),(1,975,630,1090,890,''),(1,1195,640,1310,895,'')],
 'b': [(0,153,300,262,490,''),(0,345,300,453,490,''),(0,532,300,643,490,''),(0,150,615,262,850,''),(0,343,615,452,850,''),(0,528,615,642,850,''),
       (0,825,310,930,485,'ns'),(0,1015,310,1120,485,'ns'),(0,1205,310,1305,485,'ns'),(0,835,980,930,1175,'ns'),(0,1022,980,1120,1175,'ns'),
       (1,248,330,445,490,''),(1,178,648,512,840,''),
       (1,775,300,885,495,''),(1,972,300,1080,495,''),(1,1165,300,1278,495,''),(1,775,632,885,860,''),(1,972,632,1082,860,''),(1,1165,632,1278,860,'')],
 'c': [(0,1037,205,1217,315,''),(0,875,445,975,605,''),(0,875,720,975,900,''),(0,1060,1025,1162,1215,'nb'),(0,1228,1025,1332,1215,'nb'),
       (1,163,365,255,525,''),(1,368,365,470,525,''),(1,585,365,678,525,''),(1,163,660,258,865,''),(1,362,660,478,865,''),(1,580,660,683,865,''),
       (1,853,330,953,490,''),(1,1050,330,1148,490,''),(1,1242,330,1340,490,''),(1,853,625,953,845,''),(1,1050,625,1148,845,''),(1,1242,625,1340,845,''),
       (1,1052,990,1150,1210,''),(1,1240,990,1335,1210,'')],
 'd': [(0,68,195,115,340,''),(0,568,195,615,340,''),(0,68,445,115,600,''),(0,565,445,615,600,''),(0,68,705,115,865,''),(0,565,705,615,865,''),
       (1,512,520,606,640,''),(1,706,520,798,640,''),(1,510,758,606,930,''),(1,704,758,800,930,''),
       (1,1005,445,1092,600,''),(1,1213,445,1300,600,''),(1,1005,728,1092,910,''),(1,1213,728,1300,910,''),(1,1108,207,1190,335,'arch')],
}
SI = {'a': 0, 'b': 1, 'c': 2, 'd': 3}
out = []; moves = []; sills = []
for k, rows in R.items():
    im = Image.open(f'hf/fronts2/central-{k}5.png').convert('RGB'); A = np.asarray(im).astype(np.float32); L = A.mean(-1)
    ov = im.copy(); d = ImageDraw.Draw(ov)
    for half, x0, y0, x1, y1, fl in rows:
        X0, X1, Y0, Y1 = x0 + 1352 * half, x1 + 1352 * half, y0 + 100, y1 + 100
        if 'ns' not in fl:
            def best(prof, c, sign, rad=18):
                lo = max(2, c - rad); hi = min(len(prof) - 3, c + rad)
                g = [(sign * (prof[i + 2] - prof[i - 2]), i) for i in range(lo, hi)]
                v, i = max(g); return i if v > 25 else c
            ys = slice(Y0 + (Y1 - Y0) // 5, Y1 - (Y1 - Y0) // 5); colp = L[ys, :].mean(0)
            nX0 = best(colp, X0, +1); nX1 = best(colp, X1, -1)
            xs = slice(nX0 + (nX1 - nX0) // 4, nX1 - (nX1 - nX0) // 4); rowp = L[:, xs].mean(1)
            nY0 = Y0 if 'arch' in fl else best(rowp, Y0, +1)
            moves.append(max(abs(nX0 - X0), abs(nX1 - X1), abs(nY0 - Y0))); X0, X1, Y0 = nX0, nX1, nY0
        # Sill: rows near the bottom where pale paint spreads beyond the frame's sides. Stop the cut at its top.
        if 'nb' not in fl and 'ns' not in fl:
            ref = L[Y0 + (Y1 - Y0) // 3: Y1 - (Y1 - Y0) // 3, X0 - 14:X0 - 4].mean()
            sill = None
            for y in range(Y1 - 45, Y1 + 12):
                out_ = (L[y, X0 - 14:X0 - 4].mean() + L[y, X1 + 4:X1 + 14].mean()) / 2
                if out_ > ref + 45: sill = y; break
            if sill is not None and sill > Y0 + (Y1 - Y0) * 0.6: Y1 = sill; sills.append(1)
            else: sills.append(0)
        cuts = CUTS[k]; cx = (X0 + X1) / 2; b = max(i for i in range(len(cuts) - 1) if cuts[i] <= cx)
        if k == 'c' and b == 0: continue
        if k == 'd' and b == 1: continue
        w = cuts[b + 1] - cuts[b]; op = {'win': 1, 'depth': 0.12}
        if 'arch' in fl: op['arch'] = 1
        out.append([SI[k], b, round((X0 - cuts[b]) / w, 4), round((X1 - cuts[b]) / w, 4), round(Y0 / 1536, 4), round(Y1 / 1536, 4), op])
        d.rectangle((X0, Y0, X1, Y1), outline=((0, 255, 255) if (sills and sills[-1] and 'nb' not in fl and 'ns' not in fl) else (0, 255, 0)), width=3)
    ov.crop((0,150,2752,1350)).resize((2064,900)).save(f'winjob/snap-{k}.jpg', quality=88)
json.dump(out, open('winjob/wins.json', 'w'))
print(len(out), 'windows; sills found', sum(sills), 'of', len(sills), '; snap moves px (max per window):', sorted(moves)[-8:], 'median', int(np.median(moves)))
