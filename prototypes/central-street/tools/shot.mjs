// Test renders of the street via the Chrome DevTools protocol (the plain --screenshot mode hangs on this page).
// Serve this folder first:  python3 -m http.server 8765 --bind 127.0.0.1
// Then:  node tools/shot.mjs <outdir> name=<query> [name=<query> ...]   e.g.  n1="stage=street&f2=1&nb=South&w=8000&t=0.1&yaw=0"
// Each shot waits 15 s for the paintings to load; under software WebGL a shot can take a minute or two.
import { spawn } from 'node:child_process';
const [out, ...jobs] = process.argv.slice(2);
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const port = 9333;
const ch = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--hide-scrollbars', '--window-size=1600,900', `--user-data-dir=${out}/profile`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws;
for (let i = 0; i < 40 && !ws; i++) { await sleep(250); try { const l = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); const p = l.find((t) => t.type === 'page'); if (p) ws = p.webSocketDebuggerUrl; } catch {} }
const sock = new WebSocket(ws); await new Promise((r) => (sock.onopen = r));
let id = 0; const wait = new Map();
sock.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && wait.has(m.id)) { wait.get(m.id)(m); wait.delete(m.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; wait.set(i, r); sock.send(JSON.stringify({ id: i, method, params })); });
const fs = await import('node:fs');
for (const j of jobs) {
  const [name, q] = j.split(/=(.*)/s);
  await send('Page.navigate', { url: `http://127.0.0.1:8765/index.html?${q}` });
  await sleep(15000);
  const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 });
  fs.writeFileSync(`${out}/${name}.jpg`, Buffer.from(r.result.data, 'base64'));
  console.log('saved', name);
}
sock.close(); ch.kill();
