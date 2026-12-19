// The journey's stage: one full-screen scene that stays mounted from the entry film to the first question,
// so nothing reloads between them (decided 18–19 Dec 2026; see "Entry animation" in docs/PRODUCT.md).
// - The night map is on screen from the start, underneath the film, so its painting loads while the film
//   plays and is already moving when the film dissolves.
// - The film lies on top at "/". Find a place (or Skip) dissolves it over about 1.2 s; the address changes
//   to "/occasion" part-way, and the question rises while the film is still fading.
// - The logo stays in the same spot throughout.
// - "Where to?" ("/where") is on the same stage: the map glides closer and labels the zones.
import { useEffect, useRef, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router'
import { hand } from '../components/entry/Overlays'
import { usePrefersReducedMotion } from '../entry/motion'
import { useEntryMode } from '../entry/useEntryMode'
import Entry from '../screens/Entry'
import { useSavedIds } from '../state/saved'
import { NightMap } from './nightMap'

/** How long the film takes to dissolve, in milliseconds (shorter, with no movement, when motion is reduced). */
const DISSOLVE_MS = 1200
const DISSOLVE_REDUCED_MS = 600
/** The question starts rising this far into the dissolve, while the film is still fading. */
const QUESTION_AT = 0.55

/** The step label at the top centre, per address. */
const STEP_LABELS: Record<string, string> = {
  '/occasion': 'Step 1 of 2 · the occasion',
  '/where': 'Step 2 of 2 · the area',
}

/** What the stage shares with its screens (read with useOutletContext). */
export interface JourneyContext {
  /** The night map, once it exists. */
  map: NightMap | null
}

export default function JourneyStage() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const reduce = usePrefersReducedMotion()
  const entryMode = useEntryMode()
  const savedCount = useSavedIds().length
  const [leaving, setLeaving] = useState(false)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])

  // The night map: the painting, glow and sky under the page; the zone labels above it.
  const mapEl = useRef<HTMLDivElement>(null)
  const labelsEl = useRef<HTMLDivElement>(null)
  const [map, setMap] = useState<NightMap | null>(null)
  useEffect(() => {
    if (!mapEl.current || !labelsEl.current) return
    const m = new NightMap(mapEl.current, labelsEl.current, reduce)
    setMap(m)
    return () => {
      m.destroy()
      setMap(null)
    }
  }, [reduce])
  useEffect(() => map?.setMode(pathname === '/where' ? 'area' : 'occ'), [map, pathname])

  const onFilm = pathname === '/'
  const filmShown = onFilm || leaving
  const dissolveMs = reduce ? DISSOLVE_REDUCED_MS : DISSOLVE_MS

  const leaveFilm = () => {
    if (leaving) return
    setLeaving(true)
    timers.current.push(
      window.setTimeout(() => navigate('/occasion'), dissolveMs * QUESTION_AT),
      window.setTimeout(() => setLeaving(false), dissolveMs),
    )
  }

  // The still writes the logo on a sign in its picture, so the corner logo waits until it's gone.
  const showLogo = !(filmShown && entryMode === 'still')
  const step = STEP_LABELS[pathname]
  const rise = reduce ? 'animate-[fade-in_.6s_both]' : 'animate-[rise_.9s_cubic-bezier(.2,.8,.2,1)_both]'

  return (
    <div className="fixed inset-0 overflow-hidden bg-navy font-[family-name:var(--font-hanken)] text-cream">
      <div ref={mapEl} aria-hidden="true" className="absolute inset-0 overflow-hidden bg-navy" />

      {!onFilm && (
        <div className="absolute inset-0 flex flex-col">
          <header className="grid min-h-20 grid-cols-[1fr_auto_1fr] items-start gap-4 px-[3.5vw] pt-[26px] max-sm:grid-cols-[1fr_auto]">
            {/* The logo's place; the logo itself is drawn below so it never moves. */}
            <span />
            {step && (
              <p
                key={step}
                className={`pt-2 text-center text-[11px] leading-[1.9] font-bold tracking-[0.2em] text-mist uppercase max-sm:col-span-2 max-sm:row-start-2 max-sm:pt-[18px] max-sm:text-left ${rise}`}
              >
                {step}
              </p>
            )}
            <Link
              to="/saved"
              className={`flex items-center gap-2 justify-self-end py-2.5 text-[10.5px] font-bold tracking-[0.18em] uppercase hover:text-coral focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-coral max-sm:col-start-2 max-sm:row-start-1 ${rise}`}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="#FF5A36" aria-hidden="true">
                <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
              </svg>
              Saved ({savedCount})
            </Link>
          </header>
          <main id="main" className="min-h-0 flex-1 overflow-y-auto">
            <Outlet context={{ map } satisfies JourneyContext} />
          </main>
        </div>
      )}
      <div ref={labelsEl} className="pointer-events-none absolute inset-0 z-10" />

      {filmShown && (
        <div
          inert={leaving}
          className="absolute inset-0 transition-opacity ease-[cubic-bezier(.4,0,.2,1)]"
          style={{ opacity: leaving ? 0 : 1, transitionDuration: `${dissolveMs}ms` }}
        >
          <Entry onLeave={leaveFilm} />
        </div>
      )}

      {showLogo && (
        <p
          aria-hidden={filmShown}
          className={`pointer-events-none absolute top-[26px] left-[3.5vw] z-30 text-[clamp(34px,3.4vw,52px)] leading-none ${hand} [text-shadow:0_1px_12px_rgba(0,0,0,0.5)]`}
        >
          iknowaplace
        </p>
      )}
    </div>
  )
}
