// The journey's stage: one full-screen scene that stays mounted from the entry film to the candlelit street,
// so nothing reloads between them (decided 18–19 Dec 2026; see "Entry animation" in docs/PRODUCT.md).
// - The night map is on screen from the start, underneath the film, so its painting loads while the film
//   plays and is already moving when the film dissolves.
// - The film lies on top at "/". Find a place (or Skip) dissolves it over about 1.2 s; the address changes
//   to "/occasion" part-way, and the question rises while the film is still fading.
// - The logo stays in the same spot throughout.
// - "Where to?" ("/where") is on the same stage: the map glides closer and labels the zones.
// - The 3D street ("/street") lies under the map. Choosing an area zooms the map in, then drops down into
//   that area's street (the engine is ported from the prototype: see street/siteStreet.ts).
import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router'
import { hand } from '../components/entry/Overlays'
import PhoneNotice from '../components/PhoneNotice'
import PhotoNotice from '../components/PhotoNotice'
import { onPhotosUsedUp } from '../google/places'
import { usePrefersReducedMotion } from '../entry/motion'
import { useEntryMode } from '../entry/useEntryMode'
import type { Area } from '../listing/listing'
import Entry from '../screens/Entry'
import { useSavedIds } from '../state/saved'
import type { Occasion } from '../data/vocabulary'
import { NightMap } from './nightMap'
import { isPhone } from './street/device'
import { streetPath, toStreetArea } from './street/paths'
import type { SiteStreet } from './street/siteStreet'
import { DiveTitle, StreetHeaderControls, StreetMain, StreetOverlays } from './street/StreetHud'
import { useStreetVals } from './street/useStreetVals'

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
  /** The 3D street, once it has loaded. */
  street: SiteStreet | null
  /** Zooms the map into an area, then drops down into its street. */
  dive: (area: Area, point: readonly [number, number], occasion: Occasion) => void
}

