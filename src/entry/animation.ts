// The entry films, made by the owner with Higgsfield (see "Entry animation" in docs/PRODUCT.md).
// One is picked at random per visit. This file holds only plain logic (no React, no browser),
// so it can be tested: which film and version to show, which act is playing, and when the hint
// and ending appear. The screen itself is src/screens/Entry.tsx.

export interface Act {
  /** The video file, relative to the site root. */
  src: string
  /** The first frame as an image, shown while the video loads. */
  firstFrame: string
}

/** The reduced-motion picture, with the handwritten logo written on a blank sign in it. */
export interface Still {
  src: string
  /** The picture's width ÷ height, so the frame keeps its shape and the sign stays in place. */
  ratio: number
  /** The blank area the logo is written on, as percentages of the picture. */
  sign: { left: string; top: string; width: string; height: string }
  /** Logo size, as a share of the picture's width (CSS cqw units). */
  logoSize: string
  /** Logo colour: ink on a light sign, chalk on a dark board. */
  logoColour: string
}

export interface EntryAnimation {
  id: string
  acts: Act[]
  /** What the film shows, for screen readers (the videos themselves are decorative). */
  description: string
  /** Shown instead of the film when the visitor's device asks for less motion. */
  still: Still
}

function acts(folder: string, count: number): Act[] {
  return Array.from({ length: count }, (_, i) => ({
    src: `${folder}/act${i + 1}.mp4`,
    firstFrame: `${folder}/act${i + 1}-first.jpg`,
  }))
}

/** Every available film. A new one is a converted folder (scripts/convert-animation.swift) plus an entry here. */
export const animations: EntryAnimation[] = [
  {
    id: 'the-letter',
    acts: acts('/animation/desktop', 3),
    description:
      'A short illustrated film: a letter arrives at a London townhouse, opens into a pop-up paper street, and leads to a candlelit table for two.',
    still: {
      src: '/animation/desktop/still.jpg',
      ratio: 2048 / 1143,
      // The blank shop sign above the candlelit shopfront.
      sign: { left: '16%', top: '9.5%', width: '63%', height: '13%' },
      logoSize: '5.6cqw',
      logoColour: 'rgb(43 43 56 / 0.9)',
    },
  },
  {
    id: 'miniature',
    acts: acts('/animation/miniature', 2),
    description:
      'A short stop-motion film: a map falls onto a candlelit desk and a miniature London rises from it and lights up; we fly down into its streets, a falling leaf covers the view, and it blows away to reveal a candlelit restaurant with a table waiting.',
    still: {
      src: '/animation/miniature/still.jpg',
      ratio: 2048 / 1143,
      // The blank blackboard on the back wall.
      sign: { left: '35.5%', top: '3%', width: '20%', height: '20%' },
      logoSize: '2.9cqw',
      logoColour: 'rgb(245 236 220 / 0.82)',
    },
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

/** The "Scroll ↓" hint appears this many seconds before an act ends (owner, 23 Dec 2026: 2 s, first 1 s). */
export const HINT_LEAD_S = 2

/**
 * Whether "Scroll ↓" shows (owner, 23 Dec 2026): from HINT_LEAD_S seconds before an act ends until the visitor
 * scrolls on, and only when another act follows (the last act ends with Find a place instead). So a film of
 * three acts asks twice, one of two acts once. `secondsLeft` is how much of the current act is still to play.
 */
export function hintVisible(state: FilmState, actCount: number, secondsLeft: number): boolean {
  if (state.actIndex >= actCount - 1) return false
  return !state.playing || secondsLeft <= HINT_LEAD_S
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

// ---------------------------------------------------------------------------------------
// Where the Find a place button sits on the last frame

/** The films' shape (width ÷ height). */
export const FILM_RATIO = 16 / 9

/**
 * The button sits in the same place in both films (owner, 18 Dec 2026): just below the napkin in front
 * of you on the letter's last frame, whose bottom edge is 83.5% of the way down the picture.
 */
export const BUTTON_UNDER = 0.835
/** Gap between the napkin and the button's top edge, in pixels. */
export const BUTTON_GAP = 14
/** The button's height, in pixels. */
export const BUTTON_HEIGHT = 56

export interface EndingPlacement {
  /** The button's centre, in screen pixels from the top left. */
  x: number
  y: number
  /** How far (pixels) the film must tilt up so the button fits under the napkin; 0 when it fits already. */
  lift: number
}

/**
 * Where to put the button for a screen of `width` × `height` and a film shown `cover` (filling the screen)
 * or `contain` (letterboxed). Three cases:
 * - normally, just below the napkin;
 * - a small letterboxed film (phones): in the dark band just under the film, so it doesn't cover the picture;
 * - a very wide screen that crops the film's bottom: the film tilts up just enough (never past its own
 *   bottom edge) for the button to fit under the napkin.
 * The button is always kept a margin above the screen's bottom edge.
 */
export function endingPlacement(width: number, height: number, fit: 'cover' | 'contain'): EndingPlacement {
  const half = BUTTON_HEIGHT / 2
  const margin = 20
  const frameW = fit === 'cover' ? Math.max(width, height * FILM_RATIO) : Math.min(width, height * FILM_RATIO)
  const frameH = frameW / FILM_RATIO
  const top = (height - frameH) / 2
  const x = width / 2
  const letterboxed = fit === 'contain' && frameH < 500 && top > 2 * (half + margin)
  if (letterboxed) return { x, y: top + frameH + margin + half, lift: 0 }
  const wanted = top + BUTTON_UNDER * frameH + BUTTON_GAP + half
  const lift = Math.max(0, Math.min(wanted + half + margin - height, top + frameH - height))
  return { x, y: Math.min(wanted - lift, height - half - margin), lift }
}

