// Preparing a strip of painted building fronts for the 3D street: the sky is cut out, the lit windows found, each
// building's side wall painted from its own brickwork, and two light patterns made (some windows lit, some dark).
//
// Hand-written, not generated: this is the prototype's code (prototypes/central-street/journey-template.html,
// loadFronts' strip loader, sideBand, windowLabels, fillHoles) moved here unchanged, so it can run in a background
// worker (frontsWorker.js). Done on the page, its pixel work and memory clean-up froze the page in bursts for
// several seconds, so the entry film and the map stuttered (owner, 23 Dec 2026). scripts/port-street.mjs swaps the
// prototype's loader for frontsClient.js and stops if the prototype's version of this code changes: then copy the
// change here too.
//
// Rules: only pixels and numbers here (it runs in a worker, which has no page and no 3D scene), and the results must
// stay exactly the prototype's. `makeCanvas(w, h)` gives an OffscreenCanvas in the worker, a <canvas> on the page.

const rng = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** Paints over a rectangle (a painted door lamp) with the colours of the wall around it. */
export function fillHoles(o, W, H, x0, y0, x1, y1) {
  x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(W - 1, x1); y1 = Math.min(H - 1, y1); const w = x1 - x0 + 1, h = y1 - y0 + 1, hole = new Uint8Array(w * h).fill(1);
  let left = w * h;
  for (let pass = 0; left > 0 && pass < 400; pass++) {
    const upd = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x; if (!hole[k]) continue; let n = 0, r = 0, g = 0, b = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h && hole[yy * w + xx]) continue;
        const X = x0 + xx, Y = y0 + yy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const i = (Y * W + X) * 4; if (!o[i + 3]) continue; n++; r += o[i]; g += o[i + 1]; b += o[i + 2]; }
      if (n) upd.push(k, r / n, g / n, b / n); }
    if (!upd.length) break;
    for (let j = 0; j < upd.length; j += 4) { const k = upd[j], i = ((y0 + ((k / w) | 0)) * W + x0 + (k % w)) * 4; o[i] = upd[j + 1]; o[i + 1] = upd[j + 2]; o[i + 2] = upd[j + 3]; hole[k] = 0; left--; }
  }
}

/**
 * A building's side wall, taken from its own painting: the 40 px wide band of wall with the fewest windows, sky or
 * pale trim in it, and the height of the building at its left and right edges (fractions of the canvas, from the top).
 * Returns the band's pixels (40 × H, RGBA) and `top`.
 */