export default function JourneyStage() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const reduce = usePrefersReducedMotion()
  const entryMode = useEntryMode()
  const savedCount = useSavedIds().length
  const [leaving, setLeaving] = useState(false)
  // Phones: "An insider's tip" opens first thing on every visit, and the film waits until it's closed.
  const [noticeOpen, setNoticeOpen] = useState(isPhone)
  // Laptop and phone: "A small confession" opens the first time a photo is held back each day.
  const [photoNoteOpen, setPhotoNoteOpen] = useState(false)
  useEffect(() => onPhotosUsedUp(() => setPhotoNoteOpen(true)), [])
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
  // On a street the map keeps its zoom, so going back to "Where to?" glides out from the street's area.
  // (Saved covers the map, so it leaves the map as it is too.)
  const listPage = pathname === '/street' || pathname === '/saved'
  useEffect(() => {
    if (!listPage) map?.setMode(pathname === '/where' ? 'area' : 'occ')
  }, [map, pathname, listPage])

  const onFilm = pathname === '/'
  const filmShown = onFilm || leaving
  const dissolveMs = reduce ? DISSOLVE_REDUCED_MS : DISSOLVE_MS

  // The 3D street: loaded (with three.js) once the film has gone, so nothing competes with the film (owner,
  // 23 Dec 2026: preparing it behind the film made switching between the film's parts glitch). Its heavy pixel
  // work runs in a background worker and its areas are set up one at a time (frontsClient.js), so the map keeps
  // gliding smoothly meanwhile. Phones get its List view only, with no 3D built (device.ts).
  const canvasEl = useRef<HTMLCanvasElement>(null)
  const fadeEl = useRef<HTMLDivElement>(null)
  const irisEl = useRef<HTMLDivElement>(null)
  const [street, setStreet] = useState<SiteStreet | null>(null)
  const wantStreet = !onFilm
  useEffect(() => {
    if (!wantStreet) return
    let engine: SiteStreet | null = null
    let cancelled = false
    void import('./street/siteStreet').then(({ SiteStreet }) => {
      if (cancelled || !canvasEl.current || !fadeEl.current || !irisEl.current) return
      engine = new SiteStreet(isPhone())
      engine.mount(canvasEl.current, fadeEl.current, irisEl.current)
      setStreet(engine)
    })
    return () => {
      cancelled = true
      engine?.destroy()
      setStreet(null)
    }
  }, [wantStreet])
  const vals = useStreetVals(street)
  const valsRef = useRef(vals)
  useEffect(() => {
    valsRef.current = vals
  })

  // Address ↔ street. The address leads (Back and Forward work); the street's own buttons ("← Map",
  // "Find a place") change its stage, and the address follows.
  const where = useRef(pathname)
  useEffect(() => {
    where.current = pathname
    if (!street) return
    if (pathname === '/occasion' || pathname === '/where') {
      const to = pathname === '/where' ? 'area' : 'occ'
      if (street.scene === 'street') street.leaveNow(to)
      else if (street.state.stage !== to && street.state.stage !== 'dive') street.setState({ stage: to })
    }
  }, [street, pathname])
  useEffect(() => {
    if (!street) return
    let stage = street.state.stage
    return street.subscribe(() => {
      const s = street.state
      if (s.stage === stage) return
      stage = s.stage
      if (stage === 'area' && where.current !== '/where') navigate(`/where?occasion=${s.occ}`)
      else if (stage === 'occ' && where.current !== '/occasion') navigate('/occasion')
      else if (stage === 'street' && where.current !== '/street' && s.area && s.area.kind !== 'saved') navigate(streetPath(s.occ, s.area))
    })
  }, [street, navigate])

  const dive = useCallback<JourneyContext['dive']>(
    (area, point, occasion) => {
      const to = toStreetArea(area)
      if (!street || !map) {
        navigate(streetPath(occasion, to))
        return
      }
      street.startDive(to, occasion)
      map.diveInto(
        point,
        () => {
          navigate(streetPath(occasion, to))
          void street.enterStreet()
        },
        (k) => street.diveProgress(k),
      )
    },
    [street, map, navigate],
  )

  // On the street the keyboard walks (arrows or WASD), so the stage takes focus when the street opens.
  const root = useRef<HTMLDivElement>(null)
  const onStreet = !!vals?.isStreet
  useEffect(() => {
    if (onStreet && (!document.activeElement || document.activeElement === document.body)) root.current?.focus({ preventScroll: true })
  }, [onStreet])

  // Refs that keep the same identity, so the engine's focus rules run only when a panel opens or closes.
  const selRef = useCallback((el: HTMLElement | null) => valsRef.current?.selRef(el), [])
  const ideaRef = useCallback((el: HTMLElement | null) => valsRef.current?.ideaRef(el), [])
  const listRef = useCallback((el: HTMLElement | null) => valsRef.current?.listRef(el), [])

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
  const inStreet = !!vals && (vals.isDive || vals.isStreet)
  // No label in List view: the list's own title already says the area and occasion (owner, 29 Dec 2026).
  const step = inStreet ? (vals.isList ? '' : vals.stepLabel) : STEP_LABELS[pathname]
  const rise = reduce ? 'animate-[fade-in_.6s_both]' : 'animate-[rise_.9s_cubic-bezier(.2,.8,.2,1)_both]'
  const streetShown = street?.scene === 'street'
  // Phones (List view only): the top scrolls away with the list and the controls sit in a pill at the bottom
  // (owner, 22 Dec 2026), so the pinned header and logo step aside.
  const phoneList = listPage && !!street?.listOnly && !!vals?.isList
  const logoClass = `absolute top-[26px] left-[3.5vw] z-30 text-[clamp(34px,3.4vw,52px)] leading-none ${hand} [text-shadow:0_1px_12px_rgba(0,0,0,0.5)]`

  return (
    <div
      ref={root}
      tabIndex={onStreet ? 0 : undefined}
      onKeyDown={(e) => valsRef.current?.onKey(e)}
      aria-label={onStreet ? 'iknowaplace. Choose an occasion, then a neighbourhood, then walk its street.' : undefined}
      className="fixed inset-0 overflow-hidden bg-navy font-[family-name:var(--font-hanken)] text-cream outline-none"
    >
      <canvas
        ref={canvasEl}
        role="img"
        aria-label={vals?.sceneLabel ?? 'London at night, seen from above.'}
        onWheel={(e) => valsRef.current?.onWheel(e)}
        onPointerDown={(e) => valsRef.current?.onDown(e)}
        onPointerMove={(e) => valsRef.current?.onMove(e)}
        onPointerUp={(e) => valsRef.current?.onUp(e)}
        onPointerLeave={() => valsRef.current?.onLeave()}
        className="absolute inset-0 block size-full cursor-grab touch-none"
      />
      <div
        ref={mapEl}
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden bg-navy"
        style={{ visibility: streetShown ? 'hidden' : 'visible' }}
      />
      <div ref={fadeEl} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#05070d] opacity-0" />
      <div ref={irisEl} aria-hidden="true" className="pointer-events-none invisible absolute inset-0" />
      {/* The List view covers the street, which stops drawing meanwhile. */}
      {vals?.isList && <div aria-hidden="true" className="absolute inset-0 bg-navy" />}

      {!onFilm && (
        <div className={`absolute inset-0 flex flex-col ${listPage ? 'hud' : ''}`}>
          <header hidden={phoneList} className="grid min-h-20 grid-cols-[1fr_auto_1fr] items-start gap-4 px-[3.5vw] pt-[26px] max-sm:grid-cols-[1fr_auto]">
            {/* The logo's place; the logo itself is drawn below so it never moves. */}
            <span />
            {/* The middle column stays (empty on Saved), so the controls keep to the right. */}
            {!step && <span />}
            {/* On narrower laptops a long label takes two lines, so it never crowds the logo or the controls. */}
            {step && (
              <p
                key={step}
                className={`pt-2 text-center text-balance max-[1350px]:max-w-[370px] text-[11px] leading-[1.9] font-bold tracking-[0.2em] text-mist uppercase max-sm:col-span-2 max-sm:row-start-2 max-sm:pt-[18px] max-sm:text-left ${rise}`}
              >
                {/* Each part stays whole, so a line can only break after a dot. */}
                {step.split(' · ').map((part, i, parts) => (
                  <Fragment key={part}>
                    <span className="whitespace-nowrap">{i < parts.length - 1 ? `${part} ·` : part}</span>{' '}
                  </Fragment>
                ))}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-end gap-3 justify-self-end max-sm:col-start-2 max-sm:row-start-1">
              <Link
                to="/saved"
                className={`pointer-events-auto flex items-center gap-2 py-2.5 text-[10.5px] font-bold tracking-[0.18em] uppercase hover:text-coral focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-coral ${rise}`}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="#FF5A36" aria-hidden="true">
                  <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
                </svg>
                Saved ({savedCount})
              </Link>
              {vals && <StreetHeaderControls vals={vals} />}
            </div>
          </header>
          <main id="main" className={`relative min-h-0 flex-1 ${listPage ? 'overflow-hidden' : 'overflow-y-auto'}`}>
            <Outlet context={{ map, street, dive } satisfies JourneyContext} />
            {vals && listPage && <StreetMain vals={vals} listRef={listRef} phone={phoneList} savedCount={savedCount} />}
            {vals?.isDive && (
              <div className="pointer-events-none absolute inset-0 flex flex-col">
                <DiveTitle vals={vals} />
              </div>
            )}
          </main>
        </div>
      )}
      <div ref={labelsEl} className="pointer-events-none absolute inset-0 z-10" />

      {vals && !onFilm && <StreetOverlays vals={vals} selRef={selRef} ideaRef={ideaRef} phone={!!street?.listOnly} />}

      {filmShown && (
        <div
          inert={leaving || noticeOpen}
          className="absolute inset-0 transition-opacity ease-[cubic-bezier(.4,0,.2,1)]"
          style={{ opacity: leaving ? 0 : 1, transitionDuration: `${dissolveMs}ms` }}
        >
          <Entry onLeave={leaveFilm} hold={noticeOpen} />
        </div>
      )}

      {showLogo &&
        !phoneList &&
        (vals && !filmShown ? (
          // The logo opens "The idea" (the About section).
          <a href="#the-idea" onClick={(e) => vals.openIdea(e)} aria-label="iknowaplace: the idea" className={`${logoClass} text-cream no-underline hover:text-coral focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-coral`}>
            iknowaplace
          </a>
        ) : (
          <p aria-hidden={filmShown} className={`pointer-events-none ${logoClass}`}>
            iknowaplace
          </p>
        ))}

      {noticeOpen && <PhoneNotice onClose={() => setNoticeOpen(false)} />}
      {photoNoteOpen && !noticeOpen && <PhotoNotice onClose={() => setPhotoNoteOpen(false)} />}
    </div>
  )
}
