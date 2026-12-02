// Desktop entry: Act 1 plays by itself; scrolling then moves through Acts 2 and 3, forwards
// and backwards. The film stays pinned to the screen while a tall section scrolls past.
import { useEffect, useRef, useState } from 'react'
import {
  endingReveal,
  frameAtProgress,
  IDLE_HINT_MS,
  scrubSectionScreens,
  showDesktopHint,
  type EntryAnimation,
  type FilmFrame,
} from '../../entry/animation'
import { useScrollProgress } from '../../entry/scroll'
import { Ending, FilmDescription, ScrollHint, TopBar } from './Overlays'

/** True once `value` has stayed the same for `ms` milliseconds. */
function useIdle(value: number, ms: number): boolean {
  // Remembers which value we went idle at; any new value means "not idle" straight away.
  const [idleAt, setIdleAt] = useState<number | null>(null)
  useEffect(() => {
    const timer = setTimeout(() => setIdleAt(value), ms)
    return () => clearTimeout(timer)
  }, [value, ms])
  return idleAt === value
}

export default function DesktopFilm({ animation }: { animation: EntryAnimation }) {
  const { acts } = animation
  const section = useRef<HTMLElement>(null)
  const videos = useRef<(HTMLVideoElement | null)[]>([])
  const progress = useScrollProgress(section)
  const frame = frameAtProgress(acts, progress)
  const atTop = progress <= 0

  const [firstActDone, setFirstActDone] = useState(false)
  // Acts 2 and 3 start downloading once Act 1 is playing (or the visitor scrolls), so they
  // don't slow Act 1's start.
  const [act1Started, setLoadRest] = useState(false)
  const loadRest = act1Started || !atTop
  const idle = useIdle(progress, IDLE_HINT_MS)

  // Act 1 plays while it's on screen; scrolling away pauses it, scrolling back resumes it.
  useEffect(() => {
    const video = videos.current[0]
    if (!video) return
    if (atTop && !firstActDone) {
      video.play().catch(() => {
        // Autoplay refused (rare on desktop): skip straight to "scroll to continue".
        setFirstActDone(true)
        setLoadRest(true)
      })
    } else {
      video.pause()
    }
  }, [atTop, firstActDone])

  // Scrubbing: move the current act's video to the moment that matches the scroll.
  const { actIndex, time } = frame
  const latest = useRef<FilmFrame>(frame)
  useEffect(() => {
    latest.current = { actIndex, time }
    if (actIndex === 0) return
    const video = videos.current[actIndex]
    if (video && Math.abs(video.currentTime - time) > 0.01) video.currentTime = time
  }, [actIndex, time])

  /** When a scrub act finishes loading, jump it to wherever the scroll already is. */
  const syncOnLoad = (index: number) => () => {
    const video = videos.current[index]
    if (video && latest.current.actIndex === index) video.currentTime = latest.current.time
  }

  const scrollOn = () => window.scrollBy({ top: window.innerHeight * 0.8, behavior: 'smooth' })

  return (
    // Full width (edge to edge), escaping the page's side padding.
    <section
      ref={section}
      aria-label="Welcome"
      className="relative left-1/2 w-screen -translate-x-1/2"
      style={{ height: `${scrubSectionScreens(acts) * 100}dvh` }}
    >
      <div className="sticky top-0 h-dvh overflow-hidden bg-black">
        {acts.map((act, i) => {
          const load = i === 0 || loadRest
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
              onPlaying={i === 0 ? () => setLoadRest(true) : undefined}
              onEnded={i === 0 ? () => setFirstActDone(true) : undefined}
              onLoadedData={i === 0 ? undefined : syncOnLoad(i)}
              className={`absolute inset-0 size-full object-cover transition-opacity duration-300 ${
                frame.actIndex === i ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )
        })}

        <FilmDescription />
        <TopBar />
        <ScrollHint
          visible={showDesktopHint({
            firstActDone,
            progress,
            idleMs: idle ? IDLE_HINT_MS : 0,
          })}
          onClick={scrollOn}
        />
        <Ending reveal={endingReveal(progress)} />
      </div>
    </section>
  )
}
