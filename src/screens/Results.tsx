import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import FilterBar from '../components/FilterBar'
import PlaceCard from '../components/PlaceCard'
import { secondaryButton, textLink } from '../components/styles'
import { places } from '../data/places'
import { OCCASION_LABELS } from '../data/vocabulary'
import {
  filterOptions,
  listPlaces,
  looseningOptions,
  newShuffleSeed,
  type Filters,
  type LooseningKind,
  type Query,
} from '../listing/listing'
import { areaLabel, paramsToQuery, queryToParams } from '../listing/url'
import { rememberSearch } from '../state/history'

const LOOSEN_LABELS: Record<LooseningKind, string> = {
  picks: 'Not only Insider’s picks',
  price: 'Any price',
  cuisine: 'Any cuisine',
  type: 'Any type',
  area: 'Anywhere in London',
  occasion: 'Any occasion',
}

export default function Results() {
  const [params, setParams] = useSearchParams()
  const query = paramsToQuery(params)
  // Each visit gets its own shuffled order. The seed is kept in this page's history entry,
  // so Back from a place, a refresh or a filter change keeps the same order.
  const location = useLocation()
  const savedSeed = (location.state as { shuffle?: number } | null)?.shuffle
  const [seed] = useState(() => savedSeed ?? newShuffleSeed())
  const results = listPlaces(places, query, seed)
  const options = filterOptions(places, query)

  const search = params.toString()
  useEffect(() => {
    rememberSearch(paramsToQuery(new URLSearchParams(search)))
  }, [search])

  // Filter changes replace the history entry, so Back returns to the previous screen
  // rather than undoing filters one tap at a time.
  const setQuery = (next: Query) => setParams(queryToParams(next), { replace: true, state: { shuffle: seed } })

  useEffect(() => {
    if (savedSeed !== seed) setParams(params, { replace: true, state: { shuffle: seed } })
  }, [savedSeed, seed, params, setParams])
  const setFilters = (filters: Filters) => setQuery({ ...query, filters })

  const occasionLabel = query.occasion ? OCCASION_LABELS[query.occasion] : 'Any occasion'
  const occasionParams = new URLSearchParams(params)
  occasionParams.set('return', 'results')
  const changeOccasion = `/occasion?${occasionParams}`
  const changeArea = query.occasion ? `/where?occasion=${query.occasion}` : '/occasion'

  return (
    <section className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-3xl font-semibold">
          {occasionLabel} · {areaLabel(query.area)}
        </h1>
        <p className="flex gap-4 text-sm">
          <Link to={changeOccasion} className={textLink}>
            Change occasion
          </Link>
          <Link to={changeArea} className={textLink}>
            Change area
          </Link>
        </p>
      </header>

      <FilterBar options={options} filters={query.filters} onChange={setFilters} />

      {/* No visible count (owner: counts appear only in the filter). Screen readers still hear that the list changed. */}
      <p aria-live="polite" className="sr-only">
        {results.length > 0 ? 'List updated' : ''}
      </p>

      {results.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((place) => (
            <li key={place.id} className="flex">
              <PlaceCard place={place} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState query={query} onLoosen={setQuery} />
      )}
    </section>
  )
}

function EmptyState({ query, onLoosen }: { query: Query; onLoosen: (q: Query) => void }) {
  const options = looseningOptions(places, query)
  return (
    <div className="space-y-4 rounded-2xl border border-parchment/15 p-6">
      <p>Nothing matches all of that just yet. Try loosening one thing:</p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button key={o.kind} type="button" className={secondaryButton} onClick={() => onLoosen(o.query)}>
            {LOOSEN_LABELS[o.kind]}
          </button>
        ))}
      </div>
    </div>
  )
}
