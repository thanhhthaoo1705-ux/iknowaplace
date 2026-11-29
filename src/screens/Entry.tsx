import { useRef, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router'
import { primaryButton } from '../components/styles'
import { places } from '../data/places'
import { ease, segment, usePrefersReducedMotion, useScrollProgress } from '../entry/scroll'

// The entry: "lighting the candle". A pinned scene plays as the visitor scrolls through
// about four screens: a flame, then the glow spreading as the lines appear, then the
// invitation. "Find a place" stays visible throughout, so no one has to scroll.
// With reduced motion, the same words appear as a calm still page.

const LINES = ['Low light.', 'Close tables.', 'A room that makes you lean in.']

export default function Entry() {
  const reduced = usePrefersReducedMotion()
  return reduced ? <StillEntry /> : <ScrollEntry />
}

function Flame({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 40 80" aria-hidden="true" className="h-20 w-10 motion-safe:animate-[flicker_2.4s_ease-in-out_infinite]" style={style}>
      <defs>
        <radialGradient id="flame" cx="50%" cy="70%" r="60%">
          <stop offset="0%" stopColor="#fff4d6" />
          <stop offset="45%" stopColor="#f4b860" />
          <stop offset="100%" stopColor="#c8641e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M20 4 C30 22 36 34 36 48 A16 16 0 0 1 4 48 C4 34 10 22 20 4 Z" fill="url(#flame)" />
      <rect x="18.5" y="60" width="3" height="14" rx="1.5" fill="#efe6d8" opacity="0.5" />
    </svg>
  )
}

const display = 'font-[family-name:var(--font-display)] tracking-tight'

function Closing({ children }: { children?: ReactNode }) {
  return (
    <p className="max-w-md text-lg opacity-85">
      <span className="text-ember">{places.length} candlelit places</span> across London. Every one chosen for how it
      feels after dark.
      {children}
    </p>
  )
}

function ScrollEntry() {
  const section = useRef<HTMLElement>(null)
  const p = useScrollProgress(section)

  // Each element's moment on stage, as a slice of the scroll.
  const glow = 0.25 + ease(segment(p, 0.05, 0.85)) * 3.5
  const title = ease(segment(p, 0, 0.12))
  const lines = LINES.map((_, i) => ease(segment(p, 0.18 + i * 0.13, 0.28 + i * 0.13)))
  const linesFade = 1 - ease(segment(p, 0.62, 0.7))
  const closing = ease(segment(p, 0.68, 0.8))

  const rise = (t: number): CSSProperties => ({ opacity: t, transform: `translateY(${(1 - t) * 16}px)` })

  return (
    // Full width (edge to edge), escaping the page's side padding, so the glow is never clipped.
    <section ref={section} className="relative left-1/2 h-[400dvh] w-screen -translate-x-1/2" aria-label="Welcome">
      <div className="sticky top-0 flex h-dvh flex-col items-center justify-center gap-8 overflow-hidden text-center">
        {/* The spreading candle glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[38%] left-1/2 size-[60vmin] rounded-full"
          style={{
            // Centred on the flame, so the light seems to come from the candle.
            transform: `translate(-50%, -50%) scale(${glow})`,
            background: 'radial-gradient(circle, rgba(244,184,96,0.45) 0%, rgba(244,184,96,0.12) 40%, rgba(26,20,16,0) 70%)',
          }}
        />

        <Flame style={{ opacity: 0.4 + title * 0.6 }} />

        <h1 className={`relative text-5xl sm:text-7xl ${display}`} style={{ opacity: 0.55 + title * 0.45 }}>
          I know a place.
        </h1>

        <div className="relative grid min-h-28 place-items-center">
          <ul className="col-start-1 row-start-1 space-y-2 text-2xl sm:text-3xl" style={{ opacity: linesFade }}>
            {LINES.map((line, i) => (
              <li key={line} className={display} style={rise(lines[i])}>
                {line}
              </li>
            ))}
          </ul>
          <div className="col-start-1 row-start-1 flex justify-center" style={rise(closing)} aria-hidden={closing === 0}>
            <Closing />
          </div>
        </div>

        <div className="relative flex flex-col items-center gap-3">
          <Link to="/occasion" className={`${primaryButton} text-lg`}>
            Find a place
          </Link>
          <p className="text-sm opacity-60" style={{ opacity: 0.6 * (1 - segment(p, 0, 0.08)) }} aria-hidden="true">
            or scroll ↓
          </p>
        </div>
      </div>
    </section>
  )
}

function StillEntry() {
  return (
    <section className="relative flex min-h-[70dvh] flex-col items-center justify-center gap-8 text-center" aria-label="Welcome">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 size-[90vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(244,184,96,0.35) 0%, rgba(244,184,96,0.08) 45%, rgba(26,20,16,0) 70%)' }}
      />
      <Flame />
      <h1 className={`relative text-5xl sm:text-7xl ${display}`}>I know a place.</h1>
      <ul className="relative space-y-1 text-2xl">
        {LINES.map((line) => (
          <li key={line} className={display}>
            {line}
          </li>
        ))}
      </ul>
      <div className="relative">
        <Closing />
      </div>
      <Link to="/occasion" className={`relative ${primaryButton} text-lg`}>
        Find a place
      </Link>
    </section>
  )
}
