import type { Place } from '../data/types'

// Three cases:
// - the owner's favourites → "Insider's pick" (this wins over "AI-recommended")
// - other places found with AI help → "AI-recommended"
// - every other hand-chosen place → no label
export default function SourceLabel({ place }: { place: Pick<Place, 'source' | 'favourite'> }) {
  if (place.favourite) {
    return (
      <span className="inline-block self-start rounded-full bg-ember/20 px-2 py-0.5 text-xs font-medium text-ember">
        Insider’s pick
      </span>
    )
  }
  if (place.source === 'ai') {
    return (
      <span className="inline-block self-start rounded-full bg-parchment/10 px-2 py-0.5 text-xs font-medium text-parchment/80">
        AI-recommended
      </span>
    )
  }
  return null
}
