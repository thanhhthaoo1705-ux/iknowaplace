// A place's live Google photos for the street's place panel, kept in memory for the visit.
// Opening hours aren't shown (owner, 19 Dec 2026: these places are booked ahead, and the booking page
// has the hours), so the panel asks only for the photo list, which is free.
import { useEffect, useState } from 'react'
import { cardPhotos, googleEnabled, type GooglePhoto } from '../../google/places'

/** A place's photos: undefined while loading, null when Google has none for it. */
export function usePlacePhotos(placeId: string): GooglePhoto[] | null | undefined {
  const [answer, setAnswer] = useState<{ id: string; photos: GooglePhoto[] | null }>()
  useEffect(() => {
    if (!placeId || !googleEnabled) return
    let current = true
    cardPhotos(placeId).then((photos) => current && setAnswer({ id: placeId, photos: photos.length ? photos : null }))
    return () => {
      current = false
    }
  }, [placeId])
  if (!placeId || !googleEnabled) return null
  return answer?.id === placeId ? answer.photos : undefined
}
