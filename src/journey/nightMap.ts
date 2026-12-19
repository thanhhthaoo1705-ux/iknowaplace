// The night map behind the journey's questions: the painting of London at night from above, tiny stars
// twinkling in the sky and city lights twinkling on the streets (owner, 14 Dec 2026). Ported from the
// journey prototype (prototypes/central-street/journey-template.html, mapSetup/mapFrame).
// Plain DOM and canvas, no React: the component in NightMap.tsx creates one and destroys it.
import { glideStart, glideStep, MAP, OCCASION_VIEW, placeMap, type Glide, type MapView } from './mapView'

interface Star {
  x: number
  y: number
  r: number
  base: number
  speed: number
  ph: number
  fade: number
  warm: boolean
}

interface Glint {
  x: number
  y: number
  r: number
  speed: number
  ph: number
}

const TAU = Math.PI * 2

export class NightMap {
  private img: HTMLImageElement
  private canvas: HTMLCanvasElement
  private stars: Star[]
  private glints: Glint[] = []
  private glide: Glide = glideStart()
  private view: MapView
  private pointer: [number, number] = [0, 0]
  private eased: [number, number] = [0, 0]
  private frame = 0
  private last = 0
  private readonly onPointer = (e: PointerEvent) => {
    this.pointer = [e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5]
  }

  private el: HTMLElement
  private reduce: boolean

  constructor(el: HTMLElement, reduce: boolean) {
    this.el = el
    this.reduce = reduce
    const img = (this.img = new Image())
    img.src = MAP.src
    img.alt = ''
    img.draggable = false
    img.decoding = 'async'
    img.style.cssText = `position:absolute;left:0;top:0;width:${MAP.w}px;height:${MAP.h}px;max-width:none;transform-origin:0 0;will-change:transform;user-select:none`
    img.onload = () => this.findGlints()
    const canvas = (this.canvas = document.createElement('canvas'))
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
    el.append(img, canvas)

    // Stars live on the painting, above the horizon, thinning towards the mist.
    this.stars = Array.from({ length: 120 }, () => {
      const v = Math.pow(Math.random(), 1.6) * 0.92
      return {
        x: Math.random(),
        y: v * MAP.horizon,
        r: 0.5 + Math.random() * 0.8,
        base: 0.25 + Math.random() * 0.45,
        speed: 1.83 + Math.random() * 4.88,
        ph: Math.random() * TAU,
        fade: 1 - v,
        warm: Math.random() < 0.2,
      }
    })
    const v = OCCASION_VIEW
    this.view = { z: v.z, p: [reduce ? v.p[0] : this.glide.x, v.p[1]], at: [...v.at] }
    window.addEventListener('pointermove', this.onPointer, { passive: true })
    this.frame = requestAnimationFrame(this.tick)
  }

  destroy() {
    cancelAnimationFrame(this.frame)
    window.removeEventListener('pointermove', this.onPointer)
    this.img.remove()
    this.canvas.remove()
  }

  // City lights: in each small cell of a small copy of the painting, the brightest warm pixel (a street
  // light), if it stands out from its cell, so even the misty outskirts twinkle. Read once.
  private findGlints() {
    try {
      const w = 688
      const h = Math.round((w * MAP.h) / MAP.w)
      const c = document.createElement('canvas')
      c.width = w
      c.height = h
      const g = c.getContext('2d', { willReadFrequently: true })
      if (!g) return
      g.drawImage(this.img, 0, 0, w, h)
      const d = g.getImageData(0, 0, w, h).data
      const C = 9
      const pts: Glint[] = []
      for (let cy = Math.round(h * (MAP.horizon + 0.03)); cy < h - C; cy += C) {
        for (let cx = 0; cx < w - C; cx += C) {
          let best = -1
          let bx = 0
          let by = 0
          let sum = 0
          for (let y = cy; y < cy + C; y++) {
            for (let x = cx; x < cx + C; x++) {
              const i = (y * w + x) * 4
              const v = d[i] + d[i + 1]
              sum += v
              if (d[i] > d[i + 2] * 1.1 && v > best) {
                best = v
                bx = x
                by = y
              }
            }
          }
          if (best > 0 && best > (sum / (C * C)) * 1.25) {
            pts.push({
              x: (bx + Math.random()) / w,
              y: (by + Math.random()) / h,
              r: 0.65 + Math.random() * 0.5,
              speed: 1.22 + Math.random() * 3.66,
              ph: Math.random() * TAU,
            })
          }
        }
      }
      this.glints = pts
    } catch {
      this.glints = [] // the painting can't be read: no city lights, the map still works
    }
  }

  private tick = (now: number) => {
    this.frame = requestAnimationFrame(this.tick)
    const dt = this.last ? Math.min(0.1, (now - this.last) / 1000) : 0
    this.last = now
    const time = now / 1000
    const W = this.el.clientWidth
    const H = this.el.clientHeight
    if (!W || !H) return

    if (!this.reduce) {
      this.glide = glideStep(this.glide, dt)
      this.view.p[0] = this.glide.x
      // A little drift with the pointer gives the view some life.
      const k = Math.min(1, dt * 3)
      this.eased = [this.eased[0] + (this.pointer[0] - this.eased[0]) * k, this.eased[1] + (this.pointer[1] - this.eased[1]) * k]
    }
    const m = placeMap(W, H, this.view, [this.eased[0] * 16, this.eased[1] * 9])
    this.img.style.transform = `translate(${m.x.toFixed(1)}px,${m.y.toFixed(1)}px) scale(${m.scale.toFixed(4)})`
    const at = (x: number, y: number): [number, number] => [m.x + x * MAP.w * m.scale, m.y + y * MAP.h * m.scale]

    const cv = this.canvas
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(H * dpr)
    }
    const g = cv.getContext('2d')
    if (!g) return
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, W, H)

    // Stars: each breathes at its own pace (a slow sway times a quicker flicker); still when motion is reduced.
    for (const st of this.stars) {
      const [x, y] = at(st.x, st.y)
      if (x < -4 || x > W + 4 || y < -4 || y > H + 4) continue
      const tw = this.reduce ? 1 : 0.55 + 0.45 * Math.sin(time * st.speed + st.ph) * Math.sin(time * st.speed * 2.3 + st.ph * 1.7)
      const a = Math.max(0, st.base * tw * st.fade)
      g.fillStyle = st.warm ? `rgba(255,226,190,${a})` : `rgba(226,232,255,${a})`
      g.beginPath()
      g.arc(x, y, st.r, 0, TAU)
      g.fill()
    }

    // City lights: tiny bright points with a faint halo, added light, so they only ever brighten the streets.
    g.globalCompositeOperation = 'lighter'
    for (const gl of this.glints) {
      const [x, y] = at(gl.x, gl.y)
      if (x < -6 || x > W + 6 || y < -6 || y > H + 6) continue
      const w = this.reduce ? 0.5 : Math.pow(0.5 + 0.5 * Math.sin(time * gl.speed + gl.ph), 2)
      const a = 0.12 + 0.88 * w
      const r = gl.r * Math.max(1, m.scale * 1.2)
      g.fillStyle = `rgba(255,214,160,${(a * 0.3).toFixed(3)})`
      g.beginPath()
      g.arc(x, y, r * 3, 0, TAU)
      g.fill()
      g.fillStyle = `rgba(255,244,225,${a.toFixed(3)})`
      g.beginPath()
      g.arc(x, y, r, 0, TAU)
      g.fill()
    }
    g.globalCompositeOperation = 'source-over'
  }
}
