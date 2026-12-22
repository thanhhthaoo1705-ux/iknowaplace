// The night map behind the journey's questions: the painting of London at night from above, tiny stars
// twinkling in the sky and city lights twinkling on the streets (owner, 14 Dec 2026). Ported from the
// journey prototype (prototypes/central-street/journey-template.html, mapSetup/mapFrame/dive).
// - "What's the occasion?" (mode 'occ'): the whole city, flying slowly west to east and back.
// - "Where to?" (mode 'area'): glides closer; the zones are labelled on the map (the zone in italic serif,
//   its neighbourhoods in small coral capitals), kept clear of the question panel. Pointing at a zone
//   underlines it in coral and lights a soft glow under it; Anywhere lights a wide glow over Westminster.
// - Choosing an area zooms into it (dive).
// Plain DOM and canvas, no React: JourneyStage creates one and destroys it.
import {
  ANYWHERE_POINT,
  AREA_VIEW,
  DIVE_SECS,
  diveView,
  easeView,
  glideStart,
  glideStep,
  MAP,
  OCCASION_VIEW,
  placeMap,
  ZONE_POINTS,
  type Glide,
  type MapView,
} from './mapView'

/** A zone, or '*' for Anywhere in London. */
export type AreaKey = keyof typeof ZONE_POINTS | '*'

export interface ZoneLabel {
  zone: keyof typeof ZONE_POINTS
  /** e.g. "Central London", for screen readers. */
  title: string
  /** Its top neighbourhoods, "Soho · Mayfair · Covent Garden". */
  sub: string
}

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

interface Dive {
  from: MapView
  point: readonly [number, number]
  t: number
  done: () => void
  /** Told how far the zoom has gone, 0 → 1, every frame. */
  progress?: (k: number) => void
}

const TAU = Math.PI * 2

export class NightMap {
  private el: HTMLElement
  private labelsEl: HTMLElement
  private reduce: boolean
  private img: HTMLImageElement
  private canvas: HTMLCanvasElement
  private glow: HTMLDivElement
  private stars: Star[]
  private glints: Glint[] = []
  private glide: Glide = glideStart()
  private view: MapView
  private mode: 'occ' | 'area' = 'occ'
  private tags = new Map<keyof typeof ZONE_POINTS, HTMLButtonElement>()
  private hover: AreaKey | null = null
  private panel: HTMLElement | null = null
  private dive: Dive | null = null
  /** 0 → 1 while diving: stars, lights and labels fade out. */
  private diveK = 0
  private pointer: [number, number] = [0, 0]
  private eased: [number, number] = [0, 0]
  private frame = 0
  private last = 0
  /** The tallest the screen has been at this width (see `tick`). */
  private steadyH = 0
  private steadyW = 0
  private readonly onPointer = (e: PointerEvent) => {
    // Only a mouse leans the view: on a phone every touch and scroll would make the map lurch towards the finger.
    if (e.pointerType !== 'mouse') return
    this.pointer = [e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5]
  }

  /** Pick and hover handlers for the labels on the map (set by the "Where to?" screen). */
  private onPick: (zone: keyof typeof ZONE_POINTS) => void = () => {}
  private onHover: (key: AreaKey | null) => void = () => {}

  /**
   * `el` holds the painting, glow and sky (under the page); `labelsEl` holds the zone labels (above the page,
   * so they can be clicked; it lets clicks through everywhere else).
   */
  constructor(el: HTMLElement, labelsEl: HTMLElement, reduce: boolean) {
    this.el = el
    this.labelsEl = labelsEl
    this.reduce = reduce
    const img = (this.img = new Image())
    img.src = MAP.src
    img.alt = ''
    img.draggable = false
    img.decoding = 'async'
    img.style.cssText = `position:absolute;left:0;top:0;width:${MAP.w}px;height:${MAP.h}px;max-width:none;transform-origin:0 0;will-change:transform;user-select:none`
    img.onload = () => this.findGlints()
    // A soft coral light under the zone pointed at.
    const glow = (this.glow = document.createElement('div'))
    glow.style.cssText =
      'position:absolute;left:0;top:0;width:360px;height:220px;margin:-110px 0 0 -180px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,140,90,.34),rgba(255,110,70,.12) 55%,rgba(255,110,70,0));mix-blend-mode:screen;opacity:0;transition:opacity .35s;pointer-events:none'
    const canvas = (this.canvas = document.createElement('canvas'))
    // Its height is set in `tick` (the steady height), so the address bar sliding never resizes it.
    canvas.style.cssText = 'position:absolute;left:0;top:0;width:100%;pointer-events:none'
    el.append(img, glow, canvas)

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
    this.glow.remove()
    this.canvas.remove()
    this.tags.forEach((b) => b.remove())
  }

