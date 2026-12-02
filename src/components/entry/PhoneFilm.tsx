// Phone (and tablet) entry: Act 1 plays on arrival; each swipe up, scroll or ↓ key plays the
// next act at normal speed. Until portrait phone clips exist, the landscape film is letterboxed.
import { useEffect, useReducer, useRef } from 'react'
import {
  phoneFinished,
  phoneStart,
  phoneStep,
  showPhoneHint,
  type EntryAnimation,
  type PhoneEvent,
  type PhoneState,
} from '../../entry/animation'
import { Ending, FilmDescription, ScrollHint, TopBar } from './Overlays'

/** How far (in pixels) a finger must travel upwards to count as a swipe. */
const SWIPE_PX = 30

export default function PhoneFilm({ animation }: { animation: EntryAnimation }) {
  const { acts } = animation
  const section = useRef<HTMLElement>(null)
  const videos = useRef<(HTMLVideoElement | null)[]>([])
  const [state, dispatch] = useReducer((s: PhoneState, e: PhoneEvent) => phoneStep(s, e, acts.length), phoneStart)
  const finished = phoneFinished(state, acts.length)

  // Play the current act from the start whenever a new one begins.
  useEffect(() => {
    if (!state.playing) return
    const video = videos.current[state.actIndex]
    if (!video) return
    video.currentTime = 0
    // If the phone refuses to play (e.g. Low Power Mode), treat the act as finished.
    video.play().catch(() => dispatch('ended'))
  }, [state.actIndex, state.playing])

  // Listen for "move on": a swipe up, a scroll wheel or trackpad, or the ↓ / Page Down / space keys.
  useEffect(() => {
    const el = section.current
    if (!el) return
    let touchStartY: number | null = null
    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? null
    }
    const onTouchEnd = (e: TouchEvent) => {
      const endY = e.changedTouches[0]?.clientY
      if (touchStartY !== null && endY !== undefined && touchStartY - endY > SWIPE_PX) dispatch('advance')
      touchStartY = null
    }
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 4) dispatch('advance')
    }
    const onKey = (e: KeyboardEvent) => {
      // Only when nothing else is focused, so space still presses a focused button.
      if (e.target !== document.body) return
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault()
        dispatch('advance')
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

  return (
    <section
      ref={section}
      aria-label="Welcome"
      className="relative left-1/2 h-dvh w-screen -translate-x-1/2 overflow-hidden overscroll-none bg-black"
    >
      {acts.map((act, i) => {
        // Load the act on screen and the next one, so it's ready when the visitor swipes.
        const load = i <= state.actIndex + 1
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
            onEnded={i === state.actIndex ? () => dispatch('ended') : undefined}
            className={`absolute inset-0 size-full object-contain transition-opacity duration-300 ${
              state.actIndex === i ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )
      })}

      <FilmDescription />
      <TopBar />
      <ScrollHint visible={showPhoneHint(state, acts.length)} onClick={() => dispatch('advance')} />
      <Ending reveal={finished ? 1 : 0} animate />
    </section>
  )
}
