// "A candlelit table for…" (owner, 29 Dec 2026; was "What's the occasion?"): the journey's
// first question, over the night map (the map is drawn by the journey stage). Five options; tapping one moves on. Look ported from the journey prototype.
import { useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router'
import { usePrefersReducedMotion } from '../entry/motion'
import { OCCASIONS, OCCASION_LABELS, type Occasion as OccasionValue } from '../data/vocabulary'
import { paramsToQuery, resultsPath } from '../listing/url'

const HINTS: Record<OccasionValue, string> = {
  'date-night': 'First date or fiftieth',
  'special-occasion': 'Anniversaries, birthdays, the big ones',
  'friends-night-out': 'A catch-up for two or a table of friends',
  family: 'Dinner with a parent, or the whole family',
  'just-me': 'A table, or a bar seat, for one',
}

export default function Occasion() {
  const [params] = useSearchParams()
  const reduce = usePrefersReducedMotion()
  // Coming from "Change" on the results page: keep the area and go straight back.
  const returnToResults = params.get('return') === 'results'
  const current = paramsToQuery(params)

  // Move keyboard and screen-reader focus to the question when it appears.
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus({ preventScroll: true }), [])

  const target = (occasion: OccasionValue) =>
    returnToResults ? resultsPath({ ...current, occasion }) : `/where?occasion=${occasion}`

  // The question rises into place, then the options one after another (they only fade with reduced motion).
  const rise = (delay: number) => ({
    className: reduce ? 'animate-[fade-in_.6s_both]' : 'animate-[rise_.9s_cubic-bezier(.2,.8,.2,1)_both]',
    style: { animationDelay: `${reduce ? 0 : delay}s` },
  })

  // Same box, sizes and option style as "Where to?", so only the words change between the two questions.
  return (
    <div className="flex h-full min-h-0 px-[3.5vw] pt-[18px]">
      <div
        className={`flex max-h-[calc(100dvh-170px)] w-[min(380px,100%)] flex-col gap-1.5 self-start overflow-auto border border-mist/15 bg-navy/45 px-[22px] pt-[18px] pb-[22px] backdrop-blur-[8px] ${rise(0).className}`}
        style={rise(0).style}
      >
        <h1
          ref={heading}
          tabIndex={-1}
          className="m-0 font-[family-name:var(--font-bodoni)] text-[46px] leading-none font-normal text-balance outline-none max-sm:text-[35px]"
        >
          A <em>candlelit</em> table for…
        </h1>
        {/* What the site is, for first-time visitors. */}
        <p className="m-0 pt-1.5 pb-1 text-[15px] leading-[1.45] text-pretty text-mist max-sm:text-[14px]">London’s candlelit tables, for every kind of evening.</p>
        <ul>
          {OCCASIONS.map((occasion, i) => {
            const r = rise(0.25 + i * 0.07)
            const selected = current.occasion === occasion
            return (
              <li key={occasion} className={r.className} style={r.style}>
                <Link
                  to={target(occasion)}
                  aria-current={selected ? 'true' : undefined}
                  className="group flex w-full flex-col items-start gap-1 border-b border-mist/15 py-3 text-left focus-visible:outline-none"
                >
                  <span
                    className={`font-[family-name:var(--font-bodoni)] text-[30px] leading-[1.05] transition-colors group-hover:text-coral group-focus-visible:text-coral group-focus-visible:italic max-sm:text-[23px] ${
                      selected ? 'text-coral italic' : 'text-cream'
                    }`}
                  >
                    {OCCASION_LABELS[occasion]}
                  </span>
                  <span className="text-[10px] font-bold tracking-[0.18em] text-[#8C96AB] uppercase">{HINTS[occasion]}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
