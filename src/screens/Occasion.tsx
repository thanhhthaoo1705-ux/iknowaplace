import { Link, useSearchParams } from 'react-router'
import { bigOption } from '../components/styles'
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
  // Coming from "Change" on the results page: keep the area and go straight back.
  const returnToResults = params.get('return') === 'results'
  const current = paramsToQuery(params)

  const target = (occasion: OccasionValue) =>
    returnToResults ? resultsPath({ ...current, occasion }) : `/where?occasion=${occasion}`

  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-semibold">What's the occasion?</h1>
      <ul className="grid gap-3 sm:grid-cols-2">
        {OCCASIONS.map((occasion) => (
          <li key={occasion}>
            <Link
              to={target(occasion)}
              className={`${bigOption} ${current.occasion === occasion ? 'border-ember' : ''}`}
              aria-current={current.occasion === occasion ? 'true' : undefined}
            >
              <span className="block text-xl font-medium">{OCCASION_LABELS[occasion]}</span>
              <span className="block text-sm opacity-75">{HINTS[occasion]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
