import { describe, expect, it } from 'vitest'
import {
  animations,
  END_HOLD,
  endingReveal,
  entryMode,
  frameAtProgress,
  IDLE_HINT_MS,
  phoneFinished,
  phoneStart,
  phoneStep,
  pickAnimation,
  scrubSectionScreens,
  scrubSegments,
  showDesktopHint,
  showPhoneHint,
  type Act,
} from './animation'

// A simple film: a 6s autoplay act, then 4s and 12s scrub acts (16s of scrubbing).
const film: Act[] = [
  { src: 'a1.mp4', firstFrame: '', lastFrame: '', duration: 6, mode: 'autoplay' },
  { src: 'a2.mp4', firstFrame: '', lastFrame: '', duration: 4, mode: 'scrub' },
  { src: 'a3.mp4', firstFrame: '', lastFrame: '', duration: 12, mode: 'scrub' },
]
const filmEnd = 1 - END_HOLD // where the scrub acts finish and the hold begins

describe('pickAnimation', () => {
  const list = [
    { ...animations[0], id: 'a' },
    { ...animations[0], id: 'b' },
  ]
  it('spreads the random number across the list', () => {
    expect(pickAnimation(list, 0).id).toBe('a')
    expect(pickAnimation(list, 0.49).id).toBe('a')
    expect(pickAnimation(list, 0.5).id).toBe('b')
    expect(pickAnimation(list, 0.999).id).toBe('b')
  })
  it('stays in range even if given exactly 1', () => {
    expect(pickAnimation(list, 1).id).toBe('b')
  })
  it('refuses an empty list', () => {
    expect(() => pickAnimation([], 0.3)).toThrow()
  })
})

describe('the configured animation', () => {
  it('starts with an autoplay act followed by scrub acts', () => {
    const [first, ...rest] = animations[0].acts
    expect(first.mode).toBe('autoplay')
    expect(rest.length).toBeGreaterThan(0)
    expect(rest.every((a) => a.mode === 'scrub')).toBe(true)
  })
})

describe('entryMode', () => {
  it('gives the still to anyone asking for reduced motion', () => {
    expect(entryMode({ reducedMotion: true, finePointer: true, width: 1440 })).toBe('still')
    expect(entryMode({ reducedMotion: true, finePointer: false, width: 390 })).toBe('still')
  })
  it('scrubs on wide screens with a mouse or trackpad', () => {
    expect(entryMode({ reducedMotion: false, finePointer: true, width: 1440 })).toBe('desktop')
    expect(entryMode({ reducedMotion: false, finePointer: true, width: 768 })).toBe('desktop')
  })
  it('plays act by act on touch screens and narrow windows', () => {
    expect(entryMode({ reducedMotion: false, finePointer: false, width: 1024 })).toBe('phone')
    expect(entryMode({ reducedMotion: false, finePointer: true, width: 600 })).toBe('phone')
  })
})

describe('scrubSegments', () => {
  it('shares the scroll between scrub acts by length, leaving the end hold', () => {
    const [two, three] = scrubSegments(film)
    expect(two).toEqual({ actIndex: 1, start: 0, end: expect.closeTo(filmEnd * 0.25) })
    expect(three.actIndex).toBe(2)
    expect(three.start).toBeCloseTo(two.end)
    expect(three.end).toBeCloseTo(filmEnd)
  })
})

describe('scrubSectionScreens', () => {
  it('is one viewing screen plus the scroll the scrub acts need', () => {
    // 16s × 0.6 screens per second, stretched so the hold fits, plus one screen
    expect(scrubSectionScreens(film)).toBeCloseTo(1 + (16 * 0.6) / filmEnd)
  })
})

describe('frameAtProgress', () => {
  it('shows the autoplay act before any scrolling', () => {
    expect(frameAtProgress(film, 0)).toEqual({ actIndex: 0, time: 0 })
  })
  it('moves through act 2, then act 3, in step with the scroll', () => {
    const quarterOfAct2 = filmEnd * 0.25 * 0.25
    expect(frameAtProgress(film, quarterOfAct2)).toEqual({ actIndex: 1, time: expect.closeTo(1) })
    const halfOfAct3 = filmEnd * 0.25 + filmEnd * 0.75 * 0.5
    expect(frameAtProgress(film, halfOfAct3)).toEqual({ actIndex: 2, time: expect.closeTo(6) })
  })
  it('holds just before the last frame through the ending', () => {
    for (const p of [filmEnd, 0.95, 1, 1.5]) {
      const f = frameAtProgress(film, p)
      expect(f.actIndex).toBe(2)
      expect(f.time).toBeLessThan(12)
      expect(f.time).toBeGreaterThan(11.9)
    }
  })
  it('falls back to the first act when nothing scrubs', () => {
    expect(frameAtProgress([film[0]], 0.5)).toEqual({ actIndex: 0, time: 0 })
  })
})

describe('endingReveal', () => {
  it('is hidden during the film and fades in at the start of the hold', () => {
    expect(endingReveal(0.5)).toBe(0)
    expect(endingReveal(filmEnd)).toBe(0)
    expect(endingReveal(filmEnd + END_HOLD / 4)).toBeCloseTo(0.5)
    expect(endingReveal(filmEnd + END_HOLD / 2)).toBe(1)
    expect(endingReveal(1)).toBe(1)
  })
})

describe('showDesktopHint', () => {
  it('waits for act 1 to finish at the top of the page', () => {
    expect(showDesktopHint({ firstActDone: false, progress: 0, idleMs: 99999 })).toBe(false)
    expect(showDesktopHint({ firstActDone: true, progress: 0, idleMs: 0 })).toBe(true)
  })
  it('reappears only after a pause part-way through', () => {
    expect(showDesktopHint({ firstActDone: true, progress: 0.4, idleMs: 500 })).toBe(false)
    expect(showDesktopHint({ firstActDone: true, progress: 0.4, idleMs: IDLE_HINT_MS })).toBe(true)
  })
  it('never shows during the ending', () => {
    expect(showDesktopHint({ firstActDone: true, progress: filmEnd, idleMs: 99999 })).toBe(false)
  })
})

describe('phone: act by act', () => {
  const n = 3
  it('plays act 1 on arrival, then waits', () => {
    expect(phoneStart).toEqual({ actIndex: 0, playing: true })
    const waiting = phoneStep(phoneStart, 'ended', n)
    expect(waiting).toEqual({ actIndex: 0, playing: false })
    expect(showPhoneHint(waiting, n)).toBe(true)
  })
  it('ignores a swipe while an act is still playing', () => {
    expect(phoneStep(phoneStart, 'advance', n)).toBe(phoneStart)
    expect(showPhoneHint(phoneStart, n)).toBe(false)
  })
  it('plays the next act on a swipe once the current one has finished', () => {
    const next = phoneStep({ actIndex: 0, playing: false }, 'advance', n)
    expect(next).toEqual({ actIndex: 1, playing: true })
  })
  it('finishes after the last act, with no hint and nothing further', () => {
    const done = phoneStep({ actIndex: 2, playing: true }, 'ended', n)
    expect(phoneFinished(done, n)).toBe(true)
    expect(showPhoneHint(done, n)).toBe(false)
    expect(phoneStep(done, 'advance', n)).toBe(done)
    expect(phoneFinished({ actIndex: 2, playing: true }, n)).toBe(false)
  })
})
