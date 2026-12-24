// The street engine (ported unchanged from the prototype) with the few things the site needs on top:
// - it starts on the site's own canvas and screens, with the site's places;
// - the map zoom is drawn by the site's night map (nightMap.ts), so the street only takes over at its end;
// - a street can also open straight from its web address (/street?occasion=…&zone=…);
// - "Saved" (a link that went nowhere in the prototype) opens the visitor's saved places as a List view.
import { Vector3 } from 'three'
import { places } from '../../data/places'
import { NOF, setPlaces, StreetEngine, type SavedArea, type StreetArea, type StreetState, type StreetVals } from './engine.js'
import { toShortPlace } from './places'

const SHORT = places.map(toShortPlace)
setPlaces(SHORT)

const SAVED: SavedArea = { kind: 'saved', name: 'Saved' }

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
  /** Resolves once the engine has tried to set up 3D, whether or not the device could show it. */
  readonly settled: Promise<void>
  private markSettled: () => void = () => {}
  /** The view the visitor had before opening Saved (Saved is list only), put back when they leave it. */
  private beforeSaved: Pick<StreetState, 'view' | 'glOff'> | null = null
  /**
   * List view only, and the 3D street is never built (phones, see device.ts): no renderer, no street
   * pictures. Choosing an area opens its List view; "← Map" goes back to the map.
   */
  readonly listOnly: boolean

  constructor(listOnly = false) {
    super()
    this.listOnly = listOnly
    // The prototype starts with a sample saved place; the site's saved places come from the visitor's device.
    this.state = { ...this.state, saved: [], ...(listOnly ? { view: 'list', glOff: true } : {}) }
    this.ready = new Promise((resolve) => {
      this.markReady = resolve
    })
    this.settled = new Promise((resolve) => {
      this.markSettled = resolve
    })
  }

  init(T: unknown) {
    try {
      super.init(T)
      this.markReady()
    } finally {
      this.markSettled()
    }
  }

  /** Starts the engine on the site's canvas, its dark fade and the camera-lens ring. */
  mount(canvas: HTMLCanvasElement, fade: HTMLElement, iris: HTMLElement) {
    this.canvas = canvas
    this.fadeEl = fade
    this.irisEl = iris
    if (this.listOnly) {
      this.markSettled() // nothing to set up: no 3D on this device
      return
    }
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
    if (this.listOnly) {
      // No street to drop into: the area's List view instead.
      this.setFade(0)
      if (this.state.stage === 'dive') this.setState({ stage: 'street', view: 'list', glOff: true })
      return
    }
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
    if (this.state.view === 'list') {
      // The visitor's remembered view is List: open it at once, with no drop into a street that the list
      // would then cover (it looked like a glitch). The street waits underneath, at its start, for "Street view".
      cam.position.copy(a1)
      e.look.copy(b1)
      e.lightUp = 1
      this.setFade(0)
      this.setState({ stage: 'street' })
      return
    }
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

  /** "← Map". Without a renderer the engine shows its "no 3D" notice; list-only goes back to the map. */
  toMap(to: 'area' | 'occ' = 'area') {
    if (this.listOnly) this.leaveNow(to)
    else super.toMap(to)
  }

  /** Whether the Saved list is on show. */
  get onSaved() {
    return this.state.stage === 'street' && this.state.area?.kind === 'saved'
  }

  /**
   * Opens the visitor's saved places as a List view: the street's own list cards, place panel and filter.
   * Call it once `settled` has resolved, so a device without 3D doesn't swap the list for its notice.
   */
  showSaved() {
    if (this.onSaved) return
    const e = this as unknown as Internals
    e.anim = null
    this.setFade(0)
    if (this.scene === 'street') {
      this.scene = 'city'
      e.rp.scene = e.city
    }
    this.beforeSaved = { view: this.state.view, glOff: this.state.glOff }
    this.setState({ stage: 'street', view: 'list', glOff: true, noGL: false, area: SAVED, fa: NOF, fd: NOF, sel: null, lsel: null, active: -1, hover: null, filter: false, fmsg: '' })
  }

  /** On leaving Saved, the visitor's own view comes back (unless the change itself sets it). */
  setState(patch: Partial<StreetState>) {
    super.setState(patch)
    const before = this.beforeSaved
    if (!before || this.onSaved) return
    this.beforeSaved = null
    const back: Partial<StreetState> = {}
    if (!('view' in patch)) back.view = before.view
    if (!('glOff' in patch)) back.glOff = before.glOff
    super.setState(back)
  }

  /** Saved holds the saved places of every occasion, in the order they were saved. */
  zonePlaces(area: StreetArea | SavedArea | null, occ?: string) {
    if (area?.kind !== 'saved') return super.zonePlaces(area, occ)
    const saved = this.state.saved
    return SHORT.filter((p) => saved.includes(p.n)).sort((a, b) => saved.indexOf(a.n) - saved.indexOf(b.n))
  }

  areaTitle(area: StreetArea | SavedArea | null) {
    return area?.kind === 'saved' ? 'Saved' : super.areaTitle(area)
  }

  renderVals(): StreetVals {
    const v = super.renderVals()
    if (!this.onSaved) return v
    const none = !this.state.saved.length
    return { ...v, stepLabel: '', listSub: none ? 'Nothing saved yet. Tap ♡ on any place to keep it here.' : 'The places you’ve kept' }
  }

  /** The visitor's saved places (the site keeps them by id; the engine by name). */
  setSaved(names: string[]) {
    if (names.join('\n') !== this.state.saved.join('\n')) this.setState({ saved: names })
  }
}
