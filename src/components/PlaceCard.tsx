import { Link, useLocation } from 'react-router'
import type { Place } from '../data/types'
import CandleGlow from './CandleGlow'
import { placeMeta } from './format'
import SaveButton from './SaveButton'
import SourceLabel from './SourceLabel'

// One place in the results or Saved list. The whole card opens the detail page;
// the ♡ sits on top as its own button.
type PlaceCardProps = {
  place: Place
  onSaveToggle?: (wasSaved: boolean) => void
}

export default function PlaceCard({ place, onSaveToggle }: PlaceCardProps) {
  const location = useLocation()
  return (
    <article className="relative flex flex-col overflow-hidden rounded-2xl border border-parchment/15 focus-within:border-ember hover:border-ember/60">
      <CandleGlow className="aspect-[4/3] w-full" />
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
