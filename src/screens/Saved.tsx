import { useState } from 'react'
import { Link } from 'react-router'
import PlaceCard from '../components/PlaceCard'
import { primaryButton, textLink } from '../components/styles'
import { places } from '../data/places'
import type { Place } from '../data/types'
import { undoRemove, useSavedIds } from '../state/saved'

type Removed = { place: Place; index: number }

export default function Saved() {
  const ids = useSavedIds()
  const [removed, setRemoved] = useState<Removed>()
  // Places that have left the list (e.g. closed) are quietly skipped.
  const saved = ids.map((id) => places.find((p) => p.id === id)).filter((p): p is Place => p !== undefined)

  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-semibold">Saved</h1>

      <div aria-live="polite">
        {removed && (
          <p className="flex flex-wrap items-center gap-3 rounded-xl bg-parchment/10 px-4 py-3">
            Removed {removed.place.name}.
            <button
              type="button"
              className={textLink}
              onClick={() => {
                undoRemove(removed.place.id, removed.index)
                setRemoved(undefined)
              }}
            >
              Undo
            </button>
          </p>
        )}
      </div>

      {saved.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {saved.map((place) => (
            <li key={place.id} className="flex">
              <PlaceCard
                place={place}
                onSaveToggle={(wasSaved) => {
                  if (wasSaved) setRemoved({ place, index: ids.indexOf(place.id) })
                }}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="space-y-4">
          <p className="opacity-80">Nothing saved yet. Tap ♡ on any place to keep it here.</p>
          <Link to="/occasion" className={primaryButton}>
            Find a place
          </Link>
        </div>
      )}
    </section>
  )
}
