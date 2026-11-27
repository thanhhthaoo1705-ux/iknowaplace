import { Link, useLocation, useParams } from 'react-router'
import CandleGlow from '../components/CandleGlow'
import SaveButton from '../components/SaveButton'
import SourceLabel from '../components/SourceLabel'
import { chip, primaryButton, secondaryButton, textLink } from '../components/styles'
import { places } from '../data/places'
import type { Place } from '../data/types'
import { OCCASION_LABELS, PLACE_TYPE_LABELS } from '../data/vocabulary'
import { lastSearchParams } from '../state/history'
import NotFound from './NotFound'

/** Where "Back" goes: the list you came from, else your last search, else the start. */
function backLink(from: unknown): string {
  if (typeof from === 'string' && from.startsWith('/')) return from
  const last = lastSearchParams()
  return last ? `/results?${last}` : '/occasion'
}

/** "Wine bar · ££" or "Restaurant · Modern European · £££" (bars skip the cuisine "Bar"). */
function typeLine(place: Place): string {
  const cuisine = place.cuisineGroup === 'Bar' ? undefined : (place.cuisineLabel ?? place.cuisineGroup)
  return [PLACE_TYPE_LABELS[place.placeType], cuisine, place.priceBand].filter(Boolean).join(' · ')
}

export default function Detail() {
  const { id } = useParams()
  const location = useLocation()
  const place = places.find((p) => p.id === id)
  if (!place) return <NotFound />

  const state = location.state as { from?: unknown } | null
  const zones = [place.zone, place.alsoInZone].filter(Boolean).join(' / ')

  return (
    <article className="space-y-6">
      <Link to={backLink(state?.from)} className={`text-sm ${textLink}`}>
        ← Back
      </Link>

      <CandleGlow className="aspect-[16/9] w-full rounded-2xl" />

      <header className="space-y-2">
        <SourceLabel source={place.source} />
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-3xl font-semibold">{place.name}</h1>
          <SaveButton id={place.id} name={place.name} />
        </div>
        <p className="opacity-80">
          {place.neighbourhood} · {zones} London
        </p>
        <p className="opacity-80">{typeLine(place)}</p>
      </header>

      {place.shortDescription && (
        <section className="space-y-2">
          <h2 className="text-xl font-medium">Why it's on the list</h2>
          <p className="max-w-prose text-lg">{place.shortDescription}</p>
        </section>
      )}

      <section className="space-y-2">
        <h2 className="text-xl font-medium">Good for</h2>
        <ul className="flex flex-wrap gap-2">
          {place.occasions.map((o) => (
            <li key={o} className={chip()}>
              {OCCASION_LABELS[o]}
            </li>
          ))}
        </ul>
      </section>

      <Links place={place} />
    </article>
  )
}

// Outbound links only, with honest labels. They open the place's own site in a new tab.
function Links({ place }: { place: Place }) {
  const newTab = { target: '_blank', rel: 'noopener noreferrer' } as const
  const hint = <span className="sr-only"> (opens in a new tab)</span>
  return (
    <div className="flex flex-wrap gap-3">
      {place.bookingUrl && (
        <a href={place.bookingUrl} {...newTab} className={primaryButton}>
          Book a table on their site ↗{hint}
        </a>
      )}
      {place.websiteUrl && place.websiteUrl !== place.bookingUrl && (
        <a href={place.websiteUrl} {...newTab} className={place.bookingUrl ? secondaryButton : primaryButton}>
          Visit website ↗{hint}
        </a>
      )}
    </div>
  )
}
