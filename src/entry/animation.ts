// The entry film: three acts made by the owner with Higgsfield (see "Entry animation" in
// docs/PRODUCT.md). This file holds only plain logic (no React, no browser), so it can be
// tested: which version to show, which act is playing, and when the hint and ending appear.
// The screen itself is src/screens/Entry.tsx.

export interface Act {
  /** The video file, relative to the site root. */
  src: string
  /** The first frame as an image, shown while the video loads. */
  firstFrame: string
}

export interface EntryAnimation {
  id: string
  acts: Act[]
  /** Shown instead of the film when the visitor's device asks for less motion. */
  still: string
}

function act(folder: string, n: number): Act {
  return { src: `${folder}/act${n}.mp4`, firstFrame: `${folder}/act${n}-first.jpg` }
}

const desktop = '/animation/desktop'

/** Every available animation. A future one is a new converted folder plus an entry here. */
export const animations: EntryAnimation[] = [
  {
    id: 'the-letter',
    acts: [act(desktop, 1), act(desktop, 2), act(desktop, 3)],
    still: `${desktop}/still.jpg`,
  },
]

/** Picks one animation per visit. `random` is a number from 0 up to (not including) 1. */
export function pickAnimation(list: EntryAnimation[], random: number): EntryAnimation {
  if (list.length === 0) throw new Error('No entry animations configured')
  const index = Math.min(list.length - 1, Math.floor(random * list.length))
  return list[index]
}

// ---------------------------------------------------------------------------------------
// Which version to show

export type EntryMode = 'desktop' | 'phone' | 'still'

/**
 * Reduced motion always gets the still. Otherwise a wide screen with a mouse or trackpad
 * gets the film filling the screen; phones and tablets get it letterboxed (whole picture).
 */
export function entryMode(device: { reducedMotion: boolean; finePointer: boolean; width: number }): EntryMode {
  if (device.reducedMotion) return 'still'
  return device.finePointer && device.width >= 768 ? 'desktop' : 'phone'
}

// ---------------------------------------------------------------------------------------
// Playing: Act 1 starts by itself; each scroll, swipe or ↓ key moves on

export interface FilmState {
  actIndex: number
  playing: boolean
}

export type FilmEvent = 'ended' | 'advance'

export const filmStart: FilmState = { actIndex: 0, playing: true }

/**
 * - 'ended': the current act finished by itself, so wait on its last frame.
 * - 'advance' (scroll, swipe, key or the hint): play the next act straight away, even if the
 *   current one hasn't finished. On the last act it skips to the end of the film.
 */
export function filmStep(state: FilmState, event: FilmEvent, actCount: number): FilmState {
  if (event === 'ended') return state.playing ? { ...state, playing: false } : state
  if (state.actIndex < actCount - 1) return { actIndex: state.actIndex + 1, playing: true }
  return state.playing ? { ...state, playing: false } : state
}

/** The film is over: the last act has finished (or been skipped to its end). */
export function filmFinished(state: FilmState, actCount: number): boolean {
  return state.actIndex === actCount - 1 && !state.playing
}

/**
 * After an act starts, scrolling is ignored for this long, so one long trackpad flick or
 * swipe can't skip several acts at once.
 */
export const ADVANCE_COOLDOWN_MS = 1000

export function acceptsAdvance(now: number, lastChangeAt: number): boolean {
  return now - lastChangeAt >= ADVANCE_COOLDOWN_MS
}