  /** Which step the map is behind. Switching glides there (at once with reduced motion). */
  setMode(mode: 'occ' | 'area') {
    if (mode === this.mode && !this.dive) return
    this.mode = mode
    this.dive = null
    this.diveK = 0
    if (this.reduce) this.view = this.target()
  }

  /** What happens when a label on the map is pointed at or clicked (pass nothing to clear). */
  setHandlers(h?: { onHover: (key: AreaKey | null) => void; onPick: (zone: keyof typeof ZONE_POINTS) => void }) {
    this.onHover = h?.onHover ?? (() => {})
    this.onPick = h?.onPick ?? (() => {})
  }

  /** The panel the labels must keep clear of (null when there is none). */
  setPanel(panel: HTMLElement | null) {
    this.panel = panel
  }

  /** Lights the glow and underline for a zone, or Anywhere ('*'), or nothing. */
  setHover(key: AreaKey | null) {
    this.hover = key
  }

  /** The zone labels to show on "Where to?" (only zones with places for the occasion). */
  setLabels(labels: ZoneLabel[]) {
    this.tags.forEach((b) => b.remove())
    this.tags.clear()
    for (const l of labels) {
      const b = document.createElement('button')
      b.type = 'button'
      b.style.cssText =
        'position:absolute;left:0;top:0;transform:translate(-50%,-50%);background:none;border:0;padding:6px 10px;text-align:center;white-space:nowrap;pointer-events:none;cursor:pointer;color:#F3F1EC;opacity:0;transition:opacity .5s'
      const name = document.createElement('span')
      name.style.cssText =
        "display:inline-block;font-family:var(--font-bodoni);font-style:italic;font-size:clamp(24px,2.3vw,36px);line-height:1.1;border-bottom:2px solid transparent;transition:border-color .2s;text-shadow:0 2px 16px rgba(5,7,13,.95),0 0 4px rgba(5,7,13,.8)"
      name.textContent = l.zone
      const sub = document.createElement('span')
      sub.style.cssText =
        "display:block;margin-top:6px;font-family:var(--font-hanken);font-size:10px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:#FF8A66;text-shadow:0 1px 10px rgba(5,7,13,.95),0 0 3px rgba(5,7,13,.9)"
      sub.textContent = l.sub
      b.append(name, sub)
      b.setAttribute('aria-label', `${l.title}, ${l.sub}`)
      // The same choices are in the panel; the labels are a second way in for pointer users.
      b.tabIndex = -1
      b.onmouseenter = () => this.onHover(l.zone)
      b.onmouseleave = () => this.onHover(null)
      b.onclick = () => this.onPick(l.zone)
      this.labelsEl.appendChild(b)
      this.tags.set(l.zone, b)
    }
  }

  /** Zooms into an area (a point on the painting), then calls `done`; `progress` hears how far it has gone (0 → 1). */
  diveInto(point: readonly [number, number], done: () => void, progress?: (k: number) => void) {
    if (this.dive) return
    this.dive = { from: { z: this.view.z, p: [...this.view.p], at: [...this.view.at] }, point, t: 0, done, progress }
  }

