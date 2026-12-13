// Checks that no street puts the same building twice side by side. It copies the plot layout from journey-template.html, so keep the two in step.
// Run from prototypes/central-street:  node tools/check_repeats.mjs journey-template.html   (prints "places: repeats before → after the fix" per street)
import fs from 'node:fs';
const src = fs.readFileSync(process.argv[2], 'utf8');
const a = src.indexOf('const FRONTS = '), b = src.indexOf('// East openings');
const FRONTS = eval('(' + src.slice(a + 15, b).trim().replace(/;$/, '') + ')');
const FH = 16 / 3 * 1536 / 688, SP = 8, P0 = -6, ZS = 10;
function run(zn, nPlaces, fixed, show) {
  const st = FRONTS[zn].strips, wpx = [], skip = [], rails = [], names = [];
  st.forEach((s, si) => s[1].slice(0, -1).forEach((_, i) => { wpx.push(s[1][i + 1] - s[1][i]); skip.push(+((s[6] && s[6][i]) || 0)); rails.push(s[4] ? s[4][i] : null); names.push(s[0].split("/").pop().replace(/\.\w+$/, "") + ":" + i); }));
  const base = []; st.reduce((a, s) => (base.push(a), a + s[1].length - 1), 0);
  const ord = fixed && FRONTS[zn].stretches ? FRONTS[zn].stretches.map((x) => x.map(([si, b]) => base[si] + b)) : null, oTot = ord ? ord.reduce((a, x) => a + x.length, 0) : 0;
  const N = wpx.length, STEP = [5, 7, 11, 13].find((p) => N % p), wOf = (k) => wpx[k] / 1536 * FH, home = (k) => !!rails[k];
  const zEnd = P0 - (nPlaces - 1) * SP - 10, zFar = zEnd - 24, zNear = ZS + 50; let dups = 0;
  for (const s of [-1, 1]) {
    const off = s > 0 ? 7 : 0; let n = 0; const cnt = {}; let lastKey = null;
    const stretchAt = (z) => { const f = Math.min(0.999, Math.max(0, (ZS - z) / (ZS - zEnd))); let acc = 0; for (let i = 0; i < ord.length; i++) { acc += ord[i].length / oTot; if (f < acc) return i; } return ord.length - 1; };
    const nextO = (shop, z) => { const si = stretchAt(z), L = shop ? ord[si].filter((k) => !home(k)) : ord[si]; const key = (shop ? 's' : 'f') + si; if (cnt[key] == null) cnt[key] = s > 0 ? Math.floor(L.length / 2) : 0; lastKey = key; return L[cnt[key]++ % L.length]; };
    const next = (shop, z) => { if (ord) return nextO(shop, z); for (let t = 0; t < 2 * N; t++) { const k = (((n++) * STEP + off) % N + N) % N; const sk = skip[k]; if (sk >= 1 || (sk && Math.floor(n / N) % 2)) continue; if (!shop || !home(k)) return k; } return 0; };
    const shopZ = [...Array(nPlaces).keys()].map((i) => ((i % 2 ? 1 : -1) === s ? P0 - i * SP : null)).filter((v) => v != null);
    const plots = [], fill = (top, bot, after = -1) => { const G = top - bot; if (G < 0.5) return; let ks = [], sum = 0; while (sum < G) {
      const prev = ks.length ? ks[ks.length - 1] : plots.length ? plots[plots.length - 1].k : -1; let k = next(false, top - sum);
      if (fixed) for (let t = 0; t < 3 && (k === prev || k === after); t++) k = next(false, top - sum); ks.push(k); sum += wOf(k); }
      if (ks.length > 1 && Math.abs(sum - wOf(ks[ks.length - 1]) - G) < Math.abs(sum - G)) { sum -= wOf(ks.pop()); if (ord) cnt[lastKey]--; else n--; } const sc = G / sum; let z = top; ks.forEach((k) => { const w = wOf(k) * sc; plots.push({ k, zc: z - w / 2, w }); z -= w; }); };
    const shops = shopZ.map((z) => { const k = next(true, z); return { k, zc: z, w: wOf(k), shop: true }; });
    let top = zNear; shops.forEach((sp) => { fill(top, sp.zc + sp.w / 2, fixed ? sp.k : -1); plots.push(sp); top = sp.zc - sp.w / 2; }); fill(top, zFar - 6);
    plots.sort((p, q) => q.zc - p.zc); if (show) console.log(s < 0 ? 'left ' : 'right', plots.map((p) => names[p.k] + (p.shop ? '*' : '')).join(' '));
    for (let i = 1; i < plots.length; i++) if (plots[i].k === plots[i - 1].k) dups++;
  }
  return dups;
}
if (process.argv[3]) { run(process.argv[3], +(process.argv[4] || 38), true, true); process.exit(0); }
for (const zn of ['Central', 'East', 'North', 'South', 'West']) {
  const r = [20, 26, 30, 33, 36, 40].map((p) => `${p}:${run(zn, p, false)}→${run(zn, p, true)}`);
  console.log(zn.padEnd(8), r.join('  '));
}
