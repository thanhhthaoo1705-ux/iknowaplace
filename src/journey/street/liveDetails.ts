// A place's live Google details for the street's place panel (photos, hours), kept in memory for the visit.
import { useEffect, useState } from 'react'
import { googleEnabled, londonDayIndex, placeDetails, splitDay, type PlaceDetails } from '../../google/places'

/** A place's photos and hours: undefined while loading, null when Google has nothing for it. */
export function usePlaceDetails(placeId: string): PlaceDetails | null | undefined {
  const [answer, setAnswer] = useState<{ id: string; details: PlaceDetails | null }>()
  useEffect(() => {
    if (!placeId || !googleEnabled) return
    let current = true
    placeDetails(placeId).then((details) => current && setAnswer({ id: placeId, details: details ?? null }))
    return () => {
      current = false
    }
  }, [placeId])
  if (!placeId || !googleEnabled) return null
  return answer?.id === placeId ? answer.details : undefined
}

/** Today's opening hours, e.g. "Friday · 5:00 – 11:00 PM" (London's day). */
export function todaysHours(details: PlaceDetails | null | undefined): string | null {
  const line = details?.weekHours?.[londonDayIndex()]
  if (!line) return null
  const { day, hours } = splitDay(line)
  return hours ? `${day} · ${hours}` : line
}