  private target(): MapView {
    if (this.mode === 'area') return AREA_VIEW
    const v = OCCASION_VIEW
    return { z: v.z, p: [this.reduce ? v.p[0] : this.glide.x, v.p[1]], at: [...v.at] }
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
    if (!W || !H || this.el.style.visibility === 'hidden') return // hidden while a street is on screen

    if (this.dive) {
      // Zooming into the chosen area; with reduced motion it jumps straight there.
      const d = this.dive
      d.t += this.reduce ? DIVE_SECS : dt
      const k = Math.min(1, d.t / DIVE_SECS)
      this.diveK = k
      this.view = diveView(d.from, d.point, k)
      d.progress?.(k)
      if (k >= 1) {
        d.progress = undefined
        const done = d.done
        d.done = () => {}
        done()
      }
    } else {
      if (this.mode === 'occ' && !this.reduce) this.glide = glideStep(this.glide, dt)
      if (!this.reduce) this.view = easeView(this.view, this.target(), dt)
    }
    // A little drift with the pointer gives the view some life (not while diving).
    const still = this.reduce || this.dive
    const k = Math.min(1, dt * 3)
    const goal = still ? [0, 0] : this.pointer
    this.eased = [this.eased[0] + (goal[0] - this.eased[0]) * k, this.eased[1] + (goal[1] - this.eased[1]) * k]
    // Phone browsers grow and shrink the screen's height as the address bar slides in and out. On a tall screen
    // the map is sized from the height, so it would jump each time: the map keeps the tallest height seen at
    // this width instead (it just runs a little further under the bar).
    if (W !== this.steadyW) {
      this.steadyW = W
      this.steadyH = H
    } else this.steadyH = Math.max(this.steadyH, H)
    const m = placeMap(W, this.steadyH, this.view, [this.eased[0] * 16, this.eased[1] * 9])
    this.img.style.transform = `translate(${m.x.toFixed(1)}px,${m.y.toFixed(1)}px) scale(${m.scale.toFixed(4)})`
    const at = (x: number, y: number): [number, number] => [m.x + x * MAP.w * m.scale, m.y + y * MAP.h * m.scale]

    const cv = this.canvas
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    // Sized to the steady height: resizing a canvas clears it, and phones flash a blank frame when that happens.
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(this.steadyH * dpr)) {
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(this.steadyH * dpr)
      cv.style.height = `${this.steadyH}px`
    }
    const g = cv.getContext('2d')
    if (!g) return
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, W, this.steadyH)
    const fadeOut = this.dive ? Math.max(0, 1 - this.diveK * 2) : 1

    // Stars: each breathes at its own pace (a slow sway times a quicker flicker); still when motion is reduced.
    for (const st of this.stars) {
      const [x, y] = at(st.x, st.y)
      if (x < -4 || x > W + 4 || y < -4 || y > this.steadyH + 4) continue
      const tw = this.reduce ? 1 : 0.55 + 0.45 * Math.sin(time * st.speed + st.ph) * Math.sin(time * st.speed * 2.3 + st.ph * 1.7)
      const a = Math.max(0, st.base * tw * st.fade * fadeOut)
      g.fillStyle = st.warm ? `rgba(255,226,190,${a})` : `rgba(226,232,255,${a})`
      g.beginPath()
      g.arc(x, y, st.r, 0, TAU)
      g.fill()
    }

    // City lights: tiny bright points with a faint halo, added light, so they only ever brighten the streets.
    g.globalCompositeOperation = 'lighter'
    for (const gl of this.glints) {
      const [x, y] = at(gl.x, gl.y)
      if (x < -6 || x > W + 6 || y < -6 || y > this.steadyH + 6) continue
      const w = this.reduce ? 0.5 : Math.pow(0.5 + 0.5 * Math.sin(time * gl.speed + gl.ph), 2)
      const a = (0.12 + 0.88 * w) * fadeOut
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

    // Labels: only on "Where to?", kept clear of the question panel and inside the screen.
    const showTags = this.mode === 'area' && !this.dive
    const er = this.labelsEl.getBoundingClientRect()
    const pr = this.panel?.isConnected ? this.panel.getBoundingClientRect() : null
    const left = pr && pr.width ? pr.right - er.left + 28 : 24
    this.tags.forEach((b, zone) => {
      const [x, y] = at(ZONE_POINTS[zone][0], ZONE_POINTS[zone][1])
      const half = b.offsetWidth / 2
      const X = Math.min(W - half - 16, Math.max(left + half, x))
      // No label may overlap the panel: one that can't fit beside it (e.g. on a phone) is hidden; the panel
      // lists every zone anyway.
      const fits = X - half >= left - 1
      b.style.left = `${X.toFixed(1)}px`
      b.style.top = `${y.toFixed(1)}px`
      b.style.opacity = showTags && fits ? '1' : '0'
      b.style.pointerEvents = showTags && fits ? 'auto' : 'none'
      const name = b.firstChild as HTMLElement
      name.style.borderBottomColor = this.hover === zone ? '#FF5A36' : 'transparent'
    })

    // The glow: under the zone pointed at, or wider over Westminster for Anywhere in London.
    const point = this.hover === '*' ? ANYWHERE_POINT : this.hover ? ZONE_POINTS[this.hover] : null
    if (point && showTags) {
      const [x, y] = at(point[0], point[1])
      this.glow.style.left = `${x}px`
      this.glow.style.top = `${y}px`
      this.glow.style.transform = `scale(${this.hover === '*' ? 2.2 : 1})`
      this.glow.style.opacity = '1'
    } else this.glow.style.opacity = '0'
  }
}