export function sideBand(a, W, H) {
  const topCol = new Int32Array(W); for (let x = 0; x < W; x++) { let y = 0; while (y < H && a[(y * W + x) * 4 + 3] === 0) y++; topCol[x] = y; }
  const med = (x0, x1) => { const v = Array.from(topCol.slice(x0, x1)).sort((p, q) => p - q); return v[v.length >> 1]; };
  const bw = 40, y0 = Math.round(H * 0.25), y1 = Math.round(H * 0.68); let best = 1e18, bx = Math.round(W * 0.06);
  // The building's own wall colour: the most common colour on its upper floors (windows are smaller than the wall around them).
  const hist = new Map(); for (let y = y0; y < y1; y += 3) for (let x = Math.round(W * 0.06); x < Math.round(W * 0.94); x += 3) { const i = (y * W + x) * 4; if (!a[i + 3]) continue; const key = (a[i] >> 4) << 8 | (a[i + 1] >> 4) << 4 | (a[i + 2] >> 4), e = hist.get(key) || [0, 0, 0, 0]; e[0]++; e[1] += a[i]; e[2] += a[i + 1]; e[3] += a[i + 2]; hist.set(key, e); }
  let top = [0, 128, 112, 100]; hist.forEach((e) => { if (e[0] > top[0]) top = e; }); const wall = top[0] ? [top[1] / top[0], top[2] / top[0], top[3] / top[0]] : [128, 112, 100];
  const thr = Math.min(90, Math.max(45, 0.3 * (wall[0] + wall[1] + wall[2]))), off = (r, g, b) => Math.abs(r - wall[0]) + Math.abs(g - wall[1]) + Math.abs(b - wall[2]) > thr;
  // A side wall has no windows. Take the cleanest 40 x 96 px patch of plain wall on the upper floors (fewest pixels that are glass, frames,
  // people, trim or sky), paint over what is left in it with its middle colour, and repeat it, mirrored every other time, down the whole wall.
  const PH = 96; let by = Math.round(H * 0.2); bx = Math.round(W * 0.04);
  for (let y = Math.round(H * 0.2); y < Math.round(H * 0.66) - PH; y += 8) for (let x = Math.round(W * 0.04); x < Math.round(W * 0.96) - bw; x += 6) { let sc = 0; for (let yy = y; yy < y + PH && sc < best; yy += 3) for (let xx = x; xx < x + bw; xx += 4) { const i = (yy * W + xx) * 4; if (a[i + 3] === 0) sc += 4; else if (off(a[i], a[i + 1], a[i + 2])) sc += 1; } if (sc < best) { best = sc; bx = x; by = y; } }
  const P = []; for (let yy = 0; yy < PH; yy++) for (let xx = 0; xx < bw; xx++) { const i = ((by + yy) * W + bx + xx) * 4; P.push([a[i], a[i + 1], a[i + 2]]); }
  const mid = [0, 1, 2].map((ch) => P.map((q) => q[ch]).sort((p, q) => p - q)[P.length >> 1]), t2 = Math.min(90, Math.max(45, 0.3 * (mid[0] + mid[1] + mid[2])));
  P.forEach((q, n) => { if (Math.abs(q[0] - mid[0]) + Math.abs(q[1] - mid[1]) + Math.abs(q[2] - mid[2]) > t2) P[n] = mid; });
  const o = new Uint8ClampedArray(bw * H * 4);
  for (let y = 0; y < H; y++) { const yy = y % PH, r = ((y / PH) | 0) % 2 ? PH - 1 - yy : yy; for (let xx = 0; xx < bw; xx++) { const q = P[r * bw + xx], j = (y * bw + xx) * 4; o[j] = q[0]; o[j + 1] = q[1]; o[j + 2] = q[2]; o[j + 3] = 255; } }
  // The ground floor (owner, 14 Dec 2026): where the front's shopfront is painted a colour of its own (a blue or green shop), the side wall's
  // ground floor takes that colour too, up to the top of the shopfront, with the wall's own brushwork and a darker line under the fascia.
  const sh = new Map(); for (let y = Math.round(H * 0.72); y < Math.round(H * 0.94); y += 3) for (let x = Math.round(W * 0.06); x < Math.round(W * 0.94); x += 3) { const i = (y * W + x) * 4; if (!a[i + 3] || (a[i] > 150 && a[i] - a[i + 2] > 40)) continue; const key = (a[i] >> 4) << 8 | (a[i + 1] >> 4) << 4 | (a[i + 2] >> 4), e = sh.get(key) || [0, 0, 0, 0]; e[0]++; e[1] += a[i]; e[2] += a[i + 1]; e[3] += a[i + 2]; sh.set(key, e); }
  let st = [0]; sh.forEach((e) => { if (e[0] > st[0]) st = e; });
  if (st[0]) {
    const S = [st[1] / st[0], st[2] / st[0], st[3] / st[0]], near = (i) => Math.abs(a[i] - S[0]) + Math.abs(a[i + 1] - S[1]) + Math.abs(a[i + 2] - S[2]) < 40;
    if (Math.abs(S[0] - wall[0]) + Math.abs(S[1] - wall[1]) + Math.abs(S[2] - wall[2]) > thr) {
      // The top of the shopfront is the top of its fascia: the highest row (above the pavement, below the upper floors) that is mostly shop colour.
      // Scanning down from above, as scanning up from the pavement stops early at the dark shop windows.
      let shopTop = -1;
      for (let y = Math.round(H * 0.5); y < Math.round(H * 0.92) && shopTop < 0; y += 2) { let n = 0, m = 0; for (let x = Math.round(W * 0.1); x < Math.round(W * 0.9); x += 3) { const i = (y * W + x) * 4; if (!a[i + 3]) continue; m++; if (near(i)) n++; } if (m && n / m > 0.45) shopTop = y; }
      if (shopTop > 0 && shopTop < H * 0.86) for (let y = shopTop; y < H; y++) { const yy = y % PH, r = ((y / PH) | 0) % 2 ? PH - 1 - yy : yy, f = y < shopTop + H * 0.008 ? 0.7 : 1; for (let xx = 0; xx < bw; xx++) { const q = P[r * bw + xx], j = (y * bw + xx) * 4; for (let ch = 0; ch < 3; ch++) o[j + ch] = Math.max(0, Math.min(255, (S[ch] + (q[ch] - mid[ch]) * 0.5) * f)); } }
    }
  }
  return { band: o, top: [med(2, Math.round(W * 0.1)), med(Math.round(W * 0.9), W - 2)].map((v) => v / H) };
}

