// Ports the 3D candlelit street from the prototype into the site.
//
// The street was designed and tuned in prototypes/central-street/journey-template.html (the design canvas's
// Journey artboard). Rather than rewriting thousands of lines of tuned 3D code by hand, this script copies the
// prototype's engine into src/journey/street/engine.js with a few mechanical changes, so the site's street
// stays exactly like the prototype's:
//
// 1. Central's repaired fronts and their recessed windows are baked in from index.html (as tools/build_canvas.py
//    does for the canvas).
// 2. The canvas runtime is swapped for plain code: the engine keeps its own state and tells the site when it
//    changes (StreetBase below); the site draws the on-screen controls in React from the engine's renderVals().
// 3. three.js comes from the site's own `three` package instead of the canvas's global copy.
// 4. Pictures point at their web copies in public/journey/street/ (made by scripts/street-pictures.mjs).
// 5. The places come from the site's data (setPlaces) instead of a pasted list.
// 6. The building paintings are prepared in a background worker (frontsClient.js → frontsWorker.js → frontsPrep.js)
//    instead of on the page, where their pixel work froze the film and the map (owner, 23 Dec 2026). frontsPrep.js
//    holds a hand-made copy of the prototype's preparation code; if the prototype's version changes, this script
//    stops: copy the change into frontsPrep.js, check the street, then update PREP_FINGERPRINT below.
//
// Run:  node scripts/port-street.mjs   then   node scripts/street-pictures.mjs
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('..', import.meta.url).pathname
const proto = join(root, 'prototypes/central-street')
const outDir = join(root, 'src/journey/street')

const t = readFileSync(join(proto, 'journey-template.html'), 'utf8').split('\n')
const ix = readFileSync(join(proto, 'index.html'), 'utf8')

// 1. Central's repaired fronts and recessed windows (the same lines tools/build_canvas.py bakes in).
const a0 = ix.indexOf("\nif(q.get('street'))") + 1
const line = ix.slice(a0, ix.indexOf('\n', ix.indexOf("if(q.get('f2') && !q.get('nowin'))", a0))).replace(/\n/g, '')
const f2 = "if(q.get('f2')) "
const strips = line.slice(line.indexOf(f2) + f2.length, line.indexOf("; if(q.get('sign'))"))
const w = "if(q.get('f2') && !q.get('nowin')) "
const wins = line.slice(line.indexOf(w) + w.length)
if (!strips.startsWith('FRONTS.Central.strips=[') || !wins.startsWith('{ const WINS=')) throw new Error('index.html changed shape')
let fi = t.findIndex((l) => l.startsWith('const FRONTS = '))
while (!t[fi].trimEnd().endsWith('};')) fi++
t.splice(fi + 1, 0, '// The repaired painted fronts and their recessed windows (positions from tools/wins.json).', strips + ';', wins)

// The engine: everything in the canvas script.
const s = t.join('\n')
const from = s.indexOf('\n', s.indexOf('data-dc-script')) + 1
let js = s.slice(from, s.indexOf('</script>', from))

const must = (find, replace) => {
  if (!js.includes(find)) throw new Error('The prototype changed: could not find ' + JSON.stringify(find))
  js = js.split(find).join(replace)
}
// 2. The canvas runtime → plain code.
must('/*DATA*/\n', '')
must('class Component extends DCLogic {', 'export class StreetEngine extends StreetBase {')
// 3. three.js from the site's package.
must('window.THREE', 'THREE')

