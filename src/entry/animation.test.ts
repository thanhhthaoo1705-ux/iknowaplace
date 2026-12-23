import { describe, expect, it } from 'vitest'
import {
  hintVisible,
  HINT_LEAD_S,
  acceptsAdvance,
  ADVANCE_COOLDOWN_MS,
  animations,
  entryMode,
  filmFinished,
  filmStart,
  filmStep,
  pickAnimation,
  endingPlacement,
  BUTTON_UNDER,
  BUTTON_GAP,
  BUTTON_HEIGHT,
  FILM_RATIO,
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

describe('the configured films', () => {
  const percent = (value: string) => {
    expect(value).toMatch(/^\d+(\.\d+)?%$/)
    return parseFloat(value)
  }

  it('has the letter (three acts) and the miniature (two acts)', () => {
    expect(animations.map((a) => [a.id, a.acts.length])).toEqual([
      ['the-letter', 3],
      ['miniature', 2],
    ])
  })

  it('gives every film a unique id', () => {
    expect(new Set(animations.map((a) => a.id)).size).toBe(animations.length)
  })

  it.each(animations)('$id: every act has a video and a first-frame image in its own folder', ({ acts }) => {
    const folder = acts[0].src.slice(0, acts[0].src.lastIndexOf('/'))
    acts.forEach((a, i) => {
      expect(a.src).toBe(`${folder}/act${i + 1}.mp4`)
      expect(a.firstFrame).toBe(`${folder}/act${i + 1}-first.jpg`)
    })
  })

  it('keeps each film in a different folder', () => {
    const folders = animations.map((a) => a.acts[0].src.slice(0, a.acts[0].src.lastIndexOf('/')))
    expect(new Set(folders).size).toBe(animations.length)
  })

  it.each(animations)('$id: the logo sits inside the picture', ({ still }) => {
    expect(percent(still.sign.left) + percent(still.sign.width)).toBeLessThanOrEqual(100)
    expect(percent(still.sign.top) + percent(still.sign.height)).toBeLessThanOrEqual(100)
  })

  it.each(animations)('$id: has a still and a description for screen readers', ({ still, description }) => {
    expect(still.src).toMatch(/\/still\.jpg$/)
    expect(still.ratio).toBeGreaterThan(1)
    expect(description.length).toBeGreaterThan(20)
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

describe('endingPlacement: Find a place just below the napkin', () => {
  // Where the napkin's bottom edge lands on screen for a film filling the screen (no tilt).
  const napkinBottom = (width: number, height: number, fit: 'cover' | 'contain', lift = 0) => {
    const frameW = fit === 'cover' ? Math.max(width, height * FILM_RATIO) : Math.min(width, height * FILM_RATIO)
    const frameH = frameW / FILM_RATIO
    return (height - frameH) / 2 + BUTTON_UNDER * frameH - lift
  }
  const buttonTop = (y: number) => y - BUTTON_HEIGHT / 2

  it.each([
    ['laptop', 1440, 900],
    ['16:9 monitor', 1920, 1080],
    ['iPad landscape', 1024, 768],
  ])('%s: the button sits just under the napkin, centred, without tilting', (_name, w, h) => {
    const p = endingPlacement(w, h, 'cover')
    expect(p.lift).toBe(0)
    expect(p.x).toBe(w / 2)
    expect(buttonTop(p.y)).toBeCloseTo(napkinBottom(w, h, 'cover') + BUTTON_GAP)
  })

  it('a very wide screen tilts the film up so the button still fits under the napkin, on screen', () => {
    const p = endingPlacement(2560, 1080, 'cover')
    expect(p.lift).toBeGreaterThan(0)
    expect(buttonTop(p.y)).toBeGreaterThanOrEqual(napkinBottom(2560, 1080, 'cover', p.lift) + BUTTON_GAP - 0.01)
    expect(p.y + BUTTON_HEIGHT / 2).toBeLessThanOrEqual(1080)
    // Never tilted past the film's own bottom edge (the frame is 1440 px tall here, 180 px cropped below).
    expect(p.lift).toBeLessThanOrEqual(180)
  })

  it('a phone (small letterboxed film) puts the button in the dark band just under the film', () => {
    const p = endingPlacement(390, 844, 'contain')
    const filmBottom = (844 + 390 / FILM_RATIO) / 2
    expect(p.lift).toBe(0)
    expect(buttonTop(p.y)).toBeGreaterThan(filmBottom)
    expect(p.y + BUTTON_HEIGHT / 2).toBeLessThan(844)
  })
})


describe('hintVisible: "Scroll ↓" from 2 seconds before an act ends until the visitor scrolls', () => {
  const three = 3
  it('stays hidden for most of an act', () => {
    expect(hintVisible({ actIndex: 0, playing: true }, three, 4)).toBe(false)
  })
  it('appears in the act’s last seconds and stays while it waits on its last frame', () => {
    expect(hintVisible({ actIndex: 0, playing: true }, three, HINT_LEAD_S)).toBe(true)
    expect(hintVisible({ actIndex: 0, playing: true }, three, 0.4)).toBe(true)
    expect(hintVisible({ actIndex: 1, playing: false }, three, 0)).toBe(true)
  })
  it('hides again once the next act starts', () => {
    expect(hintVisible({ actIndex: 1, playing: true }, three, 5)).toBe(false)
  })
  it('never shows on the last act (Find a place ends the film)', () => {
    expect(hintVisible({ actIndex: 2, playing: true }, three, 0.5)).toBe(false)
    expect(hintVisible({ actIndex: 2, playing: false }, three, 0)).toBe(false)
  })
  it('asks twice in a film of three acts and once in a film of two', () => {
    const asks = (n: number) => Array.from({ length: n }, (_, i) => hintVisible({ actIndex: i, playing: false }, n, 0)).filter(Boolean).length
    expect(asks(3)).toBe(2)
    expect(asks(2)).toBe(1)
  })
})
