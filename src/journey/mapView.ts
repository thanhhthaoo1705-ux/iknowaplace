// The zone map's maths (see "The zone map" in docs/PRODUCT.md): where the painting of London at night sits
// on screen, and the slow west-east glide behind "What's the occasion?". Plain logic, no browser, so it can
// be tested. The drawing itself is nightMap.ts.

/** The painting (docs/site-visuals/map/m8b.png, web copy in public/journey) and points on it, as shares of its size. */
export const MAP = {
  src: '/journey/london-night.webp',
  w: 2752,
  h: 1536,
  /** Where the sky meets the city: stars live above it, city lights below. */
  horizon: 0.175,
} as const

/**
 * One view of the map: `z` = zoom (1 = the painting just covers the screen), `p` = the point of the painting
 * to aim at, `at` = where on screen that point goes (shares of the screen).
 */
export interface MapView {
  z: number
  p: [number, number]
  at: [number, number]
}

/** "What's the occasion?" (owner, 14 Dec 2026): the whole city, flying slowly west to east and back. */
export const OCCASION_VIEW = {
  z: 1.6,
  p: [0.5, 0.43] as [number, number],
  at: [0.5, 0.5] as [number, number],
  /** The glide: from and to (shares of the painting's width, kept short of its edges), and seconds each way. */
  glide: [0.36, 0.64] as [number, number],
  secs: 27,
}

/** Where the painting goes on screen for a view: its top-left corner and its scale. */
export interface MapPlacement {
  x: number
  y: number
  scale: number
}

/**
 * Places the painting for a screen of `width` × `height`. `drift` (pixels) nudges it with the pointer.
 * The painting always covers the screen: it never shows past its own edges.
 */
export function placeMap(width: number, height: number, view: MapView, drift: [number, number] = [0, 0]): MapPlacement {
  const scale = Math.max(width / MAP.w, height / MAP.h) * view.z
  let x = view.at[0] * width - view.p[0] * MAP.w * scale - drift[0]
  let y = view.at[1] * height - view.p[1] * MAP.h * scale - drift[1]
  x = Math.min(0, Math.max(width - MAP.w * scale, x))
  y = Math.min(0, Math.max(height - MAP.h * scale, y))
  return { x, y, scale }
}

/** The glide's state: where it is (share of the painting's width), its heading (1 = east) and speed. */
export interface Glide {
  x: number
  dir: 1 | -1
  vel: number
}

/** The glide's first moment: at the west end, already moving east at a steady pace. */
export function glideStart(view = OCCASION_VIEW): Glide {
  const [from, to] = view.glide
  return { x: from, dir: 1, vel: (to - from) / view.secs }
}

/** How quickly the glide changes speed (per second). */
const EASE = 0.8

/**
 * Moves the glide on by `dt` seconds: a steady pace, slowing only near each end to turn round and fly back.
 * It never reaches the painting's edges.
 */
export function glideStep(g: Glide, dt: number, view = OCCASION_VIEW): Glide {
  const [from, to] = view.glide
  const pace = (to - from) / view.secs
  const stop = pace / EASE // the distance it takes to slow down
  let dir = g.dir
  if (dir > 0 && g.x > to - stop) dir = -1
  else if (dir < 0 && g.x < from + stop) dir = 1
  const vel = g.vel + (dir * pace - g.vel) * Math.min(1, dt * EASE)
  return { x: g.x + vel * dt, dir, vel }
}
