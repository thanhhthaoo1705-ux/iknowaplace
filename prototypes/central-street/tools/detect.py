# Detect window openings (outer frame edge) in a painted strip. Writes an overlay and JSON of rects in pixels.
import sys, json, numpy as np, cv2
from PIL import Image
path, out = sys.argv[1], sys.argv[2]
a = np.array(Image.open(path).convert('RGB')).astype(np.float32)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
H, W = r.shape
mx = a.max(-1); mn = a.min(-1); sat = (mx - mn) / (mx + 1)
pale = (mx > 150) & (sat < 0.28)                      # cream / white frames
warm = (r > 150) & (r - b > 45)                       # lit glass
m = (pale | warm).astype(np.uint8)
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
# fill holes (dark glass inside a pale frame)
ff = m.copy(); mask = np.zeros((H + 2, W + 2), np.uint8); cv2.floodFill(ff, mask, (0, 0), 1)
holes = (ff == 0); m = (m | holes).astype(np.uint8)
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=4)
rects = []
for i in range(1, n):
    x, y, w, h, ar = st[i]
    if w < 40 or h < 60 or w > 420 or h > 420: continue
    if ar / (w * h) < 0.78: continue
    if not (0.45 < h / w < 3.2): continue
    if y < 60: continue
    rects.append([int(x), int(y), int(w), int(h)])
json.dump(rects, open(out + '.json', 'w'))
ov = Image.open(path).convert('RGB'); import PIL.ImageDraw as D
d = D.Draw(ov)
for k, (x, y, w, h) in enumerate(rects): d.rectangle((x, y, x + w, y + h), outline=(0, 255, 0), width=5); d.text((x + 4, y + 4), str(k), fill=(0, 255, 0))
ov.resize((W // 2, H // 2)).save(out + '.jpg', quality=85)
print(path, len(rects))
