// The entry film. Act 1 plays on arrival; each scroll, swipe up, ↓ key (or the "Scroll ↓"
// hint) plays the next act at normal speed. The hint shows from 2 seconds before an act ends until the
// visitor scrolls on, and not on the last act (owner, 23 Dec 2026).
// On the last frame Find a place fades in; it (or Skip) calls onLeave, and the journey stage
// dissolves the film into "What's the occasion?".
// Desktop fills the screen; phones show the whole (landscape) picture, letterboxed, until
// portrait phone clips exist.
import { useEffect, useReducer, useRef, useState } from 'react'
import {
  acceptsAdvance,
  endingPlacement,
  filmFinished,
  filmStart,
  filmStep,
  HINT_LEAD_S,
  hintVisible,
  type EntryAnimation,
  type FilmEvent,
  type FilmState,
} from '../../entry/animation'
import { FilmDescription, FilmEnding, ScrollHint, SkipLink } from './Overlays'

/** How far (in pixels) a finger must travel upwards to count as a swipe. */
const SWIPE_PX = 30

/** The window's size, followed live. */
function useWindowSize(): [number, number] {
  const [size, setSize] = useState<[number, number]>(() => [window.innerWidth, window.innerHeight])
  useEffect(() => {
    const onResize = () => setSize([window.innerWidth, window.innerHeight])
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return size
}

export default function Film({
  animation,
  fit,
  onLeave,
  hold = false,
}: {
  animation: EntryAnimation
  fit: 'cover' | 'contain'
  onLeave: () => void
  /** Wait on act 1's first frame (the phone note is open); the film starts when this turns false. */
  hold?: boolean
}) {
  const { acts } = animation
  const [width, height] = useWindowSize()
  const placement = endingPlacement(width, height, fit)
  const section = useRef<HTMLElement>(null)
  const videos = useRef<(HTMLVideoElement | null)[]>([])
  const [state, dispatch] = useReducer((s: FilmState, e: FilmEvent) => filmStep(s, e, acts.length), filmStart)
  const finished = filmFinished(state, acts.length)
  const { actIndex, playing } = state

  // Whether the playing act is in its last HINT_LEAD_S seconds, when "Scroll ↓" appears. Checked every frame
  // while it plays (the video's own time updates come only about four times a second); it remembers which act.
  const [nearEndAct, setNearEndAct] = useState(-1)
  useEffect(() => {
    if (!playing || hold) return
    let raf = 0
    const check = () => {
      const video = videos.current[actIndex]
      if (video && Number.isFinite(video.duration) && video.duration - video.currentTime <= HINT_LEAD_S && video.currentTime > 0) {
        setNearEndAct(actIndex)
        return
      }
      raf = requestAnimationFrame(check)
    }
    raf = requestAnimationFrame(check)
    return () => cancelAnimationFrame(raf)
  }, [actIndex, playing, hold])
  const showHint = hintVisible(state, acts.length, nearEndAct === actIndex ? 0 : Infinity)

  // When an act starts: play it from the beginning and pause any other.
  // When the film is skipped to its end: show the last act's final frame.
  const lastChangeAt = useRef(0)
  useEffect(() => {
    lastChangeAt.current = performance.now()
    videos.current.forEach((video, i) => {
      if (video && i !== actIndex) video.pause()
    })
    const video = videos.current[actIndex]
    if (!video) return
    if (hold) return
    if (playing) {
      video.currentTime = 0
      // If the browser refuses to play (e.g. a phone in Low Power Mode), treat the act as finished.
      video.play().catch(() => dispatch('ended'))
    } else if (!video.ended && Number.isFinite(video.duration)) {
      video.pause()
      video.currentTime = Math.max(0, video.duration - 0.05)
    }
  }, [actIndex, playing, hold])

  // "Move on": the scroll wheel or trackpad, a swipe up, or the ↓ / Page Down / space keys.
  useEffect(() => {
    const el = section.current
    if (!el) return
    const advance = () => {
      const now = performance.now()
      if (acceptsAdvance(now, lastChangeAt.current)) {
        lastChangeAt.current = now
        dispatch('advance')
      }
    }
    let touchStartY: number | null = null
    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? null
    }
    const onTouchEnd = (e: TouchEvent) => {
      const endY = e.changedTouches[0]?.clientY
      if (touchStartY !== null && endY !== undefined && touchStartY - endY > SWIPE_PX) advance()
      touchStartY = null
    }
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 4) advance()
    }
    const onKey = (e: KeyboardEvent) => {
      // Only when nothing else is focused, so space still presses a focused button.
      if (e.target !== document.body) return
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault()
        advance()
      }
    }
    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  // On a very wide screen the film's bottom is cropped; at the end it tilts up so the button fits under
  // the napkin. With object-fit: cover, the crop is moved by the vertical object-position (50% = centred).
  const overflow = width / (16 / 9) - height
  const tilt = finished && placement.lift > 0 && overflow > 0 ? 50 + (placement.lift / overflow) * 100 : 50

  return (
    // Full screen, edge to edge.
    <section
      ref={section}
      aria-label="Welcome"
      className="absolute inset-0 overflow-hidden overscroll-none bg-black"
    >
      {acts.map((act, i) => {
        // Load the act on screen and the next one, so it's ready when the visitor scrolls.
        const load = i <= actIndex + 1
        return (
          <video
            key={act.src}
            ref={(el) => {
              videos.current[i] = el
            }}
            src={load ? act.src : undefined}
            poster={act.firstFrame}
            muted
            playsInline
            preload={load ? 'auto' : 'none'}
            aria-hidden="true"
            onEnded={i === actIndex ? () => dispatch('ended') : undefined}
            style={{ objectPosition: `50% ${tilt}%` }}
            className={`absolute inset-0 size-full transition-[opacity,object-position] [transition-duration:300ms,1000ms] ${
              fit === 'cover' ? 'object-cover' : 'object-contain'
            } ${actIndex === i ? 'opacity-100' : 'opacity-0'}`}
          />
        )
      })}

      <FilmDescription text={animation.description} />
      <SkipLink onClick={onLeave} />
      <ScrollHint visible={showHint} onClick={() => dispatch('advance')} />
      <FilmEnding visible={finished} placement={placement} onClick={onLeave} />
    </section>
  )
}
