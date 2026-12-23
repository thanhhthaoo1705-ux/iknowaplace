// The background worker that prepares the street's building paintings (frontsPrep.js), so its heavy pixel work and
// memory clean-up never freeze the page (owner, 23 Dec 2026). Messages in: { id, url, cuts, BW, BH, si, doors }.
// Messages out, one per building: { id, b, patterns, band, top } (as ImageBitmaps, handed over, not copied), then
// { id, done: true }, or { id, error } if the picture couldn't be loaded or read.
import { prepareStrip } from './frontsPrep.js'

const makeCanvas = (w, h) => new OffscreenCanvas(w, h)
const toBitmap = (pixels, w, h) => {
  const c = new OffscreenCanvas(w, h)
  c.getContext('2d', { willReadFrequently: true }).putImageData(new ImageData(pixels, w, h), 0, 0)
  return c.transferToImageBitmap()
}

self.onmessage = async ({ data: { id, url, cuts, BW, BH, si, doors } }) => {
  try {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`${response.status} ${url}`)
    const image = await createImageBitmap(await response.blob())
    prepareStrip({ makeCanvas, image, cuts, BW, BH, si, doors }, (b, { patterns, band, top }) => {
      // Handed over as images, not pixel buffers: buffers would land in the page's own memory (about 2 GB for all
      // the streets) and its clean-up would freeze the page again.
      const p0 = toBitmap(patterns[0], BW, BH), p1 = toBitmap(patterns[1], BW, BH), side = toBitmap(band, 40, BH)
      self.postMessage({ id, b, patterns: [p0, p1], band: side, top }, [p0, p1, side])
    })
    image.close()
    self.postMessage({ id, done: true })
  } catch (error) {
    self.postMessage({ id, error: String(error) })
  }
}
