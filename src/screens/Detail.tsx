import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import GooglePhotoView from '../components/GooglePhoto'
import LiveDetails from '../components/LiveDetails'
import { BookCover, QuoteCard } from '../components/QuoteCard'
import SaveButton from '../components/SaveButton'
import SourceLabel from '../components/SourceLabel'
import CandleGlow from '../components/CandleGlow'
import { chip, primaryButton, secondaryButton, textLink } from '../components/styles'
import { places } from '../data/places'
import type { Place } from '../data/types'
import { OCCASION_LABELS, PLACE_TYPE_LABELS } from '../data/vocabulary'
import { placeDetails, type GooglePhoto, type PlaceDetails } from '../google/places'
import { useInView } from '../google/useInView'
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

/**
 * How many Google photos a place shows in total (docs/PRODUCT.md): the large one, which is the
 * card's photo reused, plus 3 more that load when scrolled to. The quote card comes on top.
 */
const DETAIL_PHOTOS = 4

/** Live photos, hours and rating: undefined while loading, null if Google can't answer. */
function useDetails(placeId: string | undefined): PlaceDetails | null | undefined {
  const [state, setState] = useState<{ id?: string; details: PlaceDetails | null }>()
  useEffect(() => {
    if (!placeId) return
    let current = true
    placeDetails(placeId).then((d) => current && setState({ id: placeId, details: d ?? null }))
    return () => {
      current = false
    }
  }, [placeId])
  if (!placeId) return null
  return state?.id === placeId ? state.details : undefined
}

export default function Detail() {
  const { id } = useParams()
  const location = useLocation()
  const place = places.find((p) => p.id === id)
  const details = useDetails(place?.googlePlaceId)
  if (!place) return <NotFound />
  const photos = details?.photos.slice(0, DETAIL_PHOTOS) ?? []
  // undefined while loading (candle glow); null when there's no photo (the book cover)
  const hero = details === undefined ? undefined : (photos[0] ?? null)

  const state = location.state as { from?: unknown } | null
  const zones = [place.zone, place.alsoInZone].filter(Boolean).join(' / ')

  return (
    <article className="space-y-6">
      <Link to={backLink(state?.from)} className={`text-sm ${textLink}`}>
        ← Back
      </Link>

      <GooglePhotoView
        photo={hero}
        alt={`Inside ${place.name}`}
        className="aspect-[16/9] w-full rounded-2xl"
        fallback={<BookCover name={place.name} neighbourhood={place.neighbourhood} className="h-full w-full" />}
      />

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

      <LiveDetails details={details} websiteUrl={place.websiteUrl} />

      {photos.length > 1 && <MorePhotos key={place.id} photos={photos.slice(1)} placeName={place.name} />}

      {/* The blind-date note comes after the photos, just before the way to book. */}
      {place.shortDescription && <QuoteCard text={place.shortDescription} />}

      <Links place={place} />
    </article>
  )
}

/**
 * Photos 2–4, loaded only when the visitor scrolls to them, so a quick look at a place
 * uses just the (already loaded) large photo.
 */
function MorePhotos({ photos, placeName }: { photos: GooglePhoto[]; placeName: string }) {
  const ref = useRef<HTMLUListElement>(null)
  const visible = useInView(ref, '100px')
  return (
    <section className="space-y-2">
      <h2 className="text-xl font-medium">More photos</h2>
      <ul ref={ref} className="grid grid-cols-2 gap-2">
        {photos.map((photo, i) => {
          // With an odd number, the last photo runs the full width so the grid has no gap.
          const wide = photos.length % 2 === 1 && i === photos.length - 1
          const shape = wide ? 'aspect-[16/9]' : 'aspect-square'
          return (
            <li key={photo.name} className={wide ? 'col-span-2' : ''}>
              {visible ? (
                <GooglePhotoView photo={photo} alt={`${placeName}, photo ${i + 2}`} className={`${shape} w-full rounded-xl`} />
              ) : (
                <CandleGlow className={`${shape} w-full rounded-xl`} />
              )}
            </li>
          )
        })}
      </ul>
    </section>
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
