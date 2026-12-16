// Render one walk-through passage (a 3D tunnel behind a painted arch or door) from several eye points, to check it close up and
// off to the side without hunting for it in the shuffled street.
//
// Serve this folder first:  python3 -m http.server 8765 --bind 127.0.0.1
// Then:  node tools/probe_passage.mjs <outdir> <Zone> <building> [view ...]
//   <Zone>      the street: Central, East, North, South or West
//   <building>  the building as the street records it: painting file and the building's left cut in strip px, e.g.
//               east-k.png@1070 (East K's carved arch), south-c.png@0 (South C's carriage arch), south-a.png@961 (South A's arcade)
//   [view]      preset names (default: all of them) or custom views name:px:py:pz:lx:ly:lz (eye and look-at point, in metres, in the
//               passage's own frame: x across the front, y up from the passage floor, z towards the street, 0 at the passage's middle)
// Presets: front (from across the pavement), near (in the opening), left and right (off to each side), up (looking up from just
// inside), low (crouched, at the threshold). Each view is saved as <outdir>/<name>.jpg; the first line printed is the passage's box.
// The page loads for 45 s under software WebGL, so a run takes a minute or two. Needs Google Chrome; uses c.streetPlots (test hook).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
const [out, zone, plot, ...asked] = process.argv.slice(2);
if (!plot) { console.log('usage: node tools/probe_passage.mjs <outdir> <Zone> <painting.png@cut> [view ...]'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const PRESETS = { // [eye x, y, z, look x, y, z], y from the floor
  front: [0, 1.5, 5.5, 0, 3.1, -3], near: [0, 1.5, 2.4, 0, 1.5, -3], left: [-2.2, 1.5, 3.2, 0.2, 1.5, -2], right: [2.2, 1.5, 3.2, -0.2, 1.5, -2],
  up: [0, 1.3, 0.9, 0, 2.5, -3], low: [-0.8, 0.7, 1.6, 0, -0.4, -1.5] };
const views = (asked.length ? asked : Object.keys(PRESETS)).map((v) => { const [name, ...n] = v.split(':'); return [name, n.length ? n.map(Number) : PRESETS[name]]; });
const bad = views.find(([, p]) => !p || p.length !== 6); if (bad) { console.log('unknown view', bad[0]); process.exit(1); }

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', port = 9334;
const ch = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--hide-scrollbars', '--window-size=1200,900', `--user-data-dir=${out}/profile`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws;
for (let i = 0; i < 60 && !ws; i++) { await sleep(250); try { const l = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); const p = l.find((t) => t.type === 'page'); if (p) ws = p.webSocketDebuggerUrl; } catch {} }
const sock = new WebSocket(ws); await new Promise((r) => (sock.onopen = r));
let id = 0; const wait = new Map();
sock.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && wait.has(m.id)) { wait.get(m.id)(m); wait.delete(m.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; wait.set(i, r); sock.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true }); return r.result.result ? r.result.result.value : r; };
await send('Page.navigate', { url: `http://127.0.0.1:8765/index.html?stage=street&f2=1&nb=${zone}&w=6000&t=0.1` });
await sleep(45000);

// Find the building in this visit's layout (c.streetPlots: [id, z, shop] per side), its front (the group of meshes standing there),
// and the passage inside it: the front's pieces reaching more than 1.5 m behind the wall face.
const info = await ev(`(() => { const T = THREE; let hit = null;
  [-1, 1].forEach((sd) => (c.streetPlots[sd] || []).forEach((p) => { if (!hit && String(p[0]).includes(${JSON.stringify(plot)})) hit = [sd, p[1]]; }));
  if (!hit) return { error: 'building not in this street: ' + ${JSON.stringify(plot)} };
  let g = null; c.streetScene.traverse((o) => { if (g || !o.children || o.children.length <= 20) return; o.updateMatrixWorld(true); const w = new T.Vector3().setFromMatrixPosition(o.matrixWorld); if (Math.abs(w.z - hit[1]) < 0.6 && Math.sign(w.x) === hit[0]) g = o; });
  if (!g) return { error: 'no front found at ' + JSON.stringify(hit) };
  const b = new T.Box3(); g.children.forEach((m) => { if (!m.isMesh || !m.geometry) return; m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().applyMatrix4(m.matrix); if (bb.min.z < -1.5) b.union(bb); });
  if (b.isEmpty()) return { error: 'this building has no passage' };
  window.__probe = { g, cx: (b.min.x + b.max.x) / 2, fy: b.min.y };
  return { side: hit[0] < 0 ? 'left' : 'right', z: hit[1], width: +(b.max.x - b.min.x).toFixed(2), height: +(b.max.y - b.min.y).toFixed(2), depth: +(-b.min.z).toFixed(2) }; })()`);
console.log(JSON.stringify(info));
if (!info || info.error) { sock.close(); ch.kill(); process.exit(1); }

const shoot = async ([ex, ey, ez, lx, ly, lz]) => {
  await ev(`(() => { const { g, cx, fy } = window.__probe, T = THREE, P = new T.Vector3(cx + ${ex}, fy + ${ey}, ${ez}).applyMatrix4(g.matrixWorld), L = new T.Vector3(cx + ${lx}, fy + ${ly}, ${lz}).applyMatrix4(g.matrixWorld);
    c.camera.lookAt = function () { this.position.copy(P); T.Object3D.prototype.lookAt.call(this, L); }; for (let i = 0; i < 20; i++) { fakeT += 33; if (cb) cb(); } return 1; })()`);
  await sleep(1500);
  return Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 })).result.data, 'base64');
};
await shoot(views[0][1]); // a first frame from a new spot can come out black while the paintings finish uploading: throw it away
for (const [name, p] of views) { fs.writeFileSync(`${out}/${name}.jpg`, await shoot(p)); console.log('saved', `${out}/${name}.jpg`); }
sock.close(); ch.kill();
