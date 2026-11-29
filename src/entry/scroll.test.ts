import { describe, expect, it } from 'vitest'
import { ease, sectionProgress, segment } from './scroll'

describe('segment', () => {
  it('maps a slice of the scroll onto 0–1', () => {
    expect(segment(0.1, 0.2, 0.4)).toBe(0)
    expect(segment(0.3, 0.2, 0.4)).toBeCloseTo(0.5)
    expect(segment(0.9, 0.2, 0.4)).toBe(1)
  })

  it('treats an empty slice as a switch', () => {
    expect(segment(0.4, 0.5, 0.5)).toBe(0)
    expect(segment(0.5, 0.5, 0.5)).toBe(1)
  })
})

describe('ease', () => {
  it('starts and ends in place, passing the middle', () => {
    expect(ease(0)).toBe(0)
    expect(ease(1)).toBe(1)
    expect(ease(0.5)).toBe(0.5)
  })
})

describe('sectionProgress', () => {
  it('runs from 0 at the top of the section to 1 at its end', () => {
    // a 4-screen section on an 800px screen: 2,400px of scrolling
    expect(sectionProgress(0, 3200, 800)).toBe(0)
    expect(sectionProgress(-1200, 3200, 800)).toBe(0.5)
    expect(sectionProgress(-2400, 3200, 800)).toBe(1)
    expect(sectionProgress(-5000, 3200, 800)).toBe(1)
    expect(sectionProgress(300, 3200, 800)).toBe(0)
  })

  it('counts as finished when there is nothing to scroll', () => {
    expect(sectionProgress(0, 600, 800)).toBe(1)
  })
})