/** Finds the lit windows in a painted building: warm glowing pixels, grouped into one window per cluster. */
export function windowLabels(a, W, H) {
  const S = 2, w = W / S | 0, h = H / S | 0, m = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((y * S) * W + x * S) * 4; if (a[i + 3] > 0 && a[i] > 205 && a[i + 1] > 140 && a[i] - a[i + 2] > 25) m[y * w + x] = 1; }
  const R = 4, dm = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!m[y * w + x]) continue; for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h) dm[yy * w + xx] = 1; } }
  const sid = new Int32Array(w * h), ground = [0], sumY = [0], cnt = [0]; let count = 0;
  for (let p = 0; p < w * h; p++) { if (!dm[p] || sid[p]) continue; count++; sumY.push(0); cnt.push(0); const st = [p]; sid[p] = count; while (st.length) { const q = st.pop(); sumY[count] += (q / w) | 0; cnt[count]++; const x = q % w; [x > 0 ? q - 1 : -1, x < w - 1 ? q + 1 : -1, q - w, q + w].forEach((n) => { if (n >= 0 && n < w * h && dm[n] && !sid[n]) { sid[n] = count; st.push(n); } }); } }
  // Group the panes of one window (and a whole bay or shopfront) so a window is either fully on or fully off.
  const bx = [null]; for (let k = 1; k <= count; k++) bx.push([1e9, 1e9, -1, -1, 0, 0]);
  for (let p = 0; p < w * h; p++) { const k = sid[p]; if (!k) continue; const b = bx[k], x = p % w, y = (p / w) | 0; if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; b[4] += y; b[5]++; }
  const par = bx.map((_, k) => k), find = (k) => (par[k] === k ? k : (par[k] = find(par[k]))), M = 5;
  for (let a2 = 1; a2 <= count; a2++) for (let b2 = a2 + 1; b2 <= count; b2++) { const A = bx[a2], B = bx[b2]; if (A[0] - M <= B[2] && B[0] - M <= A[2] && A[1] - M <= B[3] && B[1] - M <= A[3]) par[find(a2)] = find(b2); }
  const roots = new Map(), box = [null];
  for (let k = 1; k <= count; k++) { const r = find(k), b = bx[k]; let g = roots.get(r); if (!g) { g = [1e9, 1e9, -1, -1, 0, 0]; roots.set(r, g); } g[0] = Math.min(g[0], b[0]); g[1] = Math.min(g[1], b[1]); g[2] = Math.max(g[2], b[2]); g[3] = Math.max(g[3], b[3]); g[4] += b[4]; g[5] += b[5]; }
  roots.forEach((g) => { box.push([g[0] * S, g[1] * S, Math.min(W - 1, g[2] * S + S - 1), Math.min(H - 1, g[3] * S + S - 1)]); ground.push(g[4] / g[5] > h * 0.68 ? 1 : 0); });
  return { count: roots.size, ground, box };
}

/**
 * Prepares one strip: `image` is its decoded painting, `cuts` the x positions between its buildings, `si` the strip's
 * number in its zone (seeds which windows go dark) and `doors[b]` each building's doors entry (or null). For each
 * building, `onBuilding(b, { patterns: [v0, v1], band, top })` gets its two light patterns (BW × BH RGBA), its side
 * wall band (40 × BH RGBA) and the heights of its left and right edges.
 */
