// Makes the web copies of the street pictures (painted fronts, start and end paintings, hanging signs).
//
// The prototype in prototypes/central-street keeps its pictures as full-size PNG and JPG files (about 400 MB).
// The site loads WebP copies of the same size instead (quality 92, the same copies the design canvas uses),
// so the street looks the same and loads several times faster.
//
// Only the pictures the street engine names are copied: the list comes from src/journey/street/engine.js
// (written by scripts/port-street.mjs), so run that first.
//
// Run:  node scripts/street-pictures.mjs
// Needs Google Chrome (it does the WebP encoding; macOS has no WebP encoder of its own).
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, extname, join } from 'node:path'

const root = new URL('..', import.meta.url).pathname
const proto = join(root, 'prototypes/central-street')
const out = join(root, 'public')
// Every '/journey/street/....webp' the engine asks for, and the prototype picture it comes from.
const sources = JSON.parse(readFileSync(join(root, 'src/journey/street/pictures.json'), 'utf8'))
const wanted = Object.keys(sources)
const jobs = wanted
  .map((web) => ({ web, src: sources[web] }))
  .filter((j) => {
    const dest = join(out, j.web)
    return !existsSync(dest) || statSync(dest).mtimeMs < statSync(join(proto, j.src)).mtimeMs
  })
console.log(`${wanted.length} pictures, ${jobs.length} to make`)
if (!jobs.length) process.exit(0)

// A tiny local server, so the browser can read the pictures without the "tainted canvas" rule blocking the copy.
const types = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' }
const server = createServer((req, res) => {
  const p = join(proto, decodeURIComponent(req.url.split('?')[0]))
  if (!p.startsWith(proto) || !existsSync(p)) { res.writeHead(404); res.end(); return }
  res.writeHead(200, { 'content-type': types[extname(p)] || 'text/html' })
  res.end(readFileSync(p))
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const base = `http://127.0.0.1:${server.address().port}/`

const port = 9300 + Math.floor(Math.random() * 500)
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'chr-'))}`, 'about:blank',
], { stdio: 'ignore' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let targets = []
for (let i = 0; i < 50 && !targets.length; i++) {
  try { targets = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).filter((t) => t.type === 'page') } catch { /* not up yet */ }
  await sleep(200)
}
const ws = new WebSocket(targets[0].webSocketDebuggerUrl)
await new Promise((r) => ws.addEventListener('open', r))
let id = 0
const pending = new Map()
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) } })
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
await send('Page.navigate', { url: base + 'README.md' })
await sleep(800)

let before = 0, after = 0
for (const { web, src } of jobs) {
  const expr = `(async () => {
    const img = new Image(); img.src = ${JSON.stringify(base + src)}; await img.decode();
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    c.getContext('2d').drawImage(img, 0, 0);
    return c.toDataURL('image/webp', 0.92).split(',')[1];
  })()`
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })
  if (!r.result || r.result.exceptionDetails) throw new Error('Could not convert ' + src)
  const buf = Buffer.from(r.result.result.value, 'base64')
  const dest = join(out, web)
  mkdirSync(dirname(dest), { recursive: true })
  writeFileSync(dest, buf)
  before += statSync(join(proto, src)).size; after += buf.length
  console.log(`${src} -> ${web} (${(buf.length / 1e6).toFixed(2)} MB)`)
}
console.log(`done: ${(before / 1e6).toFixed(0)} MB of pictures became ${(after / 1e6).toFixed(0)} MB`)
ws.close(); chrome.kill(); server.close()