// 4. Pictures → their web copies. Old Central strips are replaced by the baked-in ones above and never load.
const pictures = {}
js = js.replace(/(['"])assets\/(fronts|paintings|signs|map|about)\/([A-Za-z0-9_.-]+)\.(png|jpg|jpeg|webp)\1/g, (m, q, dir, name, ext) => {
  if (dir === 'map') return q + '/journey/london-night.webp' + q
  if (dir === 'about') return q + `/journey/about/${name}.${ext}` + q
  const web = `/journey/street/${dir}/${name}.webp`
  if (!name.startsWith('old-central-strip-')) pictures[web] = `assets/${dir}/${name}.${ext}`
  return q + web + q
})
if (/['"`]assets\//.test(js)) throw new Error('A picture path was not converted')

// The areas are set up one at a time, in the browser's spare moments, instead of all at once when the engine starts.
must("['London', ...Object.keys(FRONTS)].forEach((zn) => this.loadFronts(T, zn));", "loadInTurn(['London', ...Object.keys(FRONTS)], (zn) => { if (this.renderer) this.loadFronts(T, zn); });")

// 6. The building paintings: prepared in a background worker. First make sure frontsPrep.js still matches the
// prototype's preparation code (the strip loader in loadFronts, sideBand, windowLabels and fillHoles).
const PREP_FINGERPRINT = 'b233c2249dda3ddd'
const between = (startText, endText) => {
  const i = js.indexOf(startText), j = i < 0 ? -1 : js.indexOf(endText, i)
  if (i < 0 || j < 0) throw new Error('The prototype changed: could not find ' + JSON.stringify(startText))
  return [i, j + endText.length]
}
const LOADER_START = '      const img = new Image(); img.onload = () => {\n'
const LOADER_END = '      img.src = url;\n'
const [l0, l1] = between(LOADER_START, LOADER_END)
const prepCode = [
  js.slice(l0, l1),
  js.slice(...between('  fillHoles(o, W, H, x0, y0, x1, y1) {', '\n  }\n')),
  js.slice(...between('  sideBand(a, W, H, set, k) {', '\n  }\n')),
  js.slice(...between('  windowLabels(a, W, H) {', '\n  }\n')),
].join('\n')
const fingerprint = createHash('sha256').update(prepCode).digest('hex').slice(0, 16)
if (fingerprint !== PREP_FINGERPRINT) {
  throw new Error(`The prototype's picture preparation code changed (fingerprint ${fingerprint}, expected ${PREP_FINGERPRINT}).
Copy the change into src/journey/street/frontsPrep.js (it runs in a background worker), check the street looks the same,
then set PREP_FINGERPRINT in scripts/port-street.mjs to ${fingerprint}.`)
}
js = js.slice(0, l0) + `      // Prepared in a background worker (frontsClient.js, frontsPrep.js) so the page never freezes: put here by scripts/port-street.mjs.
      prepareFronts({ url, cuts, BW, BH, si, doors: cuts.slice(0, -1).map((_, b) => set.doors[start + b]) }, (b, r) => {
        const k = start + b;
        paintFront(set.side[k].image, r.band, 40, BH); set.side[k].needsUpdate = true;
        set.top[k] = r.top; set.wait[k].forEach((f) => f()); set.wait[k] = [];
        set.fronts[k].forEach((t, v) => { paintFront(t.image, r.patterns[v], BW, BH); t.needsUpdate = true; });
      });
` + js.slice(l1)

const head = `// GENERATED by scripts/port-street.mjs from prototypes/central-street/journey-template.html. Don't edit by hand:
// change the prototype, then run  node scripts/port-street.mjs && node scripts/street-pictures.mjs
// The 3D candlelit street (see "The street" in docs/PRODUCT.md). Types: engine.d.ts.
/* eslint-disable */
import * as THREE_CORE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { prepareStrip as prepareFronts, paintFront, loadInTurn } from './frontsClient.js';
const THREE = Object.assign({}, THREE_CORE, { EffectComposer, RenderPass, UnrealBloomPass, OutputPass, Reflector });

// The places, in the prototype's short form (see toShortPlace in places.ts).
let PLACES = [];
export function setPlaces(list) { PLACES = list; }

// Stands in for the canvas runtime: the engine keeps its state here and tells the site when it changes.
class StreetBase {
  constructor() { this.listeners = new Set(); this.version = 0; }
  setState(patch) { this.state = Object.assign({}, this.state, typeof patch === 'function' ? patch(this.state) : patch); this.version++; this.listeners.forEach((l) => l()); }
  subscribe(l) { this.listeners.add(l); return () => this.listeners.delete(l); }
}
`
const tail = `
export { OCCS, ZTITLE, NOF, inZone, cascade, mix, VIEW_KEY };
`
writeFileSync(join(outDir, 'engine.js'), head + js + tail)
writeFileSync(join(outDir, 'pictures.json'), JSON.stringify(pictures, null, 1) + '\n')
console.log(`wrote src/journey/street/engine.js (${((head + js).length / 1024).toFixed(0)} kB) and ${Object.keys(pictures).length} pictures to make`)
