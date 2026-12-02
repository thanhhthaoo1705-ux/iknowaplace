import { describe, expect, it } from 'vitest'
import {
  acceptsAdvance,
  ADVANCE_COOLDOWN_MS,
  animations,
  entryMode,
  filmFinished,
  filmStart,
  filmStep,
  pickAnimation,
} from './animation'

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
  it('has three acts, each with a video and a first-frame image', () => {
    const { acts } = animations[0]
    expect(acts).toHaveLength(3)
    for (const a of acts) {
      expect(a.src).toMatch(/\.mp4$/)
      expect(a.firstFrame).toMatch(/\.jpg$/)
    }
  })
})

describe('entryMode', () => {
  it('gives the still to anyone asking for reduced motion', () => {
    expect(entryMode({ reducedMotion: true, finePointer: true, width: 1440 })).toBe('still')
    expect(entryMode({ reducedMotion: true, finePointer: false, width: 390 })).toBe('still')
  })
  it('fills the screen on wide screens with a mouse or trackpad', () => {
    expect(entryMode({ reducedMotion: false, finePointer: true, width: 1440 })).toBe('desktop')
    expect(entryMode({ reducedMotion: false, finePointer: true, width: 768 })).toBe('desktop')
  })
  it('letterboxes on touch screens and narrow windows', () => {
    expect(entryMode({ reducedMotion: false, finePointer: false, width: 1024 })).toBe('phone')
    expect(entryMode({ reducedMotion: false, finePointer: true, width: 600 })).toBe('phone')
  })
})

describe('playing the film', () => {
  const n = 3
  it('plays act 1 on arrival, then waits on its last frame', () => {
    expect(filmStart).toEqual({ actIndex: 0, playing: true })
    expect(filmStep(filmStart, 'ended', n)).toEqual({ actIndex: 0, playing: false })
  })
  it('moves to the next act on a scroll, whether or not the current one has finished', () => {
    expect(filmStep({ actIndex: 0, playing: false }, 'advance', n)).toEqual({ actIndex: 1, playing: true })
    expect(filmStep({ actIndex: 0, playing: true }, 'advance', n)).toEqual({ actIndex: 1, playing: true })
  })
  it('skips to the end when scrolling during the last act', () => {
    const skipped = filmStep({ actIndex: 2, playing: true }, 'advance', n)
    expect(skipped).toEqual({ actIndex: 2, playing: false })
    expect(filmFinished(skipped, n)).toBe(true)
  })
  it('finishes when the last act ends, and stays finished', () => {
    const done = filmStep({ actIndex: 2, playing: true }, 'ended', n)
    expect(filmFinished(done, n)).toBe(true)
    expect(filmStep(done, 'advance', n)).toBe(done)
    expect(filmStep(done, 'ended', n)).toBe(done)
  })
  it('is not finished while earlier acts are waiting', () => {
    expect(filmFinished({ actIndex: 1, playing: false }, n)).toBe(false)
    expect(filmFinished({ actIndex: 2, playing: true }, n)).toBe(false)
  })
})

describe('acceptsAdvance', () => {
  it('ignores scrolling just after an act starts', () => {
    expect(acceptsAdvance(1000 + ADVANCE_COOLDOWN_MS - 1, 1000)).toBe(false)
    expect(acceptsAdvance(1000 + ADVANCE_COOLDOWN_MS, 1000)).toBe(true)
  })
})
