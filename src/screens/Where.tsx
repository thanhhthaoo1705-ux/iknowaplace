import { Link, Navigate, useSearchParams } from 'react-router'
import { chip, primaryButton, textLink } from '../components/styles'
import { places } from '../data/places'
import { OCCASION_LABELS } from '../data/vocabulary'
import { ANYWHERE, NO_FILTERS, type Area } from '../listing/listing'
import { paramsToQuery, resultsPath } from '../listing/url'
import { whereChoices } from '../listing/where'

export default function Where() {
  const [params] = useSearchParams()
  const { occasion } = paramsToQuery(params)
  if (!occasion) return <Navigate to="/occasion" replace />

  const choices = whereChoices(places, occasion)
  const linkTo = (area: Area) => resultsPath({ occasion, area, filters: NO_FILTERS })

  return (
    <section className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold">Where?</h1>
        <p className="opacity-80">
          {OCCASION_LABELS[occasion]} ·{' '}
          <Link to="/occasion" className={textLink}>
            Change<span className="sr-only"> occasion</span>
          </Link>
        </p>
      </header>

      <Link to={linkTo(ANYWHERE)} className={primaryButton}>
        Anywhere in London · {choices.anywhereCount}
      </Link>

      {choices.zones.map((z) => (
        <section key={z.zone} aria-labelledby={`zone-${z.zone}`} className="space-y-3">
          <h2 id={`zone-${z.zone}`} className="text-xl font-medium">
            {z.zone}
          </h2>
          <ul className="flex flex-wrap gap-2">
            <li>
              <Link to={linkTo({ kind: 'zone', zone: z.zone })} className={chip()}>
                All of {z.zone} · {z.count}
              </Link>
            </li>
            {z.neighbourhoods.map((n) => (
              <li key={n.neighbourhood}>
                <Link to={linkTo({ kind: 'neighbourhood', neighbourhood: n.neighbourhood })} className={chip()}>
                  {n.neighbourhood} · {n.count}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  )
}
