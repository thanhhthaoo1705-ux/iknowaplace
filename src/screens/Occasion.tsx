// "What's the occasion?": the journey's first question, over the night map (the map is drawn by the
// journey stage). Five options; tapping one moves on. Look ported from the journey prototype.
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

  return (
    <section className="flex min-h-full flex-col justify-center bg-[linear-gradient(90deg,rgba(10,14,25,.82)_0%,rgba(10,14,25,.35)_48%,rgba(10,14,25,0)_70%)] px-[3.5vw] pt-6 pb-16">
      <h1
        ref={heading}
        tabIndex={-1}
        {...rise(0)}
        className={`mb-[22px] font-[family-name:var(--font-bodoni)] text-[clamp(44px,5.4vw,84px)] leading-none max-sm:text-[33px] font-normal tracking-[-0.01em] outline-none ${rise(0).className}`}
      >
        What's the <em>occasion?</em>
      </h1>
      <ul className="flex flex-col items-start">
        {OCCASIONS.map((occasion, i) => {
          const r = rise(0.25 + i * 0.07)
          const selected = current.occasion === occasion
          return (
            <li key={occasion} className={r.className} style={r.style}>
              <Link
                to={target(occasion)}
                aria-current={selected ? 'true' : undefined}
                className="group flex items-baseline gap-[18px] py-1.5 text-left focus-visible:outline-none max-sm:flex-wrap max-sm:gap-x-3.5 max-sm:gap-y-1"
              >
                <span className="w-[22px] text-[11px] font-bold tracking-[0.18em] text-coral">0{i + 1}</span>
                <span
                  className={`font-[family-name:var(--font-bodoni)] text-[clamp(32px,3.4vw,52px)] leading-[1.1] max-sm:text-[24px] transition-colors group-hover:text-coral group-hover:italic group-focus-visible:text-coral group-focus-visible:italic ${
                    selected ? 'text-coral italic' : ''
                  }`}
                >
                  {OCCASION_LABELS[occasion]}
                </span>
                <span className="text-[15px] text-mist max-sm:basis-full max-sm:pl-9 max-sm:text-[13px]">
                  {HINTS[occasion]}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
