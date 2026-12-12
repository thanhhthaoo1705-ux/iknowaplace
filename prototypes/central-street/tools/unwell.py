# Put the original painting back where the basement-well fade smeared it, minus the painted railing bars (the 3D railing stands in front).
import numpy as np, cv2
from PIL import Image
D = 'hf/fronts2/'
def load(p): return cv2.cvtColor(np.array(Image.open(D + p).convert('RGB')), cv2.COLOR_RGB2BGR)
def railmask(img, box, thr=70, bigk=13):
    x0, y0, x1, y1 = box; sub = img[y0:y1, x0:x1]; lum = cv2.cvtColor(sub, cv2.COLOR_BGR2GRAY)
    dark = (lum < thr).astype(np.uint8)
    wide = cv2.morphologyEx(dark, cv2.MORPH_OPEN, np.ones((1, 17), np.uint8))   # dark areas wider than a bar
    tall = cv2.morphologyEx(dark, cv2.MORPH_OPEN, np.ones((17, 1), np.uint8))   # dark areas taller than a rail
    big = cv2.morphologyEx(dark, cv2.MORPH_OPEN, np.ones((bigk, bigk), np.uint8))   # solid dark (door, deep shadow): keep
    m = dark & ~(wide & tall) & ~cv2.dilate(big, np.ones((3, 3), np.uint8))
    full = np.zeros(img.shape[:2], np.uint8); full[y0:y1, x0:x1] = cv2.dilate(m * 255, np.ones((5, 5), np.uint8)); return full
def restore(orig, cur, box, keep=(), shift=0, thr=70, bigk=13):
    x0, y0, x1, y1 = box
    m = railmask(orig, box, thr, bigk)
    for kx0, ky0, kx1, ky1 in keep: m[ky0:ky1, kx0:kx1] = 0
    fixed = cv2.inpaint(orig, m, 6, cv2.INPAINT_TELEA)
    if shift: fixed = np.vstack([np.zeros((shift, fixed.shape[1], 3), np.uint8), fixed[:-shift]])
    X0, Y0, X1, Y1 = x0, y0 + shift - 120, x1, y1 + shift          # reach up over the smeared lower window too
    w = np.zeros(cur.shape[:2], np.float32); w[Y0:Y1, X0:X1] = 1; w = cv2.GaussianBlur(w, (0, 0), 5)[:, :, None]
    return (fixed * w + cur * (1 - w)).astype(np.uint8), m
g = lambda v: int(v * 1.72)
jobs = {'a': ('central-a.png', [(244, 1220, 552, 1458), (0, 1296, 34, 1458)], [], 0, 50, 31),
        'b': ('central-b.png', [(g(437), 1150, g(805), 1362)], [(g(676), 0, g(800), 1536)], 100, 70, 13),
        'c': ('central-c.png', [(g(586), 1290, g(820), 1450)], [], 0, 42, 25)}
for k, (src, boxes, keep, sh, thr, bigk) in jobs.items():
    orig = load(src); cur = load(f'central-{k}5.png')
    for b in boxes: cur, m = restore(orig, cur, b, keep, sh, thr, bigk)
    Image.fromarray(cv2.cvtColor(cur, cv2.COLOR_BGR2RGB)).save(D + f'central-{k}6.png')
    x0, y0, x1, y1 = boxes[0]
    Image.fromarray(cv2.cvtColor(cur[y0 + sh - 220:y1 + sh + 40, max(0, x0 - 40):x1 + 40], cv2.COLOR_BGR2RGB)).save(f'shots/unwell-{k}.jpg')
print('ok')

# --- second pass: strip A rebuild, strip C grilles kept, strip B specks ---
def feather_paste(cur, src, box, r=4):
    x0, y0, x1, y1 = box; w = np.zeros(cur.shape[:2], np.float32); w[y0:y1, x0:x1] = 1; w = cv2.GaussianBlur(w, (0, 0), r)[:, :, None]
    return (src * w + cur * (1 - w)).astype(np.uint8)
# A: end the window above the railing, sill moved up, brick below, bars cleaned off the plinth.
o = load('central-a.png'); f = o.copy()
f[1298:1314, 312:496] = o[1340:1356, 312:496]                      # sill
brick = np.hstack([o[1150:1236, 250:322]] * 5)[:, :300]             # bar-free brick beside the window, tiled
f[1314:1400, 250:550] = brick
pm = railmask(o, (244, 1400, 552, 1458), 50, 31); f = np.where(pm[:, :, None] > 0, cv2.inpaint(o, pm, 6, cv2.INPAINT_TELEA), f)
f[1400:1458, 244:552] = np.where(pm[1400:1458, 244:552, None] > 0, cv2.inpaint(o, pm, 6, cv2.INPAINT_TELEA)[1400:1458, 244:552], o[1400:1458, 244:552])
# brick at the left and right ends behind the bars (x 244-250 and 550-552) is covered by the tile edge feather
ma = railmask(o, (244, 1298, 552, 1400), 50, 31); ma[1298:1400, 250:550] = 0
f = np.where(ma[:, :, None] > 0, cv2.inpaint(f, ma, 6, cv2.INPAINT_TELEA), f)
cur = load('central-a5.png'); cur = feather_paste(cur, f, (246, 1296, 552, 1458), 3)
cur, _ = restore(o, cur, (0, 1296, 34, 1458), (), 0, 50, 31)
Image.fromarray(cv2.cvtColor(cur, cv2.COLOR_BGR2RGB)).save(D + 'central-a6.png')
Image.fromarray(cv2.cvtColor(cur[1050:1480, 200:600], cv2.COLOR_BGR2RGB)).save('shots/unwell-a.jpg')
# C: same restore, but the two basement grilles are kept as painted.
o = load('central-c.png'); cur = load('central-c5.png')
cur, _ = restore(o, cur, (g(586), 1290, g(820), 1450), [(1062, 1385, 1157, 1450), (1232, 1385, 1332, 1450)], 0, 42, 25)
Image.fromarray(cv2.cvtColor(cur, cv2.COLOR_BGR2RGB)).save(D + 'central-c6.png')
Image.fromarray(cv2.cvtColor(cur[1070:1490, 967:1450], cv2.COLOR_BGR2RGB)).save('shots/unwell-c.jpg')
# B: clear leftover spear-tip specks along the sill line.
cur = load('central-b6.png'); lum = cv2.cvtColor(cur, cv2.COLOR_BGR2GRAY); m = np.zeros(lum.shape, np.uint8)
band = (slice(1292, 1322), slice(800, 1160)); m[band] = (lum[band] < 110).astype(np.uint8) * 255; m = cv2.dilate(m, np.ones((5, 5), np.uint8))
cur = cv2.inpaint(cur, m, 5, cv2.INPAINT_TELEA)
Image.fromarray(cv2.cvtColor(cur, cv2.COLOR_BGR2RGB)).save(D + 'central-b6.png')
Image.fromarray(cv2.cvtColor(cur[1030:1502, 711:1424], cv2.COLOR_BGR2RGB)).save('shots/unwell-b.jpg')
print('pass 2 ok')
