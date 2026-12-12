"""Remove painted railings and lettering from the front strips (they are rebuilt in 3D / never shown), and align strip B's pavement with the others."""
import numpy as np, cv2
from PIL import Image
D='hf/fronts2/'
def load(f): return cv2.cvtColor(np.asarray(Image.open(D+f).convert('RGB')), cv2.COLOR_RGB2BGR)
def well(img, boxes, keep=()):
    """Replace a painted railing zone with the wall fading down into the dark of the basement well (the 3D railing stands in front)."""
    img = img.copy()
    for x0,y0,x1,y1 in boxes:
        top = cv2.GaussianBlur(img[y0-14:y0-4, x0:x1].astype(np.float32).mean(axis=0, keepdims=True), (0,0), 6)
        t = np.linspace(0,1,y1-y0)[:,None,None]; k = 1 - 0.85*(t*t*(3-2*t))
        fill = (top * k + np.array([18,14,12],np.float32)*(1-k))
        noise = cv2.GaussianBlur(np.random.rand(y1-y0, x1-x0).astype(np.float32), (0,0), 3)[:,:,None]*14-7
        patch = np.clip(fill + noise, 0, 255).astype(np.uint8)
        m = np.ones((y1-y0, x1-x0), np.float32)
        for kx0,ky0,kx1,ky1 in keep:
            m[max(0,ky0-y0):max(0,ky1-y0), max(0,kx0-x0):max(0,kx1-x0)] = 0
        m = cv2.GaussianBlur(m, (0,0), 3)[:,:,None]
        img[y0:y1,x0:x1] = (patch*m + img[y0:y1,x0:x1]*(1-m)).astype(np.uint8)
    return img
def inpaint(img, boxes, dark=True, thr=75, keep=()):
    m = np.zeros(img.shape[:2], np.uint8); lum = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    for x0,y0,x1,y1 in boxes:
        sel = (lum[y0:y1,x0:x1] < thr) if dark else (lum[y0:y1,x0:x1] > thr)
        m[y0:y1,x0:x1][sel] = 255
    for x0,y0,x1,y1 in keep: m[y0:y1,x0:x1] = 0
    m = cv2.dilate(m, np.ones((5,5),np.uint8))
    return cv2.inpaint(img, m, 7, cv2.INPAINT_TELEA)
g = lambda v: int(v*1.72)  # grid px -> image px
out = {}
a = load('central-a.png'); out['a'] = well(a, [(244,1296,552,1458),(0,1296,34,1458)])
b = load('central-b.png'); b = well(b, [(g(437),1172,g(805),1362)], keep=[(g(676),0,g(800),1536)])
sky = b[20:60].mean(axis=(0,1)).astype(np.uint8); b = np.vstack([np.tile(sky,(100,b.shape[1],1)), b[:-100]]); out['b'] = b
c = load('central-c.png'); out['c'] = well(c, [(g(586),1318,g(820),1450)])
d = load('central-d.png'); d = well(d, [(g(532),1288,g(731),1440)]); d = inpaint(d, [(g(122),1345,g(268),1425)], dark=False, thr=105); out['d'] = d
for k,v in out.items(): Image.fromarray(cv2.cvtColor(v, cv2.COLOR_BGR2RGB)).save(D+f'central-{k}2.png')
print('ok')
