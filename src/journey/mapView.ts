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

/** "Where to?" (owner, 14 Dec 2026): glides closer, with the city in the right two-thirds, clear of the panel. */
export const AREA_VIEW: MapView = { z: 1.45, p: [0.494, 0.578], at: [0.68, 0.55] }

/** Where each zone's label sits on the painting. */
export const ZONE_POINTS = {
  Central: [0.456, 0.506],
  North: [0.481, 0.406],
  East: [0.631, 0.456],
  South: [0.55, 0.678],
  West: [0.3, 0.556],
} as const satisfies Record<string, readonly [number, number]>

/** Anywhere in London has no label; it zooms into Westminster at the river's bend (owner, 14 Dec 2026). */
export const ANYWHERE_POINT = [0.49, 0.585] as const

/** Moves a view part of the way towards another (for gliding between the steps); `dt` in seconds. */
export function easeView(view: MapView, target: MapView, dt: number): MapView {
  const e = Math.min(1, dt * 1.5)
  const mix = (a: number, b: number) => a + (b - a) * e
  return {
    z: mix(view.z, target.z),
    p: [mix(view.p[0], target.p[0]), mix(view.p[1], target.p[1])],
    at: [mix(view.at[0], target.at[0]), mix(view.at[1], target.at[1])],
  }
}

/** How long choosing an area zooms into it, in seconds. */
export const DIVE_SECS = 2.2

/** Eases in and out (slow, fast, slow). */
export const easeInOutCubic = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2)

/**
 * The zoom into a chosen area, `k` from 0 (the view it started from) to 1: the zoom grows to 7, the aimed-at
 * point moves to the area (arriving a little early) and comes to the screen's centre, just below the middle.
 */
export function diveView(from: MapView, point: readonly [number, number], k: number): MapView {
  const e = easeInOutCubic(Math.min(1, Math.max(0, k)))
  const move = Math.min(1, e * 1.3)
  return {
    z: from.z * Math.pow(7 / from.z, e),
    p: [from.p[0] + (point[0] - from.p[0]) * move, from.p[1] + (point[1] - from.p[1]) * move],
    at: [from.at[0] + (0.5 - from.at[0]) * e, from.at[1] + (0.55 - from.at[1]) * e],
  }
}
