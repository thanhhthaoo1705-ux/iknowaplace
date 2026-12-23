// Asks the background worker (frontsWorker.js) to prepare a strip of building paintings, and hands each finished
// building back to the street engine. Browsers without workers that can draw (OffscreenCanvas), or a worker that
// fails, fall back to preparing on the page, one strip at a time. Used by engine.js: scripts/port-street.mjs puts
// the call in place of the prototype's own loader.
import { prepareStrip as prepareOnPage } from './frontsPrep.js'

let worker = null
let workerBroken = typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap === 'undefined'
let nextId = 1
const jobs = new Map()

function getWorker() {
  if (worker || workerBroken) return worker
  try {
    worker = new Worker(new URL('./frontsWorker.js', import.meta.url), { type: 'module' })
  } catch {
    workerBroken = true
    return null
  }
  worker.onmessage = ({ data }) => {
    const job = jobs.get(data.id)
    if (!job) return
    if (data.error) {
      // This strip couldn't be done in the worker (e.g. an older Safari): do it on the page instead.
      jobs.delete(data.id)
      onPage(job.request, job.onBuilding)
    } else if (data.done) jobs.delete(data.id)
    else job.onBuilding(data.b, data)
  }
  worker.onerror = () => {
    // The worker itself won't run: every strip still waiting is done on the page.
    workerBroken = true
    worker = null
    const waiting = [...jobs.values()]
    jobs.clear()
    waiting.forEach((job) => onPage(job.request, job.onBuilding))
  }
  return worker
}

// On the page: one strip at a time, with a pause between strips so the page can draw and answer clicks.
const queue = []
let busy = false
function onPage(request, onBuilding) {
  queue.push([request, onBuilding])
  if (busy) return
  busy = true
  const next = () => {
    const item = queue.shift()
    if (!item) { busy = false; return }
    const [req, done] = item
    const image = new Image()
    image.onload = () => {
      try {
        prepareStrip0(req, image, done)
      } finally {
        setTimeout(next, 0)
      }
    }
    image.onerror = () => setTimeout(next, 0)
    image.src = req.url
  }
  next()
}
function prepareStrip0(req, image, onBuilding) {
  const makeCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
  prepareOnPage({ makeCanvas, image, cuts: req.cuts, BW: req.BW, BH: req.BH, si: req.si, doors: req.doors }, onBuilding)
}

/**
 * Prepares one strip: { url, cuts, BW, BH, si, doors } (see prepareStrip in frontsPrep.js). `onBuilding(b, result)`
 * runs on the page for each finished building, with its two light patterns, side wall band and edge heights.
 */
export function prepareStrip(request, onBuilding) {
  const req = { ...request, url: new URL(request.url, location.href).href }
  const w = getWorker()
  if (!w) { onPage(req, onBuilding); return }
  const id = nextId++
  jobs.set(id, { request: req, onBuilding })
  try {
    w.postMessage({ id, ...req })
  } catch {
    // Something in the request can't be sent to a worker: prepare this strip on the page.
    jobs.delete(id)
    onPage(req, onBuilding)
  }
}

/**
 * Puts a finished picture (an ImageBitmap from the worker, or RGBA pixels from the page fallback) into one of the
 * street's canvases. The canvas is kept in ordinary memory, so this is a quick copy, not an upload to the graphics card.
 */
export function paintFront(canvas, picture, w, h) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (typeof ImageBitmap !== 'undefined' && picture instanceof ImageBitmap) {
    ctx.clearRect(0, 0, w, h)
    ctx.drawImage(picture, 0, 0)
    picture.close()
  } else ctx.putImageData(new ImageData(picture, w, h), 0, 0)
}

/**
 * Runs `load(name)` for each area in turn, each in a moment when the browser is free between frames, so setting up
 * the areas' canvases never freezes the map's glide in one go. (Opening an area sooner loads it at once.)
 */
export function loadInTurn(names, load) {
  const idle = typeof requestIdleCallback === 'function' ? (f) => requestIdleCallback(f, { timeout: 1500 }) : (f) => setTimeout(f, 50)
  const next = (i) => {
    if (i >= names.length) return
    idle(() => {
      load(names[i])
      next(i + 1)
    })
  }
  next(0)
}
