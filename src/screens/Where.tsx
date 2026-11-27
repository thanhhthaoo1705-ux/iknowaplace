import { Link, Navigate, useSearchParams } from 'react-router'
import { chip, primaryButton, textLink } from '../components/styles'
import { places } from '../data/places'
import { OCCASION_LABELS, ZONES } from '../data/vocabulary'
import { ANYWHERE, NO_FILTERS, type Area } from '../listing/listing'
import { paramsToQuery, resultsPath, slug } from '../listing/url'
import { whereChoices } from '../listing/where'

// Two steps: pick a zone first, then (if it has any) its neighbourhoods appear below.
// The open zone is kept in the web address (?zone=central), so refresh keeps it.
export default function Where() {
  const [params] = useSearchParams()
  const { occasion } = paramsToQuery(params)
  if (!occasion) return <Navigate to="/occasion" replace />

  const choices = whereChoices(places, occasion)
  const openZone = choices.zones.find((z) => slug(z.zone) === params.get('zone'))
  const linkTo = (area: Area) => resultsPath({ occasion, area, filters: NO_FILTERS })
  const zoneLink = (zone: (typeof ZONES)[number]) => `/where?occasion=${occasion}&zone=${slug(zone)}`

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

      <nav aria-label="Zones" className="space-y-3">
        <h2 className="text-xl font-medium">Or pick a part of London</h2>
        <ul className="flex flex-wrap gap-2">
          {choices.zones.map((z) => {
            const open = z.zone === openZone?.zone
            // A zone without neighbourhood chips has nothing more to choose: go straight to results.
            const to = z.neighbourhoods.length > 0 ? zoneLink(z.zone) : linkTo({ kind: 'zone', zone: z.zone })
            return (
              <li key={z.zone}>
                <Link to={to} replace className={chip(open)} aria-current={open ? 'true' : undefined}>
                  {z.zone} · {z.count}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {openZone && (
        <section aria-labelledby="open-zone" className="space-y-3">
          <h2 id="open-zone" className="text-xl font-medium">
            Where in {openZone.zone}?
          </h2>
          <ul className="flex flex-wrap gap-2">
            <li>
              <Link to={linkTo({ kind: 'zone', zone: openZone.zone })} className={chip()}>
                All of {openZone.zone} · {openZone.count}
              </Link>
            </li>
            {openZone.neighbourhoods.map((n) => (
              <li key={n.neighbourhood}>
                <Link to={linkTo({ kind: 'neighbourhood', neighbourhood: n.neighbourhood })} className={chip()}>
                  {n.neighbourhood} · {n.count}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  )
}
