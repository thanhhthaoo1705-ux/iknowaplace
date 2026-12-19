import { describe, expect, it } from 'vitest'
import {
  ANYWHERE_POINT,
  AREA_VIEW,
  diveView,
  easeView,
  glideStart,
  glideStep,
  MAP,
  OCCASION_VIEW,
  placeMap,
  ZONE_POINTS,
  type MapView,
} from './mapView'

describe('placeMap', () => {
  it.each([
    [1440, 900],
    [390, 844],
    [2560, 1080],
  ])('the painting always covers a %i × %i screen', (w, h) => {
    for (const p of [
      [0, 0],
      [1, 1],
      [0.5, 0.43],
    ] as [number, number][]) {
      const m = placeMap(w, h, { z: OCCASION_VIEW.z, p, at: [0.5, 0.5] }, [40, -40])
      expect(m.x).toBeLessThanOrEqual(0)
      expect(m.y).toBeLessThanOrEqual(0)
      expect(m.x + MAP.w * m.scale).toBeGreaterThanOrEqual(w - 0.001)
      expect(m.y + MAP.h * m.scale).toBeGreaterThanOrEqual(h - 0.001)
    }
  })

  it('puts the aimed-at point where the view says on screen', () => {
    const m = placeMap(1440, 900, { z: 1.6, p: [0.5, 0.43], at: [0.5, 0.5] })
    expect(m.x + 0.5 * MAP.w * m.scale).toBeCloseTo(720)
    expect(m.y + 0.43 * MAP.h * m.scale).toBeCloseTo(450)
  })
})

describe('the glide over the city', () => {
  it('moves from the very first moment', () => {
    const g = glideStep(glideStart(), 1 / 60)
    expect(g.x).toBeGreaterThan(OCCASION_VIEW.glide[0])
  })

  it('flies back and forth for ever without passing its ends', () => {
    let g = glideStart()
    let turns = 0
    let lastDir = g.dir
    for (let i = 0; i < 60 * 60 * 3; i++) {
      g = glideStep(g, 1 / 60)
      expect(g.x).toBeGreaterThanOrEqual(OCCASION_VIEW.glide[0] - 0.005)
      expect(g.x).toBeLessThanOrEqual(OCCASION_VIEW.glide[1] + 0.005)
      if (g.dir !== lastDir) turns++
      lastDir = g.dir
    }
    // Three minutes at about 27 s each way: several turns.
    expect(turns).toBeGreaterThanOrEqual(5)
  })
})

describe('moving between the steps', () => {
  it('glides from the occasion view to "Where to?" and settles there', () => {
    let v: MapView = { z: OCCASION_VIEW.z, p: [...OCCASION_VIEW.p], at: [...OCCASION_VIEW.at] }
    for (let i = 0; i < 60 * 5; i++) v = easeView(v, AREA_VIEW, 1 / 60)
    expect(v.z).toBeCloseTo(AREA_VIEW.z, 3)
    expect(v.p[0]).toBeCloseTo(AREA_VIEW.p[0], 3)
    expect(v.at[0]).toBeCloseTo(AREA_VIEW.at[0], 3)
  })

  it('the zoom into an area starts where the map was and ends close in on the area', () => {
    const start = diveView(AREA_VIEW, ZONE_POINTS.East, 0)
    expect(start).toEqual(AREA_VIEW)
    const end = diveView(AREA_VIEW, ZONE_POINTS.East, 1)
    expect(end.z).toBeCloseTo(7)
    expect(end.p).toEqual([...ZONE_POINTS.East])
    expect(end.at[0]).toBeCloseTo(0.5)
  })

  it('every zone and Anywhere sit on the painting, below the sky', () => {
    for (const [x, y] of [...Object.values(ZONE_POINTS), ANYWHERE_POINT]) {
      expect(x).toBeGreaterThan(0)
      expect(x).toBeLessThan(1)
      expect(y).toBeGreaterThan(MAP.horizon)
      expect(y).toBeLessThan(1)
    }
  })
})
