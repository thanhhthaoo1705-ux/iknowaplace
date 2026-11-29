import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import type { Place } from '../data/types'
import { cardPhotos, type GooglePhoto as Photo } from '../google/places'
import { useInView } from '../google/useInView'
import { placeMeta } from './format'
import GooglePhoto from './GooglePhoto'
import { BookCover } from './QuoteCard'
import SaveButton from './SaveButton'
import SourceLabel from './SourceLabel'

/**
 * The card's one Google photo, asked for only once the card is near the screen.
 * undefined while waiting; null when there's none (no Google ID, or Google has no photos).
 */
function useCardPhoto(placeId: string | undefined, visible: boolean): Photo | null | undefined {
  const [photo, setPhoto] = useState<Photo | null>()
  useEffect(() => {
    if (!placeId || !visible) return
    let current = true
    cardPhotos(placeId).then((photos) => current && setPhoto(photos[0] ?? null))
    return () => {
      current = false
    }
  }, [placeId, visible])
  return placeId ? photo : null
}

// One place in the results or Saved list. The whole card opens the detail page;
// the ♡ sits on top as its own button.
type PlaceCardProps = {
  place: Place
  onSaveToggle?: (wasSaved: boolean) => void
}

export default function PlaceCard({ place, onSaveToggle }: PlaceCardProps) {
  const location = useLocation()
  const ref = useRef<HTMLElement>(null)
  const photo = useCardPhoto(place.googlePlaceId, useInView(ref))
  return (
    <article
      ref={ref}
      className="relative flex flex-col overflow-hidden rounded-2xl border border-parchment/15 focus-within:border-ember hover:border-ember/60"
    >
      <GooglePhoto
        photo={photo}
        alt=""
        className="aspect-[4/3] w-full"
        fallback={<BookCover name={place.name} neighbourhood={place.neighbourhood} className="h-full w-full" />}
      />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <SourceLabel source={place.source} />
        <h2 className="text-lg font-medium">
          {/* The ::after stretches this link over the whole card. */}
          <Link
            to={`/place/${place.id}`}
            state={{ from: location.pathname + location.search }}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {place.name}
          </Link>
        </h2>
        <p className="text-sm opacity-75">{placeMeta(place)}</p>
        {place.shortDescription && <p className="line-clamp-3 text-sm opacity-90">{place.shortDescription}</p>}
      </div>
      <SaveButton
        id={place.id}
        name={place.name}
        onToggle={onSaveToggle}
        className="absolute top-3 right-3 z-10"
      />
    </article>
  )
}
