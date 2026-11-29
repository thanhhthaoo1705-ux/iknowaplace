import { londonDayIndex, ratingText, splitDay, type PlaceDetails } from '../google/places'
import { textLink } from './styles'

type Props = {
  /** undefined while loading; null when Google couldn't answer. */
  details: PlaceDetails | null | undefined
  websiteUrl?: string
}

/**
 * Opening hours and rating, live from Google and attributed. Never stored, never guessed:
 * if Google can't answer, we say so and point to the venue's own site.
 */
export default function LiveDetails({ details, websiteUrl }: Props) {
  if (details === undefined) {
    return (
      <section aria-busy="true" className="space-y-2">
        <h2 className="text-xl font-medium">Opening hours</h2>
        <p className="opacity-60">Checking today's hours…</p>
      </section>
    )
  }

  if (!details || !details.weekHours) {
    return (
      <section className="space-y-2">
        <h2 className="text-xl font-medium">Opening hours</h2>
        <p className="opacity-80">
          Hours aren't available right now.{' '}
          {websiteUrl && (
            <>
              Check{' '}
              <a href={websiteUrl} target="_blank" rel="noopener noreferrer" className={textLink}>
                their website<span className="sr-only"> (opens in a new tab)</span>
              </a>{' '}
              before you go.
            </>
          )}
        </p>
      </section>
    )
  }

  const today = londonDayIndex()
  const todayLine = splitDay(details.weekHours[today] ?? '')

  return (
    <section className="space-y-3">
      <h2 className="text-xl font-medium">Opening hours</h2>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {details.openNow !== undefined && (
          <span
            className={`rounded-full px-2.5 py-0.5 text-sm font-medium ${
              details.openNow ? 'bg-ember/20 text-ember' : 'bg-parchment/10 text-parchment/80'
            }`}
          >
            {details.openNow ? 'Open now' : 'Closed now'}
          </span>
        )}
        <span>Today: {todayLine.hours}</span>
      </p>

      <details className="group">
        <summary className={`cursor-pointer text-sm ${textLink} w-fit`}>All week</summary>
        <table className="mt-2 text-sm">
          <tbody>
            {details.weekHours.map((line, i) => {
              const { day, hours } = splitDay(line)
              return (
                <tr key={day || i} className={i === today ? 'font-medium text-ember' : 'opacity-85'}>
                  <th scope="row" className="py-0.5 pr-6 text-left font-normal">
                    {day}
                  </th>
                  <td className="py-0.5">{hours}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </details>

      {details.rating !== undefined && (
        <p className="text-sm opacity-85">
          <span aria-hidden="true">★ </span>
          <span className="sr-only">Rated </span>
          {ratingText(details.rating, details.ratingCount)} on{' '}
          {details.mapsUrl ? (
            <a href={details.mapsUrl} target="_blank" rel="noopener noreferrer" className={textLink}>
              Google Maps<span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            'Google Maps'
          )}
        </p>
      )}

      <p className="text-xs opacity-60">Hours and rating via Google Maps. Hours can change, so check with the venue before you go.</p>
    </section>
  )
}
