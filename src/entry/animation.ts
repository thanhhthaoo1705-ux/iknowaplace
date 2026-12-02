// The entry film: three acts made by the owner with Higgsfield (see "Entry animation" in
// docs/PRODUCT.md). This file holds only plain logic (no React, no browser), so it can be
// tested: which version to show, which act and moment matches the scroll, and when the
// hints and the ending appear. The screen itself is src/screens/Entry.tsx.

export type ActMode = 'autoplay' | 'scrub'

export interface Act {
  /** The video file, relative to the site root. */
  src: string
  /** First and last frames as images, shown while the video loads. */
  firstFrame: string
  lastFrame: string
  /** Length in seconds (as printed by `npm run convert-animation`). */
  duration: number
  /** Act 1 plays by itself; later acts follow the scroll on desktop. */
  mode: ActMode
}

export interface EntryAnimation {
  id: string
  acts: Act[]
  /** Shown instead of the film when the visitor's device asks for less motion. */
  still: string
}

function act(folder: string, n: number, duration: number, mode: ActMode): Act {
  return {
    src: `${folder}/act${n}.mp4`,
    firstFrame: `${folder}/act${n}-first.jpg`,
    lastFrame: `${folder}/act${n}-last.jpg`,
    duration,
    mode,
  }
}

const desktop = '/animation/desktop'

/** Every available animation. A future one is a new converted folder plus an entry here. */
export const animations: EntryAnimation[] = [
  {
    id: 'the-letter',
    acts: [act(desktop, 1, 6.97, 'autoplay'), act(desktop, 2, 4.37, 'scrub'), act(desktop, 3, 10.1, 'scrub')],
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
 * gets the scroll-scrubbed film, and everything else (phones, tablets) the tap-and-play one.
 */
export function entryMode(device: { reducedMotion: boolean; finePointer: boolean; width: number }): EntryMode {
  if (device.reducedMotion) return 'still'
  return device.finePointer && device.width >= 768 ? 'desktop' : 'phone'
}

// ---------------------------------------------------------------------------------------
// Desktop: scrolling scrubs through the scrub acts

/** How many screens of scrolling one second of film takes. Lower = faster film per scroll. */
export const SCREENS_PER_SECOND = 0.6

/** Share of the scroll kept at the very end, holding the last frame while the ending appears. */
export const END_HOLD = 0.12

/** The slice of the scroll (0–1) one scrub act occupies. Acts sit end to end, then the hold. */
interface ScrubSegment {
  actIndex: number
  start: number
  end: number
}

export function scrubSegments(acts: Act[]): ScrubSegment[] {
  const scrubbed = acts.map((a, actIndex) => ({ a, actIndex })).filter(({ a }) => a.mode === 'scrub')
  const total = scrubbed.reduce((sum, { a }) => sum + a.duration, 0)
  let cursor = 0
  return scrubbed.map(({ a, actIndex }) => {
    const length = total > 0 ? (a.duration / total) * (1 - END_HOLD) : 0
    const segment = { actIndex, start: cursor, end: cursor + length }
    cursor += length
    return segment
  })
}

/** Height of the scrolling section in screens: the film's scroll plus one screen to view it. */
export function scrubSectionScreens(acts: Act[]): number {
  const seconds = acts.filter((a) => a.mode === 'scrub').reduce((sum, a) => sum + a.duration, 0)
  return 1 + (seconds * SCREENS_PER_SECOND) / (1 - END_HOLD)
}

/** Never ask for the very last instant: some browsers show a blank frame there. */
const LAST_FRAME_MARGIN = 1 / 30

export interface FilmFrame {
  actIndex: number
  /** Seconds into that act's video. */
  time: number
}

/**
 * Which act and moment to show for a scroll position (0 = top, 1 = end of the section).
 * At the very top the autoplay act shows; once the visitor scrolls, the scrub acts take over.
 */
export function frameAtProgress(acts: Act[], progress: number): FilmFrame {
  const segments = scrubSegments(acts)
  if (progress <= 0 || segments.length === 0) return { actIndex: 0, time: 0 }
  for (const s of segments) {
    if (progress < s.end) {
      const duration = acts[s.actIndex].duration
      const t = ((progress - s.start) / (s.end - s.start)) * duration
      return { actIndex: s.actIndex, time: Math.min(Math.max(0, t), duration - LAST_FRAME_MARGIN) }
    }
  }
  const last = segments[segments.length - 1].actIndex
  return { actIndex: last, time: acts[last].duration - LAST_FRAME_MARGIN }
}

/** 0 → 1 as the ending (line and Find a place) fades in, during the first part of the hold. */
export function endingReveal(progress: number): number {
  const start = 1 - END_HOLD
  const end = start + END_HOLD / 2
  return Math.min(1, Math.max(0, (progress - start) / (end - start)))
}

/** After this long without scrolling, a hint reminds the visitor there's more. */
export const IDLE_HINT_MS = 2500

/**
 * Desktop "Scroll ↓" hint: once Act 1 has finished and the visitor hasn't scrolled, or when
 * they've stopped part-way through the film for a while. Never during the ending.
 */
export function showDesktopHint(state: { firstActDone: boolean; progress: number; idleMs: number }): boolean {
  if (state.progress >= 1 - END_HOLD) return false
  if (state.progress <= 0) return state.firstActDone
  return state.idleMs >= IDLE_HINT_MS
}

// ---------------------------------------------------------------------------------------
// Phone: each scroll or swipe plays the next act

export interface PhoneState {
  actIndex: number
  playing: boolean
}

export type PhoneEvent = 'ended' | 'advance'

export const phoneStart: PhoneState = { actIndex: 0, playing: true }

/**
 * - 'ended': the current act finished, so wait for the visitor.
 * - 'advance' (a scroll, swipe or key press): start the next act, but only when the current
 *   one has finished, so one flick can't skip a whole act by accident.
 */
export function phoneStep(state: PhoneState, event: PhoneEvent, actCount: number): PhoneState {
  if (event === 'ended') return state.playing ? { ...state, playing: false } : state
  if (state.playing || state.actIndex >= actCount - 1) return state
  return { actIndex: state.actIndex + 1, playing: true }
}

/** The film is over: the last act has finished playing. */
export function phoneFinished(state: PhoneState, actCount: number): boolean {
  return state.actIndex === actCount - 1 && !state.playing
}

/** Phone "Scroll ↓" hint: between acts, while waiting for the visitor. */
export function showPhoneHint(state: PhoneState, actCount: number): boolean {
  return !state.playing && !phoneFinished(state, actCount)
}
