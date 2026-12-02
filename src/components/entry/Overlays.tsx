// The words and buttons laid over the entry film: the logo, "Skip to places", the
// "Scroll ↓" hint and the ending ("Find a place"). Shared by the desktop, phone and still versions.
import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { primaryButton } from '../styles'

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

/** A small "Scroll ↓" that fades in when there's more to see. Clicking it does the same as scrolling. */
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

/**
 * The end line and Find a place button. `reveal` runs 0 → 1; while hidden it can't be
 * clicked or reached by keyboard. `animate` adds a soft fade for versions not driven by scroll.
 */
export function Ending({ reveal, animate = false }: { reveal: number; animate?: boolean }) {
  const style: CSSProperties = {
    opacity: reveal,
    transform: `translateY(${(1 - reveal) * 12}px)`,
  }
  return (
    <div
      inert={reveal === 0}
      style={style}
      className={`absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-4 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-4 pt-24 pb-10 text-center ${
        animate ? 'transition-[opacity,transform] duration-1000 ease-out' : ''
      }`}
    >
      <p className="max-w-xl font-[family-name:var(--font-display)] text-xl tracking-tight text-parchment sm:text-2xl">
        {END_LINE}
      </p>
      <Link to="/occasion" className={`${primaryButton} text-lg`}>
        Find a place
      </Link>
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