export function prepareStrip({ makeCanvas, image, cuts, BW, BH, si, doors }, onBuilding) {
  const W = image.width, H = image.height, c = makeCanvas(W, H); const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(image, 0, 0);
  const d = g.getImageData(0, 0, W, H), a = d.data, sr = a[(20 * W + 20) * 4], sg = a[(20 * W + 20) * 4 + 1], sb = a[(20 * W + 20) * 4 + 2];
  // The sky fill may not run far below each column's roofline (nor below 60% of the height): on dark fronts close to the night sky
  // it would otherwise slip down the picture's edge and sideways into shopfronts and brick, cutting holes in them.
  const sky = (i) => Math.abs(a[i] - sr) + Math.abs(a[i + 1] - sg) + Math.abs(a[i + 2] - sb) <= 54, lim = new Int32Array(W);
  for (let x = 0; x < W; x++) { let y = 0; while (y < H && sky((y * W + x) * 4)) y++; lim[x] = Math.min(y + Math.round(H * 0.08), Math.round(H * 0.6)); }
  const seen = new Uint8Array(W * H), st = []; for (let x = 0; x < W; x++) st.push(x);
  while (st.length) { const q = st.pop(); if (seen[q]) continue; seen[q] = 1; const i = q * 4; if (!sky(i) || ((q / W) | 0) >= lim[q % W]) continue; a[i + 3] = 0; const x = q % W, y = (q / W) | 0; if (x > 0) st.push(q - 1); if (x < W - 1) st.push(q + 1); if (y < H - 1) st.push(q + W); if (y > 0) st.push(q - W); }
  g.putImageData(d, 0, 0);
  const cc = makeCanvas(BW, BH), cg = cc.getContext('2d', { willReadFrequently: true });
  cuts.slice(0, -1).forEach((x0, b) => {
    cg.clearRect(0, 0, BW, BH);
    cg.drawImage(c, x0, 0, cuts[b + 1] - x0, H, 0, 0, BW, BH);
    const src = cg.getImageData(0, 0, BW, BH), arW = (cuts[b + 1] - x0) / 1536, wins = (doors[b] || []).filter((o) => o[4] && (o[4].win || o[4].glow));
    // Which windows can be switched off: the measured windows when the building has them (exactly the glass, arches following their curve);
    // a glow entry marks a window's glass for this only, with no 3D opening (op.ah: height of a pointed top, in v). Otherwise the warm glows windowLabels finds. On pale yellow brick those glows spread over the wall, whose brick then went navy (owner, 14 Dec 2026).
    const lab = wins.length ? { count: wins.length, mg: 0, box: [null, ...wins.map(([u0, u1, v0, v1]) => [Math.ceil(u0 * BW), Math.ceil(v0 * BH), Math.floor(u1 * BW), Math.floor(v1 * BH)])],
      ground: [0, ...wins.map(([, , v0, v1]) => ((v0 + v1) / 2 > 0.68 ? 1 : 0))], arch: [null, ...wins.map(([u0, u1, v0, , op]) => (op.pointed ? (() => { const wu = u1 - u0, hu = wu * Math.max(0.5, op.pointed); return [(u0 + u1) / 2 * BW, wu / 2 * BW, (v0 + hu * arW) * BH, BW / (arW * BH), 0, (wu * wu / 4 + hu * hu) / wu * BW]; })() : op.corner ? [(u0 + u1) / 2 * BW, (u1 - u0) / 2 * BW, (v0 + (u1 - u0) * op.corner * arW) * BH, (u1 - u0) * op.corner * arW * BH, (u1 - u0) * op.corner * BW] : op.ah ? [(u0 + u1) / 2 * BW, (u1 - u0) / 2 * BW, (v0 + op.ah) * BH, op.ah * BH] : op.arch ? [(u0 + u1) / 2 * BW, (u1 - u0) / 2 * BW, (v0 + (u1 - u0) / 2 * arW) * BH, (u1 - u0) / 2 * arW * BH] : null))] }
      : Object.assign(windowLabels(src.data, BW, BH), { mg: 3, arch: [] });
    const side = sideBand(src.data, BW, BH);
    // Painted door lamps are painted out of both light patterns (filled in from the wall around them): relief3d builds them in 3D.
    const lamps = (doors[b] || []).filter((o) => o[4] && (o[4].rel === 'lamp' || o[4].rel === 'bulb')).map(([u0, u1, v0, v1]) => [Math.floor(u0 * BW) - 2, Math.floor(v0 * BH) - 2, Math.ceil(u1 * BW) + 2, Math.ceil(v1 * BH) + 2]);
    const patterns = [0, 1].map((v) => {
      const o = new Uint8ClampedArray(src.data), r = rng((si * 16 + b) * 2 + v + 7), off = new Uint8Array(lab.count + 1);
      const shut = false; for (let k = 1; k <= lab.count; k++) off[k] = lab.ground[k] ? shut : r() < 0.5;
      for (let k = 1; k <= lab.count; k++) { if (!off[k]) continue; const [x0, y0, x1, y1] = lab.box[k], g = lab.mg, A = lab.arch[k]; for (let y = Math.max(0, y0 - g); y <= Math.min(BH - 1, y1 + g); y++) for (let x = Math.max(0, x0 - g); x <= Math.min(BW - 1, x1 + g); x++) { const i = (y * BW + x) * 4; if (!o[i + 3]) continue; if (A && y < A[2] && (A[5] ? (Math.abs(x - A[0]) - A[1] + A[5]) ** 2 + ((A[2] - y) * A[3]) ** 2 > A[5] ** 2 : (A[4] ? (Math.max(0, Math.abs(x - A[0]) - A[1] + A[4]) / A[4]) ** 2 : ((x - A[0]) / A[1]) ** 2) + ((y - A[2]) / A[3]) ** 2 > 1)) continue; const t = Math.max(0, Math.min(1, (o[i] - o[i + 2] - 48) / 40)) * Math.max(0, Math.min(1, (o[i] - 60) / 50)); if (t > 0) { const l = (o[i] + o[i + 1] + o[i + 2]) / 765; o[i] += (14 + l * 22 - o[i]) * t; o[i + 1] += (19 + l * 26 - o[i + 1]) * t; o[i + 2] += (34 + l * 34 - o[i + 2]) * t; } } }
      lamps.forEach((rc) => fillHoles(o, BW, BH, ...rc));
      return o;
    });
    onBuilding(b, { patterns, band: side.band, top: side.top });
  });
}
