// The street engine (ported unchanged from the prototype) with the few things the site needs on top:
// - it starts on the site's own canvas and screens, with the site's places;
// - the map zoom is drawn by the site's night map (nightMap.ts), so the street only takes over at its end;
// - a street can also open straight from its web address (/street?occasion=…&zone=…).
import { Vector3 } from 'three'
import { places } from '../../data/places'
import { NOF, setPlaces, StreetEngine, type StreetArea } from './engine.js'
import { toShortPlace } from './places'

setPlaces(places.map(toShortPlace))

/** The walk starts here, metres along the street (ZS in the engine). */
const ZS = 10
/** The screen darkens over the end of the map zoom, from 72% of the way (as in the prototype). */
const FADE_FROM = 0.72

/** Engine fields the site touches that engine.d.ts leaves out (they are the prototype's own). */
interface Internals {
  camera: { position: Vector3 }
  look: Vector3
  rp: { scene: unknown }
  streetScene: unknown
  city: unknown
  mapDive: boolean
  lightUp: number
  t: number
  tt: number
  yaw: number
  cyaw: number
  anim: { t: number; dur: number; update: (k: number) => void; done: () => void } | null
}

export class SiteStreet extends StreetEngine {
  /** Resolves once the 3D scene is set up (fonts loaded, renderer made). */
  readonly ready: Promise<void>
  private markReady: () => void = () => {}

  constructor() {
    super()
    // The prototype starts with a sample saved place; the site's saved places come from the visitor's device.
    this.state = { ...this.state, saved: [] }
    this.ready = new Promise((resolve) => {
      this.markReady = resolve
    })
  }

  init(T: unknown) {
    super.init(T)
    this.markReady()
  }

  /** Starts the engine on the site's canvas, its dark fade and the camera-lens ring. */
  mount(canvas: HTMLCanvasElement, fade: HTMLElement, iris: HTMLElement) {
    this.canvas = canvas
    this.fadeEl = fade
    this.irisEl = iris
    // Signs and chalkboards are painted once their fonts load, over a first try in a stand-in font. In the
    // prototype the earlier screens have always loaded these fonts by then; a street opened from a link
    // hasn't, so load every face they use first (otherwise the two paintings show through each other).
    const faces = ['600 40px "Bodoni Moda"', '700 40px "Bodoni Moda"', 'italic 500 40px "Bodoni Moda"', 'italic 600 40px "Bodoni Moda"', '600 40px "Hanken Grotesk"', '700 40px "Hanken Grotesk"', '40px "La Belle Aurore"']
    void Promise.all(faces.map((f) => document.fonts.load(f)))
      .catch(() => {})
      .then(() => this.boot())
  }

  destroy() {
    this.componentWillUnmount()
  }

  /** The prototype's dive, first half: a new street order, the area's name on screen (stage 'dive'). */
  startDive(area: StreetArea, occ: string) {
    this.shuf = Math.floor(Math.random() * 4294967296)
    this.setState({ stage: 'dive', occ, area, sel: null, lsel: null, active: -1, hover: null, filter: false, fa: NOF, fd: NOF, fmsg: '' })
  }

  /** While the night map zooms in: the screen darkens over the last part. */
  diveProgress(k: number) {
    this.setFade(k > FADE_FROM ? (k - FADE_FROM) / (1 - FADE_FROM) : 0)
  }

  /** The prototype's dive, second half: build the street and drop down into it from above. */
  async enterStreet() {
    this.setFade(1)
    await this.ready
    if (this.state.stage !== 'dive' || !this.renderer) return
    const e = this as unknown as Internals
    const list = this.areaPlaces(this.state.area, NOF)
    e.mapDive = false
    this.buildStreet(list)
    this.scene = 'street'
    e.rp.scene = e.streetScene
    this.setState({}) // the site hides the night map now
    e.lightUp = 0
    e.t = e.tt = 0
    e.yaw = e.cyaw = 0
    const cam = e.camera
    const a0 = new Vector3(0, 44, ZS + 46)
    const a1 = new Vector3(0, 1.65, ZS)
    const b0 = new Vector3(0, 0, ZS - 26)
    const b1 = new Vector3(0, 1.75, ZS - 10)
    e.anim = {
      t: 0,
      dur: this.reduce ? 0.01 : 2.6,
      update: (k) => {
        const ease = 1 - Math.pow(1 - k, 3)
        cam.position.lerpVectors(a0, a1, ease)
        e.look.lerpVectors(b0, b1, ease)
        this.setFade(Math.max(0, 1 - k * 3))
        e.lightUp = k
      },
      done: () => {
        this.setFade(0)
        this.setState({ stage: 'street' })
      },
    }
  }

  /** Leaves the street at once (the browser's Back button): no fade, the map is already showing. */
  leaveNow(to: 'area' | 'occ') {
    const e = this as unknown as Internals
    e.anim = null
    this.setFade(0)
    if (this.scene === 'street') {
      this.scene = 'city'
      e.rp.scene = e.city
    }
    this.setState({ stage: to, sel: null, lsel: null, hover: null, filter: false })
  }

  /** The visitor's saved places (the site keeps them by id; the engine by name). */
  setSaved(names: string[]) {
    if (names.join('\n') !== this.state.saved.join('\n')) this.setState({ saved: names })
  }
}
