// Types for engine.js, the 3D street ported from the prototype by scripts/port-street.mjs.
// Only what the site uses is described here; the engine itself is plain JavaScript.

/** A place in the prototype's short form (see toShortPlace in places.ts). */
export interface ShortPlace {
  /** The site's id for the place (not used by the engine; lets the site map back to its own data). */
  id: string
  n: string
  nb: string
  /** Street address, e.g. "46 Lexington Street"; '' when unknown. Site only. */
  a: string
  z: string
  z2: string
  t: string
  g: string
  c: string
  p: string
  o: string[]
  d: string
  f: boolean
  ai: boolean
  b: string
  /** The venue's own website; '' when unknown. Site only: the place panel's "Website ↗". */
  w: string
  /** The menu page on the venue's own site; '' when it has none. Site only: the place panel's "See the menu ↗". */
  m: string
  /** True when that page is only a drinks list (bars): "See the drinks ↗". */
  md: boolean
  gid: string
}

/** Where a street is: one zone, or Anywhere in London. */
export type StreetArea = { kind: 'zone'; name: string } | { kind: 'all'; name: 'London' }
/** The site's Saved list, shown as a List view (site only: the prototype's Saved link went nowhere). */
export type SavedArea = { kind: 'saved'; name: 'Saved' }

export interface StreetFilter {
  pick: boolean
  nbs: string[]
  prices: string[]
  types: string[]
  cuisines: string[]
  done: string[]
  /** The question answered last: its answers win when two answers no longer fit together. */
  last?: string
}

export interface StreetState {
  stage: 'load' | 'occ' | 'area' | 'dive' | 'street'
  occ: string
  area: StreetArea | SavedArea | null
  active: number
  clock: string
  hover: number | null
  sel: number | null
  lsel: string | null
  saved: string[]
  noGL: boolean
  glOff?: boolean
  gOff?: boolean
  idea: boolean
  filter: boolean
  fa: StreetFilter
  fd: StreetFilter
  fmsg: string
  fsay?: string
  view: 'street' | 'list'
  atEnd?: boolean
}

type Handler<E = unknown> = (e: E) => void
/** The parts of a pointer event the engine reads (a React event will do). */
interface PointerLike {
  currentTarget: Element
  clientX: number
  clientY: number
}
interface KeyLike {
  key: string
  shiftKey: boolean
  target: EventTarget
  currentTarget: EventTarget
  preventDefault(): void
}

/** What renderVals() hands the on-screen controls (the prototype's template values). */
export interface StreetVals {
  sceneLabel: string
  isDive: boolean
  isStreet: boolean
  isList: boolean
  isWalk: boolean
  showMore: boolean
  noGL: boolean
  stepLabel: string
  areaName: string
  areaSub: string
  occLabel: string
  // view switch and filter button
  listOn: 'true' | 'false'
  streetOn: 'true' | 'false'
  oneView: 'true' | 'false'
  canStreet: boolean
  viewSay: string
  toggleView: () => void
  filterOpen: 'true' | 'false'
  filterBg: string
  filterFg: string
  filterLabel: string
  openFilter: () => void
  // filter panel
  showFilter: boolean
  closeFilter: () => void
  showPick: boolean
  pickOn: 'true' | 'false'
  togglePick: () => void
  pickRest: string
  pickEdge: string
  pickTrack: string
  pickKnob: string
  pickInk: string
  filterGroups: {
    title: string
    titleColor: string
    opts: { label: string; pick: () => void; pressed: 'true' | 'false'; bg: string; fg: string; border: string }[]
  }[]
  filterSay: string
  filterMsg: string
  clearFilter: () => void
  applyFilter: () => void
  // walking
  backToMap: () => void
  infoFull: boolean
  infoEyebrow: string
  infoName: string
  infoMeta: string
  walkHint: string
  uncover: () => void
  onWheel: Handler<{ deltaY: number }>
  onDown: Handler<PointerLike>
  onMove: Handler<PointerLike>
  onUp: Handler<PointerLike>
  onLeave: () => void
  onKey: Handler<KeyLike>
  // list view
  listTitle: string
  listSub: string
  listItems: {
    n: string
    d: string
    pick: boolean
    ai: boolean
    nameColor: string
    meta: string
    open: Handler<{ currentTarget: EventTarget | null }>
  }[]
  listCredit: string
  gOn: boolean
  photoOn: 'true' | 'false'
  noGLList: () => void
  // place panel
  hasSel: boolean
  sel: ShortPlace
  close: () => void
  backLabel: string
  selPick: boolean
  selAI: boolean
  selNameColor: string
  bookHref: string
  panelCredit: string
  // "The idea"
  showIdea: boolean
  openIdea: Handler<{ preventDefault?: () => void } | undefined>
  closeIdea: () => void
  ideaFind: () => void
  // refs: the place panel and "The idea" take focus when they open; the List view scrolls back up after filtering
  selRef: (el: HTMLElement | null) => void
  ideaRef: (el: HTMLElement | null) => void
  listRef: (el: HTMLElement | null) => void
}

export declare function setPlaces(list: ShortPlace[]): void

export declare class StreetEngine {
  state: StreetState
  version: number
  reduce: boolean
  scene?: 'city' | 'street'
  renderer?: unknown
  anim: unknown
  shuf: number
  canvas: HTMLCanvasElement | null
  fadeEl: HTMLElement | null
  irisEl: HTMLElement | null
  listEl: HTMLElement | null
  selEl: HTMLElement | null
  ideaEl: HTMLElement | null
  places?: ShortPlace[]
  setState(patch: Partial<StreetState>): void
  subscribe(listener: () => void): () => void
  boot(): Promise<void>
  init(T: unknown): void
  componentWillUnmount(): void
  areaPlaces(area: StreetArea | SavedArea | null, filter?: StreetFilter): ShortPlace[]
  zonePlaces(area: StreetArea | SavedArea | null, occ?: string): ShortPlace[]
  areaTitle(area: StreetArea | SavedArea | null): string
  toMap(to?: 'area' | 'occ'): void
  buildStreet(list: ShortPlace[], keep?: boolean): void
  setFade(v: number): void
  toMap(to?: 'area' | 'occ'): void
  closeSel(): void
  frame(T: unknown): void
  renderVals(): StreetVals
}

export declare const OCCS: [string, string, string][]
export declare const ZTITLE: Record<string, string>
export declare const NOF: StreetFilter

/** The filter's step-by-step questions: tidies the answers and says which questions to ask. */
export declare function cascade(
  pool: ShortPlace[],
  f: StreetFilter,
): {
  f: StreetFilter
  qs: { key: 'nbs' | 'types' | 'cuisines' | 'prices'; title: string; vals: string[]; n: Record<string, number>; all: number }[]
  nOpen: number
  showPick: boolean
  nPicks: number
  pickAll: number
}
/** A street's order for one visit: two Insider's picks first, then two others and one pick, repeating. */
export declare function mix(list: ShortPlace[], seed: number): ShortPlace[]
/** Where the Street | List choice is kept on the visitor's device. */
export declare const VIEW_KEY: string
