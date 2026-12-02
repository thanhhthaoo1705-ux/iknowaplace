// The words and buttons laid over the entry film: the logo, "Skip to places", the
// "Scroll ↓" hint and the ending ("Find a place"). Shared by the desktop, phone and still versions.
import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router'

export const END_LINE = 'Candlelit tables in London, picked by someone who lives for a good vibe.'

/** The handwritten logo font (La Belle Aurore). */
export const hand = 'font-[family-name:var(--font-hand)]'

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember'

/** Logo top-left (optional) and the always-visible skip link top-right. */
export function TopBar({ showLogo = true }: { showLogo?: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-4 p-4 sm:p-6">
      {showLogo ? (
        <p className={`${hand} text-2xl text-parchment drop-shadow-[0_1px_6px_rgba(0,0,0,0.7)] sm:text-3xl`}>
          iknowaplace
        </p>
      ) : (
        <span />
      )}
      <Link
        to="/occasion"
        className={`pointer-events-auto rounded-full bg-night/55 px-4 py-2 text-sm text-parchment backdrop-blur-sm hover:text-ember ${focus}`}
      >
        Skip to places →
      </Link>
    </div>
  )
}

/** A small "Scroll ↓", shown until the ending. Clicking it does the same as scrolling. */
export function ScrollHint({ visible, onClick }: { visible: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={`absolute bottom-6 left-1/2 z-20 -translate-x-1/2 rounded-full bg-night/55 px-4 py-2 text-sm text-parchment backdrop-blur-sm transition-opacity duration-500 ${focus} ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <span className="inline-block motion-safe:animate-[nudge_1.8s_ease-in-out_infinite]">Scroll ↓</span>
    </button>
  )
}

/** The film's shape (1280 × 720). */
const FILM_RATIO = 16 / 9

/** Where the Find a place button sits on the film's last frame: the gap between the two napkins. */
const BUTTON_SPOT = { left: '50%', top: '55.7%' }

/**
 * A box exactly over the visible video picture, so things placed inside it (in percentages
 * of the picture) stay on the same spot of the drawing whatever the window's shape.
 * `cover` matches a video that fills the screen; `contain` a letterboxed one.
 */
function FilmFrame({ fit, children }: { fit: 'cover' | 'contain'; children: ReactNode }) {
  const width = `${fit === 'cover' ? 'max' : 'min'}(100vw, ${FILM_RATIO * 100}dvh)`
  return (
    <div
      className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
      style={{ width, aspectRatio: `${FILM_RATIO}` }}
    >
      {children}
    </div>
  )
}

/** Button height in pixels (py-4 + text-lg), used to centre the button itself on its spot. */
const BUTTON_HEIGHT = 60

/** The main call to action: larger than other buttons, with a warm candle glow that gently breathes. */
const findButton = (
  <Link
    to="/occasion"
    className={`pointer-events-auto inline-flex h-[60px] items-center rounded-full bg-ember px-9 text-lg font-semibold whitespace-nowrap text-night shadow-[0_8px_24px_rgba(0,0,0,0.55),0_0_28px_6px_rgba(244,184,96,0.55)] ring-2 ring-night/40 transition-transform hover:scale-105 motion-safe:animate-[glow_2.6s_ease-in-out_infinite] ${focus}`}
  >
    Find a place
  </Link>
)

/** The end line, on a soft dark backing so it reads over the napkin and tablecloth. */
const endLine = (
  <p className="max-w-[min(36rem,calc(100vw-2rem))] rounded-2xl bg-black/55 px-5 py-2.5 text-center font-[family-name:var(--font-display)] text-lg tracking-tight text-parchment backdrop-blur-[3px] sm:text-xl">
    {/* Two even lines on wider screens; phones wrap naturally. */}
    Candlelit tables in London,
    <br className="hidden sm:inline" /> picked by someone who lives for a good vibe.
  </p>
)

const group = 'flex w-max flex-col items-center gap-3'

/**
 * The ending: Find a place, immediately followed by the end line. `reveal` runs 0 → 1; while
 * hidden it can't be clicked or reached by keyboard. `animate` adds a soft fade.
 * With `fit` (the film), the button is centred between the two napkins on the last frame,
 * with the line just below; without it (the still), the pair sits near the bottom.
 */
export function Ending({
  reveal,
  animate = false,
  fit,
}: {
  reveal: number
  animate?: boolean
  fit?: 'cover' | 'contain'
}) {
  const style: CSSProperties = { opacity: reveal, transform: `translateY(${(1 - reveal) * 12}px)` }
  const fade = animate ? 'transition-[opacity,transform] duration-1000 ease-out' : ''

  if (!fit) {
    return (
      <div
        inert={reveal === 0}
        style={style}
        className={`absolute inset-x-0 bottom-0 z-10 ${group} bg-gradient-to-t from-black/70 to-transparent px-4 pt-24 pb-10 ${fade}`}
      >
        {findButton}
        {endLine}
      </div>
    )
  }
  return (
    <div inert={reveal === 0} style={style} className={`absolute inset-0 z-10 ${fade}`}>
      <FilmFrame fit={fit}>
        {/* Anchored so the button's centre (not the pair's) lands on the spot. */}
        <div
          className={`absolute ${group}`}
          style={{ ...BUTTON_SPOT, transform: `translate(-50%, -${BUTTON_HEIGHT / 2}px)` }}
        >
          {findButton}
          {endLine}
        </div>
      </FilmFrame>
    </div>
  )
}

/** What the film shows, for screen readers (the videos themselves are decorative). */
export function FilmDescription() {
  return (
    <>
      <h1 className="sr-only">iknowaplace: {END_LINE}</h1>
      <p className="sr-only">
        A short illustrated film: a letter arrives at a London townhouse, opens into a pop-up paper street, and leads to
        a candlelit table for two.
      </p>
    </>
  )
}
