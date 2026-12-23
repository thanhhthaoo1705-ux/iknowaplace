// "Where to?": the journey's second question, over the night map (drawn by the journey stage), which glides
// closer when it opens. A panel lists Anywhere in London and the zones with places for the occasion, each with
// its top neighbourhoods; the zones are also labelled on the map. Pointing at one (in the panel or on the map)
// colours it coral and lights a glow under it on the map. Choosing one zooms the map into it, with its name
// large in italics (drawn by the stage), then drops down into that area's 3D street.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useOutletContext, useSearchParams } from 'react-router'
import { places } from '../data/places'
import { OCCASION_LABELS, type Zone } from '../data/vocabulary'
import { usePrefersReducedMotion } from '../entry/motion'
import type { JourneyContext } from '../journey/JourneyStage'
import { ANYWHERE_POINT, ZONE_POINTS } from '../journey/mapView'
import type { AreaKey } from '../journey/nightMap'
import { ANYWHERE, type Area } from '../listing/listing'
import { areaLabel, paramsToQuery } from '../listing/url'
import { whereChoices, zoneTeaser } from '../listing/where'

interface Choice {
  key: AreaKey
  title: string
  teaser: string
  area: Area
  point: readonly [number, number]
}

export default function WhereTo() {
  const { map, dive } = useOutletContext<JourneyContext>()
  const [params] = useSearchParams()
  const reduce = usePrefersReducedMotion()
  const { occasion } = paramsToQuery(params)
  const [hover, setHover] = useState<AreaKey | null>(null)
  const [chosen, setChosen] = useState<Choice | null>(null)
  const panel = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  const choices = useMemo<Choice[]>(() => {
    if (!occasion) return []
    const zones = whereChoices(places, occasion).zones.map(({ zone }) => ({
      key: zone,
      title: areaLabel({ kind: 'zone', zone }),
      teaser: zoneTeaser(places, zone, occasion),
      area: { kind: 'zone', zone } as Area,
      point: ZONE_POINTS[zone],
    }))
    return [
      { key: '*', title: areaLabel(ANYWHERE), teaser: 'the whole city', area: ANYWHERE, point: ANYWHERE_POINT },
      ...zones,
    ]
  }, [occasion])

  const pick = (choice: Choice) => {
    if (chosen || !occasion) return
    setChosen(choice)
    setHover(null)
    dive(choice.area, choice.point, occasion)
  }
  const pickRef = useRef(pick)
  useEffect(() => {
    pickRef.current = pick
  })

  // The zone labels on the map: same choices, same hover.
  useEffect(() => {
    if (!map) return
    map.setLabels(
      choices
        .filter((c) => c.key !== '*')
        .map((c) => ({ zone: c.key as Zone, title: c.title, sub: c.teaser })),
    )
    map.setHandlers({
      onHover: setHover,
      onPick: (zone) => {
        const c = choices.find((x) => x.key === zone)
        if (c) pickRef.current(c)
      },
    })
    map.setPanel(panel.current)
    return () => {
      map.setLabels([])
      map.setHandlers()
      map.setPanel(null)
      map.setHover(null)
    }
  }, [map, choices])
  useEffect(() => map?.setHover(hover), [map, hover])

  // Keyboard and screen-reader focus moves to the question when it appears.
  useEffect(() => heading.current?.focus({ preventScroll: true }), [])

  if (!occasion) return <Navigate to="/occasion" replace />

  const rise = reduce ? 'animate-[fade-in_.6s_both]' : 'animate-[rise_.9s_cubic-bezier(.2,.8,.2,1)_both]'

  return (
    <div className="flex h-full min-h-0 px-[3.5vw] pt-[18px]">
      {/* The panel fades away when an area is chosen (the wrapper fades; the panel itself rises in). */}
      <div
        inert={chosen !== null}
        className={`w-[min(380px,100%)] self-start transition-opacity duration-500 ${chosen ? 'opacity-0' : ''}`}
      >
      <div
        ref={panel}
        className={`flex max-h-[calc(100dvh-170px)] w-full flex-col gap-1.5 overflow-auto border border-mist/15 bg-navy/60 px-[22px] pt-[18px] pb-[22px] backdrop-blur-[8px] ${rise}`}
      >
        <Link
          to="/occasion"
          className="self-start py-2 text-xs font-bold tracking-[0.16em] text-mist uppercase hover:text-coral focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-coral"
        >
          ← {OCCASION_LABELS[occasion]}
        </Link>
        <h1
          ref={heading}
          tabIndex={-1}
          className="m-0 font-[family-name:var(--font-bodoni)] text-[46px] leading-none max-sm:text-[35px] font-normal outline-none"
        >
          Where <em>to?</em>
        </h1>
        <ul>
          {choices.map((c) => (
            <li key={c.key}>
              <button
                type="button"
                onClick={() => pick(c)}
                onMouseEnter={() => setHover(c.key)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(c.key)}
                onBlur={() => setHover(null)}
                className="group flex w-full flex-col items-start gap-1 border-b border-mist/15 py-3 text-left focus-visible:outline-none"
              >
                <span
                  className={`font-[family-name:var(--font-bodoni)] text-[30px] leading-[1.05] max-sm:text-[23px] transition-colors group-focus-visible:italic ${
                    hover === c.key ? 'text-coral' : 'text-cream'
                  }`}
                >
                  {c.title}
                </span>
                <span className="text-[10px] font-bold tracking-[0.18em] text-[#8C96AB] uppercase">{c.teaser}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      </div>

    </div>
  )
}
